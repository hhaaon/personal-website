const copyButton = document.getElementById("copy-project-link");

copyButton.addEventListener("click", async () => {
    copyButton.disabled = true;

    try {
        await navigator.clipboard.writeText(window.location.href);
        copyButton.textContent = "Link copied!";
    } catch (error) {
        console.error("Failed to copy project link:", error);
        copyButton.textContent = "Copy failed";
    } finally {
        copyButton.disabled = false;

        setTimeout(() => {
            copyButton.textContent = "Copy project link";
        }, 2000);
    }
});
