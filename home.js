// Fills in the projects and the newest articles on the homepage. Both are
// written in the blog editor.
const LATEST_ARTICLES = 3;

const projectList = document.getElementById("projects");
const latestWriting = document.getElementById("latest-writing");

async function fillHomepage() {
    // Both at once, so that nothing moves after the first drawing.
    const [projects, articles] = await Promise.all([
        loadSaved("projects.json"),
        loadSaved("articles.json"),
    ]);

    showSavedThenLive({
        saved: projects,
        url: PROJECTS_URL,
        pick: ({ items }) => items,
        show: showProjects,
        say: (message) => { projectList.textContent = message; },
    });

    showSavedThenLive({
        saved: articles?.slice(0, LATEST_ARTICLES),
        url: `${API_URL}?size=${LATEST_ARTICLES}`,
        pick: ({ items }) => items,
        show: showArticles,
        say: () => {}, // Without articles the section stays hidden.
    });

    // The lists push the sections below them down, so a link such as
    // index.html#about has to find its place again.
    document.getElementById(location.hash.slice(1))
        ?.scrollIntoView({ behavior: "instant" });
}


// ---------- Projects ----------

// The first project is shown large if it has a picture. The others get one
// sentence each: the rest is in the case study.
function showProjects(projects) {
    projectList.replaceChildren(...projects.map((project, index) => (
        index === 0 && project.imageUrl ? largeProject(project) : smallProject(project)
    )));

    if (projects.length === 0) projectList.textContent = "No projects published yet.";
}

function largeProject(project) {
    const text = document.createElement("div");
    text.append(...paragraphsOf(project.summary).map((part) => paragraph(part)));

    const address = caseStudyAddress(project);
    if (address) {
        const actions = document.createElement("div");
        actions.className = "actions";
        actions.append(link(address, "Read the case study", "button button-solid"));
        text.append(actions);
    }

    const article = document.createElement("article");
    article.className = "project project-large";
    article.append(projectImage(project), headingOf(project), text);
    return article;
}

function smallProject(project) {
    const text = document.createElement("div");
    text.append(paragraph(firstSentenceOf(project.summary)));
    if (project.technologies) text.append(paragraph(project.technologies, "details"));

    const article = document.createElement("article");
    article.className = "project project-small";
    article.append(headingOf(project), text);
    return article;
}

// The name links to the case study, or to the code while there is none.
function headingOf(project) {
    const heading = document.createElement("h3");
    const address = caseStudyAddress(project) || project.codeUrl;
    heading.append(address ? link(address, project.name) : project.name);
    return heading;
}


// ---------- Articles ----------

function showArticles(articles) {
    latestWriting.hidden = articles.length === 0;

    latestWriting.querySelector("ul").replaceChildren(...articles.map((article) => {
        const item = document.createElement("li");
        item.append(
            link(`./blog-post.html?id=${article.id}`, article.title),
            paragraph(articleDetails(article), "details"),
        );
        return item;
    }));
}

fillHomepage();
