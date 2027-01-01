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
  let readingEntries = [], currentIndex = -1;
  const pagination = document.createElement('nav');
  pagination.className = 'story-pagination';
  pagination.setAttribute('aria-label','Previous and next reading');
  pagination.hidden = true;
  const previous = document.createElement('a'), next = document.createElement('a');
  previous.textContent = '‹ Previous'; next.textContent = 'Next ›';
  pagination.append(previous,next);
  paragraphs.after(pagination);
  title.tabIndex = -1;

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

  function entryKey(entry, index) {
    return String((isChapterBook ? entry?.chapter : entry?.id) ?? index + 1);
  }

  function hashFor(index) {
    return '#' + new URLSearchParams({[item]:entryKey(readingEntries[index],index)});
  }

  function indexFromHash() {
    const key = new URLSearchParams(location.hash.slice(1)).get(item);
    const index = key === null ? -1 : readingEntries.findIndex((entry,i)=>entryKey(entry,i)===key);
    return index >= 0 ? index : 0;
  }

  function adjacent(index, direction) {
    // Empty placeholders remain selectable in the original chapter list,
    // but reading-to-reading navigation only links to available paragraphs.
    for (let i=index+direction; i>=0 && i<readingEntries.length; i+=direction) {
      if (readingEntries[i]?.paragraphs?.length) return i;
    }
    return -1;
  }

  function pageLink(link,index) {
    if (index < 0) {
      link.removeAttribute('href');
      link.setAttribute('aria-disabled','true');
      delete link.dataset.index;
    } else {
      link.href=hashFor(index);
      link.removeAttribute('aria-disabled');
      link.dataset.index=String(index);
    }
  }

  function updatePagination(index) {
    const before=adjacent(index,-1),after=adjacent(index,1);
    pageLink(previous,before);pageLink(next,after);
    pagination.hidden=before<0 && after<0;
  }

  function openIndex(index,{update=false,focus=false}={}) {
    if (!readingEntries[index]) return;
    if (update && location.hash!==hashFor(index)) {
      try { history.pushState(null,'',hashFor(index)); } catch (_) { location.hash=hashFor(index); }
    }
    if (currentIndex!==index) {
      currentIndex=index;
      show(readingEntries[index],index);
    }
    if (focus) {
      menu.close();
      window.scrollTo({top:0,behavior:'instant'});
      title.focus({preventScroll:true});
    }
  }

  for(const link of [previous,next]){
    link.addEventListener('click',event=>{
      if (!link.hasAttribute('href')) {event.preventDefault();return;}
      if (event.metaKey||event.ctrlKey||event.shiftKey||event.altKey) return;
      event.preventDefault();
      openIndex(Number(link.dataset.index),{update:true,focus:true});
    });
  }
  const resolveHash=()=>openIndex(indexFromHash());
  window.addEventListener('popstate',resolveHash);
  window.addEventListener('hashchange',resolveHash);

  function show(entry, index) {
    if (!entry) {
      status(`${item[0].toUpperCase() + item.slice(1)} not found.`, true);
      return;
    }
    ui.setCurrent(list, '.chapter-button', button => Number(button.dataset.index) === index);
    title.textContent = label(entry, index);
    updatePagination(index);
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
      const entries = readingEntries = entriesFrom(data);
      const fragment = document.createDocumentFragment();
      entries.forEach((entry, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'chapter-button';
        button.dataset.index = String(index);
        button.textContent = label(entry, index);
        button.addEventListener('click', () => openIndex(index,{update:true,focus:true}));
        fragment.append(button);
      });
      list.replaceChildren(fragment);
      if (entries.length) resolveHash();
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
