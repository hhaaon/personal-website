
const button = document.querySelector("#copy-project-link");

button.addEventListener("click",async function () {
    const url = window.location.href;

    try {
        await navigator.clipboard.writeText(url);

        button.textContent = "Link copied!";
    } catch (error) {
        // TODO 3
        button.textContent = "Copy failed";
        console.error("Clipboard operation failed:", error);
    }
});