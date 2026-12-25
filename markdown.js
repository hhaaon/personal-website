// Turns an article's Markdown into safe page content.
// Used by blog.js and blog-post.js, after the two libraries in vendor/.

function renderMarkdown(text) {
    const html = marked.parse(text, { gfm: true });

    // Remove anything that could run code or change the page's own look.
    const content = DOMPurify.sanitize(html, {
        RETURN_DOM_FRAGMENT: true,
        USE_PROFILES: { html: true },
        FORBID_TAGS: ["style", "form", "button", "textarea", "select"],
        FORBID_ATTR: ["style", "class", "id"],
    });

    // The article's title is the page's h1, so other headings start at h2.
    if (content.querySelector("h1")) {
        for (const heading of content.querySelectorAll("h1, h2, h3, h4, h5")) {
            const level = Number(heading.tagName[1]) + 1;
            const lower = document.createElement(`h${level}`);
            lower.append(...heading.childNodes);
            heading.replaceWith(lower);
        }
    }

    // Wide tables scroll on their own instead of widening the page.
    for (const table of content.querySelectorAll("table")) {
        const wrapper = document.createElement("div");
        wrapper.className = "table-scroll";
        wrapper.tabIndex = 0;
        table.replaceWith(wrapper);
        wrapper.append(table);
    }

    for (const block of content.querySelectorAll("pre")) {
        block.tabIndex = 0;
    }

    for (const image of content.querySelectorAll("img")) {
        image.loading = "lazy";
    }

    return content;
}

// The first sentences of an article, without headings, code or symbols.
function previewOf(text, maxLength = 180) {
    const content = renderMarkdown(text);

    const words = [...content.querySelectorAll("p")]
        .map((paragraph) => paragraph.textContent.trim())
        .join(" ")
        .replace(/\s+/g, " ");

    if (words.length <= maxLength) return words;

    const cut = words.slice(0, maxLength);
    return `${cut.slice(0, cut.lastIndexOf(" ")).replace(/[,;:.]$/, "")}…`;
}

function readingTime(text) {
    const words = text.trim().split(/\s+/).length;
    return `${Math.max(1, Math.round(words / 220))} min read`;
}
