(() => {
  'use strict';
  const root = document.querySelector('[data-education-root]');
  if (!root) return;
  const $ = id => document.getElementById(id);
  const node = (tag, text, cls) => {
    const e = document.createElement(tag);
    if (text != null) e.textContent = text;
    if (cls) e.className = cls;
    return e;
  };
  const search = $('education-search'), status = $('education-status');
  const stageNav = $('education-stages'), library = $('education-resources'), blueprint = $('education-blueprint');
  const norm = window.SiteSearchNormalize ?? (text => String(text ?? '').normalize('NFKC').toLocaleLowerCase().trim());
  const local = new URL('.', location.href);
  // One preference for all three educational libraries. Never store answers in the
  // content files or create a separate page/reader for a translated lesson.
  const LANGUAGE_KEY = 'education-reading-language';
  const locales = window.SiteLanguages;
  const module = root.closest('[data-site-app]')?.dataset.siteApp;
  const enabled = locales.list(module);
  // Smriti decorates its lesson quiz steps during initial setup. Keep that
  // existing contract; secondary and undergraduate libraries hydrate on open.
  const lazyLessonBodies = module==='medha-school' || module==='chetana';
  let language = 'en';
  try { language = locales.choose(localStorage.getItem(LANGUAGE_KEY),module); } catch (_) { /* private mode */ }
  const localized = [];
  const afterLanguage = [];
  const hasText = value => typeof value === 'string' && value.trim().length > 0;
  const content = (record, key, legacyKey) => Object.fromEntries(enabled.filter(d=>d.id!=='en').map(d=>[d.id,locales.translation(record,d.id)?.[key] ?? (d.id==='bn'&&legacyKey?record[legacyKey]:undefined)]));
  const texts = (value) => typeof value==='string'?{bn:value}:value||{};
  const localizedValue = (en, values) => {
    if(language==='en') return en;
    const candidates=texts(values), value=candidates[language];
    // Record maps are already language-specific; only legacy UI pairs use the
    // dictionary, so missing content cannot accidentally be labelled translated.
    return hasText(value)?value:(typeof values==='string'?locales.ui(language,en,undefined):undefined);
  };
  const translate = (en, values) => {
    if(language==='en')return en;
    const value=texts(values)[language];
    return hasText(value)?value:locales.ui(language,en,en);
  };
  const isFallback = (en, values) => language!=='en' && (!hasText(localizedValue(en,values)) || (typeof values==='string'&&localizedValue(en,values)===en));
  function fallback() {
    const name = locales.label(language);
    const badge = node('span', locales.ui(language,'fallback.badge','English'), 'education-fallback');
    if(!locales.locales[language]?.messages?.['fallback.badge'])badge.lang='en';
    badge.title = locales.format(language,'fallback.title','{language} translation is not yet available',{language:name});
    badge.setAttribute('aria-label',locales.format(language,'fallback.aria','{language} translation is not yet available; English text',{language:name}));
    return badge;
  }
  function appendText(el, en, bn, mark = true) {
    if (isFallback(en,bn)) {
      const text = node('span', en ?? ''); text.lang = 'en';
      el.append(text);
      if (mark) el.append(document.createTextNode(' '), fallback());
    } else {
      el.append(document.createTextNode(translate(en, bn) ?? ''));
    }
  }
  function bind(el, en, bn, mark = true) {
    if (!el) return;
    localized.push(() => { el.replaceChildren(); appendText(el, en, bn, mark); });
  }
  function uiNode(tag, en, bn, cls) {
    const el = node(tag, null, cls); bind(el, en, bn); return el;
  }
  function setLanguage(next, persist = true) {
    language = locales.choose(next,module);
    root.lang = language;
    root.dataset.educationLanguage = language;
    if (persist) { try { localStorage.setItem(LANGUAGE_KEY, language); } catch (_) { /* private mode */ } }
    localized.forEach(update => update());
    afterLanguage.forEach(update => update());
  }
  const switcher = node('div', null, 'education-language');
  const switchLabel = uiNode('span', 'Study language', 'পাঠের ভাষা', 'education-language-label');
  switchLabel.id = 'education-language-label';
  const choices = node('div', null, 'education-language-buttons');
  choices.setAttribute('role','group'); choices.setAttribute('aria-labelledby',switchLabel.id);
  for (const {id:code,nativeLabel:label} of enabled) {
    const b = node('button', label, 'education-language-button'); b.type = 'button'; b.lang = code;
    b.dataset.language = code;
    b.addEventListener('click', () => setLanguage(code));
    choices.append(b);
  }
  const languageNote = node('p',null,'education-language-note');
  localized.push(()=>{languageNote.textContent=enabled.length<=2?translate('English is shown where Bengali is not yet available.','বাংলা অনুবাদ এখনও না থাকলে ইংরেজি পাঠ দেখানো হবে।'):locales.ui(language,'education.fallback.note','English is shown where translations are not yet available.');});
  switcher.append(switchLabel, choices, languageNote);
  root.querySelector('.home-intro').after(switcher);
  localized.push(() => {
    for (const b of choices.children) b.setAttribute('aria-pressed', String(b.dataset.language === language));
    search.placeholder = translate('Search topics, lessons or subjects','বিষয়, পাঠ বা পাঠ্যাংশ খুঁজুন');
    stageNav.setAttribute('aria-label', translate(
      root.closest('[data-site-app]')?.dataset.siteApp === 'chetana' ? 'Choose a discipline' : 'Choose a class',
      root.closest('[data-site-app]')?.dataset.siteApp === 'chetana' ? 'শিক্ষাক্ষেত্র বেছে নিন' : 'শ্রেণি বেছে নিন'));
  });
  // The home pages are intentionally shared, and keep their original static
  // English copy for a no-JS environment. Localize all reader controls and
  // explanatory copy in the root without modifying the module HTML files.
  const staticBN = new Map([
    ['स्मृति · Classes 1–4','स्मृति · শ্রেণি ১–৪'],
    ['मेधा · Classes 5–10','मेधा · শ্রেণি ৫–১০'],
    ['चेतना · Bachelor’s degree','चेतना · স্নাতক স্তর'],
    ['Smriti','স্মৃতি'], ['Medha','মেধা'], ['Chetana','চেতনা'],
    ['An age-appropriate primary learning library: guided reading, everyday mathematics, environmental observation and creative activities.','প্রাথমিক স্তরের বয়সোপযোগী পাঠাগার: নির্দেশিত পাঠ, দৈনন্দিন গণিত, পরিবেশ পর্যবেক্ষণ ও সৃজনশীল কাজ।'],
    ['A class-by-class library for school mathematics, science, languages, social studies and projects.','শ্রেণিভিত্তিক পাঠাগার: গণিত, বিজ্ঞান, ভাষা, সমাজবিজ্ঞান ও প্রকল্প।'],
    ['A foundation-first undergraduate library, organized by discipline, with study skills and independently authored practice.','বিষয়ভিত্তিক স্নাতক স্তরের পাঠাগার: মৌলিক ধারণা, অধ্যয়নের দক্ষতা ও স্বতন্ত্রভাবে রচিত অনুশীলন।'],
    ['Find a topic or lesson','বিষয় বা পাঠ খুঁজুন'],
    ['Primary learning · Starter library','প্রাথমিক শিক্ষা · প্রারম্ভিক পাঠাগার'],
    ['Middle & secondary learning · Starter library','মধ্য ও মাধ্যমিক স্তরের শিক্ষা · প্রারম্ভিক পাঠাগার'],
    ['Undergraduate learning · Starter library','স্নাতক স্তরের শিক্ষা · প্রারম্ভিক পাঠাগার'],
    ['Provisional India school-learning framework; board, language medium and official book sequence are not yet selected.','ভারতের বিদ্যালয়শিক্ষার একটি প্রস্তাবিত কাঠামো; বোর্ড, শিক্ষার ভাষা ও সরকারি পাঠ্যবইয়ের ক্রম এখনও নির্বাচিত হয়নি।'],
    ['Provisional India/NCERT-aligned topic framework, not an official or complete syllabus; board and edition will be confirmed before chapter mapping.','ভারতের বিদ্যালয় ও NCERT-এর বিষয়ভিত্তিক একটি প্রস্তাবিত কাঠামো, সরকারি বা পূর্ণাঙ্গ পাঠ্যক্রম নয়; অধ্যায় নির্ধারণের আগে বোর্ড ও সংস্করণ নিশ্চিত করা হবে।'],
    ['General bachelor’s-level subject blueprint; university, degree, programme, semester and credit structure are not yet specified.','স্নাতক স্তরের সাধারণ বিষয় পরিকল্পনা; বিশ্ববিদ্যালয়, ডিগ্রি, পাঠক্রম, সেমেস্টার ও ক্রেডিট কাঠামো এখনও নির্ধারিত নয়।'],
    ['Starter lessons are ready to study offline. Other topics are a planning outline, not yet published notes or tests.','প্রারম্ভিক পাঠগুলি অফলাইনে পড়া যাবে। বাকি বিষয়গুলি পরিকল্পনামাত্র; এখনও প্রকাশিত নোট বা পরীক্ষা নয়।'],
    ['Starter lessons and practice','প্রারম্ভিক পাঠ ও অনুশীলন'],
    ['Open a lesson, try its questions and check the explanations. These are small, original learning samples.','পাঠ খুলুন, প্রশ্নগুলির উত্তর দিন এবং ব্যাখ্যা দেখুন। এগুলি ছোট, মৌলিক শিক্ষণ-উদাহরণ।'],
    ['Learning blueprint','পাঠপরিকল্পনা'],
    ['A draft content map for future lessons, exercises and subject pages. A starter label means a sample is already available, not that the subject is complete.','পরবর্তী পাঠ, অনুশীলন ও বিষয়ের পৃষ্ঠাগুলির খসড়া পরিকল্পনা। প্রারম্ভিক পাঠ উপলব্ধ মানে একটি উদাহরণ প্রস্তুত; পুরো বিষয়টি সম্পূর্ণ নয়।']
  ]);
  root.querySelectorAll('.home-intro > p, .home-intro > h1, .library-search label, .education-scope > strong, .education-scope > p, section > h2, section > .education-note').forEach(el => {
    const en = el.textContent.trim(); bind(el,en,{...Object.fromEntries(enabled.filter(d=>d.id!=='en'&&d.id!=='bn').map(d=>[d.id,locales.locales[d.id].messages?.[en]])),bn:staticBN.get(en)});
  });
  const enTitle = document.title;
  const pageTitles = {
    'smriti':'স্মৃতি · শ্রেণি ১–৪',
    'medha-school':'মেধা · শ্রেণি ৫–১০',
    'chetana':'চেতনা · স্নাতক স্তর'
  };
  localized.push(() => { document.title = translate(enTitle,pageTitles[module]); });
  window.addEventListener('storage', e => {
    if (e.key === LANGUAGE_KEY) setLanguage(e.newValue, false);
  });
  setLanguage(language,false);

  async function json(path) {
    const response = await fetch(new URL(path, local));
    if (!response.ok) throw new Error(path + ' unavailable (' + response.status + ')');
    return response.json();
  }
  function anchor(id, cls) {
    const a = node('a', null, cls); a.href = '#' + id;
    return a;
  }
  // A translation of a quiz must align answer options, including the correct
  // index. If alignment or complete text is missing, show the entire English
  // question with a single, visible fallback notice instead of mixed options.
  function translatedQuestion(en, bn) {
    return bn && hasText(bn.prompt) && hasText(bn.explanation) &&
      Array.isArray(en.options) && Array.isArray(bn.options) &&
      bn.options.length === en.options.length && bn.options.every(hasText) &&
      bn.answerIndex === en.answerIndex ? bn : null;
  }
  function addQuiz(parent, question, translated, i, resourceId) {
    const translations = Object.fromEntries(Object.entries(translated).map(([code,q])=>[code,translatedQuestion(question,q)]));
    const fieldText = key=>Object.fromEntries(Object.entries(translations).map(([code,q])=>[code,q?.[key]]));
    const optionText = index=>Object.fromEntries(Object.entries(translations).map(([code,q])=>[code,q?.options[index]]));
    const field = node('fieldset', null, 'education-quiz');
    const legend = node('legend');localized.push(()=>legend.textContent=locales.format(language,'education.question','Question {number}',{number:i+1}));
    const prompt = uiNode('p',question.prompt,fieldText('prompt'),'education-question');
    field.append(legend,prompt);
    const group = 'quiz-' + resourceId + '-' + i;
    for (const [j, text] of question.options.entries()) {
      const label = node('label', null, 'education-answer');
      const radio = node('input');
      radio.type = 'radio'; radio.name = group; radio.value = String(j);
      // The labelled radio itself is never rerendered, so checked state,
      // keyboard focus and details disclosure persist across language switches.
      const option = node('span'); bind(option,text,optionText(j),false);
      label.append(radio,option); field.append(label);
    }
    const button = uiNode('button','Check answer','উত্তর যাচাই করুন','education-check'); button.type = 'button';
    const out = node('p', null, 'education-feedback'); out.setAttribute('role','status'); out.setAttribute('aria-live','polite');
    let feedback = null;
    function renderFeedback() {
      out.replaceChildren(); delete out.dataset.correct;
      if (feedback === null) return;
      if (feedback === 'missing') { out.textContent = translate('Choose an answer first.','প্রথমে একটি উত্তর নির্বাচন করুন।'); return; }
      const correct = feedback === question.answerIndex;
      out.dataset.correct = String(correct);
      out.append(document.createTextNode(translate(correct?'Correct. ':'Not quite. ',correct?'সঠিক। ':'সঠিক নয়। ')));
      out.append(document.createTextNode(translate('Answer: ','উত্তর: ')));
      appendText(out,question.options[question.answerIndex],optionText(question.answerIndex),false);
      out.append(document.createTextNode('. '));
      appendText(out,question.explanation,fieldText('explanation'),!translations[language]);
    }
    localized.push(renderFeedback);
    button.addEventListener('click', () => {
      const chosen = field.querySelector('input:checked');
      feedback = chosen ? Number(chosen.value) : 'missing';
      renderFeedback();
    });
    field.addEventListener('change', () => { feedback = null; renderFeedback(); });
    field.append(button, out); parent.append(field);
  }
  const qSearch = q => q ? [q.prompt, ...(Array.isArray(q.options)?q.options:[]),q.explanation] : [];
  function alignedQuestions(r) {
    return Object.fromEntries(enabled.filter(d=>d.id!=='en').map(d=>{
      const qs=locales.translation(r,d.id)?.questions;
      return [d.id,Array.isArray(qs)&&qs.length===r.questions.length?qs:[]];
    }));
  }
  function allText(r,key,legacyKey) {return [r[key],...Object.values(content(r,key,legacyKey))];}
  function resourceText(r) {
    let values = ['title','concept','example','activity'].flatMap(k=>allText(r,k));
    const translated = alignedQuestions(r);
    r.questions.forEach((q,i)=>values.push(...qSearch(q),...Object.values(translated).flatMap(qs=>qSearch(translatedQuestion(q,qs[i])))));
    return values;
  }
  Promise.all([json('catalog.json'), json('resources.json')]).then(([catalog, data]) => {
    if (catalog.schema !== 1 || data.schema !== 1 || catalog.id !== data.id || !Array.isArray(catalog.stages) || !Array.isArray(data.resources)) throw new Error('Invalid catalog');
    const resources = data.resources.filter(r => r.status === 'available');
    const byId = new Map(resources.map(r => [r.id,r]));
    const byStage = new Map(catalog.stages.map(s=>[s.id,s]));
    const resourceItems = [], stageItems = [], navItems = [], modelBuilders = new Map();
    stageNav.replaceChildren(); library.replaceChildren(); blueprint.replaceChildren();
    function addNav(id, label, bnLabel) {
      const a = anchor(id,'education-chip'); bind(a,label,bnLabel);
      stageNav.append(a); navItems.push([id,a]);
    }
    addNav('all','All','সব');
    catalog.stages.forEach(s => addNav(s.id,s.label,content(s,'label','bnLabel')));
    for (const resource of resources) {
      const stage = byStage.get(resource.stage);
      if (!stage) continue;
      const subject = stage.subjects.find(s=>s.id===resource.subject);
      if (!subject) continue;
      const item = node('details', null, 'education-resource'); item.id = resource.id;
      const summary = node('summary');
      const subtitle = node('span',null,'education-subtitle');
      localized.push(()=>{
        subtitle.replaceChildren(); appendText(subtitle,stage.label,content(stage,'label','bnLabel'));
        subtitle.append(document.createTextNode(' · '));
        appendText(subtitle,subject.label,content(subject,'label','bnLabel'));
        subtitle.append(document.createTextNode(' · '+resource.minutes+translate(' min',' মিনিট')));
      });
      summary.append(subtitle,uiNode('h3',resource.title,content(resource,'title')));
      item.append(summary);
      let hydrated=false;
      function ensureModel(renderNow=true) {
        if (hydrated) return;
        const firstBinding=localized.length;
        const model = node('div',null,'education-model');
        model.append(uiNode('h4','Understand','বুঝে নিন'),uiNode('p',resource.concept,content(resource,'concept')));
        const ex = node('div',null,'education-example');
        ex.append(uiNode('h4','Worked example','সমাধানসহ উদাহরণ'),uiNode('p',resource.example,content(resource,'example')));
        const activity = node('div',null,'education-activity');
        activity.append(uiNode('h4','Try it','নিজে করে দেখুন'),uiNode('p',resource.activity,content(resource,'activity')));
        model.append(ex,activity);
        const translated = alignedQuestions(resource);
        resource.questions.forEach((q,i)=>addQuiz(model,q,Object.fromEntries(Object.entries(translated).map(([code,qs])=>[code,qs[i]])),i,resource.id));
        item.append(model); hydrated=true;
        // New bindings must use the current locale, including when this is
        // the first lesson opened after a language switch.
        if(renderNow) localized.slice(firstBinding).forEach(update=>update());
      }
      modelBuilders.set(resource.id,ensureModel);
      if(lazyLessonBodies){
        item.addEventListener('toggle',()=>{if(item.open)ensureModel();});
      }else ensureModel(false);
      library.append(item);
      resourceItems.push({item,resource,text:norm([...resourceText(resource),...allText(stage,'label','bnLabel'),...allText(subject,'label','bnLabel'),...allText(subject,'outline','bnOutline')].join(' '))});
    }
    for (const stage of catalog.stages) {
      const section = node('article',null,'education-stage'); section.id = stage.id;
      const head = node('header',null,'education-stage-header');
      const count=node('small');localized.push(()=>count.textContent=locales.format(language,'education.subjectCount','{count} subject groups',{count:stage.subjects.length}));head.append(uiNode('h3',stage.label,content(stage,'label','bnLabel')),count);
      const list = node('ul',null,'education-subjects'), subItems = [];
      for (const sub of stage.subjects) {
        const row = node('li',null,'education-subject');
        const sh = node('div',null,'education-subject-head');
        const ready = sub.resourceIds.some(id=>byId.has(id));
        const tag = uiNode('span',ready?'Starter available':'Planned',ready?'প্রারম্ভিক পাঠ উপলব্ধ':'পরিকল্পিত','education-tag'); tag.dataset.ready=String(ready);
        sh.append(uiNode('h4',sub.label,content(sub,'label','bnLabel')),tag);
        row.append(sh,uiNode('p',sub.outline,content(sub,'outline','bnOutline')));
        const labels = [];
        for (const id of sub.resourceIds) {
          const res = byId.get(id);
          if (res) {
            const link = anchor(id);
            localized.push(()=>{
              link.replaceChildren(document.createTextNode(translate('Open: ','খুলুন: ')));
              appendText(link,res.title,content(res,'title'));
            });
            row.append(link); labels.push(...allText(res,'title'));
          }
        }
        list.append(row);subItems.push({row,text:norm([...allText(stage,'label','bnLabel'),...allText(sub,'label','bnLabel'),...allText(sub,'outline','bnOutline'),...labels].join(' '))});
      }
      section.append(head,list);blueprint.append(section);stageItems.push({section,stage,subItems});
    }
    const emptyLibrary=uiNode('p','No published starter lessons match this filter.','এই অনুসন্ধানে কোনও প্রকাশিত প্রারম্ভিক পাঠ মেলেনি।','education-blank');
    const emptyBlueprint=uiNode('p','No blueprint topics match this filter.','এই অনুসন্ধানে পরিকল্পনার কোনও বিষয় মেলেনি।','education-blank');
    library.append(emptyLibrary);blueprint.append(emptyBlueprint);
    function hashId() {
      try { return decodeURIComponent(location.hash.slice(1)); } catch (_) { return ''; }
    }
    function active() {
      const hash = hashId();
      return byStage.has(hash)?hash:(byId.has(hash)?byId.get(hash).stage:'all');
    }
    function filter() {
      const stageId=active(), words=norm(search.value).trim().split(/\s+/).filter(Boolean);
      const matches = text => words.every(w=>text.includes(w));
      const inStage = id=>stageId==='all'||stageId===id;
      let rCount=0,sCount=0;
      for (const {item,resource,text} of resourceItems) {
        item.hidden=!(inStage(resource.stage)&&matches(text)); if (!item.hidden) rCount++;
      }
      for (const {section,stage,subItems} of stageItems) {
        let n=0;for (const {row,text} of subItems) {row.hidden=!matches(text);if(!row.hidden)n++}
        section.hidden=!(inStage(stage.id)&&n);if(!section.hidden)sCount+=n;
      }
      for (const [id,a] of navItems) {
        if(id===stageId)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');
      }
      emptyLibrary.hidden=rCount>0;emptyBlueprint.hidden=sCount>0;
      status.textContent=locales.format(language,'education.counts','{lessons} starter lesson'+(rCount===1?'':'s')+' · {subjects} subject group'+(sCount===1?'':'s'),{lessons:rCount,subjects:sCount});
    }
    function route() {
      search.value='';filter();
      const id=hashId();
      if(byId.has(id)){
        const item=document.getElementById(id);if(item){modelBuilders.get(id)?.();item.open=true;requestAnimationFrame(()=>item.scrollIntoView({block:'start'}))}
      }
    }
    search.addEventListener('input',filter);
    window.addEventListener('hashchange',route);
    if(lazyLessonBodies){
      // Preserve printing of expanded lessons even if a disclosure was opened
      // immediately before print. Closed lessons remain closed as before.
      window.addEventListener('beforeprint',()=>{
        for(const {item,resource} of resourceItems)if(item.open)modelBuilders.get(resource.id)?.();
      });
    }
    document.addEventListener('keydown',e=>{
      if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
      if(e.key==='/'&&!(e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable="true"]'))){e.preventDefault();search.focus()}
      if(e.key==='Escape'&&document.activeElement===search&&search.value){search.value='';filter()}
    });
    afterLanguage.push(filter);
    setLanguage(language,false);
    route();
  }).catch(error => {
    const alert=uiNode('p','The local learning catalog could not be loaded.','স্থানীয় পাঠতালিকা খোলা যায়নি।','education-blank');alert.setAttribute('role','alert');
    const retry=uiNode('button','Retry','আবার চেষ্টা করুন','education-check');
    retry.type='button';
    // A local/network read can occasionally fail. Reload the same document to
    // retry with a clean renderer, retaining the route hash and saved locale.
    retry.addEventListener('click',()=>location.reload());
    blueprint.replaceChildren(alert,retry);
    localized.push(()=>{status.textContent=translate('Catalog unavailable','পাঠতালিকা উপলব্ধ নয়');});
    setLanguage(language,false);console.error(error);
  });
})();
