async function loadPosts() {
    try {
        const response = await fetchFromApi(
            API_URL,
            document.getElementById("posts"),
        );
    
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        const postContainer = document.getElementById("posts");

        if (data.items.length === 0) {
            postContainer.textContent = "No articles published yet.";
            return;
        }

        renderPosts(data.items);

    } catch (error) {

        const postContainer = document.getElementById("posts");

        postContainer.textContent = "Articles could not be loaded. Please try again later.";
        console.error("Failed to load posts:", error);
    }

}

function renderPosts(posts) {
    const container = document.getElementById("posts");

    container.replaceChildren();

    for (const post of posts) {
        const article = document.createElement("article");
        const title = document.createElement("h2");
        const preview = document.createElement("p");
        const link = document.createElement("a");

        preview.textContent = post.content.length > 150
            ? `${post.content.slice(0, 150).trimEnd()}…`
            : post.content;

        link.href = `./blog-post.html?id=${post.id}`;
        link.textContent = post.title;

        title.append(link);

        article.append(title, preview);

        container.append(article);
    }
}

loadPosts();
