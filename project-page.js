// Shows one project with its case study, both written in the blog editor. The
// layout is the one of the pages in projects/.
const container = document.getElementById("project");
const id = Number(new URLSearchParams(location.search).get("id"));
const isWanted = (project) => project.id === id;

async function loadProject() {
    const saved = await loadSaved("projects.json");

    showSavedThenLive({
        saved: saved?.find(isWanted),
        url: PROJECTS_URL,
        pick: ({ items }) => items.find(isWanted),
        show: showProject,
        say,
    });
}

function say(message) {
    const status = paragraph(message, "writing band");
    status.role = "status";
    container.replaceChildren(status);
}

function showProject(project) {
    if (!project) {
        say("Project not found.");
        return;
    }

    document.title = `${project.name} | GProckstar`;

    container.replaceChildren(introduction(project));
    if (project.imageUrl) container.append(picture(project));
    container.append(...sectionsOf(project.article));
}

function introduction(project) {
    const section = document.createElement("section");
    section.className = "case-study-hero page-intro band";

    const title = document.createElement("h1");
    title.textContent = project.name;

    if (project.status) section.append(paragraph(project.status, "case-study-label"));

    section.append(
        title,
        ...paragraphsOf(project.summary).map((part) => paragraph(part, "case-study-intro")),
    );

    if (project.technologies) {
        section.append(paragraph(project.technologies, "project-stack"));
    }

    const actions = document.createElement("div");
    actions.className = "actions";

    if (project.codeUrl) {
        actions.append(codeLink(project, "View code on GitHub", "button button-solid"));
    }

    const copyButton = document.createElement("button");
    copyButton.type = "button";
    copyButton.className = "button";
    copyButton.dataset.copy = "page";
    copyButton.ariaLive = "polite";
    copyButton.textContent = "Copy project link";

    actions.append(copyButton);
    section.append(actions);

    return section;
}

function picture(project) {
    const figure = document.createElement("figure");
    figure.className = "case-study-preview band";
    figure.append(projectImage(project));
    return figure;
}

// Every "## Heading" starts a section: the heading stands on the left, the text
// below it on the right.
function sectionsOf(markdown) {
    const sections = [];
    let text;

    function startSection(heading) {
        const section = document.createElement("section");
        const left = document.createElement("div");

        text = document.createElement("div");
        text.className = "split-body article-body";
        section.className = "case-study-section split band";

        if (heading) left.append(heading);
        section.append(left, text);
        sections.push(section);
    }

    for (const node of [...renderMarkdown(markdown).childNodes]) {
        if (node.nodeName === "H2") {
            startSection(node);
        } else if (node.textContent.trim() || node.nodeType === Node.ELEMENT_NODE) {
            if (!text) startSection();
            text.append(node);
        }
    }

    return sections;
}

loadProject();
