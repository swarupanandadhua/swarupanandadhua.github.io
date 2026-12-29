(() => {
  'use strict';
  const root = new URL('.', document.currentScript.src);
  const url = p => new URL(p, root).href;
  // Package builder sets this array to the selected offline modules. null = complete website.
  const included = null; // @module-selection
  window.SanskritiContentModules=included;
  const packagedApp = null; // @app-selection
  const apps = {
    medha:{name:'Medha',mark:'मे',entry:'medha/index.html',modules:['notes','tests']},
    swara:{name:'Swara',mark:'♫',entry:'swara/index.html',modules:['swara']},
    sanskriti:{name:'Sanskriti',mark:'ॐ',entry:'sanskriti/index.html',modules:['veda','purana','kavya','sanskrit']},
    akshar:{name:'Akshar',mark:'অ',entry:'akshar/index.html',modules:['akshar']}
  };
  const app = apps[packagedApp] || null;
  const selectedHome = document.body.dataset.siteApp || packagedApp;
  window.SanskritiAppId=packagedApp;

  const groups = [
    {id:'scriptures',app:'sanskriti',label:'Scriptures',title:'Sacred texts & epics',mark:'ॐ',description:'Original Sanskrit texts, with meanings and stories where available.',items:[
      ['veda','Vedas & Upanishads','sanskriti/veda/veda.html','Four Vedas and the 108 Muktika Upanishads','वेद उपनिषद्'],
      ['purana','Puranas','sanskriti/purana/purana.html','The eighteen Mahapuranas, organized by chapter','पुराण'],
      ['kavya','Ramayana','sanskriti/kavya/ramayana.html','Original verses, kāṇḍas and chapters','रामायण'],
      ['kavya','Mahabharata','sanskriti/kavya/mahabharata.html','Original text, parvas and chapters','महाभारत'],
      ['kavya','Ramayana stories','sanskriti/kavya/ramayana_stories.html','100 source-based Sanskrit prose stories with Bengali translations','रामकथा'],
      ['kavya','Mahabharata stories','sanskriti/kavya/mahabharata_stories.html','100 source-based Sanskrit prose stories with Bengali translations','भारतकथा'],
      ['sanskrit','Gita collection','sanskriti/sanskrit.html#book=bhagvad_gita','Gita texts and available meanings','गीता'],
    ]},
    {id:'sanskrit',app:'sanskriti',label:'Sanskrit',title:'Sanskrit studies',mark:'अ',description:'Language learning, traditional literature and practice.',items:[
      ['sanskrit','Classical Sanskrit library','sanskriti/sanskrit.html','Browse yoga, Gita, grammar and other classical texts','संस्कृत वाङ्मय'],
      ['sanskrit','Vyakarana texts','sanskriti/sanskrit.html#book=ashtadhyayi','Aṣṭādhyāyī, Dhātupāṭha, Laghu Siddhānta Kaumudī and Amarakośa','व्याकरण grammar पाणिनि'],
      ['sanskrit','Vyakarana lessons','sanskriti/vyakarana/vyakarana.html','Sanskrit grammar and practice','व्याकरण grammar'],
      ['sanskrit','Yoga','sanskriti/sanskrit.html#book=patanjali_yogasutra','Yoga texts','योग'],
      ['sanskrit','Stotram','sanskriti/sanskrit.html#book=stotram','Sanskrit hymns and devotional verses','स्तोत्र'],
      ['sanskrit','Manu Smriti','sanskriti/sanskrit.html#book=manu_smriti','Text and available word meanings','मनुस्मृति'],
      ['sanskrit','Kautilya Arthashastra','sanskriti/sanskrit.html#book=kautilya_artha_shastra_01','Classical treatise on polity and statecraft','अर्थशास्त्र'],
      ['sanskrit','Brihat Parashara Hora Shastra','sanskriti/sanskrit.html#book=brihat_parashara_hora_shastram','Traditional Sanskrit text','ज्योतिष'],
      ['sanskrit','Shri Parashurama Kalpasutram','sanskriti/sanskrit.html#book=shri_parashurama_kalpasutram','Traditional Sanskrit text','कल्पसूत्र'],
      ['sanskrit','Agastya stories','sanskriti/stories/agastya.html','Stories in Sanskrit','अगस्त्य'],
    ]},
    {id:'literature',app:'akshar',label:'Bengali',title:'Bengali literature',mark:'অ',description:'A Bengali reading library, with bilingual stories.',items:[
      ['akshar','Rabindranath Tagore','akshar/rabindranath.html','Poems, songs, stories, novels, plays and essays','রবীন্দ্রনাথ ঠাকুর রবীন্দ্র পাঠাগার'],
      ['akshar','সমকালীন বাংলা গল্প','akshar/modern.html','Contemporary Bengali fiction and published reading links','আধুনিক দেবারতি অভীক স্মরণজিৎ সায়ক'],
      ['akshar','Bengali & Sanskrit stories','akshar/bengali_stories.html','Bengali stories with Sanskrit translations','বাংলা গল্প संस्कृत'],
    ]},
    {id:'neet',app:'medha',label:'NEET',title:'NEET preparation',mark:'मे',description:'NCERT textbook extracts and chapter-wise practice.',items:[
      ['tests','Biology','medha/tests/biology-mcq.html','NCERT Biology concepts and section-wise MCQ exercises','NCERT biology botany physiology ecology'],
      ['tests','বাংলা PYQ','medha/tests/biology-mcq.html?mode=pyq&lang=bn','NEET Biology previous-year questions in Bengali, organised by examination','NEET Bengali বাংলা বিগত বছরের প্রশ্ন biology PYQ'],
      ['notes','NCERT-Extract','medha/notes/ncert-extract.html','Full chapter notes organized by topic; diagrams and section exercises','NCERT chemistry biology'],
      ['tests','QBank','medha/tests/qbank.html','Chemistry, physics and integrated Biology practice','NEET quiz questions test'],
    ]},
    {id:'music',app:'swara',label:'Music',title:'Music catalogue',mark:'♫',description:'Browse Bengali and Hindi songs offline; listening links need internet.',items:[
      ['swara','Song catalogue','swara/index.html','Artists, albums, movies and original release years','music গান Hindi Bengali artist songs'],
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
      if(included===null||included.includes('notes'))items.push(['notes','NCERT notes','medha/notes/ncert-extract.html']);
      if(included===null||included.includes('tests'))items.push(
        ['tests','Biology','medha/tests/biology-mcq.html'],
        ['tests','Chemistry','medha/tests/chemistry-mcq.html'],
        ['tests','Physics','medha/tests/physics-mcq.html'],
        ['tests','বাংলা PYQ','medha/tests/biology-mcq.html?mode=pyq&lang=bn'],
        ['tests','QBank','medha/tests/qbank.html']);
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
    const brand=link(app?.name || 'Sanskriti',app?.entry || 'index.html','site-brand');
    const om=el('span',app?.mark || 'ॐ','site-brand-mark');om.setAttribute('aria-hidden','true');brand.prepend(om);header.append(brand);
    const toggle=el('button','Menu','site-menu-toggle');toggle.type='button';toggle.setAttribute('aria-controls','site-navigation');toggle.setAttribute('aria-expanded','false');header.append(toggle);
    const nav=el('nav',null,'site-nav');nav.id='site-navigation';nav.setAttribute('aria-label','Main navigation');
    const list=el('ul');nav.append(list);
    const menus=[];
    const navGroups = app ? catalog : Object.entries(apps).map(([id,info])=>{
      const parts=catalog.filter(g=>g.app===id);return {id,label:info.name+(id==='medha'?' · NEET':''),items:parts.flatMap(g=>g.items),entry:info.entry};
    }).filter(g=>g.items.length);
    for(const g of navGroups){
      const li=el('li');
      if(g.items.length===1){
        li.append(link(g.label,g.items[0][2]));
      }else{
        const detail=el('details',null,'site-dropdown'),summary=el('summary',g.label),inner=el('ul',null,'site-dropdown-menu');
        detail.append(summary,inner);
        if(g.entry){const home=el('li');home.append(link('Open '+apps[g.id].name,g.entry));inner.append(home)}
        for(const [,label,path] of g.items){const item=el('li');item.append(link(label,path));inner.append(item)}
        if(inner.querySelector('[aria-current=page]')||(['neet','medha'].includes(g.id)&&/\/(notes|tests)\//.test(location.pathname)))summary.classList.add('site-current-group');
        li.append(detail);menus.push(detail);
      }
      list.append(li);
    }
    header.append(nav);mount.replaceWith(header);
    const mq=matchMedia('(max-width: 760px)');
    const closeGroups=except=>menus.forEach(m=>{if(m!==except)m.open=false});
    function position(m){
      const inner=m.querySelector('ul');inner.style.left='';inner.style.right='';
      if(mq.matches||!m.open)return;
      const rect=m.getBoundingClientRect(),width=inner.getBoundingClientRect().width,w=document.documentElement.clientWidth;
      inner.style.left=Math.max(8,Math.min(rect.left,w-width-8))-rect.left+'px';
      inner.style.right='auto';
    }
    function setMenu(open,focus=false){
      open=Boolean(open&&mq.matches);
      header.classList.toggle('is-menu-open',open);toggle.setAttribute('aria-expanded',String(open));
      nav.inert=mq.matches&&!open;
      if(!open)closeGroups();
      if(open)nav.querySelector('summary,a')?.focus();
      else if(focus)toggle.focus();
    }
    for(const m of menus){
      const summary=m.querySelector('summary');
      m.addEventListener('toggle',()=>{if(m.open){closeGroups(m);position(m)}});
      summary.addEventListener('keydown',e=>{if(e.key==='ArrowDown'){e.preventDefault();closeGroups(m);m.open=true;position(m);m.querySelector('ul a')?.focus()}});
    }
    toggle.addEventListener('click',()=>setMenu(toggle.getAttribute('aria-expanded')!=='true'));
    document.addEventListener('pointerdown',e=>{if(!header.contains(e.target)){closeGroups();if(header.classList.contains('is-menu-open'))setMenu(false)}});
    document.addEventListener('keydown',e=>{
      if(e.key!=='Escape')return;
      const opened=menus.find(m=>m.open);
      if(opened){opened.open=false;opened.querySelector('summary').focus();e.preventDefault()}
      else if(header.classList.contains('is-menu-open')){setMenu(false,true);e.preventDefault()}
    });
    nav.addEventListener('click',e=>{if(e.target.closest('a'))setMenu(false)});
    window.addEventListener('resize',()=>menus.forEach(position));
    const changed=()=>{closeGroups();setMenu(false)};
    if(mq.addEventListener)mq.addEventListener('change',changed);else mq.addListener(changed);
    setMenu(false);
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
    const desc={medha:'NCERT notes and NEET question bank.',swara:'Bengali and Hindi songs, with external listening links.',sanskriti:'Vedas, Puranas, epics and Sanskrit literature.',akshar:'Tagore, modern Bengali fiction and bilingual stories.'}[id];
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

      li.append(a);list.append(li);rows.push({li,text:[g.title,g.label,label,desc,keywords].join(' ').toLocaleLowerCase()});
    }
    section.append(list);library.append(section);sections.push({section,rows});
  }
  const normalize=v=>v.normalize('NFKC').toLocaleLowerCase().trim();
  function filter(){
    const words=normalize(search.value).split(/\s+/).filter(Boolean);let count=0;
    for(const {section,rows} of sections){let n=0;for(const {li,text} of rows){li.hidden=!words.every(w=>normalize(text).includes(w));if(!li.hidden)n++}section.hidden=n===0;count+=n}
    status.textContent=count?words.length?count+' matching collection'+(count===1?'':'s'):'':'No matching collections.';
  }
  search?.addEventListener('input',filter);
  filter();
})();
