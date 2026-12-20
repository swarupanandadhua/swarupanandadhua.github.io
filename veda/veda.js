const VEDA_DATA = {
  sections: [],
  upanishads: [],
};

const textCache = new Map();
const groupChoices = new Map();

const state = {
  activeKind: 'section', // 'section' | 'upanishad'
  activeId: null,
  upanishadsExpanded: true,
  openCollections: new Set(),
  searchQuery: '',
};

const sidebarNav = document.getElementById('sidebarNav');
const sectionNavList = document.getElementById('sectionNavList');
const contentMount = document.getElementById('contentMount');
const mainSectionTitle = document.getElementById('mainSectionTitle');
const topCategoryBadge = document.getElementById('topCategoryBadge');
const topMetaBadge = document.getElementById('topMetaBadge');
const mobileMenuBtn = document.getElementById('mobileMenuBtn');
const readerSidebar = window.SiteReaderUI.initSidebar(sidebarNav, mobileMenuBtn);
sidebarNav.previousElementSibling.setAttribute('aria-label', 'সূচিপত্র বন্ধ করুন');
const closeSidebarBtn = document.getElementById('closeSidebarBtn');
const sectionSearchInput = document.getElementById('sectionSearchInput');
const clearSearchBtn = document.getElementById('clearSearchBtn');
const searchStatusText = document.getElementById('searchStatusText');
const footerCountsText = document.getElementById('footerCountsText');
const prevSectionBtn = document.getElementById('prevSectionBtn');
const nextSectionBtn = document.getElementById('nextSectionBtn');

