(() => {
  "use strict";
  const nav=document.getElementById("purana-navigation");
  const title=document.getElementById("chapter-title");
  const content=document.getElementById("reading-text");
  const sidebar=document.getElementById("chapter-sidebar");
  const menu=document.getElementById("menu-button");
  const ui=window.SiteReaderUI, annotations=window.AksharaReadingLanguages;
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
    const value=dataCache.get(path);
    if(!path.endsWith('index.json')){
      dataCache.delete(path);dataCache.set(path,value);
      const files=[...dataCache.keys()].filter(x=>!x.endsWith('index.json'));
      while(files.length>6)dataCache.delete(files.shift());
    }
    return value;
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
  const storyBooks=new Set(['bhagavata','shiva','vishnu']);
  const storyLevels=[['stories','सरलकथाः'],['prose-stories','गद्यकथाः']];
  function buildNav(){
    nav.replaceChildren();
    for(const p of catalog.values()){
      const group=dom('details',undefined,'purana-node');group.dataset.purana=p.id;group.append(dom('summary',p.title));
      if(storyBooks.has(p.id))for(const [suffix,label] of storyLevels){
        const storyLink=dom('a',label,'chapter-link bhagavata-story-gateway');
        storyLink.href=p.id+'-'+suffix+'.html';group.append(storyLink);
      }

      if(p.show_parts){
        const inner=dom('div',undefined,'part-list');
        function partDetails(part){
          const details=dom('details',undefined,'part-node');details.dataset.part=part.id;
          details.append(dom('summary',part.label),makeChapterList(p,[part]));
          return details;
        }
        if(p.parts.some(part=>part.section)){
          const sections=new Map();
          for(const part of p.parts){
            const section=part.section||part.label;
            if(!sections.has(section))sections.set(section,[]);
            sections.get(section).push(part);
          }
          for(const [section,parts] of sections){
            if(parts.length===1&&parts[0].label===section){
              const details=partDetails(parts[0]);details.classList.add('section-node');inner.append(details);
            }else{
              const sectionNode=dom('details',undefined,'section-node');
              const sublist=dom('div',undefined,'subpart-list');
              for(const part of parts)sublist.append(partDetails(part));
              accordion(sublist,'part-node');sectionNode.append(dom('summary',section),sublist);inner.append(sectionNode);
            }
          }
          accordion(inner,'section-node');
        }else for(const part of p.parts)inner.append(partDetails(part));
        if(!p.parts.some(part=>part.section))accordion(inner,'part-node');group.append(inner);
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
    const section=active.closest('.section-node');if(section){section.open=true;section.classList.add('current-node')}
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
    // The Garuda transcription repeats running book/chapter headings (including mid-chapter).
    // Suppress them only when their number agrees with this chapter; preserve every colophon.
    if(/^श्रीगरुडमहापुराणम्\s*-\s*[०-९0-9]+$/.test(s)&&normalizeNum(s)===normalizeNum(g.title))return true;
    return s.replace(/[\s।॥-]/g,'')===g.title.replace(/[\s।॥-]/g,'');
  }
  function addWords(card,e){
    if(e.words?.length){
      const p=dom('p',undefined,'split-text');
      if(e.wordDivision===false){p.classList.add('partial-words');const l=dom('span','শব্দার্থ','meaning-label');l.lang='bn';p.append(l)}
      for(const [i,item] of e.words.entries()){
        if(i)p.append(document.createTextNode(' '));
        const w=dom('span',item.word,'word');w.lang='sa';p.append(w);
        const m=annotations.pick(item.meanings);
        if(m){const gloss=dom('span',m.text,'word-gloss');gloss.lang=m.locale;p.append(document.createTextNode(' ('),gloss,document.createTextNode(')'))}
      }
      card.append(p);
    }else if(typeof e.sandhi_vicched==='string'&&e.sandhi_vicched.trim()){
      const p=dom('p',e.sandhi_vicched.trim(),'split-text unsplit-gloss');p.lang='sa';card.append(p);
    }
  }
  function addMeaning(card,e){
    const annotation=annotations.pick(e.meanings);if(!annotation)return;
    const m=dom('div',undefined,'meaning'), label=dom('span',annotation.label,'meaning-label');
    m.lang=annotation.locale;m.append(label,document.createTextNode(annotation.text));card.append(m);
  }
  function entry(e,g){
    if(!e||typeof e.text!=='string'||!e.text.trim()||isSourceCard(e)||isRedundantHeading(e,g))return null;
    if(e.kind==='heading')return dom('h2',e.text.trim(),'purana-section-heading');
    const card=dom('article',undefined,e.kind==='verse'?'purana-verse':'purana-text');
    const t=dom('p',e.text.trim(),e.kind==='verse'?'verse-text':'original-text');t.lang='sa';card.append(t);
    addWords(card,e);addMeaning(card,e);
    return card;
  }
  async function selectFromLocation(scroll){
    if(!initialized)return;
    const target=requestToChapter(currentRequest());if(!target)return;
    const {p,part,ch}=target, token=++ticket;
    const canon=href(p.id,part.id,ch.id);
    if(location.hash!==canon)history.replaceState(null,'',canon);
    markActive(p,part,ch);
    const heading=p.title+' · '+(part.section&&part.section!==part.label?part.section+' · ':'')+(p.show_parts?part.label+' · ':'')+ch.title;
    title.textContent=heading;
    document.title=p.title+' | '+ch.title+' | Akshara';
    content.setAttribute('aria-busy','true');
    content.replaceChildren(dom('p','पाठः आगच्छति…','status'));
    if(scroll)window.scrollTo({top:0,behavior:'instant'});
    sidebarUI.close();
    try{
      const data=await loadJSON(p.id+'/'+part.file);
      if(token!==ticket)return;
      const g=data.groups.find(x=>String(x.id)===ch.id);
      if(!g||!Array.isArray(g.entries))throw Error('Invalid chapter');
      const frag=document.createDocumentFragment();
      if(storyBooks.has(p.id)){
        // Independent retellings; original verse data is unchanged.
        const datasets=await Promise.all(storyLevels.map(([suffix])=>loadJSON(p.id+'/'+suffix+'.json').catch(()=>null)));
        if(token!==ticket)return;
        for(let i=0;i<storyLevels.length;i++){
          const [suffix,label]=storyLevels[i],storyData=datasets[i];
          const related=storyData?.groups?.filter(s=>s.source_refs?.some(ref=>(p.id==='bhagavata'?String(ref.part).padStart(2,'0'):String(ref.part))===part.id&&String(ref.chapter)===ch.id))||[];
          if(related.length){
            const box=dom('aside',undefined,'bhagavata-related-stories');
            box.append(dom('h2','सम्बद्धाः '+label));
            for(const story of related){const a=dom('a',story.title);a.href=p.id+'-'+suffix+'.html#'+encodeURIComponent(story.id);box.append(a)}
            frag.append(box);
          }
        }
      }
      for(const e of g.entries){const el=entry(e,g);if(el)frag.append(el)}
      if(!frag.childNodes.length)frag.append(dom('p','पाठः उपलब्धः नास्ति।','status'));
      content.replaceChildren(frag);content.dataset.current=key(p.id,part.id,ch.id);
    }catch(err){
      if(token!==ticket)return;
      const p=dom('p','पाठः प्राप्तुं न शक्यते।','status error');p.lang='sa';content.replaceChildren(p);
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
      const {books:configs}=await loadJSON('index.json');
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
      nav.replaceChildren(dom('p','अनुक्रमणी प्राप्तुं न शक्यते।','nav-status'));
      content.replaceChildren(dom('p','पाठः प्राप्तुं न शक्यते।','status error'));
      content.setAttribute('aria-busy','false');console.error(err);
    }
  }
  start();
})();
