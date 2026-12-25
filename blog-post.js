async function loadPost() {
    
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));

    const postContainer = document.getElementById("post");

    if (!Number.isSafeInteger(id) || id <= 0) {
        postContainer.textContent = "Invalid article link.";
        return;
    }

    try {
        const response = await fetchFromApi(
            `${API_URL}/${id}`,
            postContainer,
        );

        if (response.status === 404) {
            postContainer.textContent = "Article not found.";
            return
        }

        if(!response.ok) {
            throw new Error("Failed to load article.");
        }

        const post = await response.json();
        renderPost(post)
    } catch (error) {
        postContainer.textContent = "This article could not be loaded. Please try again later.";
        console.error("Failed to load post:", error);
    }
    
}

function renderPost(post) {
    const postContainer = document.getElementById("post");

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

loadPost()