function escapeHTML(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function toBengaliDigits(num) {
  const map = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

function loadVedaJson(url = 'veda.json') {
  return SiteReaderUI.loadJson(url);
}

function getOrderedNavItems() {
  const items = [];
  for (const s of VEDA_DATA.sections) {
    items.push({ kind: 'section', id: s.id, data: s });
  }
  for (const u of VEDA_DATA.upanishads) {
    items.push({ kind: 'upanishad', id: u.id, data: u });
  }
  return items;
}

function itemMatchesQuery(itemObj, query) {
  if (!query) return true;
  return JSON.stringify(itemObj).toLowerCase().includes(query.toLowerCase());
}


function renderSidebar() {
  const q = state.searchQuery.trim();
  clearSearchBtn.classList.toggle('hidden', q.length === 0);

  const matchingSections = VEDA_DATA.sections.filter((sec) => itemMatchesQuery(sec, q));
  const matchingUpanishads = VEDA_DATA.upanishads.filter((u) => itemMatchesQuery(u, q));

  footerCountsText.textContent = `${toBengaliDigits(VEDA_DATA.sections.length)} বিভাগ • ${toBengaliDigits(VEDA_DATA.upanishads.length)} উপনিষদ্`;

  if (!q) {
    searchStatusText.textContent = `মোট ${toBengaliDigits(VEDA_DATA.sections.length)}টি বিভাগ ও ${toBengaliDigits(VEDA_DATA.upanishads.length)}টি উপনিষদ্`;
  } else {
    searchStatusText.textContent = `${toBengaliDigits(matchingSections.length)}টি বিভাগ ও ${toBengaliDigits(matchingUpanishads.length)}টি উপনিষদ্ মিলেছে`;
  }

  if (matchingSections.length === 0 && matchingUpanishads.length === 0) {
    sectionNavList.innerHTML = `
      <div class="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-4 text-center">
        <p class="text-sm font-medium text-stone-700">কোনো ফলাফল পাওয়া যায়নি</p>
        <p class="mt-1 text-xs text-stone-500">ভিন্ন শব্দ বা উপনিষদের নাম লিখে খুঁজুন।</p>
      </div>
    `;
    return;
  }

  function renderSectionButton(sec) {
      const isActive = state.activeKind === 'section' && sec.id === state.activeId;
      return `
        <button
          type="button"
          data-nav-kind="section"
          data-nav-id="${escapeHTML(sec.id)}"
          ${isActive ? 'aria-current="page"' : ''}
          class="group flex w-full items-start gap-3 rounded-xl px-3.5 py-3 text-left transition ${
            isActive
              ? 'bg-indigoDeep text-white shadow-sm'
              : 'text-stone-700 hover:bg-stone-100 hover:text-ink'
          }"
        >
          <span
            class="mt-0.5 inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg text-xs font-bold ${
              isActive
                ? 'bg-white/15 text-white'
                : 'bg-stone-100 text-stone-600 group-hover:bg-white'
            }"
          >
            ${escapeHTML(sec.indexLabel)}
          </span>
          <span class="min-w-0 flex-1">
            <span class="block text-sm font-semibold leading-snug ${
              isActive ? 'text-white' : 'text-ink'
            }">
              ${escapeHTML(sec.shortTitle)}
            </span>
            <span class="mt-0.5 block truncate text-xs ${
              isActive ? 'text-indigo-200' : 'text-muted'
            }">
              ${escapeHTML(sec.sidebarSubtitle)}
            </span>
          </span>
        </button>
      `;
  }
  const renderedGroups = new Set();
  const sectionButtonsHTML = matchingSections.map((sec) => {
    if (!sec.navGroup) return renderSectionButton(sec);
    if (renderedGroups.has(sec.navGroup)) return '';
    renderedGroups.add(sec.navGroup);
    const rows = matchingSections.filter((item) => item.navGroup === sec.navGroup);
    return `<details data-collection-group="${escapeHTML(sec.navGroup)}" ${q || state.openCollections.has(sec.navGroup) ? 'open' : ''}
      class="rounded-xl border border-stone-200 bg-stone-50 p-2">
      <summary class="cursor-pointer rounded-lg p-2 text-sm font-bold text-indigoDeep">${escapeHTML(sec.navGroupTitle)}</summary>
      <div class="space-y-1">${rows.map(renderSectionButton).join('')}</div>
    </details>`;
  }).join('');

  const isExpanded = q.length > 0 ? true : state.upanishadsExpanded;
  const upanishadGroupActive = state.activeKind === 'upanishad';

  const subEntriesHTML = matchingUpanishads
    .map((u, idx) => {
      const uData = u.data || {};
      const title = uData.title || u.title || `উপনিষদ্ ${idx + 1}`;
      const metaParts = [];
      if (uData.veda || u.veda) metaParts.push(uData.veda || u.veda);
      if (uData.category || u.category) metaParts.push(uData.category || u.category);
      const subtitle = metaParts.length > 0 ? metaParts.join(' • ') : 'উপনিষদ্ পাঠ';
      const isActive = state.activeKind === 'upanishad' && u.id === state.activeId;

      return `
        <button
          type="button"
          data-nav-kind="upanishad"
          data-nav-id="${escapeHTML(u.id)}"
          ${isActive ? 'aria-current="page"' : ''}
          class="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs sm:text-sm transition ${
            isActive
              ? 'bg-ochre text-white font-semibold shadow-2xs'
              : 'text-stone-700 hover:bg-amber-50 hover:text-ochre'
          }"
        >
          <span
            class="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-[11px] font-bold ${
              isActive ? 'bg-white/20 text-white' : 'bg-stone-100 text-stone-600'
            }"
          >
            ${escapeHTML(toBengaliDigits(u.index || idx + 1))}
          </span>
          <span class="min-w-0 flex-1">
            <span class="sanskrit-text block truncate font-semibold leading-snug">${escapeHTML(title)}</span>
            <span class="block truncate text-[11px] ${isActive ? 'text-amber-100' : 'text-muted'}">${escapeHTML(subtitle)}</span>
          </span>
        </button>
      `;
    })
    .join('');

  const upanishadsGroupHTML =
    matchingUpanishads.length > 0
      ? `
        <div class="pt-1">
          <button
            id="toggleUpanishadsGroupBtn"
            type="button"
            aria-expanded="${isExpanded ? 'true' : 'false'}"
            aria-controls="upanishadsSubList"
            class="flex w-full items-center justify-between gap-2.5 rounded-xl border px-3.5 py-3 text-left transition ${
              upanishadGroupActive
                ? 'border-amber-300 bg-amber-50/90 text-ochre'
                : 'border-stone-200/90 bg-stone-50/80 text-ink hover:bg-stone-100'
            }"
          >
            <span class="flex items-center gap-3 min-w-0">
              <span class="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-ochre text-xs font-bold text-white">
                উ
              </span>
              <span class="min-w-0">
                <span class="block text-sm font-bold leading-snug">উপনিষদ্ (Upanishads)</span>
                <span class="block truncate text-xs text-muted">${escapeHTML(toBengaliDigits(matchingUpanishads.length))}টি উপনিষদ্</span>
              </span>
            </span>
            <svg
              class="h-4 w-4 shrink-0 text-stone-500 transition-transform duration-200 ${isExpanded ? 'rotate-180' : ''}"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              viewBox="0 0 24 24"
            >
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <div
            id="upanishadsSubList"
            class="${isExpanded ? 'mt-1.5 space-y-1 border-l-2 border-amber-300/80 pl-2.5 ml-3.5' : 'hidden'}"
          >
            ${subEntriesHTML}
          </div>
        </div>
      `
      : '';

  sectionNavList.innerHTML = sectionButtonsHTML + upanishadsGroupHTML;
  sectionNavList.querySelectorAll('[data-collection-group]').forEach((details) => {
    details.addEventListener('toggle', () => {
      if (!details.isConnected || state.searchQuery.trim()) return;
      if (details.open) state.openCollections.add(details.dataset.collectionGroup);
      else state.openCollections.delete(details.dataset.collectionGroup);
    });
  });

  const toggleBtn = document.getElementById('toggleUpanishadsGroupBtn');
  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      state.upanishadsExpanded = !state.upanishadsExpanded;
      renderSidebar();
    });
  }

  sectionNavList.querySelectorAll('button[data-nav-kind]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const kind = btn.getAttribute('data-nav-kind');
      const id = btn.getAttribute('data-nav-id');
      selectItem(kind, id, true);
    });
  });
}

