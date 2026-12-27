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

// The first project is shown large if it has a picture.
function showProjects(projects) {
    const large = projects[0]?.imageUrl ? projects[0] : null;
    const others = projects.filter((project) => project !== large);

    projectList.replaceChildren();

    if (projects.length === 0) projectList.textContent = "No projects published yet.";
    if (large) projectList.append(largeProject(large));

    if (others.length > 0) {
        const list = document.createElement("div");
        list.className = "project-list";
        list.append(...others.map(smallProject));
        projectList.append(list);
    }
}

function largeProject(project) {
    const article = document.createElement("article");
    article.className = "project";

    const text = document.createElement("div");
    text.append(headingOf(project));
    if (project.status) text.append(paragraph(project.status, "project-status"));

    const [opening, ...rest] = paragraphsOf(project.summary);
    text.append(paragraph(opening, "project-problem"));
    text.append(...rest.map((part) => paragraph(part, "project-solution")));

    if (project.technologies) {
        text.append(paragraph(project.technologies, "project-stack"));
    }

    const actions = document.createElement("div");
    actions.className = "actions";

    const address = caseStudyAddress(project);
    if (address) actions.append(link(address, "Read the case study", "button button-solid"));
    if (project.codeUrl) actions.append(codeLink(project, "View code", "button"));
    if (actions.hasChildNodes()) text.append(actions);

    article.append(projectImage(project), text);

    return article;
}

function smallProject(project) {
    const article = document.createElement("article");

    const name = document.createElement("div");
    name.append(headingOf(project));
    if (project.status) name.append(paragraph(project.status, "project-status"));

    const text = document.createElement("div");
    text.append(...paragraphsOf(project.summary).map((part) => paragraph(part)));

    if (project.technologies) {
        text.append(paragraph(project.technologies, "project-stack"));
    }

    const links = document.createElement("div");
    links.className = "project-links";

    const address = caseStudyAddress(project);
    if (address) links.append(nameTheProject(link(address, "Case study"), project));
    if (project.codeUrl) links.append(nameTheProject(codeLink(project, "Code"), project));

    article.append(name, text, links);

    return article;
}

function headingOf(project) {
    const heading = document.createElement("h3");
    heading.textContent = project.name;
    return heading;
}

// Screen readers can list the links of a page without the text around them.
function nameTheProject(element, project) {
    const name = document.createElement("span");
    name.className = "visually-hidden";
    name.textContent = ` for ${project.name}`;
    element.append(name);
    return element;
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
