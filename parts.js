// Pieces that several pages are made of.

const longDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long" });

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

function firstSentenceOf(text) {
    const [opening] = paragraphsOf(text);
    return opening.match(/^.*?[.!?](?=\s|$)/s)?.[0] ?? opening;
}

function link(address, text, className = "") {
    const element = document.createElement("a");
    element.href = address;
    element.textContent = text;
    if (className) element.className = className;
    return element;
}

// For example "27 December 2026 · 4 min read".
function articleDetails(article) {
    const words = article.content.trim().split(/\s+/).length;
    const time = `${Math.max(1, Math.round(words / 220))} min read`;

    return article.publishedAt
        ? `${longDate.format(new Date(article.publishedAt))} · ${time}`
        : time;
}

// An article written in the editor goes before a link to another page.
function caseStudyAddress(project) {
    return project.article.trim()
        ? `./project.html?id=${project.id}`
        : project.articleUrl;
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
    image.alt = project.imageDescription || `Screenshot of ${project.name}`;
    image.src = project.imageUrl;
    return image;
}
