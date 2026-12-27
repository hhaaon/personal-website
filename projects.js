// Fills in the projects on the homepage. They are written in the blog editor.
// The first one is shown large if it has a picture.
const container = document.getElementById("projects");

async function loadProjects() {
    const saved = await loadSaved("projects.json");

    if (saved.length > 0) {
        renderProjects(saved);
        returnToSection();
    }

    try {
        const response = await fetchFromApi(PROJECTS_URL);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const { items } = await response.json();

        if (items.length === 0) {
            container.textContent = "No projects published yet.";
        } else if (JSON.stringify(items) !== JSON.stringify(saved)) {
            renderProjects(items);
        }
    } catch (error) {
        console.error("Failed to load projects:", error);

        // The saved copy is still good to read.
        if (saved.length === 0) {
            container.textContent =
                "Projects could not be loaded. Please try again later.";
        }
    }
}

// The projects push the sections below them down, so a link such as
// index.html#about has to find its place again.
function returnToSection() {
    const section = document.getElementById(location.hash.slice(1));
    section?.scrollIntoView({ behavior: "instant" });
}

function renderProjects(projects) {
    const [first] = projects;
    const large = first.imageUrl ? first : null;
    const others = projects.filter((project) => project !== large);

    container.replaceChildren();

    if (large) container.append(largeProject(large));

    if (others.length > 0) {
        const list = document.createElement("div");
        list.className = "project-list";
        list.append(...others.map(smallProject));
        container.append(list);
    }
}

function largeProject(project) {
    const article = document.createElement("article");
    article.className = "project";

    const text = document.createElement("div");
    text.append(heading(project));
    if (project.status) text.append(paragraph(project.status, "project-status"));

    const [opening, ...rest] = paragraphsOf(project.summary);
    text.append(paragraph(opening, "project-problem"));
    text.append(...rest.map((part) => paragraph(part, "project-solution")));

    if (project.technologies) {
        text.append(paragraph(project.technologies, "project-stack"));
    }

    const actions = document.createElement("div");
    actions.className = "actions";

    const address = articleAddress(project);
    if (address) actions.append(link(address, "Read the case study", "button button-solid"));
    if (project.codeUrl) actions.append(codeLink(project, "View code", "button"));
    if (actions.hasChildNodes()) text.append(actions);

    article.append(projectImage(project), text);

    return article;
}

function smallProject(project) {
    const article = document.createElement("article");

    const name = document.createElement("div");
    name.append(heading(project));
    if (project.status) name.append(paragraph(project.status, "project-status"));

    const text = document.createElement("div");
    text.append(...paragraphsOf(project.summary).map((part) => paragraph(part)));

    if (project.technologies) {
        text.append(paragraph(project.technologies, "project-stack"));
    }

    const links = document.createElement("div");
    links.className = "project-links";

    const address = articleAddress(project);
    if (address) links.append(nameTheProject(link(address, "Case study"), project));
    if (project.codeUrl) links.append(nameTheProject(codeLink(project, "Code"), project));

    article.append(name, text, links);

    return article;
}

function heading(project) {
    const title = document.createElement("h3");
    title.textContent = project.name;
    return title;
}

// An article written in the editor goes before a link to another page.
function articleAddress(project) {
    return project.article.trim()
        ? `./project.html?id=${project.id}`
        : project.articleUrl;
}

// Screen readers can list the links of a page without the text around them.
function nameTheProject(element, project) {
    const name = document.createElement("span");
    name.className = "visually-hidden";
    name.textContent = ` for ${project.name}`;
    element.append(name);
    return element;
}

loadProjects();
