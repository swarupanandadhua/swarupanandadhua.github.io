(() => {
  "use strict";
  const configs = [
    {id:"agni",label:"अग्निपुराणम्"},
    {id:"brahma",label:"ब्रह्मपुराणम्"},
    {id:"garuda",label:"गरुडपुराणम्"},
    {id:"bhagavata",label:"श्रीमद्भागवतम्"}
  ];
  const nav=document.getElementById("purana-navigation");
  const title=document.getElementById("chapter-title");
  const content=document.getElementById("reading-text");
  const sidebar=document.getElementById("chapter-sidebar");
  const menu=document.getElementById("menu-button");
  const ui=window.SiteReaderUI;
  let sidebarUI=null;
  if(ui?.initSidebar)sidebarUI=ui.initSidebar(sidebar,menu);
  else {
    menu.addEventListener('click',()=>{
      const open=!document.body.classList.contains('reader-menu-open');
      document.body.classList.toggle('reader-menu-open',open);
      menu.setAttribute('aria-expanded',String(open));
    });
    sidebarUI={close(){document.body.classList.remove('reader-menu-open');menu.setAttribute('aria-expanded','false')}};
  }
  const dataCache=new Map();
  const catalog=new Map();
  const links=new Map();
  let ticket=0, selected=null, initialized=false;

  function dom(tag,text,className) {
    const el=document.createElement(tag);
    if(text!==undefined)el.textContent=text;
    if(className)el.className=className;
    return el;
  }
  async function loadJSON(path) {
    if(!dataCache.has(path)){
      const req=fetch(path).then(r=>{
        if(!r.ok)throw new Error(path+' ('+r.status+')');
        return r.json();
      }).catch(e=>{dataCache.delete(path);throw e;});
      dataCache.set(path,req);
    }
    return dataCache.get(path);
  }
  const key=(p,part,id)=>[p,part,id].join('/');
  const href=(p,part,id)=>'#'+[p,part,id].map(encodeURIComponent).join('/');
  function currentRequest(){
    try{
      const raw=location.hash.slice(1).split('/').map(decodeURIComponent);
      if(raw[0])return raw;
      const p=new URLSearchParams(location.search).get('purana');
      return p?[p]:[];
    }catch{return []}
  }
  function makeChapterList(p,parts){
    const list=dom('ul',undefined,'chapter-list');
    for(const part of parts){
      for(const ch of part.chapters){
        const item=dom('li');
        const a=dom('a',ch.title,'chapter-link');
        a.href=href(p.id,part.id,ch.id);
        links.set(key(p.id,part.id,ch.id),a);
        a.addEventListener('click',e=>{
          if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
          e.preventDefault();
          if(location.hash===a.hash)selectFromLocation(true);
          else location.hash=a.hash;
        });
        item.append(a);list.append(item);
      }
    }
    return list;
  }
  function accordion(container,childClass){
    for(const d of Array.from(container.children).filter(x=>x.classList.contains(childClass))){
      d.addEventListener('toggle',()=>{
        if(d.open)for(const a of Array.from(container.children))if(a!==d&&a.classList.contains(childClass)&&a.open)a.open=false;
      });
    }
  }
  function buildNav(){
    nav.replaceChildren();
    for(const p of catalog.values()){
      const group=dom('details',undefined,'purana-node');group.dataset.purana=p.id;group.append(dom('summary',p.title));
      if(p.show_parts){
        const inner=dom('div',undefined,'part-list');
        for(const part of p.parts){
          const details=dom('details',undefined,'part-node');details.dataset.part=part.id;
          details.append(dom('summary',part.label),makeChapterList(p,[part]));
          inner.append(details);
        }
        accordion(inner,'part-node');group.append(inner);
      }else group.append(makeChapterList(p,p.parts));
      nav.append(group);
    }
    accordion(nav,'purana-node');
  }
  function requestToChapter(req){
    const p=catalog.get(req[0])||catalog.values().next().value;
    if(!p)return null;
    let part=p.parts.find(x=>x.id===req[1]);
    let ch=part?.chapters.find(x=>x.id===req[2]);
    if(!ch&&req.length===2){
      // Also accept #agni/101 and other single-chapter deep links.
      for(const candidate of p.parts){
        const found=candidate.chapters.find(x=>normalizeNum(x.title)===normalizeNum(req[1])||x.id===req[1]);
        if(found){part=candidate;ch=found;break;}
      }
    }
    part ||= p.parts[0];ch ||=part.chapters[0];
    return {p,part,ch};
  }
  function normalizeNum(s){return String(s).replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c)).replace(/\D/g,'').replace(/^0+/,'');}
  function markActive(p,part,ch){
    if(selected)selected.removeAttribute('aria-current');
    for(const x of nav.querySelectorAll('.current-node'))x.classList.remove('current-node');
    const active=links.get(key(p.id,part.id,ch.id));if(!active)return;
    selected=active;active.setAttribute('aria-current','page');
    const top=active.closest('.purana-node');top.open=true;top.classList.add('current-node');
    const sub=active.closest('.part-node');if(sub){sub.open=true;sub.classList.add('current-node')}
    requestAnimationFrame(()=>{
      if(window.matchMedia('(min-width:761px)').matches){
        const scrollArea=active.closest('.part-list')||active.closest('.chapter-list');
        if(scrollArea){const a=active.getBoundingClientRect(),b=scrollArea.getBoundingClientRect();if(a.top<b.top+8||a.bottom>b.bottom-8)scrollArea.scrollTop+=a.top-b.top-scrollArea.clientHeight/2;}
      }
    });
  }
  function isSourceCard(e){return /^\s*source\s*:/i.test(e.text||'')}
  function isRedundantHeading(e,g){
    if(e.kind!=='heading')return false;
    const s=(e.text||'').trim();
    // Only suppress heading lines that merely repeat the already visible chapter label.
    // Other meaningful chapter titles, invocations, colophons and prose are preserved.
    if(/^[\s॥।>\-]*अध्यायः[\s०-९0-9॥।\-]*$/.test(s))return true;
    if(/^[\s॥।]*[\u0900-\u0963ऽ]+(?:ऽध्यायः|ध्यायः|अध्यायः)[\s\-०-९0-9॥।]*$/.test(s))return true;
    return s.replace(/[\s।॥-]/g,'')===g.title.replace(/[\s।॥-]/g,'');
  }
  function padLink(e){
    const a=dom('a',String(e.sandhi_vicched).trim(),'split-text');
    // Preserve the site's word-by-word lookup workflow without an additional button.
    a.href='https://chatgpt.com/?q='+encodeURIComponent('Explain each Sanskrit word in Bengali, with meaning and grammar:\n'+e.text+'\n\n'+e.sandhi_vicched);
    a.target='_blank';a.rel='noopener noreferrer';
    a.title='Word-by-word meaning in Bengali';
    return a;
  }
  function entry(e,g){
    if(!e||typeof e.text!=='string'||!e.text.trim()||isSourceCard(e)||isRedundantHeading(e,g))return null;
    if(e.kind==='heading')return dom('h2',e.text.trim(),'purana-section-heading');
    if(e.kind!=='verse')return dom('div',e.text.trim(),'purana-text');
    const card=dom('article',undefined,'purana-verse');
    card.append(dom('p',e.text.trim(),'verse-text')); // No leading verse number.
    if(typeof e.sandhi_vicched==='string'&&e.sandhi_vicched.trim())card.append(padLink(e));
    // Source metadata and alternate witness text are retained in JSON, never rendered as duplicate verses.
    return card;
  }
  async function selectFromLocation(scroll){
    if(!initialized)return;
    const target=requestToChapter(currentRequest());if(!target)return;
    const {p,part,ch}=target, token=++ticket;
    const canon=href(p.id,part.id,ch.id);
    if(location.hash!==canon)history.replaceState(null,'',canon);
    markActive(p,part,ch);
    const heading=p.show_parts?part.label+' · '+ch.title:ch.title;
    title.textContent=heading;
    document.title=p.title+' | '+ch.title+' | Sanskriti';
    content.setAttribute('aria-busy','true');
    content.replaceChildren(dom('p','Loading text…','status'));
    if(scroll)window.scrollTo({top:0,behavior:'instant'});
    sidebarUI.close();
    try{
      const data=await loadJSON(p.id+'/'+part.file);
      if(token!==ticket)return;
      const g=data.groups.find(x=>String(x.id)===ch.id);
      if(!g||!Array.isArray(g.entries))throw Error('Invalid chapter');
      const frag=document.createDocumentFragment();
      for(const e of g.entries){const el=entry(e,g);if(el)frag.append(el)}
      if(!frag.childNodes.length)frag.append(dom('p','पाठः उपलब्धः नास्ति।','status'));
      content.replaceChildren(frag);
    }catch(err){
      if(token!==ticket)return;
      const p=dom('p','Unable to load this chapter. Check that its JSON file is present.','status error');p.lang='en';content.replaceChildren(p);
      console.error(err);
    }finally{if(token===ticket)content.setAttribute('aria-busy','false')}
  }
  function fixHeader(){
    const old={agni_purana:'agni',brahma_purana:'brahma',garuda_purana:'garuda',shrimad_bhagavadam:'bhagavata'};
    for(const a of document.querySelectorAll('.site-header a[href]')){
      const m=new URL(a.href,location.href).pathname.match(/\/purana\/([^/]+)\/[^/]+\.html$/);
      if(m&&old[m[1]])a.href=new URL('purana.html#'+old[m[1]],location.href).href;
    }
  }
  async function start(){
    fixHeader();
    try{
      const datasets=await Promise.all(configs.map(c=>loadJSON(c.id+'/index.json')));
      for(let i=0;i<datasets.length;i++){
        const p=datasets[i];
        if(p.id!==configs[i].id||!p.parts?.length)throw Error('Invalid Purana index');
        catalog.set(p.id,p);
      }
      buildNav();initialized=true;
      window.addEventListener('hashchange',()=>selectFromLocation(true));
      await selectFromLocation(false);
    }catch(err){
      nav.replaceChildren(dom('p','Unable to load the Purana indexes.','nav-status'));
      content.replaceChildren(dom('p','Unable to read the Purana files.','status error'));
      content.setAttribute('aria-busy','false');console.error(err);
    }
  }
  start();
})();
