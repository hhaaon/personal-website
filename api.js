// Loads JSON from the blog API, shared by blog.js and blog-post.js.
//
// On a free host the API sleeps when nobody visits. The first request then
// can take minutes, so say so and keep trying for a while.
const SLOW_AFTER_MS = 3000;
const RETRY_EVERY_MS = 5000;
const GIVE_UP_AFTER_MS = 300000;

const isLocalApi = new URL(API_URL).hostname === "localhost";

function wait(milliseconds) {
    return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function fetchFromApi(url, container) {
    const giveUpAt = Date.now() + GIVE_UP_AFTER_MS;

    const slowTimer = setTimeout(() => {
        container.textContent =
            "The server is waking up. This can take a few minutes…";
    }, SLOW_AFTER_MS);

    try {
        for (;;) {
            // A local API is either running or not, so don't retry it.
            const mayRetry = !isLocalApi
                && Date.now() + RETRY_EVERY_MS < giveUpAt;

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
    } finally {
        clearTimeout(slowTimer);
    }
}
