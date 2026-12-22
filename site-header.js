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
                            <li><a href="${siteUrl("purana/shrimad_bhagavadam/shrimad_bhagavadam.html")}">Shrimad Bhagavadam</a></li>
                            <li><a href="${siteUrl("purana/agni_purana/agni_purana.html")}">Agni Purana</a></li>
                            <li><a href="${siteUrl("purana/brahma_purana/brahma_purana.html")}">Brahma Purana</a></li>
                            <li><a href="${siteUrl("purana/garuda_purana/garuda_purana.html")}">Garuda Purana</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Sanskrit</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("yoga/yoga.html")}">Yoga</a></li>
                            <li><a href="${siteUrl("gita/gita.html")}">Gita</a></li>
                            <li><a href="${siteUrl("sanskrit/vyakarana/vyakarana.html")}">Vyakarana</a></li>
                            <li><a href="${siteUrl("veda/veda.html")}">Veda</a></li>
                            <li><a href="${siteUrl("sanskrit/stories/agastya.html")}">Agastya</a></li>
                            <li><a href="${siteUrl("epics/mahabharata_stories.html")}">Mahabharata Stories</a></li>
                            <li><a href="${siteUrl("epics/ramayana_stories.html")}">Ramayana Stories</a></li>
                            <li><a href="${siteUrl("epics/ramayana.html")}">Ramayana</a></li>
                            <li><a href="${siteUrl("sanskrit/brihat_parashara_hora_shastram.html")}">Brihat Parashara Hora Shastram</a></li>
                            <li><a href="${siteUrl("epics/mahabharata.html")}">Mahabharata</a></li>
                            <li><a href="${siteUrl("sanskrit/stotram.html")}">Stotram</a></li>
                            <li><a href="${siteUrl("sanskrit/shri_parashurama_kalpasutram.html")}">Shri Parashurama Kalpasutram</a></li>
                            <li><a href="${siteUrl("sanskrit/kautilya_artha_shastra.html")}">Kautilya Artha Shastra</a></li>
                            <li><a href="${siteUrl("sanskrit/manu_smriti.html")}">Manu Smriti</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Bengali</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("bengali/rabindranath.html")}">Rabindranath Tagore</a></li>
                            <li><a href="${siteUrl("bengali/bengali_stories.html")}">Bengali Stories</a></li>
                        </ul>
                    </details>
                </li>
                <li><a href="${siteUrl("music.html")}">Music</a></li>
                <li>
                    <details class="site-dropdown">
                        <summary>Biology</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("biology/animal-kingdom-mcq.html")}">Animal Kingdom (MCQ)</a></li>
                            <li><a href="${siteUrl("biology/excretion-mcq.html")}">Excretion (MCQ)</a></li>
                            
                            <li><a href="${siteUrl("biology/biotech-applications.html")}">Biotech Applications (Notes)</a></li>
                            <li><a href="${siteUrl("biology/biodiversity-conservation.html")}">Biodiversity Conservation (Notes)</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Chemistry</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("chemistry/periodic-table-allen.html")}">Periodic Table Questions (ALLEN)</a></li>
                            <li><a href="${siteUrl("chemistry/chemical-bonding-allen.html")}">Chemical Bonding Questions (ALLEN)</a></li>
                            <li><a href="${siteUrl("chemistry/organic-chemistry-mcq-allen.html")}">Organic Chemistry MCQs (ALLEN)</a></li>
                            <li><a href="${siteUrl("chemistry/p-block-notes.html")}">p-Block (Notes)</a></li>
                            <li><a href="${siteUrl("chemistry/d-f-block-notes.html")}">d,f-Block (Notes)</a></li>
                            <li><a href="${siteUrl("chemistry/organic-chemistry-notes.html")}">Organic Chemistry (Notes)</a></li>
                        </ul>
                    </details>
                </li>

                <li>
                    <details class="site-dropdown">
                        <summary>Tests</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("tests/physics-mcq.html")}">Physics</a></li>
                            <li><a href="${siteUrl("tests/chemistry-mcq.html")}">Chemistry</a></li>
                            <li><a href="${siteUrl("tests/biology-mcq.html")}">Biology</a></li>
                        </ul>
                    </details>
                </li>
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

// Keep desktop dropdowns inside the visible viewport.
function positionSiteDropdown(dropdown) {
    const menu = dropdown.querySelector('.site-dropdown-menu');
    menu.style.left = '';
    menu.style.right = '';
    if (siteMobileQuery.matches || !dropdown.open) return;
    const anchor = dropdown.getBoundingClientRect();
    const width = menu.getBoundingClientRect().width;
    const viewport = document.documentElement.clientWidth;
    const gutter = 8;
    let left = anchor.left;
    if (left + width > viewport - gutter) left = anchor.right - width;
    left = Math.max(gutter, Math.min(left, viewport - gutter - width));
    const parent = menu.offsetParent;
    if (!parent) return;
    const origin = parent.getBoundingClientRect().left + parent.clientLeft;
    menu.style.left = `${left - origin}px`;
    menu.style.right = 'auto';
}

window.addEventListener('resize', () => {
    siteDropdowns.forEach(positionSiteDropdown);
});

for (const dropdown of siteDropdowns) {
    const summary = dropdown.querySelector("summary");
    summary.setAttribute("aria-expanded", String(dropdown.open));
    const hoverEnabled = (event) =>
        !siteMobileQuery.matches && event.pointerType === "mouse";

    dropdown.addEventListener("pointerenter", (event) => {
        if (!hoverEnabled(event)) return;
        closeSiteDropdowns(dropdown);
        dropdown.open = true;
        positionSiteDropdown(dropdown);
    });

    dropdown.addEventListener("pointerleave", (event) => {
        if (hoverEnabled(event)) dropdown.open = false;
    });

    summary.addEventListener("click", (event) => {
        if (!siteMobileQuery.matches && event.detail > 0 &&
            event.pointerType === "mouse") {
            event.preventDefault();
            closeSiteDropdowns(dropdown);
            dropdown.open = true;
        positionSiteDropdown(dropdown);
        }
    });

    dropdown.addEventListener("toggle", () => {
        summary.setAttribute("aria-expanded", String(dropdown.open));
        if (dropdown.open) {
            closeSiteDropdowns(dropdown);
            positionSiteDropdown(dropdown);
        }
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
    closeSiteDropdowns();
    siteDropdowns.forEach(positionSiteDropdown);
    setSiteMenuOpen(false);
});

siteNavigation.inert = siteMobileQuery.matches;