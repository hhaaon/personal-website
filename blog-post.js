const postContainer = document.getElementById("post");

async function loadPost() {
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));

    if (!Number.isSafeInteger(id) || id <= 0) {
        postContainer.textContent = "Invalid article link.";
        return;
    }

    const saved = (await loadSavedPosts()).find((post) => post.id === id);

    if (saved) renderPost(saved);

    const slowTimer = setTimeout(() => {
        if (!saved) {
            postContainer.textContent =
                "The server is waking up. This can take a few minutes…";
        }
    }, 3000);

    try {
        const response = await fetchFromApi(`${API_URL}/${id}`);

        if (response.status === 404) {
            postContainer.textContent = "Article not found.";
            return;
        }

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const post = await response.json();

        // Don't redraw, and move the reader, when nothing changed.
        if (post.title !== saved?.title || post.content !== saved?.content) {
            renderPost(post);
        }
    } catch (error) {
        console.error("Failed to load post:", error);

        // The saved copy is still good to read.
        if (!saved) {
            postContainer.textContent =
                "This article could not be loaded. Please try again later.";
        }
    } finally {
        clearTimeout(slowTimer);
    }
}

function renderPost(post) {
    const title = document.createElement("h1");
    title.textContent = post.title;
    document.title = `${post.title} | GProckstar`;

    const time = document.createElement("p");
    time.className = "reading-time";
    time.textContent = readingTime(post.content);

    const content = document.createElement("div");
    content.className = "article-body";
    content.append(renderMarkdown(post.content));

    postContainer.replaceChildren(title, time, content);
}

loadPost();