function renderVedicIndexSection(section) {
  const libraries = [...section.vedas, {
    title: 'অতিরিক্ত সূক্ত',
    rows: section.extra_studies || []
  }];
  const tiers = libraries.map((library) => {
    const rows = library.rows.map((row) => `
      <tr>
        <td><a href="#sukta-${escapeHTML(row.studyId)}" aria-label="${escapeHTML(row.sukta)} · ${escapeHTML(row.no)}">${escapeHTML(row.no)}</a></td>
        <td lang="sa"><a href="#sukta-${escapeHTML(row.studyId)}">${escapeHTML(row.sukta)}</a></td>
        <td data-sukta-reference="${escapeHTML(row.studyId)}">${escapeHTML(row.ref || '—')}</td>
        <td lang="en">${escapeHTML(row.subject)}</td>
      </tr>`).join('');
    return `<section class="sukta-table-card">
      <h2>${escapeHTML(library.title)}</h2>
      <div class="sukta-table-scroll" tabindex="0" aria-label="${escapeHTML(library.title)}">
        <table>
          <thead><tr><th scope="col">No.</th><th scope="col">सूक्तम् / Hymn</th><th scope="col">Text reference</th><th scope="col">Main subject</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>
      </div>
    </section>`;
  });
  const studies = libraries.map((library) => `<section class="sukta-studies">
    <h3>${escapeHTML(library.title)}</h3>
    ${library.rows.map((row) => `<details class="sukta-study" id="sukta-${escapeHTML(row.studyId)}">
      <summary><span lang="sa">${escapeHTML(row.sukta)}</span> <span class="sukta-ref" data-sukta-reference="${escapeHTML(row.studyId)}">${escapeHTML(row.ref || '')}</span></summary>
      <div data-sukta-reading class="sukta-reading"></div>
    </details>`).join('')}
  </section>`);
  return `<div class="space-y-6 sukta-index-page">
    <section id="sukta-index-top" class="sukta-table-card">
      <p>${escapeHTML(section.description)}</p>
      <p>সারণির ক্রমিক নম্বর বা সূক্তের নামে চাপ দিলে নিচে সেই পাঠ খুলবে। মূল পাঠ, বাংলা অর্থ ও শব্দার্থ একই পৃষ্ঠায় থাকবে।</p>
    </section>
    ${tiers.join('')}
    <h2 class="sukta-explanations-title">সূক্তপাঠ ও বাংলা ব্যাখ্যা</h2>
    ${studies.join('')}
  </div>`;
}

const suktaCache = new Map();
function loadSuktaStudies(library) {
  if (!suktaCache.has(library.studyFile)) {
    const data = SiteReaderUI.loadJson(library.studyFile, SiteVerseReader.validText).then(d => new Map(d.groups.map(g => [g.id,g])));
    suktaCache.set(library.studyFile, data.catch(error => { suktaCache.delete(library.studyFile); throw error; }));
  }
  return suktaCache.get(library.studyFile);
}

function renderEarlierStudy(id) {
  const section = VEDA_DATA.sections.find(s => s.id === id);
  if (!section) return '';
  if (id === 'nasadiya-sukta') return renderNasadiyaSection(section);
  if (id === 'rigveda-10-100') return renderRigveda10100Section(section, false);
  if (id === 'purusha-sukta') return renderPurushaSuktaSection(section);
  return '';
}

