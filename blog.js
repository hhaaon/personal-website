// Lists the articles.
const articleList = document.getElementById("posts");

async function fillWritingPage() {
    showSavedThenLive({
        saved: await loadSaved("articles.json"),
        url: API_URL,
        pick: ({ items }) => items,
        show: showArticles,
        say: (message) => { articleList.textContent = message; },
    });
}

function showArticles(articles) {
    articleList.replaceChildren(...articles.map(entry));

    if (articles.length === 0) articleList.textContent = "No articles yet.";
}

// The title goes on the left, the text on the right.
function entry(article) {
    const heading = document.createElement("h2");
    heading.append(link(`./blog-post.html?id=${article.id}`, article.title));

    const text = document.createElement("div");
    text.append(
        paragraph(previewOf(article.content)),
        paragraph(articleDetails(article), "details"),
    );

    const element = document.createElement("article");
    element.append(heading, text);

    return element;
}

fillWritingPage();
