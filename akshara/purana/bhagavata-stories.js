'use strict';
(()=>{
 const nav=document.getElementById('purana-navigation'),heading=document.getElementById('chapter-title'),reading=document.getElementById('reading-text'),search=document.getElementById('story-search'),sidebar=document.getElementById('chapter-sidebar'),menu=document.getElementById('menu-button'),sourceNav=document.getElementById('source-links'),pagination=document.getElementById('story-pagination'),previous=document.getElementById('story-previous'),next=document.getElementById('story-next');
 const book=document.body.dataset.book||'bhagavata',level=document.body.dataset.level||'simple';
 const labels={bhagavata:'श्रीमद्भागवतम्',shiva:'शिवपुराणम्',vishnu:'विष्णुपुराणम्'};
 const label=labels[book],levelLabel=level==='prose'?'गद्यकथाः':'सरलकथाः';
 const alternate=document.getElementById('alternate-level'),alternatePage=book+(level==='prose'?'-stories.html':'-prose-stories.html');
 const alternateLabel=level==='prose'?'सरलकथाः':'गद्यकथाः',alternateById=new Map();
 const drawer=window.SiteReaderUI?.initSidebar(sidebar,menu);
 const annotations=window.AksharaReadingLanguages;
 const storyAnnotation=e=>annotations.pick(e.meanings,annotations.policies.bengaliOnly);
 const byId=new Map(),byPart=new Map(),parts=new Map();let stories=[],active='';
 const mk=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e};
 const norm=s=>String(s).normalize('NFC').toLowerCase().trim();
 const dig=s=>String(s).replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c));
 const partId=s=>book==='bhagavata'?dig(s).padStart(2,'0'):String(s);
 const hash=id=>'#'+encodeURIComponent(id);
 const file=path=>fetch(path).then(r=>{if(!r.ok)throw new Error(path);return r.json()});
 function readHash(){let id='';try{id=decodeURIComponent(location.hash.slice(1))}catch{}return byId.has(id)?id:stories[0]?.id}
 function navTree(){
  const q=norm(search.value);const frag=document.createDocumentFragment();
  for(const [part,list] of byPart){
   const info=parts.get(part);const chosen=list.filter(s=>!q||norm(s.title+' '+s.id+' '+info?.label).includes(q)||s.entries.some(e=>norm(storyAnnotation(e)?.text||'').includes(q)));
   if(!chosen.length)continue;
   const d=mk('details',null,'purana-node');d.open=!!q||chosen.some(s=>s.id===active);d.append(mk('summary',info?.label||part));
   const ul=mk('ul',null,'chapter-list');
   for(const s of chosen){const li=mk('li'),a=mk('a',s.title,'chapter-link');a.href=hash(s.id);a.dataset.id=s.id;if(s.id===active)a.setAttribute('aria-current','page');a.addEventListener('click',()=>{if(active===s.id)show(s.id);drawer?.close?.()});li.append(a);ul.append(li)}
   d.append(ul);frag.append(d)
  }
  if(!frag.childNodes.length)frag.append(mk('p','কোনো পাঠ পাওয়া যায়নি।','nav-status'));nav.replaceChildren(frag);
  requestAnimationFrame(()=>nav.querySelector('[aria-current=page]')?.scrollIntoView({block:'nearest'}));
 }
 function sourceLinks(s){
  sourceNav.replaceChildren(mk('h2','मूलग्रन्थः'));
  const seen=new Set();
  for(const r of s.source_refs||[]){
   const part=partId(r.part),ch=String(r.chapter),meta=parts.get(part),c=meta?.chapters.find(x=>String(x.id)===ch);
   if(!c)continue;const key=part+'/'+ch;if(seen.has(key))continue;seen.add(key);
   const a=mk('a',meta.label+' · '+c.title+(r.verses?' · '+r.verses:''));a.href='purana.html#'+[book,part,ch].map(encodeURIComponent).join('/');sourceNav.append(a);
  }
  sourceNav.hidden=!seen.size;
 }
 function updateAlternate(s){
  if(!alternate)return;
  const alternateId=level==='prose'?s.id.replace('-prose-','-story-'):s.id.replace('-story-','-prose-');
  const other=alternateById.get(alternateId);
  // Verify the source episode is the same before deep-linking.
  const matched=other&&partId(other.skandha)===partId(s.skandha)&&other.title===s.title;
  alternate.href=alternatePage+(matched?hash(other.id):'');
  alternate.textContent=alternateLabel;
  alternate.title=matched?other.title:alternateLabel;
 }
 function controls(s){
  const i=stories.indexOf(s);
  function set(a,other){if(other){a.href=hash(other.id);a.title=other.title;a.removeAttribute('aria-disabled');a.removeAttribute('tabindex')}else{a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.tabIndex=-1;a.removeAttribute('title')}}
  set(previous,stories[i-1]);set(next,stories[i+1]);pagination.hidden=false;
 }
 function show(id,focus=false){
  const s=byId.get(id);if(!s)return;active=id;
  if(location.hash!==hash(id))history.replaceState(null,'',hash(id));
  const part=partId(s.skandha);heading.textContent=(parts.get(part)?.label||'')+' · '+s.title;document.title=s.title+' | '+label+' · '+levelLabel+' · Akshara';
  reading.setAttribute('aria-busy','true');const frag=document.createDocumentFragment();
  for(const e of s.entries){
   const card=mk('article',null,'purana-text');const original=mk('p',e.text,'original-text');original.lang='sa';card.append(original);
   const m=storyAnnotation(e);
   if(m){const meaning=mk('div',null,'meaning');meaning.lang=m.locale;meaning.append(mk('span',m.label,'meaning-label'),document.createTextNode(m.text));card.append(meaning)}
   frag.append(card)
  }
  reading.replaceChildren(frag);reading.dataset.current=id;reading.setAttribute('aria-busy','false');navTree();sourceLinks(s);controls(s);updateAlternate(s);window.scrollTo(0,0);if(focus)heading.focus({preventScroll:true})
 }
 search.addEventListener('input',navTree);window.addEventListener('hashchange',()=>show(readHash(),true));
 Promise.all([file(book+'/'+(level==='prose'?'prose-stories':'stories')+'.json'),file(book+'/index.json')]).then(([data,index])=>{
  stories=data.groups;if(!Array.isArray(stories)||!stories.length)throw Error('Empty story collection');for(const p of index.parts)parts.set(p.id,p);
  for(const s of stories){const part=partId(s.skandha);byId.set(s.id,s);if(!byPart.has(part))byPart.set(part,[]);byPart.get(part).push(s)}
  show(readHash());
  file(book+'/'+(level==='prose'?'stories':'prose-stories')+'.json').then(data=>{
   for(const story of data.groups||[])alternateById.set(story.id,story);
   if(byId.has(active))updateAlternate(byId.get(active));
  }).catch(()=>{});
 }).catch(err=>{reading.replaceChildren(mk('p','পাঠ লোড করা যায়নি।','status error'));reading.setAttribute('aria-busy','false');console.error(err)})
})();
