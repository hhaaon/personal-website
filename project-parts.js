// Pieces of a project, shared by projects.js and project-page.js.

function paragraph(text, className = "") {
    const element = document.createElement("p");
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

// An empty line in a summary starts a new paragraph.
function paragraphsOf(text) {
    return text.trim().split(/\n\s*\n/);
}

function link(address, text, className = "") {
    const element = document.createElement("a");
    element.href = address;
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

function codeLink(project, text, className) {
    const element = link(project.codeUrl, text, className);
    element.target = "_blank";
    element.rel = "noopener noreferrer";
    return element;
}

function projectImage(project) {
    const image = document.createElement("img");
    image.className = "screenshot";
    image.loading = "lazy";
    image.alt = project.imageDescription || `Screenshot of ${project.name}`;
    image.src = project.imageUrl;
    return image;
}
