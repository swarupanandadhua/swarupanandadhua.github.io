const parvaList = document.getElementById("parva-list");
        const chapterTitle = document.getElementById("chapter-title");
        const versesContainer = document.getElementById("verses");
        const verseCount = document.getElementById("verse-count");
        const menuButton = document.getElementById("menu-button");
        const readerMenu = window.SiteReaderUI?.initSidebar(document.getElementById("chapter-sidebar"), menuButton);
        let books = [];

        function textElement(tag, text, className, lang) {
            const element = document.createElement(tag);
            element.textContent = text ?? "";
            if (className) element.className = className;
            if (lang) element.lang = lang;
            return element;
        }

        function showStatus(message, error = false) {
            versesContainer.replaceChildren(textElement("p", message, error ? "status error" : "status"));
            verseCount.textContent = "";
        }

        function makeParagraphCard(paragraph) {
            const card = document.createElement("article");
            card.className = "verse-card";
            card.append(textElement("p", paragraph.sanskrit, "verse-text", "sa"));
            const translation = document.createElement("div");
            translation.className = "sandhi-vichched";
            translation.append(textElement("p", "বাংলা", "sandhi-title", "bn"));
            translation.append(textElement("p", paragraph.bengali, "verse-text bengali-text", "bn"));
            card.append(translation);
            return card;
        }

        function bilingualTitle(name) {
            const title = document.createElement("span");
            title.append(textElement("span", name.sanskrit, "", "sa"),
                textElement("span", name.bengali, "episode-bengali", "bn"));
            return title;
        }

        function expandBook(index) {
            parvaList.querySelectorAll(".parva-group").forEach((group, i) => {
                const expanded = i === index;
                group.classList.toggle("is-expanded", expanded);
                group.querySelector(".parva-button").setAttribute("aria-expanded", String(expanded));
            });
        }

        function showParva(bookIndex, chapterIndex) {
            const book = books[bookIndex];
            const parva = book.parvas[chapterIndex];
            expandBook(bookIndex);
            document.getElementById("book-sanskrit").textContent = book.book_name.sanskrit;
            document.getElementById("book-bengali").textContent = book.book_name.bengali;
            chapterTitle.replaceChildren(bilingualTitle(parva.parva_name));
            parvaList.querySelectorAll(".adhyaya-button").forEach(button => {
                if (+button.dataset.book === bookIndex && +button.dataset.chapter === chapterIndex)
                    button.setAttribute("aria-current", "page");
                else button.removeAttribute("aria-current");
            });
            if (!parva.paragraphs.length) { showStatus("No paragraphs found in this chapter."); return; }
            const fragment = document.createDocumentFragment();
            parva.paragraphs.forEach(paragraph => fragment.append(makeParagraphCard(paragraph)));
            versesContainer.replaceChildren(fragment);
            verseCount.textContent = `${parva.paragraphs.length} paragraphs`;
        }

        function buildSidebar() {
            parvaList.replaceChildren();
            books.forEach((book, bi) => {
                const group = document.createElement("section");
                group.className = "parva-group";
                const toggle = document.createElement("button");
                toggle.className = "parva-button";
                toggle.type = "button";
                toggle.setAttribute("aria-expanded", "false");
                toggle.setAttribute("aria-controls", `book-chapters-${bi}`);
                const chevron = textElement("span", "›", "chevron");
                chevron.setAttribute("aria-hidden", "true");
                toggle.append(bilingualTitle(book.book_name), chevron);
                const chapters = document.createElement("div");
                chapters.className = "adhyaya-list";
                chapters.id = `book-chapters-${bi}`;
                toggle.addEventListener("click", () => expandBook(group.classList.contains("is-expanded") ? -1 : bi));
                book.parvas.forEach((parva, ci) => {
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = "adhyaya-button";
                    button.dataset.book = bi;
                    button.dataset.chapter = ci;
                    button.append(bilingualTitle(parva.parva_name));
                    button.addEventListener("click", () => {
                        showParva(bi, ci);
                        readerMenu?.close();
                        window.scrollTo(0, 0);
                    });
                    chapters.append(button);
                });
                if (!book.parvas.length) chapters.append(textElement("p", "No chapters available.", "sidebar-intro"));
                group.append(toggle, chapters);
                parvaList.append(group);
            });
        }

        function validName(value) {
            return typeof value?.sanskrit === "string" && typeof value?.bengali === "string";
        }
        function validBook(value) {
            return validName(value?.book_name) && Array.isArray(value.parvas) && value.parvas.every(p =>
                validName(p?.parva_name) && Array.isArray(p.paragraphs) && p.paragraphs.every(validName));
        }
        function normalize(value) {
            if (validBook(value)) return [value];
            const list = Array.isArray(value) ? value : value?.books;
            if (!Array.isArray(list) || !list.every(validBook)) throw new Error("Invalid story JSON structure");
            return list;
        }
        function validLibrary(value) {
            try { normalize(value); return true; } catch { return false; }
        }
        async function init() {
            try {
                let data;
                if (validLibrary(window.BENGALI_STORIES_DATA)) data = window.BENGALI_STORIES_DATA;
                else if (validLibrary(window.MONER_DOSOR_DATA)) data = window.MONER_DOSOR_DATA;
                else if (window.SiteReaderUI?.loadJson) data = await SiteReaderUI.loadJson("bengali_stories.json", validLibrary);
                else {
                    const response = await fetch("bengali_stories.json");
                    if (!response.ok) throw new Error(`HTTP ${response.status}`);
                    data = await response.json();
                }
                books = normalize(data);
                buildSidebar();
                const first = books.findIndex(book => book.parvas.length);
                if (first >= 0) showParva(first, 0);
                else { chapterTitle.textContent = "No chapters available"; showStatus("No chapters available."); }
            } catch (error) {
                console.error(error);
                chapterTitle.textContent = "Unable to load stories";
                showStatus("Check that bengali_stories.json is beside this HTML file." +
                    (location.protocol === "file:" ? " Open the website through a local HTTP server instead of file://." : ""), true);
            }
        }
        init();
