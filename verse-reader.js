/* Shared renderer: all text and study fields come from versioned JSON. */
window.SiteVerseReader = (() => {
    const node = (tag, className, value) => {
        const element = document.createElement(tag);
        if (className) element.className = className;
        if (value != null) element.textContent = value;
        return element;
    };
    const asText = value => typeof value === 'string' ? value : Array.isArray(value) ? value.join('\n') : '';
    const labels = {
        en: {hindi:'Hindi meaning', bengali:'Bengali meaning', english:'English meaning', gloss:'Word meanings (शब्दार्थ)', source:'Glossary source', variant:'Variant reading'},
        bn: {hindi:'হিন্দি অর্থ', bengali:'বাংলা অর্থ', english:'English meaning', gloss:'শব্দার্থ · Word meanings', source:'শব্দার্থের উৎস', variant:'পাঠান্তর'}
    };
    function external(url, label, className) {
        if (typeof url !== 'string' || !/^https?:\/\//i.test(url)) return null;
        const a = node('a', className, label);
        a.href = url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        return a;
    }
    function wordPairs(value) {
        if (Array.isArray(value)) return value.map(item => {
            if (Array.isArray(item)) return item;
            return [item?.word ?? item?.sanskrit ?? item?.term,
                item?.meaning ?? item?.meaning_bn ?? item?.meaning_hi ?? item?.meaning_en];
        }).filter(([word]) => typeof word === 'string' && word.trim());
        if (value && typeof value === 'object') return Object.entries(value);
        return [];
    }
    function card(entry, options = {}) {
        const heading = entry.kind === 'heading';
        const isVerse = entry.kind === 'verse';
        const lang = options.locale === 'bn' ? labels.bn : labels.en;
        if (heading) {
            const headingNode = node('h4', 'sv-entry-heading', entry.text);
            headingNode.lang = entry.lang || 'sa';
            return headingNode;
        }
        const article = node('article', `sv-verse verse-card sv-${isVerse ? 'verse-entry' : 'text-entry'}`);
        const pairs = wordPairs(entry.word_meanings);
        const meaningKeys = ['meaning_hi', 'meaning_bn', 'meaning_en'];
        if (meaningKeys.some(k => asText(entry[k]).trim()) || pairs.length || asText(entry.word_meanings).trim() && typeof entry.word_meanings === 'string') {
            article.setAttribute('data-verse-with-meaning', '');
        }
        const label = entry.label || entry.heading || (options.showNumber !== false && entry.number != null ? entry.number : '');
        if (label !== '') article.append(node('p', 'sv-entry-label', String(label)));
        const text = node('p', 'sv-original verse-text sanskrit-text', entry.text ?? '');
        text.lang = entry.lang || 'sa';
        article.append(text);
        if (entry.note) article.append(node('p', 'sv-note', entry.note));
        if (entry.iast && options.showIAST !== false) {
            const script = node('details', 'sv-gloss');
            script.append(node('summary', '', 'IAST'), node('p', 'sv-annotation', entry.iast));
            article.append(script);
        }
        const split = asText(entry.sandhi_vicched);
        const anvaya = asText(entry.anvaya);
        const ask = options.ask === 'always' && isVerse || options.ask === 'split' && (split.trim() || anvaya.trim());
        if (split.trim() || anvaya.trim() || ask) {
            const prompt = [
                `Give the word-by-word meaning in Bengali of this Sanskrit verse${options.work ? ' from ' + options.work : ''}.`,
                'For every word in order, give the grammatical form, sandhi split where applicable, and meaning. Then give the literal translation and overall meaning.',
                'Original Sanskrit verse:\n' + entry.text,
                split.trim() && 'Supplied sandhi-vicched:\n' + split,
                anvaya.trim() && 'Supplied anvaya:\n' + anvaya,
                pairs.length && 'Supplied glosses:\n' + pairs.map(pair => pair.join(': ')).join('\n')
            ].filter(Boolean).join('\n\n');
            const block = ask
                ? external('https://chatgpt.com/?q=' + encodeURIComponent(prompt), '', 'sv-study sv-study-link')
                : node('div', 'sv-study');
            if (!split.trim() && !anvaya.trim()) block.append(node('span', 'sv-entry-label', 'Ask ChatGPT for word-by-word meaning'));
            for (const [name, value] of [['Sandhi-vicched', split], ['Anvaya', anvaya]]) {
                if (!value.trim()) continue;
                block.append(node('span', 'sv-entry-label', ask ? name + ' · Ask for word-by-word meaning' : name));
                if (name === 'Sandhi-vicched' && entry.sandhi_preamble) {
                    const p = node('span','sv-annotation',entry.sandhi_preamble); p.lang = 'sa'; block.append(p);
                }
                const p = node('span','sv-annotation',value); p.lang = 'sa'; block.append(p);
            }
            article.append(block);
        }
        if (entry.variant || entry.variants?.length || entry.curated_text_variant) {
            const variation = node('p', 'sv-note sv-annotation', lang.variant + ': ' + asText(entry.variant || entry.variants || entry.curated_text_variant));
            article.append(variation);
        }
        for (const [key, code, title] of [['meaning_hi','hi',lang.hindi],['meaning_bn','bn',entry.bhabarthaLabel || lang.bengali],['meaning_en','en',lang.english]]) {
            const meaning = asText(entry[key]);
            if (!meaning.trim()) continue;
            const section = node('section', 'sv-meaning');
            section.lang = code;
            const body = node('p','sv-annotation',meaning);
            body.setAttribute(`data-${{hi:'hindi',bn:'bengali',en:'english'}[code]}-meaning`,'');
            section.append(node('p', 'sv-entry-label', title), body);
            article.append(section);
        }
        if (pairs.length || typeof entry.word_meanings === 'string' && entry.word_meanings.trim()) {
            const details = node('details', 'sv-gloss');
            details.setAttribute('data-word-meanings','');
            if (options.openGloss) details.open = true;
            details.append(node('summary', '', lang.gloss));
            if (pairs.length) {
                const list = node('dl', 'sv-word-list');
                for (const [word, meaning] of pairs) {
                    const term = node('dt','',word); term.lang = 'sa';
                    list.append(term, node('dd','',meaning ?? ''));
                }
                details.append(list);
            } else details.append(node('p', 'sv-annotation', entry.word_meanings));
            const source = !options.hideSources && external(entry.word_meanings_source, lang.source, 'sv-source');
            if (source) details.append(source);
            article.append(details);
        }
        if (Array.isArray(entry.symbolNotes) && entry.symbolNotes.length) {
            const list = node('ul','sv-symbols');
            for (const item of entry.symbolNotes) list.append(node('li','',`${item.symbol} — ${item.meaning}`));
            article.append(list);
        }
        if (entry.philosophical) {
            const section = node('section','sv-meaning');
            if (entry.philosophicalTitle) section.append(node('p','sv-entry-label',entry.philosophicalTitle));
            section.append(node('p','sv-annotation',entry.philosophical));
            article.append(section);
        }
        const source = !options.hideSources && external(entry.source_url || entry.reference_url, options.locale === 'bn' ? 'পাঠের উৎস' : 'Text source', 'sv-source');
        if (source) article.append(source);
        return article;
    }
    const validGroup = g => g && typeof g.id === 'string' && typeof g.title === 'string' && Array.isArray(g.entries) &&
        g.entries.every(e => e && typeof e.text === 'string' && typeof e.kind === 'string');
    const validText = d => d?.version === 1 && Array.isArray(d.groups) && d.groups.length > 0 && d.groups.every(validGroup);
    const queryText = e => [e.text,e.number,e.note,e.iast,e.meaning_hi,e.meaning_bn,e.meaning_en,e.sandhi_vicched,e.anvaya,
        ...wordPairs(e.word_meanings).flat()].join(' ').normalize('NFC').toLocaleLowerCase();

    function mount(root) {
        const sidebar = document.getElementById('chapter-sidebar');
        const menu = SiteReaderUI.initSidebar(sidebar, document.getElementById('menu-button'));
        const nav = sidebar.querySelector('[data-books]');
        const body = root.querySelector('[data-entries]');
        const title = root.querySelector('[data-title]');
        const subtitle = root.querySelector('[data-subtitle]');
        const count = root.querySelector('[data-count]');
        const search = root.querySelector('[data-search]');
        const prev = root.querySelector('[data-prev]'), next = root.querySelector('[data-next]');
        const configs = new Map();
        const cache = new Map();
        let active = null, ticket = 0;
        const setPosition = (book, id) => {
            const hash = '#' + new URLSearchParams({book, group:id});
            if (location.hash !== hash) history.pushState(null, '', hash);
        };
        const bounds = () => {
            const bookIds = [...configs.keys()];
            const i = active ? bookIds.indexOf(active.book.id) : -1;
            prev.disabled = !active || active.index === 0 && i === 0;
            next.disabled = !active || active.index === active.data.groups.length - 1 && i === bookIds.length - 1;
        };
        function render() {
            if (!active) return;
            const {book, group, data} = active;
            const q = search.value.trim().normalize('NFC').toLocaleLowerCase();
            const entries = q ? group.entries.filter(e => queryText(e).includes(q)) : group.entries;
            const fragment = document.createDocumentFragment();
            if (!q) {
                const source = external(group.source_url || data.source_url, 'Section source', 'sv-source');
                if (source) fragment.append(source);
                if (group.source_note) fragment.append(node('p','sv-note',group.source_note));
                if (group.source_license) fragment.append(node('p','sv-note',group.source_license));
                for (const [lang,key,label] of [['hi','overall_meaning_hi','समग्र भावार्थ'],['bn','overall_meaning_bn','সারার্থ'],['en','overall_meaning_en','Section meaning']]) {
                    if (!group[key]) continue;
                    const note = node('div','sv-meaning');
                    note.lang = lang;
                    note.append(node('p','sv-entry-label',label),node('p','sv-annotation',group[key]));
                    fragment.append(note);
                }
                if (group.note) fragment.append(node('p','sv-note',group.note));
            }
            for (const e of entries) fragment.append(card(e,{work:book.name || book.label, ask: book.ask || root.dataset.ask, showNumber: book.number !== false}));
            body.replaceChildren(fragment);
            if (!entries.length) SiteReaderUI.renderStatus(body, q ? 'No matching text in this section.' : 'Text not available for this section.');
            const verses = entries.filter(e => e.kind === 'verse').length;
            count.textContent = verses ? `${verses.toLocaleString()} ${verses === 1 ? 'verse' : 'verses'}` : '';
        }
        async function open(book, id, {changeURL = false, focus = false, last = false} = {}) {
            const request = ++ticket;
            active = null; bounds(); search.disabled = true; search.value = ''; count.textContent = '';
            title.textContent = book.label; subtitle.textContent = '';
            SiteReaderUI.renderStatus(body, 'Loading text…');
            try {
                if (!cache.has(book.id)) cache.set(book.id, SiteReaderUI.loadJson(book.file,validText).catch(error => {cache.delete(book.id); throw error;}));
                const data = await cache.get(book.id);
                if (request !== ticket) return;
                const index = last ? data.groups.length - 1 : Math.max(0, data.groups.findIndex(g => g.id === id));
                const group = data.groups[index];
                active = {book, data, group, index};
                const config = configs.get(book.id);
                if (!config.list.firstChild) {
                    for (const g of data.groups) {
                        const b = node('button','sv-chapter-button',g.title);
                        b.type = 'button'; b.lang = 'sa'; b.dataset.group = g.id;
                        b.addEventListener('click', () => open(book,g.id,{changeURL:true, focus:true}));
                        config.list.append(b);
                    }
                }
                config.details.open = true;
                SiteReaderUI.setCurrent(nav,'.sv-chapter-button', b => config.list.contains(b) && b.dataset.group === group.id);
                title.textContent = group.title;
                subtitle.textContent = book.label !== group.title ? book.label : '';
                search.disabled = false;
                if (changeURL) setPosition(book.id, group.id);
                render(); bounds();
                if (focus) {
                    menu.close(); title.focus({preventScroll:true}); window.scrollTo({top:0,behavior:'instant'});
                }
            } catch (error) {
                if (request !== ticket) return;
                SiteReaderUI.renderStatus(body, location.protocol === 'file:' ? 'Chrome cannot fetch these JSON files from a file:// page. Open this site through a local HTTP server or GitHub Pages.' : error.message, {error:true});
            }
        }
        function navigate(delta) {
            if (!active) return;
            const {book, data, index} = active;
            const id = data.groups[index + delta]?.id;
            if (id) { open(book,id,{changeURL:true, focus:true}); return; }
            const ids = [...configs.keys()];
            const adjacent = configs.get(ids[ids.indexOf(book.id) + delta])?.book;
            if (adjacent) open(adjacent,null,{changeURL:true, focus:true,last:delta < 0});
        }
        function fromHash() {
            const params = new URLSearchParams(location.hash.slice(1));
            const config = configs.get(params.get('book')) || configs.values().next().value;
            if (config) open(config.book,params.get('group'));
        }
        search.addEventListener('input',render);
        prev.addEventListener('click',()=>navigate(-1));
        next.addEventListener('click',()=>navigate(1));
        window.addEventListener('hashchange',fromHash);
        SiteReaderUI.loadJson(root.dataset.verseReader, d => Array.isArray(d?.books) && d.books.length > 0).then(data => {
            for (const book of data.books) {
                const details = node('details','sv-book');
                const summary = node('summary','sv-book-label',book.label);
                summary.lang = 'sa';
                const list = node('div','sv-chapter-list');
                details.append(summary,list); nav.append(details);
                configs.set(book.id,{book,details,list});
                summary.addEventListener('click', event => {
                    if (details.open || list.firstChild) return;
                    event.preventDefault();
                    details.open = true;
                    open(book,null,{changeURL:true});
                });
            }
            if (data.note) {
                const intro = root.querySelector('[data-reader-note]');
                intro.textContent = data.note; intro.hidden = false;
            }
            fromHash();
        }).catch(error => SiteReaderUI.renderStatus(body, location.protocol==='file:' ? 'Open the site through a local HTTP server or GitHub Pages so Chrome can load the JSON.' : error.message, {error:true}));
    }
    return {card, validText, mount};
})();
const verseReaderMount = document.querySelector('[data-verse-reader]');
if (verseReaderMount) SiteVerseReader.mount(verseReaderMount);
