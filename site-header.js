(() => {
  'use strict';
  const root = new URL('.', document.currentScript.src);
  const url = p => new URL(p, root).href;
  // Search keys only: ignore invisible formatting differences and accept
  // Bengali/Devanagari digits as equivalents of ASCII decimal digits.
  // Content, labels, IDs and URLs are never changed.
  const normalizeSearch = value => String(value ?? '')
    .replace(/[\u200B-\u200D\u2060\uFEFF]/g,'')
    .normalize('NFKC')
    .replace(/[\u09E6-\u09EF]/g,c=>String(c.charCodeAt(0)-0x09E6))
    .replace(/[\u0966-\u096F]/g,c=>String(c.charCodeAt(0)-0x0966))
    .toLocaleLowerCase().trim();
  window.SiteSearchNormalize=normalizeSearch;
  if(!document.querySelector('link[rel~=icon]')){const icon=document.createElement('link');icon.rel='icon';icon.type='image/svg+xml';icon.href=url('favicon.svg');document.head.append(icon)}
  // Package builder sets this array to the selected offline modules. null = complete website.
  const included = null; // @module-selection
  window.SanskritiContentModules=included;
  const packagedApp = null; // @app-selection
  // Ordered by public module name; stable internal IDs retain native progress.
  const apps = {
    smriti:{name:'Smriti',mark:'स्मृ',entry:'smriti/index.html',modules:['smriti-school'],description:'Classes 1–4: primary learning and practice.'},
    'medha-school':{name:'Medha',mark:'मे',entry:'medha/index.html',modules:['medha-school'],description:'Classes 5–10: school subject blueprints and starter lessons.'},
    medha:{name:'Prajna',mark:'प्र',entry:'prajna/index.html',modules:['notes','tests'],description:'Classes 11–12: NCERT notes and NEET question bank.'},
    chetana:{name:'Chetana',mark:'चे',entry:'chetana/index.html',modules:['chetana-college'],description:'Bachelor’s degree: undergraduate discipline blueprints and starter lessons.'},
    swara:{name:'Swara',mark:'♫',entry:'swara/index.html',modules:['swara'],description:'Bengali and Hindi songs, playlists and audio links.'},
    sanskriti:{name:'Akshara',mark:'ॐ',entry:'akshara/index.html',modules:['veda','purana','kavya','sanskrit','akshar'],description:'Sanskrit and Bengali literature: classical texts, novels, stories, poetry and more.'}
  };
  const app = apps[packagedApp] || null;
  const selectedHome = document.body.dataset.siteApp || packagedApp;
  window.SanskritiAppId=packagedApp;

  const groups = [
    {"id":"smriti-education","app":"smriti","label":"Primary education","title":"Primary education","mark":"स्मृ","description":"An age-appropriate primary learning library: guided reading, everyday mathematics, environmental observation and creative activities.","items":[["smriti-school","Learning home","smriti/index.html","Classes 1–4 · Starter learning resources","Classes 1–4"],["smriti-school","Class 1","smriti/index.html#class-1","Language & reading · Mathematics · Our world · Creative activities · learning outline","Class 1"],["smriti-school","Class 2","smriti/index.html#class-2","Language & reading · Mathematics · Our world · Creative activities · learning outline","Class 2"],["smriti-school","Class 3","smriti/index.html#class-3","Language & reading · Mathematics · Environmental learning · Creative activities · learning outline","Class 3"],["smriti-school","Class 4","smriti/index.html#class-4","Language & reading · Mathematics · Environmental learning · Creative activities · learning outline","Class 4"]]},
    {"id":"medha-school-education","app":"medha-school","label":"Middle and secondary education","title":"Middle and secondary education","mark":"मे","description":"A class-by-class library for school mathematics, science, languages, social studies and projects.","items":[["medha-school","Learning home","medha/index.html","Classes 5–10 · Starter learning resources","Classes 5–10"],["medha-school","Class 5","medha/index.html#class-5","Mathematics · Science · Social studies · Languages · Skills & projects · learning outline","Class 5"],["medha-school","Class 6","medha/index.html#class-6","Mathematics · Science · Social studies · Languages · Skills & projects · learning outline","Class 6"],["medha-school","Class 7","medha/index.html#class-7","Mathematics · Science · Social studies · Languages · Skills & projects · learning outline","Class 7"],["medha-school","Class 8","medha/index.html#class-8","Mathematics · Science · Social studies · Languages · Skills & projects · learning outline","Class 8"],["medha-school","Class 9","medha/index.html#class-9","Mathematics · Science · Social studies · Languages · Skills & projects · learning outline","Class 9"],["medha-school","Class 10","medha/index.html#class-10","Mathematics · Science · Social studies · Languages · Skills & projects · learning outline","Class 10"]]},
    {"id":"chetana-education","app":"chetana","label":"Undergraduate studies","title":"Undergraduate studies","mark":"चे","description":"A foundation-first undergraduate library, organized by discipline, with study skills and independently authored practice.","items":[["chetana-college","Learning home","chetana/index.html","Bachelor’s degree · Starter learning resources","Bachelor’s degree"],["chetana-college","Mathematics & statistics","chetana/index.html#mathematics","Foundations · Further study · learning outline","Mathematics & statistics"],["chetana-college","Natural sciences","chetana/index.html#science","Foundations · Further study · learning outline","Natural sciences"],["chetana-college","Computing & data","chetana/index.html#computing","Foundations · Further study · learning outline","Computing & data"],["chetana-college","Humanities & languages","chetana/index.html#humanities","Foundations · Further study · learning outline","Humanities & languages"],["chetana-college","Social sciences","chetana/index.html#social","Foundations · Further study · learning outline","Social sciences"],["chetana-college","Commerce & management","chetana/index.html#commerce","Foundations · Further study · learning outline","Commerce & management"],["chetana-college","Research & study skills","chetana/index.html#research","Foundations · Further study · learning outline","Research & study skills"]]},

    {id:'scriptures',app:'sanskriti',label:'Scriptures',title:'Sacred texts & epics',mark:'ॐ',description:'Original Sanskrit texts, with meanings and stories where available.',items:[
      ['veda','Vedas & Upanishads','akshara/veda/veda.html','Four Vedas and the 108 Muktika Upanishads','वेद उपनिषद्'],
      ['purana','Puranas','akshara/purana/purana.html','The eighteen Mahapuranas, organized by chapter','पुराण'],
      ['purana','श्रीमद्भागवतम् · सरलकथाः','akshara/purana/bhagavata-stories.html','Simple Sanskrit retellings with Bengali meanings','Bhagavata Purana ভাগবত सरलकथाः'],
      ['kavya','Ramayana','akshara/kavya/ramayana.html','Original verses, kāṇḍas and chapters','रामायण'],
      ['kavya','Mahabharata','akshara/kavya/mahabharata.html','Original text, parvas and chapters','महाभारत'],
      ['kavya','Ramayana stories','akshara/kavya/ramayana_stories.html','100 source-based Sanskrit prose stories with Bengali translations','रामकथा'],
      ['kavya','Mahabharata stories','akshara/kavya/mahabharata_stories.html','100 source-based Sanskrit prose stories with Bengali translations','भारतकथा'],
      ['sanskrit','Gita collection','akshara/sanskrit.html#book=bhagvad_gita','Gita texts and available meanings','गीता'],
    ]},
    {id:'sanskrit',app:'sanskriti',label:'Sanskrit',title:'Sanskrit studies',mark:'अ',description:'Language learning, traditional literature and practice.',items:[
      ['sanskrit','Classical Sanskrit library','akshara/sanskrit.html','Browse yoga, Gita, grammar and other classical texts','संस्कृत वाङ्मय'],
      ['sanskrit','Vyakarana texts','akshara/sanskrit.html#book=ashtadhyayi','Aṣṭādhyāyī, Dhātupāṭha, Laghu Siddhānta Kaumudī and Amarakośa','व्याकरण grammar पाणिनि'],
      ['sanskrit','Vyakarana lessons','akshara/vyakarana/vyakarana.html','Sanskrit grammar and practice','व्याकरण grammar'],
      ['sanskrit','Yoga','akshara/sanskrit.html#book=patanjali_yogasutra','Yoga texts','योग'],
      ['sanskrit','Stotram','akshara/sanskrit.html#book=stotram','Sanskrit hymns and devotional verses','स्तोत्र'],
      ['sanskrit','Manu Smriti','akshara/sanskrit.html#book=manu_smriti','Text and available word meanings','मनुस्मृति'],
      ['sanskrit','Kautilya Arthashastra','akshara/sanskrit.html#book=kautilya_artha_shastra_01','Classical treatise on polity and statecraft','अर्थशास्त्र'],
      ['sanskrit','Brihat Parashara Hora Shastra','akshara/sanskrit.html#book=brihat_parashara_hora_shastram','Traditional Sanskrit text','ज्योतिष'],
      ['sanskrit','Shri Parashurama Kalpasutram','akshara/sanskrit.html#book=shri_parashurama_kalpasutram','Traditional Sanskrit text','कल्पसूत्र'],
      ['sanskrit','Agastya stories','akshara/stories/agastya.html','Stories in Sanskrit','अगस्त्य'],
    ]},
    {id:'literature',app:'sanskriti',label:'Bengali',title:'Bengali literature',mark:'স',description:'A Bengali reading library, with bilingual stories.',items:[
      ['akshar','বাংলা পাঠাগার','akshara/bengali/index.html','Featured Bengali writers and original works','বাংলা সাহিত্য'],
      ['akshar','বাংলা লেখক ও রচনা','akshara/bengali/authors.html','Featured Bengali authors and selected works','বাংলা সাহিত্য বঙ্কিম শরৎচন্দ্র বিভূতিভূষণ সুকুমার'],
      ['akshar','Rabindranath Tagore','akshara/bengali/rabindranath.html','Poems, songs, stories, novels, plays and essays','রবীন্দ্রনাথ ঠাকুর রবীন্দ্র পাঠাগার'],
      ['akshar','সমকালীন বাংলা গল্প','akshara/bengali/modern.html','Contemporary Bengali fiction and published reading links','আধুনিক দেবারতি অভীক স্মরণজিৎ সায়ক'],
      ['akshar','Bengali & Sanskrit stories','akshara/bengali/bengali_stories.html','Bengali stories with Sanskrit translations','বাংলা গল্প संस्कृत'],
    ]},
    {id:'neet',app:'medha',label:'NEET',title:'NEET preparation',mark:'प्र',description:'Classes 11–12: NCERT textbook extracts and NEET chapter-wise practice.',items:[
      ['tests','Biology','prajna/tests/biology-mcq.html','NCERT Biology concepts and section-wise MCQ exercises','NCERT biology botany physiology ecology'],
      ['tests','বাংলা PYQ','prajna/tests/biology-mcq.html?mode=pyq&lang=bn','NEET Biology previous-year questions in Bengali, organised by examination','NEET Bengali বাংলা বিগত বছরের প্রশ্ন biology PYQ'],
      ['notes','NCERT-Extract','prajna/notes/ncert-extract.html','Chapter notes organized by topic; diagrams and section exercises','NCERT chemistry biology physics'],
      ['tests','QBank','prajna/tests/qbank.html','Chemistry, physics and integrated Biology practice','NEET quiz questions test'],
    ]},
    {id:'music',app:'swara',label:'Music',title:'Music catalogue',mark:'♫',description:'Browse Bengali and Hindi songs offline; listening links need internet.',items:[
      ['swara','Featured Bengali artists','swara/index.html#featured','Subhamita, Shreya and Srikanta albums and songs','বাংলা শুভমিতা শ্রেয়া শ্রীকান্ত'],
      ['swara','Song catalogue','swara/index.html#catalogue','Artists, albums, movies and original release years','music গান Hindi Bengali artist songs'],
      ['swara','Saved playlists','swara/index.html#playlists','Bhagavad Gita recordings in Hindi and Bengali; individual video links','गीता গীতা audio playlists'],
      ['swara','Devotional music','swara/index.html#devotional','Saved links to devotional songs and chants','mantra devotional'],
    ]}
  ];
  const catalog = groups.map(g => ({...g,items:g.items.filter(i => included===null || included.includes(i[0]))})).filter(g=>g.items.length);
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const link=(label,path,cls)=>{const n=el('a',label,cls);n.href=url(path);const dst=new URL(n.href),cur=new URL(location.href);if(dst.pathname===cur.pathname&&(dst.searchParams.get('mode')||'')===(cur.searchParams.get('mode')||'')&&(!dst.hash||dst.hash===cur.hash||new URLSearchParams(dst.hash.slice(1)).get('book')&&new URLSearchParams(dst.hash.slice(1)).get('book')===new URLSearchParams(cur.hash.slice(1)).get('book')))n.setAttribute('aria-current','page');return n};
  function nativeNavigation(mount){
    // Packaged apps share the reader drawer, rather than duplicating a top bar.
    document.documentElement.classList.add('native-app-layout');
    document.body.classList.add('native-app');
    document.body.dataset.nativeApp=packagedApp;
    let sidebar=document.querySelector('.reader-sidebar');
    let main=document.querySelector('main');
    let toggle=document.querySelector('.reader-menu-button');
    const standalone=!sidebar;
    if(standalone){
      document.body.classList.add('reader-page','native-app-standalone');
      sidebar=el('aside',null,'reader-sidebar native-app-sidebar');sidebar.id='native-app-sidebar';
      sidebar.setAttribute('aria-label',app.name+' navigation');
      mount.replaceWith(sidebar);
      if(main){
        main.classList.add('reader-main');
        toggle=el('button','Navigation','reader-menu-button native-app-menu-button');
        toggle.id='native-app-menu-button';toggle.type='button';toggle.setAttribute('aria-controls',sidebar.id);toggle.setAttribute('aria-expanded','false');
        main.prepend(toggle);
      }
    }else{
      mount.remove();
      if(!sidebar.id)sidebar.id='native-app-sidebar';
    }
    const nav=el('nav',null,'native-app-navigation');nav.setAttribute('aria-label',app.name+' collections');
    const brand=link(app.name,app.entry,'native-app-brand'),mark=el('span',app.mark,'native-app-mark');mark.setAttribute('aria-hidden','true');brand.prepend(mark);
    nav.append(brand);
    const details=el('details',null,'native-app-collections');details.open=standalone;
    details.append(el('summary',standalone?'Collections':'Switch collection'));
    const menu=el('div',null,'native-app-collection-list');
    let groupsForApp=catalog.filter(g=>g.app===packagedApp);
    // Subjects are direct destinations in the installed NEET app.
    if(packagedApp==='medha'){
      const items=[];
      if(included===null||included.includes('notes'))items.push(['notes','NCERT notes','prajna/notes/ncert-extract.html']);
      if(included===null||included.includes('tests'))items.push(
        ['tests','Biology','prajna/tests/biology-mcq.html'],
        ['tests','Chemistry','prajna/tests/chemistry-mcq.html'],
        ['tests','Physics','prajna/tests/physics-mcq.html'],
        ['tests','বাংলা PYQ','prajna/tests/biology-mcq.html?mode=pyq&lang=bn'],
        ['tests','QBank','prajna/tests/qbank.html']);
      groupsForApp=[{title:'NEET',items}];
    }
    for(const g of groupsForApp){
      if(groupsForApp.length>1)menu.append(el('div',g.title,'native-app-section-label'));
      for(const [,label,path] of g.items)menu.append(link(label,path,'native-app-collection-link'));
    }
    details.append(menu);nav.append(details);sidebar.prepend(nav);
    if(standalone && packagedApp==='swara'){
      const artists=document.getElementById('artist-chips');
      if(artists){
        const box=el('section',null,'native-swara-artists');box.append(el('h2','Artists'),artists);sidebar.append(box);
      }
    }
    // The existing reader controllers own the drawer on content pages. A
    // standalone landing/catalogue uses the same controller after defer loads.
    const closeOnMobile=()=>{
      if(matchMedia('(max-width: 760px)').matches&&toggle?.getAttribute('aria-expanded')==='true')toggle.click();
    };
    nav.addEventListener('click',e=>{if(e.target.closest('a'))closeOnMobile()});
    if(standalone){
      sidebar.addEventListener('click',e=>{if(e.target.closest('.swara-chip'))closeOnMobile()});
      const install=()=>{if(main&&toggle&&window.SiteReaderUI)window.SiteReaderUI.initSidebar(sidebar,toggle)};
      if(document.readyState==='loading'||!window.SiteReaderUI)document.addEventListener('DOMContentLoaded',install,{once:true});else install();
    }
  }
  const mount=document.querySelector('[data-site-header]');
  if(mount&&app)nativeNavigation(mount);
  else if(mount){
    const header=el('header',null,'site-header');
    const brand=link(null,'index.html','site-brand');
    brand.setAttribute('aria-label','Library homepage');
    const om=el('span','ॐ','site-brand-mark');om.setAttribute('aria-hidden','true');
    brand.append(om,el('span','Library','site-brand-name'));header.append(brand);
    const nav=el('nav',null,'site-nav');nav.id='site-navigation';nav.setAttribute('aria-label','Main navigation');
    const list=el('ul');nav.append(list);
    for(const [id,info] of Object.entries(apps)){
      if(!catalog.some(g=>g.app===id))continue;
      const li=el('li'),a=link(info.name,info.entry);
      const appRoot=new URL('.',a.href);
      if(location.pathname.startsWith(appRoot.pathname)){
        a.classList.add('site-current-app');
        // The module is current even on descendant reader pages; preserve
        // aria-current=page, and expose the module landing directory as a page.
        if(location.pathname===appRoot.pathname)a.setAttribute('aria-current','page');
        else if(!a.hasAttribute('aria-current'))a.setAttribute('aria-current','location');
      }
      li.append(a);list.append(li);
    }
    header.append(nav);mount.replaceWith(header);
    const main=document.querySelector('main');
    if(main){
      // Do not modify the hash: reader routes store book/chapter state there.
      if(!main.id){let id='library-main';while(document.getElementById(id))id+='-content';main.id=id;}
      if(!main.hasAttribute('tabindex'))main.tabIndex=-1;
      const skip=el('a','Skip to content','site-skip-link');skip.href='#'+encodeURIComponent(main.id);
      skip.addEventListener('click',e=>{e.preventDefault();main.focus({preventScroll:true});main.scrollIntoView({block:'start',behavior:'instant'});});
      header.before(skip);
    }
  }
  const launcher=document.querySelector('[data-app-launcher]');
  if(launcher && !selectedHome){
    for(const [id,info] of Object.entries(apps)){
      if(!catalog.some(g=>g.app===id))continue;
      const a=link(info.name,info.entry,'app-launcher-link');
      const m=el('span',info.mark,'app-launcher-mark');m.setAttribute('aria-hidden','true');a.prepend(m);launcher.append(a);
    }
  }else if(launcher)launcher.hidden=true;
  const library=document.querySelector('[data-site-library]');
  if(!library)return;
  const search=document.querySelector('#library-search'),status=document.querySelector('#library-status');
  const sections=[];
  const homeGroups = selectedHome ? catalog.filter(g=>g.app===selectedHome) : Object.entries(apps).map(([id,info])=>{
    const parts=catalog.filter(g=>g.app===id);
    const desc=info.description;
    return {id,app:id,label:info.name,title:info.name,mark:info.mark,description:desc,entry:info.entry,items:parts.flatMap(g=>g.items)};
  }).filter(g=>g.items.length);
  for(const g of homeGroups){
    const section=el('section',null,'library-section');section.id=g.id;section.setAttribute('aria-labelledby',g.id+'-title');
    const heading=el('header',null,'library-heading');
    const mark=el('span',g.mark,'library-mark');mark.setAttribute('aria-hidden','true');
    const h=el('h2',g.title);h.id=g.id+'-title';if(g.entry){h.replaceChildren(link(g.title,g.entry,'library-app-link'))}heading.append(mark,h);section.append(heading,el('p',g.description,'library-description'));
    const list=el('ul',null,'library-links'),rows=[];
    for(const [module,label,path,desc,keywords] of g.items){
      const li=el('li'),a=link(label,path,'library-link');
      const title=a.firstChild;a.replaceChildren(el('strong',title.textContent),el('span',desc,'library-link-description'),el('span','›','library-arrow'));

      li.append(a);list.append(li);rows.push({li,text:normalizeSearch([g.title,g.label,label,desc,keywords].join(' '))});
    }
    section.append(list);library.append(section);sections.push({section,rows});
  }
  function filter(){
    const words=normalizeSearch(search.value).split(/\s+/).filter(Boolean);let count=0;
    for(const {section,rows} of sections){let n=0;for(const {li,text} of rows){li.hidden=!words.every(w=>text.includes(w));if(!li.hidden)n++}section.hidden=n===0;count+=n}
    status.textContent=count?words.length?count+' matching collection'+(count===1?'':'s'):'':'No matching collections.';
  }
  search?.addEventListener('input',filter);
  if(search)document.addEventListener('keydown',e=>{
    if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
    const editing=e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable="true"]');
    if(e.key==='/'&&!editing){e.preventDefault();search.focus()}
    if(e.key==='Escape'&&document.activeElement===search&&search.value){e.preventDefault();search.value='';filter()}
  });
  filter();
})();
