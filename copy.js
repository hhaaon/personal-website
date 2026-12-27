// Buttons that copy something. data-copy says what: "page" for the address of
// this page, "email" for the email address of the link next to the button.
document.addEventListener("click", async (event) => {
    const button = event.target.closest("[data-copy]");
    if (!button) return;

    const mailLink = button.parentElement.querySelector('a[href^="mailto:"]');
    const text = button.dataset.copy === "email"
        ? mailLink.href.slice("mailto:".length)
        : location.href;

    button.dataset.label ??= button.textContent.trim();
    button.style.minWidth = `${button.offsetWidth}px`;

    try {
        await navigator.clipboard.writeText(text);
        button.textContent = "Copied!";
    } catch (error) {
        console.error("Failed to copy:", error);
        button.textContent = "Copy failed";
    }

    clearTimeout(button.resetTimer);
    button.resetTimer = setTimeout(() => {
        button.textContent = button.dataset.label;
    }, 2000);
});
