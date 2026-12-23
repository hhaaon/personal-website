const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#primary-nav");

menuButton.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");

    menuButton.setAttribute("aria-expanded", String(isOpen));
});

// Close menu after selecting a navigation link
const navLinks = navigation.querySelectorAll("a");

for (const link of navLinks) {
    link.addEventListener("click", () => {
        navigation.classList.remove("is-open");

        menuButton.setAttribute("aria-expanded", "false");
    });
}

// Close menu with the Escape key
document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !navigation.classList.contains("is-open")) {
        return;
    }

    navigation.classList.remove("is-open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.focus();
});
