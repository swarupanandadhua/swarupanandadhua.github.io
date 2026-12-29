const topicList = document.getElementById("topic-list");
const topicTitle = document.getElementById("topic-title");
const topicNoteContainer = document.getElementById("topic-note-container");
const filterBar = document.getElementById("filter-bar");
const cardsContainer = document.getElementById("cards");
const itemCount = document.getElementById("item-count");
const menuButton = document.getElementById("menu-button");
const readerMenu = SiteReaderUI.initSidebar(document.getElementById("topic-sidebar"), menuButton);

let topics = [];
let activeIndex = 0;
let activeFilter = "ALL";

function setActiveButton(index) {
    SiteReaderUI.setCurrent(topicList, ".topic-button",
        (button) => Number(button.dataset.index) === index);
}

function createTable(headers, rows) {
    const wrap = document.createElement("div");
    wrap.className = "table-wrap";

    const table = document.createElement("table");
    table.className = "gram-table";

    const thead = document.createElement("thead");
    const trHead = document.createElement("tr");
    headers.forEach((h) => {
        const th = document.createElement("th");
        th.textContent = h;
        trHead.append(th);
    });
    thead.append(trHead);
    table.append(thead);

    const tbody = document.createElement("tbody");
    rows.forEach((row) => {
        const tr = document.createElement("tr");
        row.forEach((cell) => {
            const td = document.createElement("td");
            td.textContent = cell;
            tr.append(td);
        });
        tbody.append(tr);
    });
    table.append(tbody);
    wrap.append(table);
    return wrap;
}

function renderRuleCard(entry) {
    const card = document.createElement("article");
    card.className = "rule-card";

    const sutraEl = document.createElement("p");
    sutraEl.className = "rule-sutra";
    sutraEl.textContent = entry.sutra;
    card.append(sutraEl);

    if (entry.example) {
        const exEl = document.createElement("p");
        exEl.className = "rule-example";
        exEl.textContent = entry.example;
        card.append(exEl);
    }

    if (entry.bengali) {
        const bnEl = document.createElement("div");
        bnEl.className = "rule-bengali";
        bnEl.textContent = entry.bengali;
        card.append(bnEl);
    }

    return card;
}

function renderShabdarupaCard(entry) {
    const card = document.createElement("article");
    card.className = "rule-card";

    const header = document.createElement("div");
    header.className = "card-header";

    const title = document.createElement("h3");
    title.className = "rule-sutra";
    title.textContent = entry.word;

    const badge = document.createElement("span");
    badge.className = "meta-badge";
    badge.textContent = `${entry.type} • ${entry.gender} • অর্থ: ${entry.meaning}`;

    header.append(title, badge);
    card.append(header);

    const rows = Object.entries(entry.forms).map(([vibhakti, vals]) => [vibhakti, ...vals]);
    card.append(createTable(["विभक्तिः", "एकवचनम्", "द्विवचनम्", "बहुवचनम्"], rows));

    return card;
}

function renderDhaturupaCard(entry, lakaraLabels) {
    const card = document.createElement("article");
    card.className = "rule-card";

    const header = document.createElement("div");
    header.className = "card-header";

    const title = document.createElement("h3");
    title.className = "rule-sutra";
    title.textContent = entry.dhatu;

    if (entry.meaning) {
        const badge = document.createElement("span");
        badge.className = "meta-badge";
        badge.textContent = `${entry.pada || "परस्मैपदम्"} • অর্থ: ${entry.meaning}`;
        header.append(title, badge);
    } else {
        header.append(title);
    }
    card.append(header);

    const grid = document.createElement("div");
    grid.className = "lakara-grid";

    Object.entries(entry.lakaras).forEach(([lakaraKey, purushas]) => {
        const box = document.createElement("div");
        box.className = "lakara-box";

        const lTitle = document.createElement("h4");
        lTitle.className = "lakara-title";
        const desc = lakaraLabels && lakaraLabels[lakaraKey] ? ` (${lakaraLabels[lakaraKey]})` : "";
        lTitle.textContent = `${lakaraKey}${desc}`;
        box.append(lTitle);

        const rows = Object.entries(purushas).map(([purusha, vals]) => [purusha, ...vals]);
        box.append(createTable(["पुरुषः", "एक.", "द्वि.", "बहु."], rows));
        grid.append(box);
    });

    card.append(grid);
    return card;
}

function renderTopic(index, selectedItem = "ALL") {
    const topic = topics[index];
    if (!topic) return;

    activeIndex = index;
    activeFilter = selectedItem;
    setActiveButton(index);
    topicTitle.textContent = topic.title;

    topicNoteContainer.replaceChildren();
    if (topic.note) {
        const noteEl = document.createElement("p");
        noteEl.className = "topic-note";
        noteEl.textContent = topic.note;
        topicNoteContainer.append(noteEl);
    }

    const isFilterable = topic.type === "shabdarupa" || topic.type === "dhaturupa";
    filterBar.hidden = !isFilterable;
    filterBar.replaceChildren();

    if (isFilterable) {
        const allBtn = document.createElement("button");
        allBtn.type = "button";
        allBtn.className = `filter-chip${selectedItem === "ALL" ? " active" : ""}`;
        allBtn.textContent = "सभी (All)";
        allBtn.addEventListener("click", () => renderTopic(index, "ALL"));
        filterBar.append(allBtn);

        topic.items.forEach((item) => {
            const label = topic.type === "shabdarupa" ? item.word : item.dhatu;
            const chip = document.createElement("button");
            chip.type = "button";
            chip.className = `filter-chip${selectedItem === label ? " active" : ""}`;
            chip.textContent = label;
            chip.addEventListener("click", () => renderTopic(index, label));
            filterBar.append(chip);
        });
    }

    const filteredItems = selectedItem === "ALL"
        ? topic.items
        : topic.items.filter((item) =>
            (topic.type === "shabdarupa" ? item.word : item.dhatu) === selectedItem
        );

    const fragment = document.createDocumentFragment();
    filteredItems.forEach((entry) => {
        if (topic.type === "shabdarupa") {
            fragment.append(renderShabdarupaCard(entry));
        } else if (topic.type === "dhaturupa") {
            fragment.append(renderDhaturupaCard(entry, topic.lakaraLabels));
        } else {
            fragment.append(renderRuleCard(entry));
        }
    });

    cardsContainer.replaceChildren(fragment);
    itemCount.textContent = `${filteredItems.length} entries`;
}

function buildSidebar() {
    topicList.replaceChildren();
    topics.forEach((topic, index) => {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "topic-button";
        btn.dataset.index = String(index);
        btn.textContent = topic.title;
        btn.addEventListener("click", () => {
            renderTopic(index, "ALL");
            readerMenu.close();
        });
        topicList.append(btn);
    });
}

async function loadData() {
    try {
        const data = await SiteReaderUI.loadJson("vyakarana.json");
        topics = Array.isArray(data) ? data : (data.topics || []);
        if (!topics.length) throw new Error("No topics found in JSON.");
        buildSidebar();
        renderTopic(0, "ALL");
    } catch (err) {
        topicTitle.textContent = "त्रुटिः (Load Error)";
        const msg = document.createElement("div");
        msg.className = "status-msg";
        msg.textContent = `vyakarana.json লোড করা যায়নি: ${err.message}. লোকাল সার্ভারের মাধ্যমে ফাইলটি খুলুন।`;
        cardsContainer.replaceChildren(msg);
    }
}

loadData();
