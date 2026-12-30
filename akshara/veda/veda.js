'use strict';
(() => {
 const nav=document.getElementById('veda-navigation'), heading=document.getElementById('chapter-title'), reading=document.getElementById('reading-text'), search=document.getElementById('section-search'), sidebar=document.getElementById('chapter-sidebar'), menu=document.getElementById('menu-button');
 const drawer=window.SiteReaderUI?.initSidebar(sidebar,menu);
 if(!drawer)menu.addEventListener('click',()=>{const open=sidebar.classList.toggle('open');menu.setAttribute('aria-expanded',String(open))});
 const leafMap=new Map(), paths=new Map(), cache=new Map(), opened=new Set();
 let index, active='', sequence=0;
 const make=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!=null)x.textContent=text;return x};
 const lang=t=>/[\u0980-\u09ff]/.test(t)?'bn':'sa';
 const normal=t=>String(t).normalize('NFC').toLowerCase().replace(/[।॥\s·]/g,'');
 const label={bn:'বাংলা অর্থ',hi:'हिन्दी अर्थ'};
 const numeral=/[0-9०-९০-৯]+(?:[.\-][0-9०-९০-৯]+)*(?:\s*·\s*[0-9०-९০-৯]+(?:[.\-][0-9०-९০-৯]+)*)?/;
 const numEnding=new RegExp('(?:[।॥]+\\s*'+numeral.source+'\\s*[।॥]+|\\(\\s*'+numeral.source+'\\s*\\))\\s*$');
 function getJson(file){
  if(!cache.has(file))cache.set(file,fetch(file).then(r=>{if(!r.ok)throw Error('Cannot load '+file);return r.json()}).catch(e=>{cache.delete(file);throw e}));
  return cache.get(file);
 }
 function walk(nodes,path=[]){
  for(const n of nodes){const next=[...path,n];if(n.children)walk(n.children,next);else{leafMap.set(n.id,n);paths.set(n.id,next)}}
 }
 function matching(n,q){return !q || normal(n.title+' '+n.id).includes(q) || (n.children||[]).some(c=>matching(c,q))}
 function renderTree(){
  const q=normal(search.value.trim()), fragment=document.createDocumentFragment();
  const activePath=paths.get(active)||[];
  function render(n,depth=0,force=false){
   if(!force&&!matching(n,q))return null;
   if(!n.children){
    const a=make('a','chapter-link',n.title);a.lang=lang(n.title);a.href='#'+encodeURIComponent(n.id);a.dataset.id=n.id;
    if(n.id===active)a.setAttribute('aria-current','page');
    a.addEventListener('click',()=>{if(location.hash==='#'+encodeURIComponent(n.id))show(n.id,true);drawer?.close?.()});
    return a;
   }
   const details=make('details',depth?'part-node':'veda-node');details.dataset.node=n.id;details.open=!!q||opened.has(n.id)||activePath.includes(n);
   const summary=make('summary','',n.title);summary.lang=lang(n.title);details.append(summary);
   const list=make('div',depth?'chapter-list':'part-list');const childForce=force|| (!!q && normal(n.title+' '+n.id).includes(q));
   for(const c of n.children){const el=render(c,depth+1,childForce);if(el)list.append(el)}
   details.append(list);
   details.addEventListener('toggle',()=>{if(!details.isConnected||search.value.trim())return;if(details.open)opened.add(n.id);else opened.delete(n.id)});
   return details;
  }
  for(const n of index.roots){const el=render(n);if(el)fragment.append(el)}
  if(!fragment.childNodes.length)fragment.append(make('p','nav-status','কোনো পাঠ পাওয়া যায়নি।'));
  nav.replaceChildren(fragment);
 }
 async function group(id){
  const n=leafMap.get(id);if(!n)throw Error('Unknown passage');
  const d=await getJson(n.file);const g=d.groups.find(g=>g.id===n.group);
  if(!g)throw Error('Missing passage');return g;
 }
 function addMeanings(el,meanings){
  const l=meanings?.bn?'bn':meanings?.hi?'hi':null;
  if(!l)return;
  const box=make('div','meaning');box.lang=l;const title=make('span','meaning-label',label[l]);box.append(title,document.createTextNode(meanings[l]));el.append(box);
 }
 function addWords(el,items,cls='words',partial=false){
  if(!items?.length)return;
  const w=make('p',cls);
  if(partial){w.classList.add('partial-words');const l=make('span','partial-label','শব্দার্থ');l.lang='bn';w.append(l)}
  for(const [i,item] of items.entries()){
   if(i)w.append(document.createTextNode(' '));
   const word=make('span','word',item.word);word.lang='sa';w.append(word);
   const l=item.meanings?.bn?'bn':item.meanings?.hi?'hi':null;
   if(l){const gloss=make('span','word-gloss',item.meanings[l]);gloss.lang=l;w.append(document.createTextNode(' ('),gloss,document.createTextNode(')'))}
  }
  el.append(w);
 }
 function card(e){
  if(e.kind==='heading')return make('h2','veda-section-heading',e.text);
  const x=make('article',e.kind==='verse'?'veda-verse':'veda-text');
  const t=make('p','verse-text',e.text);t.lang=lang(e.text);x.append(t);
  addWords(x,e.words?.length?e.words:e.padapatha?.map(word=>({word})),'words',e.wordDivision===false);
  // Preserve additional source-derived glosses that cannot be placed unambiguously
  // in the source's padapatha. They are not presented as a complete word split.
  if(e.wordNotes?.length)addWords(x,e.wordNotes,'words partial-words');
  addMeanings(x,e.meanings);
  return x;
 }
 async function resolve(e){
  if(e.kind!=='reference')return e;
  const g=await group(e.target), base=g.entries[e.entry];if(!base||base.kind==='reference')throw Error('Invalid shared verse');
  const out={...base,...(e.words?.length?{words:e.words}:{}),meanings:{...base.meanings,...e.meanings}};
  if(e.number&&e.number!==base.number){out.number=e.number;out.text=out.text.replace(numEnding,'').replace(/[।॥\s]+$/,'')+' ॥ '+e.number+' ॥'}
  return out;
 }
 function idFromHash(){
  let id;try{id=decodeURIComponent(location.hash.slice(1))}catch{id=''}
  return leafMap.has(id)?id:index.aliases[id]||'rigveda-01-sukta-001';
 }
 async function show(id,focus=false){
  if(!leafMap.has(id))id='rigveda-01-sukta-001';
  const serial=++sequence; if(active!==id)opened.clear();active=id;
  const path=paths.get(id);for(const p of path.slice(0,-1))opened.add(p.id);
  const labels=path.map(n=>n.title);heading.textContent=labels.join(' · ');heading.lang=lang(labels[labels.length-1]);renderTree();
  reading.replaceChildren(make('p','status','পাঠ আসছে…'));reading.setAttribute('aria-busy','true');
  try {
   const g=await group(id), entries=await Promise.all(g.entries.map(resolve));
   if(serial!==sequence)return;
   const fragment=document.createDocumentFragment();
   
   for(let i=0;i<entries.length;i++){
    const e=entries[i];if(e.kind==='heading'&&i===0&&(normal(e.text)===normal(g.title)||normal(e.text)===normal(labels[labels.length-1])))continue;
    fragment.append(card(e));
   }
   if(g.meanings){const overview=make('div','section-meaning');addMeanings(overview,g.meanings);if(overview.childNodes.length)fragment.append(overview)}
   reading.replaceChildren(fragment);reading.dataset.current=id;reading.setAttribute('aria-busy','false');window.scrollTo(0,0);
   if(focus)heading.focus({preventScroll:true});
  }catch(e){if(serial!==sequence)return;reading.replaceChildren(make('p','status error','পাঠ লোড করা যায়নি।'));reading.setAttribute('aria-busy','false');console.error(e)}
 }
 search.addEventListener('input',()=>{if(index)renderTree()});
 window.addEventListener('hashchange',()=>{if(index)show(idFromHash(),true)});
 getJson('index.json').then(d=>{index=d;walk(index.roots);show(idFromHash())}).catch(e=>{reading.replaceChildren(make('p','status error','সূচিপত্র লোড করা যায়নি।'));reading.setAttribute('aria-busy','false');console.error(e)});
})();
