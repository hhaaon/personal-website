const API_URL = "http://localhost:8080/posts"

async function loadPost() {
    
    const params = new URLSearchParams(window.location.search);
    const id = Number(params.get("id"));

    const postContainer = document.getElementById("post");

    if (!Number.isSafeInteger(id) || id <= 0) {
        postContainer.textContent = "Invalid article link.";
        return;
    }

    try {
        const response = await fetch(`${API_URL}/${id}`);

        if (response.status === 404) {
            postContainer.textContent = "Article not found";
            return
        }

        if(!response.ok) {
            throw new Error("Failed to load article.");
        }

        const post = await response.json();
        renderPost(post)
    } catch (error) {
        postContainer.textContent = "Could not load articles.";
        console.error("Failed to load posts:", error);
    }
    
}

function renderPost(post) {
    const postContainer = document.getElementById("post");

    const title = document.createElement("h1");
    title.textContent = post.title;

    const content = document.createElement("p");
    content.textContent = post.content;

    postContainer.replaceChildren(title, content);
}

loadPost()