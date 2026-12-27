// Shows one project with its article, written in the blog editor.
const container = document.getElementById("project");

async function loadProject() {
    const id = Number(new URLSearchParams(location.search).get("id"));
    const isWanted = (project) => project.id === id;

    const saved = (await loadSaved("projects.json")).find(isWanted);

    if (saved) renderProject(saved);

    const slowTimer = setTimeout(() => {
        if (!saved) {
            container.textContent =
                "The server is waking up. This can take a few minutes…";
        }
    }, 3000);

    try {
        const response = await fetchFromApi(PROJECTS_URL);

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const project = (await response.json()).items.find(isWanted);

        if (!project) {
            container.textContent = "Project not found.";
        } else if (JSON.stringify(project) !== JSON.stringify(saved)) {
            renderProject(project);
        }
    } catch (error) {
        console.error("Failed to load project:", error);

        // The saved copy is still good to read.
        if (!saved) {
            container.textContent =
                "This project could not be loaded. Please try again later.";
        }
    } finally {
        clearTimeout(slowTimer);
    }
}

function renderProject(project) {
    document.title = `${project.name} | GProckstar`;

    const title = document.createElement("h1");
    title.textContent = project.name;

    const facts = [project.status, project.technologies].filter(Boolean);
    const summary = paragraphsOf(project.summary)
        .map((part) => paragraph(part, "lead"));

    container.replaceChildren(title);
    if (facts.length > 0) container.append(paragraph(facts.join(" · "), "reading-time"));
    container.append(...summary);

    if (project.codeUrl) {
        const actions = document.createElement("div");
        actions.className = "actions";
        actions.append(codeLink(project, "View code", "button button-solid"));
        container.append(actions);
    }

    if (project.imageUrl) container.append(projectImage(project));

    if (project.article.trim()) {
        const article = document.createElement("div");
        article.className = "article-body";
        article.append(renderMarkdown(project.article));
        container.append(article);
    }
}

loadProject();