function bindSuktaIndex(section) {
  const root = contentMount.querySelector('.sukta-index-page');
  const libraries = [...section.vedas, { rows: section.extra_studies || [], studyFile: 'sukta-extra.json' }];
  function setReference(id, ref) {
    if (typeof ref !== 'string' || !ref) return;
    for (const el of root.querySelectorAll('[data-sukta-reference]')) {
      if (el.dataset.suktaReference === id) el.textContent = ref;
    }
  }
  async function populate(target, library, row) {
    const reading = target.querySelector('[data-sukta-reading]');
    if (reading.dataset.loaded === 'yes' || reading.dataset.loaded === 'loading') return;
    reading.dataset.loaded = 'loading';
    SiteReaderUI.renderStatus(reading, 'পাঠ লোড হচ্ছে…');
    let group, error;
    if (library.studyFile) {
      try { group = (await loadSuktaStudies(library)).get(row.studyId); }
      catch (e) { error = e; }
    }
    if (!root.isConnected) return;
    const fragment = document.createDocumentFragment();
    if (group) {
      setReference(row.studyId, group.reference);
      for (const key of ['edition','overview_bn','notes_bn','coverage_note_bn','note_bn','editor_note_bn','gloss_scope_bn']) {
        if (typeof group[key] !== 'string' || !group[key].trim()) continue;
        const note = document.createElement('p');
        note.className = 'sukta-overview';
        note.textContent = group[key];
        fragment.append(note);
      }
      const entries = document.createElement('div');
      entries.className = 'sukta-entry-list';
      for (const entry of group.entries) {
        entries.append(SiteVerseReader.card(entry, {locale:'bn', showNumber:true, hideSources:true}));
      }
      fragment.append(entries);
    }
    if (row.previousStudy) {
      const original = renderEarlierStudy(row.previousStudy);
      if (original) {
        const earlier = document.createElement(group ? 'details' : 'section');
        earlier.className = 'sukta-earlier-study';
        if (group) {
          const summary = document.createElement('summary');
          summary.textContent = 'আগের বিস্তারিত ব্যাখ্যা ও পাঠভেদ';
          earlier.append(summary);
        }
        const content = document.createElement('div');
        content.innerHTML = original;
        earlier.append(content);
        fragment.append(earlier);
      }
    }
    if (!fragment.hasChildNodes()) {
      SiteReaderUI.renderStatus(reading, error ? 'এই সূক্তের ফাইল লোড হয়নি। বন্ধ করে আবার খুলুন।' : 'এই সূক্তের ব্যাখ্যা এখনও প্রস্তুত নয়।', {error: Boolean(error)});
      reading.dataset.loaded = '';
    } else {
      reading.replaceChildren(fragment);
      reading.dataset.loaded = group || !library.studyFile ? 'yes' : '';
    }
    const back = document.createElement('a');
    back.href = '#sukta-index-top';
    back.className = 'sukta-back';
    back.textContent = '↑ সূচিতে ফিরে যান';
    reading.append(back);
  }
  for (const library of libraries) {
    if (library.studyFile) loadSuktaStudies(library).then(map => {
      for (const row of library.rows) setReference(row.studyId,map.get(row.studyId)?.reference);
    }).catch(() => {});
    for (const row of library.rows) {
      const target = document.getElementById('sukta-' + row.studyId);
      if (target) target.addEventListener('toggle', () => { if (target.open) populate(target,library,row); });
    }
  }
  root.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#sukta-"]');
    if (link?.hash === location.hash) openSuktaHash();
  });
  openSuktaHash();
}

