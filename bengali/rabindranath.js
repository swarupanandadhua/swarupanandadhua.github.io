"use strict";
(() => {
  const $ = id => document.getElementById(id);
  const base = 'tagore-data/';
  const bn = new Intl.NumberFormat('bn-BD');
  const pageSize = 36;
  const sidebar = SiteReaderUI.initSidebar($('chapter-sidebar'), $('menu-button'));
  const chapterLink = (id, n = 0) => '#পাঠ='+id+(n ? '&অংশ='+(n+1) : '');
  const collator = new Intl.Collator('bn', { numeric:true });
  const groups = new Map(), groupOf = new Map(), groupTabs = new Map();
  const navLinks = new Map();
  let chapterIndex = {}, currentId = null, currentPart = 0, currentGroup = null;
  const highlights = ['নৈবেদ্য', 'চৈতালি', 'গীতাঞ্জলি (১৯১৩)', 'গোরা', 'গীতাঞ্জলি', 'গল্পগুচ্ছ', 'শেষের কবিতা'];
  const wikiOnly = new URLSearchParams(location.search).get('উৎস') === 'উইকিসংকলন';
  let books = [], result = [], index = new Map(), naivedya = [], page = 0, active = null, part = 0, ticket = 0;
  const create = (tag, value, css) => {
    const e = document.createElement(tag);
    if (value) e.textContent = value;
    if (css) e.className = css;
    return e;
  };
  const normalize = s => String(s || '').normalize('NFC').replace(/[\u200c\u200d]/g,'').replace(/য়/g,'য়').replace(/ড়/g,'ড়').replace(/ঢ়/g,'ঢ়').toLocaleLowerCase('bn');
  const orderedGenres = ['কবিতা','ছোটগল্প','উপন্যাস','নাটক','গান','প্রবন্ধ','চিঠিপত্র','ভ্রমণকাহিনি','আত্মকথা','অন্যান্য'];
  async function json(url) {
    const r = await fetch(url);
    if (!r.ok) throw Error('পাঠ পাওয়া যায়নি।');
    return r.json();
  }
  function makeGroups() {
    for (const item of books) {
      const key = item.collection ? 'collection:'+item.collection : 'work:'+item.id;
      if (!groups.has(key)) groups.set(key, {key, title:item.collection || item.title, items:[]});
      groups.get(key).items.push(item);
      groupOf.set(item.id,key);
    }
    // Show the complete editions first, while keeping the earlier separate texts accessible.
    for (const id of ['w-chaitali', 'w-gitanjali1913']) {
      const group = groups.get(groupOf.get(id));
      if (group) group.canonical = index.get(id);
    }
  }
  function makeChapter(item, label, n = 0) {
    const link = create('a', label, 'sv-chapter-button');
    link.href = chapterLink(item.id,n);
    const key = item.id+':'+n;
    navLinks.set(key,link);
    if (currentId === item.id && currentPart === n) link.setAttribute('aria-current','page');
    return link;
  }
  function addParts(container,item) {
    const parts = chapterIndex[item.id];
    if (!parts) {
      container.append(makeChapter(item,'মূল পাঠ'));
      return;
    }
    parts.forEach((title,n) => container.append(makeChapter(item,title || 'অংশ '+bn.format(n+1),n)));
  }
  function addCollectionItems(container, items) {
    for (const item of items) {
      if (chapterIndex[item.id]) {
        const child = create('details', '', 'tagore-subsections');
        child.append(create('summary',item.title,'sv-chapter-button'));
        const list = create('div','','sv-chapter-list');
        addParts(list,item);
        child.append(list);
        container.append(child);
      } else {
        container.append(makeChapter(item,item.title));
      }
    }
  }
  function populateGroup(group, list) {
    if (list.childElementCount) return;
    if (group.canonical) {
      addParts(list,group.canonical);
      const older = group.items.filter(item => item.id !== group.canonical.id);
      if (older.length) {
        const alt = create('details','','tagore-subsections');
        const readings = create('div','','sv-chapter-list');
        alt.append(create('summary','অন্য পাঠ','sv-chapter-button'),readings);
        addCollectionItems(readings,older);
        list.append(alt);
      }
    } else if (group.key.startsWith('work:')) {
      addParts(list,group.items[0]);
    } else {
      addCollectionItems(list,group.items);
    }
  }
  function renderBookNav() {
    const nav = $('book-list');
    const open = new Set([...groupTabs].filter(([,d])=>d.open).map(([id])=>id));
    const query = normalize($('book-query').value.trim()).split(/\s+/).filter(Boolean);
    const available = [...groups.values()].filter(group =>
      (!wikiOnly || group.items.some(item=>item.wiki)) &&
      query.every(word=>normalize(group.title).includes(word)));
    const order = title => highlights.includes(title) ? highlights.indexOf(title) : highlights.length;
    available.sort((a,b)=>order(a.title)-order(b.title) || collator.compare(a.title,b.title));
    $('books-status').textContent = available.length ? '' : 'এই নামে কোনো গ্রন্থ পাওয়া যায়নি।';
    if (currentGroup && !available.some(g=>g.key===currentGroup)) {
      // An existing deep link still has context even if a title filter hides its book.
      available.unshift(groups.get(currentGroup));
    }
    groupTabs.clear();
    navLinks.clear();
    const result = document.createDocumentFragment();
    for (const group of available) {
      const details = create('details','','sv-book');
      const summary = create('summary',group.title,'sv-book-label');
      const list = create('div','','sv-chapter-list');
      details.append(summary,list);
      groupTabs.set(group.key,details);
      details.addEventListener('toggle',()=>{ if (details.open) populateGroup(group,list); });
      if (open.has(group.key)) {
        populateGroup(group,list);
        details.open = true;
      }
      result.append(details);
    }
    nav.replaceChildren(result);
    if (currentId) markBook(currentId,currentPart,false);
  }
  function markBook(id, n, reveal) {
    const before = currentId, beforePart = currentPart, previousGroup = currentGroup;
    navLinks.get(before+':'+beforePart)?.removeAttribute('aria-current');
    groupTabs.get(previousGroup)?.removeAttribute('data-current');
    currentId = id; currentPart = n;
    currentGroup = groupOf.get(id) || null;
    if (!currentGroup) return;
    if (!groupTabs.has(currentGroup)) {
      if (reveal) { renderBookNav(); if (groupTabs.has(currentGroup)) markBook(id,n,true); }
      return;
    }
    const book = groupTabs.get(currentGroup);
    book.setAttribute('data-current','');
    populateGroup(groups.get(currentGroup),book.lastElementChild);
    const link = navLinks.get(id+':'+n);
    link?.setAttribute('aria-current','page');
    // Don't reopen a title that the reader manually collapsed while just typing a filter.
    if (!reveal && !book.open) return;
    book.open = true;
    for (let p = link?.parentElement; p && p !== book; p=p.parentElement) {
      if (p.tagName==='DETAILS') p.open = true;
    }
    if (reveal && link && !$('chapter-sidebar').inert) {
      const pane = $('chapter-sidebar');
      const navBounds = pane.getBoundingClientRect(), linkBounds = link.getBoundingClientRect();
      if (linkBounds.top < navBounds.top || linkBounds.bottom > navBounds.bottom) {
        pane.scrollTop += linkBounds.top - navBounds.top - 12;
      }
    }
  }
  function fillSelect(select, values, label, current) {
    select.replaceChildren(new Option(label,''));
    for (const v of values) select.add(new Option(v,v));
    select.value = values.includes(current) ? current : '';
  }
  function options() {
    const scope = $('genre').value;
    const available = [...new Set(books.filter(b => (!wikiOnly || b.wiki) && (!scope || b.genre === scope)).map(b=>b.collection).filter(Boolean))].sort((a,b)=>a.localeCompare(b,'bn'));
    fillSelect($('collection'), available, 'সব গ্রন্থ', $('collection').value);
    $('collection-wrap').hidden = available.length === 0;
  }
  function filter() {
    const q = normalize($('query').value.trim());
    const terms = q.split(/\s+/).filter(Boolean);
    const g = $('genre').value, c = $('collection').value;
    result = books.filter(b => (!wikiOnly || b.wiki) && (!g || g===b.genre) && (!c || c===b.collection) && terms.every(term=>b.search.includes(term)));
    page = 0; showResults();
  }
  function showResults() {
    const nodes = document.createDocumentFragment();
    for (const item of result.slice(page*pageSize,(page+1)*pageSize)) {
      const li = create('li'), a = create('a',item.title,'work-card');
      a.href = chapterLink(item.id);
      a.append(create('span',[item.genre,item.collection,item.wiki ? 'উইকিসংকলন' : ''].filter(Boolean).join(' · '),'work-meta'));
      li.append(a); nodes.append(li);
    }
    $('works').replaceChildren(nodes);
    $('results-count').textContent = result.length ? bn.format(result.length)+'টি রচনা' : 'কোনো রচনা পাওয়া যায়নি। অন্য নামে খুঁজে দেখুন।';
    const pages = Math.ceil(result.length/pageSize);
    $('paging').hidden = pages <= 1;
    $('page-number').textContent = bn.format(page+1)+' / '+bn.format(pages);
    $('previous').disabled = page===0;
    $('next').disabled = page>=pages-1;
  }
  function stepPage(n) {
    page += n; showResults();
    $('results-count').scrollIntoView({block:'start'});
  }
  function renderPart(focus) {
    if (!active) return;
    const p = active.sections[part];
    const elements = [];
    if (p.title && p.title !== active.title && p.text.split('\n',1)[0].trim() !== p.title) elements.push(create('h2',p.title));
    elements.push(create('div',p.text,'passage'));
    const sectionSource = safeSource(p.source, 'উইকিসংকলনে এই অংশ');
    if (sectionSource) {
      const sectionNote = create('p', '', 'status');
      sectionNote.append(sectionSource);
      elements.push(sectionNote);
    }
    $('work-text').replaceChildren(...elements);
    $('chapters').value = part;
    $('chapter-previous').disabled = part===0;
    $('chapter-next').disabled = part===active.sections.length-1;
    $('bottom-nav').hidden = $('chapter-next').disabled;
    if (focus) {
      $('work-title').focus({preventScroll:true}); window.scrollTo({top:0, behavior:'instant'});
    }
  }
  function openPart(n) {
    if (active && n >= 0 && n < active.sections.length) {
      location.hash = chapterLink(active.id,n);
    }
  }
  function safeSource(source,label='মূল উৎস') {
    if (!source || !/^https:\/\//.test(source)) return null;
    const a = create('a',label);
    a.href = source; a.rel = 'noopener noreferrer'; a.target = '_blank'; return a;
  }
  async function sync() {
    const token = ++ticket;
    const params = new URLSearchParams(location.hash.slice(1));
    const id = params.get('পাঠ');
    const item = index.get(id);
    if (!item) {
      markBook(null,0,false);
      $('reader').hidden = true; $('library').hidden = false;
      $('library-error').hidden = !id;
      if (id) $('library-error').textContent = 'এই রচনাটি সূচিতে নেই।';
      document.title = 'রবীন্দ্র-পাঠাগার';
      return;
    }
    $('library').hidden = true; $('reader').hidden = false;
    $('work-title').textContent = item.title;
    $('work-kind').textContent = [item.genre,item.collection,item.wiki ? 'উইকিসংকলন' : ''].filter(Boolean).join(' · ');
    document.title = item.title+' | রবীন্দ্র-পাঠাগার';
    const poemIndex=naivedya.findIndex(p=>p.id===item.id);
    $('poem-nav').hidden=poemIndex<0;
    if (poemIndex>=0) {
      for (const [key, offset] of [['poem-previous',-1],['poem-next',1]]) {
        const other=naivedya[poemIndex+offset], link=$(key);
        link.hidden=!other;
        if(other)link.href='#পাঠ='+other.id;
        else link.removeAttribute('href');
      }
    }
    if (active?.id !== item.id) {
      active = null;
      $('chapter-control').hidden = true; $('bottom-nav').hidden = true;
      $('work-text').replaceChildren(); $('attribution').replaceChildren();
      $('reading-status').textContent = 'মূল পাঠ আসছে…';
      try {
        if (!/^\d{4}$/.test(item.shard)) throw Error('অবৈধ পাঠসূচি।');
        const d = await json(base+'works-'+item.shard+'.json');
        if(token !== ticket) return;
        active = d[item.id];
        if (!active || !active.sections?.length) throw Error('পাঠ পাওয়া যায়নি।');
        $('chapters').replaceChildren(...active.sections.map((s,i)=>new Option(s.title || 'অংশ '+bn.format(i+1),i)));
        $('chapter-control').hidden = active.sections.length < 2;
        const a = safeSource(active.source);
        const foot = $('attribution');
        if (active.note) foot.append(create('p',active.note));
        if (a) foot.append(a);
        const reference=safeSource(active.reference,'উইকিসংকলনে এই কবিতা');
        if(reference){const line=create('p');line.append(reference);foot.append(line);}
        for (const extra of active.wikiReferences || []) {
          const link = safeSource(extra,'উইকিসংকলনে অন্য পাঠ');
          if(link) { const line=create('p');line.append(link);foot.append(line); }
        }

        $('reading-status').textContent = '';
      } catch(error) {
        if (token === ticket) $('reading-status').textContent = 'রচনাটি খোলা গেল না। সূচিতে ফিরে আবার খুলে দেখুন।';
        return;
      }
    }
    const target = Number(params.get('অংশ') || 1);
    part = Number.isInteger(target) && target>0 ? Math.min(active.sections.length-1,target-1) : 0;
    markBook(item.id,part,true);
    renderPart(true);
  }
  $('menu-button').addEventListener('click',()=>{
    if ($('menu-button').getAttribute('aria-expanded') !== 'true') return;
    const link = navLinks.get(currentId+':'+currentPart);
    if (link?.getClientRects().length) link.focus();
  });
  $('book-query').addEventListener('input',renderBookNav);
  $('book-list').addEventListener('click',event=>{
    const link = event.target.closest('a[href]');
    if (!link || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if ($('menu-button').getAttribute('aria-expanded') === 'true') sidebar.close();
    if (location.href === link.href) renderPart(true);
  });
  $('query').addEventListener('input',filter);
  $('genre').addEventListener('change',()=>{ options();filter(); });
  $('collection').addEventListener('change',filter);
  $('previous').addEventListener('click',()=>stepPage(-1));
  $('next').addEventListener('click',()=>stepPage(1));
  $('chapters').addEventListener('change',e=>openPart(Number(e.target.value)));
  $('chapter-previous').addEventListener('click',()=>openPart(part-1));
  $('chapter-next').addEventListener('click',()=>openPart(part+1));
  $('chapter-next-bottom').addEventListener('click',()=>openPart(part+1));
  Promise.all([json(base+'catalog.json'),json(base+'chapter-index.json').catch(()=>({}))]).then(([data,chapters])=>{
    chapterIndex = chapters;
    books=data.works.map(b=>({...b,search:normalize([b.title,b.collection,b.genre].join(' '))}));
    index=new Map(books.map(b=>[b.id,b]));
    makeGroups(); renderBookNav();
    naivedya = books.filter(b=>b.genre==='কবিতা' && b.collection==='নৈবেদ্য');
    $('source-filter').hidden=!wikiOnly;
    const genres = [...new Set(books.filter(b=>!wikiOnly||b.wiki).map(b=>b.genre))].sort((a,b)=>(orderedGenres.indexOf(a)+20)%20-(orderedGenres.indexOf(b)+20)%20);
    fillSelect($('genre'),genres,'সব রচনা','');
    const requested = new URLSearchParams(location.search).get('গ্রন্থ');
    if (requested === 'নৈবেদ্য') $('genre').value='কবিতা';
    options();
    if (requested && [...$('collection').options].some(o=>o.value===requested)) $('collection').value=requested;
    filter();
    window.addEventListener('hashchange',sync);
    sync();
  }).catch(()=>{
    const message = location.protocol==='file:' ? 'পাঠাগারটি ওয়েব সার্ভার থেকে খুলুন।' : 'রচনার সূচি খোলা গেল না।';
    $('results-count').textContent = message;
    $('books-status').textContent = message;
  });
})();
