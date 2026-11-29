const siteRoot = new URL(".", document.currentScript.src);
const siteUrl = (path) => new URL(path, siteRoot).href;
const headerMount = document.querySelector("[data-site-header]");
const biologyChapters = [
    { number: 1, title: "The Living World", file: "the_living_world.html" },
    { number: 2, title: "Biological Classification", file: "biological_classification.html" },
    { number: 3, title: "Plant Kingdom", file: "plant_kingdom.html" },
    { number: 4, title: "Animal Kingdom", file: "animal_kingdom.html" },
    { number: 5, title: "Morphology of Flowering Plants", file: "morphology_of_flowering_plants.html" },
    { number: 6, title: "Anatomy of Flowering Plants", file: "anatomy_of_flowering_plants.html" },
    { number: 7, title: "Structural Organisation in Animals", file: "structural_organisation_in_animals.html" },
    { number: 8, title: "Cell: The Unit of Life", file: "cell_the_unit_of_life.html" },
    { number: 9, title: "Biomolecules", file: "biomolecules.html" },
    { number: 10, title: "Cell Cycle and Cell Division", file: "cell_cycle_and_cell_division.html" },
    { number: 11, title: "Photosynthesis in Higher Plants", file: "photosynthesis_in_higher_plants.html" },
    { number: 12, title: "Respiration in Plants", file: "respiration_in_plants.html" },
    { number: 13, title: "Plant Growth and Development", file: "plant_growth_and_development.html" },
    { number: 14, title: "Breathing and Exchange of Gases", file: "breathing_and_exchange_of_gases.html" },
    { number: 15, title: "Body Fluids and Circulation", file: "body_fluids_and_circulation.html" },
    { number: 16, title: "Excretory Products and their Elimination", file: "excretion.html" },
    { number: 17, title: "Locomotion and Movement", file: "locomotion_and_movement.html" },
    { number: 18, title: "Neural Control and Coordination", file: "neural_control_and_coordination.html" },
    { number: 19, title: "Chemical Coordination and Integration", file: "chemical_coordination_and_integration.html" },
    { number: 20, title: "Sexual Reproduction in Flowering Plants", file: "sexual_reproduction_in_flowering_plants.html" },
    { number: 21, title: "Human Reproduction", file: "human_reproduction.html" },
    { number: 22, title: "Reproductive Health", file: "reproductive_health.html" },
    { number: 23, title: "Principles of Inheritance and Variation", file: "principles_of_inheritance_and_variation.html" },
    { number: 24, title: "Molecular Basis of Inheritance", file: "molecular_basis_of_inheritance.html" },
    { number: 25, title: "Evolution", file: "evolution.html" },
    { number: 26, title: "Human Health and Disease", file: "human_health_and_disease.html" },
    { number: 27, title: "Microbes in Human Welfare", file: "microbes_in_human_welfare.html" },
    { number: 28, title: "Biotechnology: Principles and Processes", file: "biotechnology_principles_and_processes.html" },
    { number: 29, title: "Biotechnology and its Applications", file: "biotech_applications.html" },
    { number: 30, title: "Organisms and Populations", file: "organisms_and_populations.html" },
    { number: 31, title: "Ecosystem", file: "ecosystem.html" },
    { number: 32, title: "Biodiversity and Conservation", file: "biodiversity_conservation.html" }
];
const biologyLinks = biologyChapters
    .map(({ number, title, file }) => `<li><a href="${siteUrl(`biology/${file}`)}">${number}. ${title}</a></li>`)
    .join("");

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
                            <li><a href="${siteUrl("sanskrit/shiva_samhita.html")}">Shiva Samhita</a></li>
                            <li><a href="${siteUrl("sanskrit/bhagvad_gita.html")}">Bhagavad Gita</a></li>
                        </ul>
                    </details>
                </li>
                <li>
                    <details class="site-dropdown">
                        <summary>Biology</summary>
                        <ul class="site-dropdown-menu">${biologyLinks}</ul>
                    </details>
                </li>
                <li><a href="${siteUrl("books.html")}">Books</a></li>
                <li><a href="${siteUrl("index.html#videos")}">Videos</a></li>
                <li><a href="${siteUrl("music.html")}">Music</a></li>
                <li><a href="${siteUrl("index.html#blog")}">Blog</a></li>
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
