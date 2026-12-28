(() => {
  'use strict';
  const root = new URL('.', document.currentScript.src);
  const url = p => new URL(p, root).href;
  // Package builder sets this array to the selected offline modules. null = complete website.
  const included = null; // @module-selection
  window.SanskritiContentModules=included;
  const groups = [
    {id:'scriptures',label:'Scriptures',title:'Sacred texts & epics',mark:'ॐ',description:'Original Sanskrit texts, with meanings and stories where available.',items:[
      ['veda','Vedas & Upanishads','veda/veda.html','Four Vedas and the 108 Muktika Upanishads','वेद उपनिषद्'],
      ['purana','Puranas','purana/purana.html','The eighteen Mahapuranas, organized by chapter','पुराण'],
      ['epics','Ramayana','epics/ramayana.html','Original verses, kāṇḍas and chapters','रामायण'],
      ['epics','Mahabharata','epics/mahabharata.html','Original text, parvas and chapters','महाभारत'],
      ['epics','Ramayana stories','epics/ramayana_stories.html','100 source-based Sanskrit prose stories with Bengali translations','रामकथा'],
      ['epics','Mahabharata stories','epics/mahabharata_stories.html','100 source-based Sanskrit prose stories with Bengali translations','भारतकथा'],
      ['sanskrit','Gita collection','sanskrit/sanskrit.html#book=bhagvad_gita','Gita texts and available meanings','गीता'],
    ]},
    {id:'sanskrit',label:'Sanskrit',title:'Sanskrit studies',mark:'अ',description:'Language learning, traditional literature and practice.',items:[
      ['sanskrit','Classical Sanskrit library','sanskrit/sanskrit.html','Browse yoga, Gita, grammar and other classical texts','संस्कृत वाङ्मय'],
      ['sanskrit','Vyakarana texts','sanskrit/sanskrit.html#book=ashtadhyayi','Aṣṭādhyāyī, Dhātupāṭha, Laghu Siddhānta Kaumudī and Amarakośa','व्याकरण grammar पाणिनि'],
      ['sanskrit','Vyakarana lessons','sanskrit/vyakarana/vyakarana.html','Sanskrit grammar and practice','व्याकरण grammar'],
      ['sanskrit','Yoga','sanskrit/sanskrit.html#book=patanjali_yogasutra','Yoga texts','योग'],
      ['sanskrit','Stotram','sanskrit/sanskrit.html#book=stotram','Sanskrit hymns and devotional verses','स्तोत्र'],
      ['sanskrit','Manu Smriti','sanskrit/sanskrit.html#book=manu_smriti','Text and available word meanings','मनुस्मृति'],
      ['sanskrit','Kautilya Arthashastra','sanskrit/sanskrit.html#book=kautilya_artha_shastra_01','Classical treatise on polity and statecraft','अर्थशास्त्र'],
      ['sanskrit','Brihat Parashara Hora Shastra','sanskrit/sanskrit.html#book=brihat_parashara_hora_shastram','Traditional Sanskrit text','ज्योतिष'],
      ['sanskrit','Shri Parashurama Kalpasutram','sanskrit/sanskrit.html#book=shri_parashurama_kalpasutram','Traditional Sanskrit text','कल्पसूत्र'],
      ['sanskrit','Agastya stories','sanskrit/stories/agastya.html','Stories in Sanskrit','अगस्त्य'],
    ]},
    {id:'literature',label:'Bengali',title:'Bengali literature',mark:'অ',description:'A Bengali reading library, with bilingual stories.',items:[
      ['bengali','Rabindranath Tagore','bengali/rabindranath.html','Poems, songs, stories, novels, plays and essays','রবীন্দ্রনাথ ঠাকুর রবীন্দ্র পাঠাগার'],
      ['bengali','সমকালীন বাংলা গল্প','bengali/modern.html','Contemporary Bengali fiction and published reading links','আধুনিক দেবারতি অভীক স্মরণজিৎ সায়ক'],
      ['bengali','Bengali & Sanskrit stories','bengali/bengali_stories.html','Bengali stories with Sanskrit translations','বাংলা গল্প संस्कृत'],
    ]},
    {id:'neet',label:'NEET',title:'NEET preparation',mark:'N',description:'NCERT textbook extracts and chapter-wise practice.',items:[
      ['tests','Biology','tests/biology-mcq.html','NCERT Biology concepts and section-wise MCQ exercises','NCERT biology botany physiology ecology'],
      ['notes','NCERT-Extract','notes/ncert-extract.html','Full chapter notes organized by topic; diagrams and section exercises','NCERT chemistry biology'],
      ['tests','QBank','tests/qbank.html','Chemistry, physics and integrated Biology practice','NEET quiz questions test'],
    ]},
    {id:'music',label:'Music',title:'Devotional music',mark:'♫',description:'External video links; an internet connection is required.',items:[
      ['music','Devotional videos','music/music.html','Watch devotional songs and chants on YouTube','online video mantra'],
    ]}
  ];
  const catalog = groups.map(g => ({...g,items:g.items.filter(i => included===null || included.includes(i[0]))})).filter(g=>g.items.length);
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const link=(label,path,cls)=>{const n=el('a',label,cls);n.href=url(path);const dst=new URL(n.href),cur=new URL(location.href);if(dst.pathname===cur.pathname&&(!dst.hash||dst.hash===cur.hash||new URLSearchParams(dst.hash.slice(1)).get('book')&&new URLSearchParams(dst.hash.slice(1)).get('book')===new URLSearchParams(cur.hash.slice(1)).get('book')))n.setAttribute('aria-current','page');return n};
  const mount=document.querySelector('[data-site-header]');
  if(mount){
    const header=el('header',null,'site-header');
    const brand=link('Sanskriti','index.html','site-brand');
    const om=el('span','ॐ','site-brand-mark');om.setAttribute('aria-hidden','true');brand.prepend(om);header.append(brand);
    const toggle=el('button','Menu','site-menu-toggle');toggle.type='button';toggle.setAttribute('aria-controls','site-navigation');toggle.setAttribute('aria-expanded','false');header.append(toggle);
    const nav=el('nav',null,'site-nav');nav.id='site-navigation';nav.setAttribute('aria-label','Main navigation');
    const list=el('ul');nav.append(list);
    const menus=[];
    for(const g of catalog){
      const li=el('li');
      if(g.items.length===1){
        li.append(link(g.label,g.items[0][2]));
      }else{
        const detail=el('details',null,'site-dropdown'),summary=el('summary',g.label),inner=el('ul',null,'site-dropdown-menu');
        detail.append(summary,inner);
        for(const [,label,path] of g.items){const item=el('li');item.append(link(label,path));inner.append(item)}
        if(inner.querySelector('[aria-current=page]')||(g.id==='neet'&&/\/(notes|tests)\//.test(location.pathname)))summary.classList.add('site-current-group');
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
  const library=document.querySelector('[data-site-library]');
  if(!library)return;
  const search=document.querySelector('#library-search'),status=document.querySelector('#library-status');
  const sections=[];
  for(const g of catalog){
    const section=el('section',null,'library-section');section.id=g.id;section.setAttribute('aria-labelledby',g.id+'-title');
    const heading=el('header',null,'library-heading');
    const mark=el('span',g.mark,'library-mark');mark.setAttribute('aria-hidden','true');
    const h=el('h2',g.title);h.id=g.id+'-title';heading.append(mark,h);section.append(heading,el('p',g.description,'library-description'));
    const list=el('ul',null,'library-links'),rows=[];
    for(const [module,label,path,desc,keywords] of g.items){
      const li=el('li'),a=link(label,path,'library-link');
      const title=a.firstChild;a.replaceChildren(el('strong',title.textContent),el('span',desc,'library-link-description'),el('span','›','library-arrow'));
      if(module==='music')a.setAttribute('data-online','true');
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
