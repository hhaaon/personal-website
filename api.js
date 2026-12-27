// Loads articles and projects, shared by every page that shows them.
//
// The API is on a free host that sleeps when nobody visits, and waking it can
// take minutes. So pages first show articles.json or projects.json, copies that
// a GitHub Action saves every day, and then update from the API.
const RETRY_EVERY_MS = 5000;
const GIVE_UP_AFTER_MS = 300000;
const SLOW_AFTER_MS = 3000;

const isLocalApi = new URL(API_URL).hostname === "localhost";

function wait(milliseconds) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function fetchFromApi(url) {
    const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;

    for (;;) {
        // A local API is either running or not, so don't retry it.
        const mayRetry = !isLocalApi && Date.now() + RETRY_EVERY_MS < giveUpAt;

        try {
            const response = await fetch(url, {
                signal: AbortSignal.timeout(Math.max(giveUpAt - Date.now(), 1)),
            });

            // 502, 503 and 504 come from the host while the API starts.
            if (![502, 503, 504].includes(response.status) || !mayRetry) {
                return response;
            }
        } catch (error) {
            if (!mayRetry) throw error;
        }

        await wait(RETRY_EVERY_MS);
    }
}

// Returns undefined when there is no usable copy.
async function loadSaved(file) {
    try {
        const response = await fetch(`./${file}`);
        const { items } = await response.json();
        return Array.isArray(items) ? items : undefined;
    } catch {
        return undefined;
    }
}

// Shows the saved copy at once, and the API's version as soon as it is there.
//   pick  finds what to show in the API's answer
//   show  draws it, and gets undefined when it does not exist
//   say   shows a message while there is nothing to draw
async function showSavedThenLive({ saved, url, pick = (answer) => answer, show, say }) {
    if (saved) show(saved);

    const slowTimer = setTimeout(() => {
        if (!saved) say("The server is waking up. This can take a few minutes…");
    }, SLOW_AFTER_MS);

    try {
        const response = await fetchFromApi(url);

        if (!response.ok && response.status !== 404) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const live = response.ok ? pick(await response.json()) : undefined;

        if (!saved || !looksTheSame(live, saved)) keepPlace(() => show(live));
    } catch (error) {
        console.error(`Failed to load ${url}:`, error);

        // The saved copy is still good to read.
        if (!saved) say("This could not be loaded. Please try again later.");
    } finally {
        clearTimeout(slowTimer);
    }
}

// Makes a change without pushing the section in view up or down.
function keepPlace(change) {
    const inView = document
        .elementFromPoint(innerWidth / 2, innerHeight / 3)
        ?.closest("section, footer");
    const top = () => inView.getBoundingClientRect().top;
    const before = inView && top();

    change();

    if (inView?.isConnected && top() !== before) {
        scrollBy({ top: top() - before, behavior: "instant" });
    }
}

// Drawing the same thing again would only load its pictures again.
function looksTheSame(one, other) {
    const hidden = ["updatedAt", "version"];
    const visible = (key, value) => (hidden.includes(key) ? undefined : value);

    return JSON.stringify(one, visible) === JSON.stringify(other, visible);
}
