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
        <nav class="site-nav" aria-label="Main navigation">
            <ul>
                <li>
                    <details class="site-dropdown">
                        <summary>Sanskrit</summary>
                        <ul class="site-dropdown-menu">
                            <li><a href="${siteUrl("sanskrit/vyakarana/vyakarana.html")}">Vyakarana</a></li>
                            <li><a href="${siteUrl("sanskrit/vyakarana/veda.html")}">Veda</a></li>
                            <li><a href="${siteUrl("sanskrit/stories/agastya.html")}">Agastya</a></li>
                            <li><a href="${siteUrl("sanskrit/stories/stories.html")}">Stories</a></li>
                            <li><a href="${siteUrl("sanskrit/bhagvad_gita.html")}">Bhagavad Gita</a></li>
                            <li><a href="${siteUrl("sanskrit/ramayana/ramayana.html")}">Ramayana</a></li>
                            <li><a href="${siteUrl("sanskrit/mahabharata/mahabharata.html")}">Mahabharata</a></li>
                            <li><a href="${siteUrl("sanskrit/shiva_samhita.html")}">Shiva Samhita</a></li>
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
                            <li><a href="${siteUrl("bengali/index.html")}">Stories</a></li>
                        </ul>
                    </details>
                </li>
                <li><a href="${siteUrl("music.html")}">Music</a></li>
            </ul>
        </nav>
    </header>
`;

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