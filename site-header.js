document.querySelectorAll(".site-dropdown").forEach((dropdown) => {
    dropdown.addEventListener("mouseenter", () => {
        dropdown.open = true;
    });

    dropdown.addEventListener("mouseleave", () => {
        if (!dropdown.contains(document.activeElement)) {
            dropdown.open = false;
        }
    });

    dropdown.addEventListener("focusin", () => {
        dropdown.open = true;
    });

    dropdown.addEventListener("focusout", (event) => {
        if (!dropdown.contains(event.relatedTarget) && !dropdown.matches(":hover")) {
            dropdown.open = false;
        }
    });
});
