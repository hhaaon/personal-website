// Lists the articles, and the projects that have a case study.
const articleList = document.getElementById("posts");
const caseStudies = document.getElementById("case-studies");

async function fillWritingPage() {
    // Both at once, so that one list does not push the other down.
    const [articles, projects] = await Promise.all([
        loadSaved("articles.json"),
        loadSaved("projects.json"),
    ]);

    showSavedThenLive({
        saved: articles,
        url: API_URL,
        pick: ({ items }) => items,
        show: showArticles,
        say: (message) => { articleList.textContent = message; },
    });

    showSavedThenLive({
        saved: projects,
        url: PROJECTS_URL,
        pick: ({ items }) => items,
        show: showCaseStudies,
        say: () => {}, // The articles already show the message.
    });
}

function showArticles(articles) {
    articleList.replaceChildren(...articles.map((article) => entry(
        "h2",
        link(`./blog-post.html?id=${article.id}`, article.title),
        previewOf(article.content),
        articleDetails(article),
    )));
}

function showCaseStudies(projects) {
    const written = projects.filter(caseStudyAddress);

    caseStudies.hidden = written.length === 0;
    caseStudies.querySelector(".entries").replaceChildren(...written.map((project) => entry(
        "h3",
        link(caseStudyAddress(project), project.name),
        paragraphsOf(project.summary)[0],
        project.technologies,
    )));
}

// The title goes on the left, the text on the right.
function entry(level, title, description, details) {
    const heading = document.createElement(level);
    heading.append(title);

    const text = document.createElement("div");
    text.append(paragraph(description), paragraph(details, "details"));

    const article = document.createElement("article");
    article.append(heading, text);

    return article;
}

fillWritingPage();
