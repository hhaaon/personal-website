// Shows one article.
const container = document.getElementById("post");
const id = Number(new URLSearchParams(location.search).get("id"));

async function loadPost() {
    const saved = await loadSaved("articles.json");

    showSavedThenLive({
        saved: saved?.find((post) => post.id === id),
        url: `${API_URL}/${id}`,
        show: showPost,
        say,
    });
}

function say(message) {
    const status = paragraph(message);
    status.role = "status";
    container.replaceChildren(status);
}

function showPost(post) {
    if (!post) {
        say("Article not found.");
        return;
    }

    const title = document.createElement("h1");
    title.textContent = post.title;
    document.title = `${post.title} | GProckstar`;

    const content = document.createElement("div");
    content.className = "article-body";
    content.append(renderMarkdown(post.content));

    container.replaceChildren(
        title,
        paragraph(articleDetails(post), "details"),
        content,
    );
}

if (Number.isSafeInteger(id) && id > 0) {
    loadPost();
} else {
    say("Article not found.");
}
