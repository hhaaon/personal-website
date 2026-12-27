const container = document.getElementById("posts");

async function loadPosts() {
    const saved = await loadSavedPosts();

    if (saved.length > 0) renderPosts(saved);

    const slowTimer = setTimeout(() => {
        if (saved.length === 0) {
            container.textContent =
                "The server is waking up. This can take a few minutes…";
        }
    }, 3000);

    try {
        const response = await fetchFromApi(API_URL);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const { items } = await response.json();

        if (items.length === 0) {
            container.textContent = "No articles published yet.";
        } else if (JSON.stringify(items) !== JSON.stringify(saved)) {
            renderPosts(items);
        }
    } catch (error) {
        console.error("Failed to load posts:", error);

        // The saved copy is still good to read.
        if (saved.length === 0) {
            container.textContent =
                "Articles could not be loaded. Please try again later.";
        }
    } finally {
        clearTimeout(slowTimer);
    }
}

function renderPosts(posts) {
    container.replaceChildren();

    for (const post of posts) {
        const article = document.createElement("article");
        const title = document.createElement("h2");
        const preview = document.createElement("p");
        const link = document.createElement("a");

        preview.textContent = previewOf(post.content);

        link.href = `./blog-post.html?id=${post.id}`;
        link.textContent = post.title;

        title.append(link);

        const time = document.createElement("p");
        time.className = "reading-time";
        time.textContent = readingTime(post.content);

        const summary = document.createElement("div");
        summary.append(preview, time);

        article.append(title, summary);

        container.append(article);
    }
}

loadPosts();
