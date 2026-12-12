// header.js — Shared navigation header and dropdown initializer for Sanskriti

const siteRoot = new URL(".", document.currentScript.src);
const siteUrl = (path) => new URL(path, siteRoot).href;
const headerMount = document.querySelector("[data-site-header]");

if (!headerMount) {
    throw new Error("Missing [data-site-header] mount point.");
}

headerMount.outerHTML = `
    <header class="site-header">
        <a class="site-brand" href="${siteUrl("index.html")}">Sanskriti</a>
        <button class="site-menu-toggle" type="button" aria-controls="site-navigation" aria-expanded="false">
            <span class="site-menu-toggle-label">Menu</span>
        </button>
        <nav class="site-nav" id="site-navigation" aria-label="Main navigation">
            <ul>
                <li>
                    <details class="site-dropdown">
                        <summary>Purana</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("sanskrit/shrimad_bhagavadam/shrimad_bhagavadam.html")}">Shrimad Bhagavadam</a></li>
                            <li><a href="${siteUrl("sanskrit/agni_purana/agni_purana.html")}">Agni Purana</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Sanskrit</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("sanskrit/yoga/yoga.html")}">Yoga</a></li>
                            <li><a href="${siteUrl("sanskrit/gita/gita.html")}">Gita</a></li>
                            <li><a href="${siteUrl("sanskrit/vyakarana/vyakarana.html")}">Vyakarana</a></li>
                            <li><a href="${siteUrl("sanskrit/veda/veda.html")}">Veda</a></li>
                            <li><a href="${siteUrl("sanskrit/stories/agastya.html")}">Agastya</a></li>
                            <li><a href="${siteUrl("sanskrit/stories/mahabharata_stories.html")}">Mahabharata Stories</a></li>
                            <li><a href="${siteUrl("sanskrit/stories/ramayana_stories.html")}">Ramayana Stories</a></li>
                            <li><a href="${siteUrl("sanskrit/ramayana/ramayana.html")}">Ramayana</a></li>
                            <li><a href="${siteUrl("sanskrit/brihat_parashara_hora_shastram.html")}">Brihat Parashara Hora Shastram</a></li>
                            <li><a href="${siteUrl("sanskrit/mahabharata/mahabharata.html")}">Mahabharata</a></li>
                            <li><a href="${siteUrl("sanskrit/stotram.html")}">Stotram</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Biology</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("biology/animal-kingdom-mcq.html")}">Animal Kingdom (MCQ)</a></li>
                            <li><a href="${siteUrl("biology/biotech-applications.html")}">Biotech Applications</a></li>
                            <li><a href="${siteUrl("biology/biodiversity-conservation.html")}">Biodiversity Conservation</a></li>


                            <li><a href="${siteUrl("biology/excretion-mcq.html")}">Excretion (MCQ)</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Chemistry</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("chemistry/periodic-table-allen.html")}">Periodic Table (ALLEN)</a></li>
                            <li><a href="${siteUrl("chemistry/chemical-bonding-allen.html")}">Chemical Bonding (ALLEN)</a></li>
                            <li><a href="${siteUrl("chemistry/p-block.html")}">p-Block</a></li>
                            <li><a href="${siteUrl("chemistry/d-f-block.html")}">d,f-Block</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Bengali</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("bengali/bengali_stories.html")}">Bengali Stories</a></li>
                        </ul>
                    </details>
                </li>
                <li><a href="${siteUrl("music.html")}">Music</a></li>
            </ul>
        </nav>
    </header>
`;

const siteHeader = document.querySelector(".site-header");
const siteNavigation = document.getElementById("site-navigation");
const siteMenuToggle = document.querySelector(".site-menu-toggle");
const siteMobileQuery = window.matchMedia("(max-width: 760px)");
const siteDropdowns = Array.from(document.querySelectorAll(".site-dropdown"));

function setSiteMenuOpen(isOpen, { restoreFocus = false } = {}) {
    const shouldOpen = isOpen && siteMobileQuery.matches;
    siteHeader.classList.toggle("is-menu-open", shouldOpen);
    siteMenuToggle.setAttribute("aria-expanded", String(shouldOpen));
    siteNavigation.inert = siteMobileQuery.matches && !shouldOpen;

    if (shouldOpen) {
        siteNavigation.querySelector("summary, a")?.focus();
    } else if (restoreFocus) {
        siteMenuToggle.focus();
    }
}

function closeSiteDropdowns(except = null) {
    for (const dropdown of siteDropdowns) {
        if (dropdown !== except) dropdown.open = false;
    }
}

for (const dropdown of siteDropdowns) {
    const summary = dropdown.querySelector("summary");
    summary.setAttribute("aria-expanded", String(dropdown.open));
    dropdown.addEventListener("toggle", () => {
        summary.setAttribute("aria-expanded", String(dropdown.open));
        if (dropdown.open) closeSiteDropdowns(dropdown);
    });
}

siteMenuToggle.addEventListener("click", () => {
    setSiteMenuOpen(siteMenuToggle.getAttribute("aria-expanded") !== "true");
});

document.addEventListener("keydown", (event) => {
    const openDropdown = siteDropdowns.find((dropdown) => dropdown.open);
    if (event.key === "Escape" && openDropdown) {
        openDropdown.open = false;
        openDropdown.querySelector("summary").focus();
        event.preventDefault();
        return;
    }

    if (event.key === "Escape" && siteHeader.classList.contains("is-menu-open")) {
        setSiteMenuOpen(false, { restoreFocus: true });
        event.preventDefault();
        return;
    }

    if (event.key === "Tab" && siteHeader.classList.contains("is-menu-open")) {
        const focusable = Array.from(siteNavigation.querySelectorAll("summary, a"))
            .filter((element) => !element.closest(".site-dropdown-menu")?.closest(".site-dropdown:not([open])"));
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            last?.focus();
            event.preventDefault();
        } else if (!event.shiftKey && document.activeElement === last) {
            first?.focus();
            event.preventDefault();
        }
    }
});

document.addEventListener("pointerdown", (event) => {
    if (siteHeader.classList.contains("is-menu-open") && !siteHeader.contains(event.target)) {
        setSiteMenuOpen(false);
    }
});

siteNavigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) setSiteMenuOpen(false);
});

siteMobileQuery.addEventListener("change", () => {
    setSiteMenuOpen(false);
});

siteNavigation.inert = siteMobileQuery.matches;