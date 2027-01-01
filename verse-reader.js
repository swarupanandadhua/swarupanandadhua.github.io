/* Sanskrit library reader for the legacy and normalized verse JSON formats. */
(() => {
  'use strict';
  const root=document.querySelector('[data-verse-reader]');if(!root)return;
  const ui=window.SiteReaderUI,sidebar=document.getElementById('chapter-sidebar'),button=document.getElementById('menu-button'),drawer=ui.initSidebar(sidebar,button);
  const nav=sidebar.querySelector('[data-books]'),body=root.querySelector('[data-entries]'),title=root.querySelector('[data-title]'),subtitle=root.querySelector('[data-subtitle]'),search=document.getElementById('text-query');
  const configs=new Map(),categories=[],cache=new Map();let ticket=0;
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=String(text);if(cls)n.className=cls;return n};
  const pagination=el('nav',null,'sv-pagination'),previous=el('a','‹ Previous'),next=el('a','Next ›');
  pagination.setAttribute('aria-label','Previous and next reading');pagination.hidden=true;
  pagination.append(previous,next);body.after(pagination);
  const readingHash=(book,group)=>'#'+new URLSearchParams({book,group});
  function availableGroup(groups,index,direction){
    for(let i=index+direction;i>=0&&i<groups.length;i+=direction){
      if(groups[i].entries.some(e=>e.text.trim()))return groups[i];
    }
    return null;
  }
  function pageLink(link,book,group){
    if(group){
      link.href=readingHash(book.id,group.id);link.dataset.book=book.id;link.dataset.group=group.id;
      link.removeAttribute('aria-disabled');
    }else{
      link.removeAttribute('href');delete link.dataset.book;delete link.dataset.group;
      link.setAttribute('aria-disabled','true');
    }
  }
  function updatePagination(book,groups,group){
    const i=groups.indexOf(group),before=availableGroup(groups,i,-1),after=availableGroup(groups,i,1);
    pageLink(previous,book,before);pageLink(next,book,after);pagination.hidden=!before&&!after;
  }
  for(const link of [previous,next]){
    link.addEventListener('click',event=>{
      if(!link.hasAttribute('href')){event.preventDefault();return;}
      if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
      event.preventDefault();
      const book=configs.get(link.dataset.book)?.book;
      if(book)open(book,link.dataset.group,{update:true,focus:true});
    });
  }

  const asText=v=>typeof v==='string'?v:Array.isArray(v)?v.join('\n'):'';
  const valid=d=>Array.isArray(d?.groups)&&d.groups.length>0&&d.groups.every(g=>typeof g.id==='string'&&typeof g.title==='string'&&Array.isArray(g.entries)&&g.entries.every(e=>typeof e.text==='string'));
  const devanagari=v=>String(v).replace(/[0-9]/g,x=>'०१२३४५६७८९'[Number(x)]);
  const language=v=>/[\u0980-\u09FF]/.test(v)?'bn':/[\u0900-\u097F]/.test(v)?'hi':'';
  function meaning(e){
    for(const [code,value] of [['bn',e.meanings?.bn||e.meaning_bn],['hi',e.meanings?.hi||e.meaning_hi]]){
      if(asText(value).trim())return [code,asText(value)];
    }
    return null;
  }
  function pairs(e){
    if(Array.isArray(e.words)&&e.words.length)return e.words.map(x=>({word:x.word,meaning:x.meanings?.bn||x.meanings?.hi||''})).filter(x=>x.word);
    if(Array.isArray(e.word_meanings))return e.word_meanings.flatMap(x=>{
      if(Array.isArray(x)){const [word,meaning]=x;return language(String(meaning||''))?[{word,meaning}]:[]}
      const word=x?.word||x?.sanskrit,meaning=x?.meaning_bn||x?.meaning_hi||x?.meaning||'';return word&&language(String(meaning))?[{word,meaning}]:[];
    });
    return [];
  }
  function card(e){
    if(e.kind==='heading'){const h=el('h2',e.text.trim(),'sv-entry-heading');h.lang='sa';return h}
    const article=el('article',null,'sv-verse '+(e.kind==='verse'?'sv-verse-entry':'sv-text-entry'));
    const original=el('p',e.text.trim(),'sv-original');original.lang='sa';
    // Keep the original text intact and put separate verse metadata at its end only when needed.
    if(e.kind==='verse'&&e.number!=null&&!/[०-९0-9][०-९0-9.\-]*\s*[॥।]?\s*$/.test(e.text.trim())){
      original.append(document.createTextNode(' '+(e.verse_marker||'॥ '+devanagari(e.number)+' ॥')));
    }
    article.append(original);
    const split=asText(e.sandhi_vicched).trim(),anvaya=asText(e.anvaya).trim(),words=pairs(e);
    if(words.length&&e.wordDivision!==false){
      const p=el('p',null,'sv-study sv-inline-words');
      words.forEach(({word,meaning:m},i)=>{
        if(i)p.append(document.createTextNode(' '));const term=el('span',word,'sv-word');term.lang='sa';p.append(term);
        if(m){const gloss=el('span',' ('+m+')','sv-word-meaning');gloss.lang=language(m)||'bn';p.append(gloss)}
      });article.append(p);
    }else{
      for(const [value,cls] of [[split,'sv-study'],[anvaya,'sv-study']])if(value){const p=el('p',value,cls);p.lang='sa';article.append(p)}
      if(words.length){const p=el('p',null,'sv-study sv-inline-words');p.append(el('span','শব্দার্থ','sv-entry-label'));words.forEach(({word,meaning:m},i)=>{if(i)p.append(document.createTextNode(' '));p.append(el('span',word));if(m)p.append(el('span',' ('+m+')','sv-word-meaning'))});article.append(p)}
    }
    const m=meaning(e);
    if(m){const section=el('div',null,'sv-meaning');section.lang=m[0];section.append(el('span',m[0]==='bn'?'বাংলা অর্থ':'हिन्दी अर्थ','sv-entry-label'),el('p',m[1],'sv-annotation'));article.append(section)}
    return article;
  }
  function setHash(book,group){
    const h=readingHash(book,group);
    if(location.hash!==h)history.pushState(null,'',h);
  }
  async function open(book,id,{update=false,focus=false}={}){
    const request=++ticket,config=configs.get(book.id);pagination.hidden=true;body.setAttribute('aria-busy','true');title.textContent=book.label;subtitle.textContent='';ui.renderStatus(body,'Loading text…');
    try{
      if(!cache.has(book.id))cache.set(book.id,ui.loadJson(book.file,valid).catch(e=>{cache.delete(book.id);throw e}));
      const data=await cache.get(book.id);if(ticket!==request)return;
      const group=data.groups.find(g=>g.id===id)||data.groups[0];
      if(!config.list.firstChild){
        const n=new Map();
        for(const g of data.groups){const name=g.title.split(' · ')[0];if(g.title.includes(' · '))n.set(name,(n.get(name)||0)+1)}
        const parts=new Map();
        for(const g of data.groups){
          const [name,...rest]=g.title.split(' · ');let container=config.list;let label=g.title;
          if(rest.length&&n.get(name)>1){
            if(!parts.has(name)){const part=el('details',null,'sv-part'),summary=el('summary',name,'sv-part-label'),list=el('div',null,'sv-chapter-list');part.append(summary,list);config.list.append(part);parts.set(name,list)}
            container=parts.get(name);label=rest.join(' · ');
          }
          const b=el('button',label,'sv-chapter-button');b.type='button';b.dataset.group=g.id;b.lang='sa';b.addEventListener('click',()=>open(book,g.id,{update:true,focus:true}));container.append(b)
        }
      }
      config.category.open=true;config.details.open=true;
      ui.setCurrent(nav,'.sv-chapter-button',b=>config.list.contains(b)&&b.dataset.group===group.id);const part=config.list.querySelector('[aria-current=page]')?.closest('.sv-part');if(part)part.open=true;
      title.textContent=group.title;subtitle.textContent=book.label!==group.title?book.label:'';
      document.title=book.label+' · '+group.title+' | Akshara';
      const fragment=document.createDocumentFragment();
      for(const e of group.entries)if(e.text.trim())fragment.append(card(e));
      body.replaceChildren(fragment);body.dataset.current=book.id+'/'+group.id;body.setAttribute('aria-busy','false');if(!group.entries.length)ui.renderStatus(body,'Text unavailable in this section.');
      updatePagination(book,data.groups,group);
      if(update)setHash(book.id,group.id);
      if(focus){drawer.close();title.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'})}
    }catch(e){if(ticket===request){body.setAttribute('aria-busy','false');ui.renderStatus(body,'Could not load this text. '+e.message,{error:true})}}
  }
  function resolve(){
    const p=new URLSearchParams(location.hash.slice(1));const exact=configs.get(p.get('book'));
    const group=categories.find(x=>x.id===p.get('category'));
    const config=exact||group?.books[0]||configs.values().next().value;
    if(config)open(config.book,p.get('group'));
  }
  function build(data){
    for(const c of data.categories){
      const details=el('details',null,'sv-category'),summary=el('summary',c.label,'sv-category-label');summary.lang='sa';details.append(summary);nav.append(details);
      const list=el('div',null,'sv-category-books');details.append(list);
      const cat={id:c.id,details,books:[],links:[]};categories.push(cat);
      for(const b of c.books||[]){
        if(configs.has(b.id))throw Error('Duplicate text identifier: '+b.id);
        const book=el('details',null,'sv-book'),s=el('summary',b.label,'sv-book-label');s.lang='sa';const chapters=el('div',null,'sv-chapter-list');book.append(s,chapters);list.append(book);
        const config={book:b,category:details,details:book,list:chapters};configs.set(b.id,config);cat.books.push(config);
        s.addEventListener('click',event=>{if(book.open||chapters.firstChild)return;event.preventDefault();book.open=true;open(b,null,{update:true})});
      }
      for(const link of c.links||[]){const a=el('a',link.label,'sv-extra-link');a.href=link.file;list.append(a);cat.links.push(a)}
    }
    resolve();
  }
  function filter(){
    const q=search.value.trim().normalize('NFKC').toLowerCase();
    for(const c of categories){
      let n=0;for(const b of c.books){const data=b.book;b.details.hidden=![data.id.replace(/[_-]/g," "),data.name,data.label,c.details.querySelector('summary').textContent].join(' ').normalize('NFKC').toLowerCase().includes(q);if(!b.details.hidden)n++}
      for(const a of c.links){a.hidden=!a.textContent.toLowerCase().includes(q);if(!a.hidden)n++}
      c.details.hidden=n===0;if(q&&n)c.details.open=true;
    }
  }
  search?.addEventListener('input',filter);
  window.addEventListener('hashchange',resolve);
  window.addEventListener('popstate',resolve);
  ui.loadJson(root.dataset.verseReader,d=>Array.isArray(d?.categories)).then(build).catch(e=>ui.renderStatus(body,e.message,{error:true}));
})();