function openSuktaHash() {
  if (!/^#sukta-[a-z0-9-]+$/.test(location.hash) || location.hash === '#sukta-index-top') return;
  if (!contentMount.querySelector('.sukta-index-page') && VEDA_DATA.sections.length) {
    selectItem('section','vedic-sukta-index');
    return;
  }
  const element = document.getElementById(location.hash.slice(1));
  if (!element) return;
  element.open = true;
  requestAnimationFrame(() => element.scrollIntoView({block:'start'}));
}
window.addEventListener('hashchange',openSuktaHash);

function renderMantraCard(entry) {
  return SiteVerseReader.card(entry, { locale: 'bn', openGloss: true, hideSources: true }).outerHTML;
}

function renderNasadiyaSection(section) {
  const mantrasHTML = (section.mantras || []).map((m) => renderMantraCard(m)).join('');
  const philosophyPointsHTML = (section.corePhilosophyPoints || [])
    .map(
      (pt) => `
        <div class="rounded-xl border border-stone-200/90 bg-stone-50/80 p-4">
          <div class="flex items-center gap-2.5">
            <span class="inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigoDeep text-xs font-bold text-white">
              ${escapeHTML(pt.num)}
            </span>
            <h5 class="text-sm font-bold text-indigoDeep">${escapeHTML(pt.label)}</h5>
          </div>
          <p class="mt-2 text-sm leading-relaxed text-stone-700">${escapeHTML(pt.text)}</p>
        </div>
      `
    )
    .join('');

  return `
    <div class="space-y-6">
      <div class="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs sm:p-6">
        <h3 class="text-lg font-bold text-indigoDeep">নাসদীয় সূক্ত</h3>
        <p class="mt-2 text-sm sm:text-base leading-relaxed text-stone-800">${escapeHTML(section.introText)}</p>
        <p class="mt-3 rounded-xl bg-stone-50 px-4 py-2.5 text-xs sm:text-sm font-medium text-stone-600 border border-stone-200/70">
          ${escapeHTML(section.orderNote)}
        </p>
      </div>

      <div class="space-y-5">
        ${mantrasHTML}
      </div>

      <section class="rounded-2xl border border-indigo-200/80 bg-white p-5 shadow-2xs sm:p-6">
        <h3 class="text-lg font-bold text-indigoDeep">${escapeHTML(section.corePhilosophyTitle)}</h3>
        <p class="mt-1.5 text-sm font-medium text-stone-700">${escapeHTML(section.corePhilosophyIntro)}</p>
        <div class="mt-4 grid gap-3.5 sm:grid-cols-2">
          ${philosophyPointsHTML}
        </div>
      </section>
    </div>
  `;
}

function renderRigveda10100Section(section, offerLink = true) {
  const mantrasHTML = (section.mantras || [])
    .map((m) => renderMantraCard(m))
    .join('');

  return `
    <div class="space-y-6">
      <div class="rounded-2xl border border-amber-200/90 bg-amber-50/60 p-5 shadow-2xs sm:p-6">
        <h3 class="text-sm font-bold uppercase tracking-wider text-ochre">আগের নির্বাচিত পাঠ</h3>
        <p>এখানে আগের চারটি মন্ত্রের টীকা আছে। ${offerLink ? '<a href="#sukta-rv-10-100">সূচিতে সম্পূর্ণ বারোটি ঋচা পড়ুন।</a>' : ''}</p>
      </div>
      <div class="space-y-5">
        ${mantrasHTML}
      </div>
    </div>
  `;
}

function renderPurushaSuktaSection(section) {
  const subsectionsHTML = (section.subsections || [])
    .map((sub) => {
      const mantrasHTML = (sub.mantras || [])
        .map((m) => renderMantraCard(m))
        .join('');

      return `
        <section class="space-y-4">
          <div class="flex items-center gap-3 border-b border-stone-200 pb-2.5">
            <span class="h-6 w-1.5 rounded-full bg-indigoDeep"></span>
            <h3 class="text-xl font-bold text-indigoDeep">${escapeHTML(sub.title)}</h3>
          </div>
          <div class="space-y-5">
            ${mantrasHTML}
          </div>
        </section>
      `;
    })
    .join('');

  return `
    <div class="space-y-7">
      <div class="rounded-2xl border border-stone-200/90 bg-white p-5 shadow-2xs sm:p-6">
        <div class="inline-block rounded-lg bg-indigo-50 px-3 py-1 text-xs sm:text-sm font-semibold text-indigoDeep">
          ${escapeHTML(section.metadataLine)}
        </div>
        <p class="mt-3 text-sm font-bold text-ochre">${escapeHTML(section.mainSubject)}</p>
        <p class="mt-3 text-sm sm:text-base leading-relaxed text-stone-800">${escapeHTML(section.introParagraph)}</p>
        <div class="mt-4 rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs sm:text-sm font-medium leading-relaxed text-stone-700">
          ${escapeHTML(section.importantInfo)}
        </div>
      </div>

      ${subsectionsHTML}
    </div>
  `;
}

function readingNote(note, lang, label) {
  if (typeof note !== 'string' || !note.trim()) return '';
  return `<div lang="${lang}" class="rounded-xl border border-indigo-100 bg-indigo-50/50 p-4">
    <p class="mb-1 text-xs font-bold text-indigoDeep">${escapeHTML(label)}</p>
    <p class="vedic-reading-text ${lang === 'hi' ? 'sanskrit-text' : ''} text-sm leading-relaxed">${escapeHTML(note.trim())}</p>
  </div>`;
}

function validateGroupedText(data) {
  if (!SiteVerseReader.validText(data)) throw new Error('Invalid groups/entries in text file');
  return data;
}

function renderGroupedText(data, key) {
  const groups = data.groups;
  const idx = Math.min(groupChoices.get(key) ?? 0, groups.length - 1);
  const active = groups[idx];
  const labelFor = (group, i) => group.title?.trim() || `খণ্ড ${toBengaliDigits(i + 1)}`;
  const first = active.entries[0];
  const showTitle = !(first?.kind === 'heading' && first.text.trim() === labelFor(active, idx));
  const selector = groups.length > 1 ? `
    <div class="rounded-xl border border-stone-200 bg-white p-4 no-print">
      <label for="textGroupSelect" class="mb-1 block text-sm font-bold text-indigoDeep">পাঠের অংশ নির্বাচন করুন</label>
      <div class="flex flex-wrap gap-2">
        <select id="textGroupSelect" class="min-w-0 max-w-full flex-1 rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm">
          ${groups.map((g, i) => `<option value="${i}" ${i === idx ? 'selected' : ''}>${escapeHTML(labelFor(g, i))}</option>`).join('')}
        </select>
        <button type="button" data-group-step="-1" ${idx === 0 ? 'disabled' : ''} class="rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm disabled:opacity-40">আগের অংশ</button>
        <button type="button" data-group-step="1" ${idx === groups.length - 1 ? 'disabled' : ''} class="rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm disabled:opacity-40">পরের অংশ</button>
      </div>
      <p class="mt-2 text-xs text-muted">অংশ ${toBengaliDigits(idx + 1)} / ${toBengaliDigits(groups.length)}</p>
    </div>` : '';
  const entries = active.entries.map((entry) => SiteVerseReader.card(entry, { locale: 'bn', showNumber: false, hideSources: true }).outerHTML).join('');
  return `
    <div data-grouped-reader class="space-y-4">
      ${Array.isArray(data.missing_chapters) && data.missing_chapters.length ? `
        <p class="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-ochre" role="note">
          মূল আপলোডে নেই: অধ্যায় ${escapeHTML(data.missing_chapters.map(toBengaliDigits).join(', '))}।
        </p>` : ''}
      ${readingNote(data.overview_hi, 'hi', 'परिचय')}
      ${readingNote(data.overview_bn, 'bn', 'পরিচয়')}
      ${readingNote(data.overview_en, 'en', 'Overview')}
      ${selector}
      ${readingNote(active.overall_meaning_hi, 'hi', 'समग्र भावार्थ')}
      ${readingNote(active.overall_meaning_bn, 'bn', 'সারার্থ')}
      ${readingNote(active.overall_meaning_en, 'en', 'Section meaning')}
      <section aria-live="polite" class="space-y-3">
        ${showTitle ? `<h3 class="sanskrit-text text-xl font-bold text-indigoDeep">${escapeHTML(labelFor(active, idx))}</h3>` : ''}
        ${entries}
      </section>
    </div>`;
}

function bindGroupControls(data, key, rerender) {
  const select = contentMount.querySelector('#textGroupSelect');
  if (!select) return;
  function go(index, focusSelector) {
    if (!Number.isInteger(index) || index < 0 || index >= data.groups.length) return;
    groupChoices.set(key, index);
    rerender();
    const focused = contentMount.querySelector(focusSelector);
    (focused && !focused.disabled ? focused : contentMount.querySelector('#textGroupSelect'))?.focus({ preventScroll: true });
  }
  select.addEventListener('change', () => go(Number(select.value), '#textGroupSelect'));
  contentMount.querySelectorAll('[data-group-step]').forEach((button) => {
    button.addEventListener('click', () => {
      const step = Number(button.dataset.groupStep);
      go(Number(select.value) + step, `[data-group-step="${step}"]`);
    });
  });
}

function renderCollectionSection(section) {
  function show(data) {
    contentMount.innerHTML = renderGroupedText(data, section.id);
    bindGroupControls(data, section.id, () => show(data));
  }
  const cached = textCache.get(section.id);
  if (cached) {
    show(cached);
    return;
  }
  contentMount.innerHTML = '<p class="rounded-xl border border-stone-200 bg-white p-5 text-sm text-muted" role="status">পাঠ লোড হচ্ছে…</p>';
  const isActive = () => state.activeKind === 'section' && state.activeId === section.id;
  loadVedaJson(section.textFile).then(validateGroupedText).then((data) => {
    textCache.set(section.id, data);
    if (isActive()) show(data);
  }).catch((error) => {
    if (!isActive()) return;
    const missing = error.status === 404 || (window.location.protocol === 'file:' && error instanceof TypeError);
    contentMount.innerHTML = `<div class="rounded-xl border border-stone-200 bg-white p-5 text-sm text-muted" role="status">
      <p class="font-semibold">${missing ? 'এই পাঠটি এখনও যোগ করা হয়নি।' : 'এই পাঠটি লোড করা যায়নি।'}</p>
      ${!missing ? `<p class="mt-2 break-words font-mono text-xs">${escapeHTML(error.message)}</p>` : ''}
      <p class="mt-2">ফাইল: <code>${escapeHTML(section.textFile)}</code></p>
    </div>`;
  });
}

function renderUpanishadDetail(uItem) {
  const data = uItem.data || uItem;
  return renderGroupedText(data, uItem.id);
}

function renderMainContent() {
  const ordered = getOrderedNavItems();
  if (ordered.length === 0) {
    contentMount.innerHTML = `
      <div class="rounded-2xl border border-amber-200 bg-amber-50 p-5 text-sm text-ochre">
        কোনো তথ্য পাওয়া যায়নি। অনুগ্রহ করে <code class="font-mono">veda.json</code> ফাইলটি পরীক্ষা করুন।
      </div>
    `;
    return;
  }

  let currentIndex = ordered.findIndex(
    (it) => it.kind === state.activeKind && it.id === state.activeId
  );
  if (currentIndex < 0) {
    currentIndex = 0;
    state.activeKind = ordered[0].kind;
    state.activeId = ordered[0].id;
  }

  const currentItem = ordered[currentIndex];
  prevSectionBtn.disabled = currentIndex <= 0;
  nextSectionBtn.disabled = currentIndex >= ordered.length - 1;

  if (currentItem.kind === 'section') {
    const section = currentItem.data;
    mainSectionTitle.textContent = section.fullTitle;
    topCategoryBadge.textContent = section.categoryBadge;
    topMetaBadge.textContent = section.metaBadge;
    document.title = `${section.shortTitle} — ব্যাকরণ ও বৈদিক সূক্ত সংকলন`;

    if (section.textFile) {
      renderCollectionSection(section);
    } else if (section.id === 'vedic-sukta-index') {
      contentMount.innerHTML = renderVedicIndexSection(section);
      bindSuktaIndex(section);
    } else if (section.id === 'nasadiya-sukta') {
      contentMount.innerHTML = renderNasadiyaSection(section);
    } else if (section.id === 'rigveda-10-100') {
      contentMount.innerHTML = renderRigveda10100Section(section);
    } else if (section.id === 'purusha-sukta') {
      contentMount.innerHTML = renderPurushaSuktaSection(section);
    } else {
      contentMount.innerHTML = `<div class="rounded-2xl border border-stone-200 bg-white p-6 text-sm text-stone-700">${escapeHTML(section.description || '')}</div>`;
    }
  } else {
    const uItem = currentItem.data;
    const u = uItem.data || uItem;
    const title = u.title || uItem.title || 'উপনিষদ্';
    const veda = u.veda || uItem.veda || '';
    const cat = u.category || uItem.category || '';
    const metaText = [veda, cat].filter(Boolean).join(' • ') || 'উপনিষদ্ সংকলন';

    mainSectionTitle.textContent = title;
    topCategoryBadge.textContent = 'উপনিষদ্';
    topMetaBadge.textContent = metaText;
    document.title = `${title} — উপনিষদ্ সংকলন`;

    function showUpanishad() {
      contentMount.innerHTML = renderUpanishadDetail(uItem);
      if (Array.isArray(u.groups) && u.groups.length) {
        bindGroupControls(u, uItem.id, showUpanishad);
      }
    }
    showUpanishad();
  }
}

function selectItem(kind, id, closeDrawer = false) {
  const ordered = getOrderedNavItems();
  const found = ordered.find((it) => it.kind === kind && it.id === id);
  if (!found) return;
  state.activeKind = kind;
  state.activeId = id;
  if (found.data.navGroup) state.openCollections.add(found.data.navGroup);
  if (kind === 'upanishad') {
    state.upanishadsExpanded = true;
  }
  renderSidebar();
  renderMainContent();
  if (closeDrawer) readerSidebar.close();
  if (id !== 'vedic-sukta-index' || !/^#sukta-/.test(location.hash)) window.scrollTo({ top: 0, behavior: 'smooth' });
}

closeSidebarBtn.addEventListener('click', readerSidebar.close);

sectionSearchInput.addEventListener('input', (e) => {
  state.searchQuery = e.target.value || '';
  renderSidebar();
});

clearSearchBtn.addEventListener('click', () => {
  state.searchQuery = '';
  sectionSearchInput.value = '';
  renderSidebar();
  sectionSearchInput.focus();
});

prevSectionBtn.addEventListener('click', () => {
  const ordered = getOrderedNavItems();
  const idx = ordered.findIndex((it) => it.kind === state.activeKind && it.id === state.activeId);
  if (idx > 0) {
    selectItem(ordered[idx - 1].kind, ordered[idx - 1].id, false);
  }
});

nextSectionBtn.addEventListener('click', () => {
  const ordered = getOrderedNavItems();
  const idx = ordered.findIndex((it) => it.kind === state.activeKind && it.id === state.activeId);
  if (idx >= 0 && idx < ordered.length - 1) {
    selectItem(ordered[idx + 1].kind, ordered[idx + 1].id, false);
  }
});

// Keep existing curated sections, and use upanishads.json as the expandable catalogue.
const upanishadLoad = loadVedaJson('upanishads.json').then((data) => {
  if (!Array.isArray(data) || !data.length ||
      !data.every((entry) => entry && typeof entry.title === 'string' && entry.title.trim())) {
    throw new Error('Invalid Upanishad catalogue');
  }
  data.forEach(validateGroupedText);
  return { data };
}).catch((error) => ({ error }));

Promise.all([loadVedaJson('veda.json'), upanishadLoad])
  .then(([jsonData, catalogue]) => {
    const collections = Array.isArray(jsonData.collections) ? jsonData.collections.filter(
      (item) => item && typeof item.id === 'string' && /^[a-z0-9_.-]+\.json$/i.test(item.textFile || '')
    ) : [];
    VEDA_DATA.sections = [...(Array.isArray(jsonData.sections) ? jsonData.sections : []), ...collections];
    const embedded = Array.isArray(jsonData.upanishads) ? jsonData.upanishads : [];
    if (catalogue.data) {
      const oldIds = new Map(embedded.map((entry) => [(entry.data || entry).title, entry.id]));
      const allIds = new Set();
      VEDA_DATA.upanishads = catalogue.data.map((data, i) => {
        let id = oldIds.get(data.title) || (data.id ? `upanishad-${data.id}` : `upanishad-${i + 1}`);
        while (allIds.has(id)) id += '-next';
        allIds.add(id);
        return { id, index: i + 1, data };
      });
    } else {
      VEDA_DATA.upanishads = embedded;
      const note = document.createElement('p');
      note.className = 'mt-2 text-xs text-ochre';
      note.setAttribute('role', 'status');
      note.textContent = 'upanishads.json লোড করা যায়নি; পুরোনো উপনিষদ্ তালিকা দেখানো হচ্ছে।';
      searchStatusText.after(note);
    }
    const ordered = getOrderedNavItems();
    if (ordered.length > 0) {
      state.activeKind = ordered[0].kind;
      state.activeId = ordered[0].id;
    }
    renderSidebar();
    renderMainContent();
  })
  .catch((err) => {
    searchStatusText.textContent = 'veda.json লোড করা যায়নি';
    contentMount.innerHTML = `
      <div class="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800 space-y-2">
        <p class="font-bold">veda.json ফাইল লোড করতে সমস্যা হয়েছে</p>
        <p class="font-mono text-xs">${escapeHTML(err && err.message ? err.message : String(err))}</p>
        <p class="text-xs text-red-700">স্থানীয় ফাইল হলে একটি HTTP সার্ভারের মাধ্যমে ওয়েবসাইট খুলুন। <code class="font-mono">veda.json</code> একই ডিরেক্টরিতে রাখুন।</p>
      </div>
    `;
  });
