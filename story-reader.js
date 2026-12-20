(() => {
  'use strict';
  const { dataset } = document.currentScript;
  const dataPath = dataset.source;
  const isChapterBook = dataset.format === 'chapters';
  const item = isChapterBook ? 'chapter' : 'story';
  const plural = isChapterBook ? 'chapters' : 'stories';
  const ui = window.SiteReaderUI;
  const list = document.getElementById('chapter-list');
  const title = document.getElementById('chapter-title');
  const paragraphs = document.getElementById('paragraphs');
  const count = document.getElementById('para-count');

  function status(message, error = false) {
    if (ui) ui.renderStatus(paragraphs, message, { error });
    else paragraphs.textContent = message;
    count.textContent = '';
  }

  if (!ui) {
    status('Unable to load the shared reader.', true);
    return;
  }

  const menu = ui.initSidebar(document.getElementById('chapter-sidebar'),
    document.getElementById('menu-button'));

  // Keep existing JSON formats; normalize only at the rendering boundary.
  function entriesFrom(data) {
    if (isChapterBook) return data?.chapters;
    return Array.isArray(data) ? data : data?.stories;
  }

  function label(entry, index) {
    const code = String((isChapterBook ? entry?.chapter : null) ?? index + 1).padStart(2, '0');
    if (!isChapterBook) return `${code}. ${entry?.name || `कथा ${code}`}`;
    const { sanskrit, bengali } = entry?.title || {};
    const name = sanskrit && bengali ? `${sanskrit} (${bengali})` : sanskrit || bengali || `अध्याय ${code}`;
    return `${code}. ${name}`;
  }

  function paragraphCard(paragraph) {
    const texts = isChapterBook ? paragraph?.versions : paragraph;
    const card = document.createElement('article');
    card.className = 'para-card';

    const sanskrit = document.createElement('p');
    sanskrit.className = 'para-sanskrit';
    sanskrit.lang = 'sa';
    sanskrit.textContent = String(texts?.sanskrit ?? '');
    card.append(sanskrit);

    const bengali = String(texts?.bengali ?? '');
    if (bengali) {
      const block = document.createElement('div');
      block.className = 'para-bengali';
      const caption = document.createElement('p');
      caption.className = 'para-bengali-label';
      caption.textContent = 'Bengali';
      const translation = document.createElement('p');
      translation.className = 'para-bengali-text';
      translation.lang = 'bn';
      translation.textContent = bengali;
      block.append(caption, translation);
      card.append(block);
    }
    return card;
  }

  function show(entry, index) {
    if (!entry) {
      status(`${item[0].toUpperCase() + item.slice(1)} not found.`, true);
      return;
    }
    ui.setCurrent(list, '.chapter-button', button => Number(button.dataset.index) === index);
    title.textContent = label(entry, index);
    const entries = Array.isArray(entry.paragraphs) ? entry.paragraphs : [];
    if (entries.length === 0) {
      status(`No paragraphs available for this ${item} yet.`);
      return;
    }
    const fragment = document.createDocumentFragment();
    entries.forEach(paragraph => fragment.append(paragraphCard(paragraph)));
    paragraphs.replaceChildren(fragment);
    count.textContent = `${entries.length} paragraphs`;
  }

  async function init() {
    try {
      const data = await ui.loadJson(dataPath, value => Array.isArray(entriesFrom(value)));
      const entries = entriesFrom(data);
      const fragment = document.createDocumentFragment();
      entries.forEach((entry, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'chapter-button';
        button.dataset.index = String(index);
        button.textContent = label(entry, index);
        button.addEventListener('click', () => {
          show(entry, index);
          menu.close();
        });
        fragment.append(button);
      });
      list.replaceChildren(fragment);
      if (entries.length) show(entries[0], 0);
      else status(`No ${plural} found.`);
    } catch (error) {
      console.error(error);
      const hint = location.protocol === 'file:'
        ? ' (Opening via file:// may block fetch()—serve over http://localhost.)'
        : '';
      status(`Unable to load ${dataPath}.${hint}`, true);
    }
  }
  init();
})();
