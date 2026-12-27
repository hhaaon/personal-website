// Loads articles and projects, shared by every page that shows them.
//
// The API is on a free host that sleeps when nobody visits, and waking it can
// take minutes. So pages first show articles.json or projects.json, copies that
// a GitHub Action saves every day, and then update from the API.
const RETRY_EVERY_MS = 5000;
const GIVE_UP_AFTER_MS = 300000;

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

// Returns an empty list when there is no usable copy.
async function loadSaved(file) {
    try {
        const response = await fetch(`./${file}`);
        const saved = await response.json();
        return Array.isArray(saved.items) ? saved.items : [];
    } catch {
        return [];
    }
}

async function loadSavedPosts() {
    // While developing, show only what the local API has.
    return isLocalApi ? [] : loadSaved("articles.json");
}
