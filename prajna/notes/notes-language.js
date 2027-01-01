/* Local, reviewed Bengali overlays. Source HTML remains the only layout and
   formula/diagram representation; translations replace text nodes, not markup. */
(()=>{
 'use strict';
 const registry=window.SiteLanguages,moduleId='prajna';
 const enabled=()=>registry.list(moduleId).map(x=>x.id),valid=code=>enabled().includes(registry.normalize(code)),label=locale=>registry.label(locale);
 const next=code=>enabled()[(enabled().indexOf(code)+1)%enabled().length]||'en';
 const KEY='prajna-question-language',skip='svg,math,script,style,code,pre,.katex,[data-no-translate]';
 const tex=/\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\]|\$\$[\s\S]*?\$\$/g;
 function roots(doc,kind='chapter'){
  if(kind==='cheatsheet')return [
   ['header',doc.querySelector('.cheat-heading')],
   ...[...doc.querySelectorAll('.cheat-group')].map((el,i)=>['group'+i,el])
  ].filter(([,el])=>el);
  return [['header',doc.querySelector('.chapter-heading')],['notes',doc.querySelector('#notes-text')]].filter(([,el])=>el);
 }
 function protect(raw){
  const maths=[];
  const source=raw.replace(tex,m=>{const token='{{M'+maths.length+'}}';maths.push(m);return token;});
  return {source,maths};
 }
 function entries(doc,kind='chapter'){
  const out=[];
  for(const [prefix,root] of roots(doc,kind)){
   let index=0;const walker=root.ownerDocument.createTreeWalker(root,4);
   for(let node=walker.nextNode();node;node=walker.nextNode()){
    if(node.parentElement?.closest(skip))continue;
    const raw=node.nodeValue,trimmed=raw.trim();if(!trimmed)continue;
    const {source,maths}=protect(trimmed);
    // Pure mathematical symbols, numbers and delimiter-only equations remain
    // byte-for-byte untouched. English terminology and mixed prose are reviewed.
    if(!/[A-Za-z]{2,}/.test(source.replace(/\{\{M\d+\}\}/g,'')))continue;
    const leading=raw.match(/^\s*/)[0],trailing=raw.match(/\s*$/)[0];
    out.push({key:prefix+':'+index++,source,maths,leading,trailing,node,context:node.parentElement?.tagName.toLowerCase()+' '+(node.parentElement?.closest('section[id]')?.id||'')});
   }
  }
  return out;
 }
 function fingerprint(list){
  let hash=2166136261;
  for(const ch of JSON.stringify(list.map(e=>[e.key,e.source,e.maths])))hash=Math.imul(hash^ch.charCodeAt(0),16777619);
  return (hash>>>0).toString(16).padStart(8,'0');
 }
 function extraction(doc,kind){const list=entries(doc,kind);return {version:1,sourceFingerprint:fingerprint(list),entries:list.map(({key,source,context})=>({key,source,context}))};}
 function apply(doc,data,kind='chapter',locale='bn'){
  locale=registry.normalize(locale);if(!locale||locale==='en'||!valid(locale))return false;
  // Required language declaration for new overlays; legacy Bengali overlays omit it.
  if((data?.language!=null&&registry.normalize(data.language)!==locale)||(locale!=='bn'&&data?.language!==locale))return false;
  const list=entries(doc,kind);
  if(data?.version!==1||data.reviewed!==true||data.sourceFingerprint!==fingerprint(list)||!data.translations||Object.keys(data.translations).length!==list.length)return false;
  const values=[];let bengali=false;
  for(const e of list){
   const translated=data.translations[e.key];if(typeof translated!=='string'||!translated.trim())return false;
   if(/[\u0980-\u09ff]/.test(translated))bengali=true;
   const tokens=translated.match(/\{\{M\d+\}\}/g)||[];
   if(tokens.length!==e.maths.length||e.maths.some((_,i)=>tokens.filter(t=>t==='{{M'+i+'}}').length!==1))return false;
   values.push(e.leading+translated.replace(/\{\{M(\d+)\}\}/g,(_,i)=>e.maths[Number(i)])+e.trailing);
  }
  if(locale==='bn'&&!bengali)return false;
  list.forEach((e,i)=>{e.node.nodeValue=values[i];});return true;
 }
 function readLanguage(defaultLanguage='en'){
  const lang=new URLSearchParams(location.search).get('lang');if(valid(lang))return registry.choose(lang,moduleId);
  try{const p=window.AppProgress?.getItem?.(KEY);if(valid(p))return registry.choose(p,moduleId);}catch{}
  try{const saved=localStorage.getItem(KEY)??localStorage.getItem('biology-question-language');return valid(saved)?registry.choose(saved,moduleId):registry.choose(defaultLanguage,moduleId);}catch{return registry.choose(defaultLanguage,moduleId);}
 }
 function saveLanguage(lang){
  try{window.AppProgress?.setItem?.(KEY,lang);}catch{}
  try{localStorage.setItem(KEY,lang);}catch{}
  try{const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url.pathname+url.search+url.hash);}catch{}
 }
 function translationURL(url,locale='bn'){locale=registry.normalize(locale);if(!locale||locale==='en'||!valid(locale))throw Error('Unsupported translation locale');const u=new URL(url,location.href);u.pathname=u.pathname.replace(/\.html$/i,'.'+locale+'.json');u.search='';u.hash='';return u.href;}
 async function load(url,locale='bn'){
  try{const response=await fetch(translationURL(url,locale));if(response.ok)return await response.json();}catch{}
  return null;
 }
 const missingMessage='এই অধ্যায়ের যাচাইকৃত সম্পূর্ণ বাংলা সংস্করণ এখনও প্রস্তুত নয়। মূল ইংরেজি পাঠটি দেখানো হয়েছে।';
 const missingMessageFor=locale=>registry.ui(locale,'prajna.notes.missing',locale==='bn'?missingMessage:label(locale)+' version is not yet available. The original English chapter is shown.');
 function math(root){try{window.renderMathInElement?.(root,{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true},{left:'$$',right:'$$',display:true}],throwOnError:false,strict:false,trust:false});}catch{}}
 function mount(kind='chapter',{onChange}={}){
  const source=document.cloneNode(true);
  const anchor=kind==='cheatsheet'?document.querySelector('.cheat-heading'):document.querySelector('.chapter-heading');
  if(!anchor)return null;
  const toolbar=document.createElement('div');toolbar.className='notes-language-toolbar';
  const button=document.createElement('button');button.id='notes-language-toggle';button.className='notes-language-toggle';button.type='button';toolbar.append(button);
  const notice=document.createElement('p');notice.className='notes-translation-notice';notice.lang='bn';notice.hidden=true;notice.setAttribute('role','status');
  anchor.before(toolbar,notice);
  let language=readLanguage(),serial=0;const requests=new Map();
  function paint(){
   const target=next(language);button.textContent=label(target);button.lang=target;
   button.setAttribute('aria-label',registry.ui(target,'prajna.notes.switch',target==='bn'?'বাংলায় পড়ুন':'Read in '+label(target)));button.setAttribute('aria-pressed',String(language!=='en'));
  }
  async function refresh(){
   const turn=++serial;paint();
   const copy=source.cloneNode(true);let translated=false;
   if(language!=='en'){
    const locale=language;
    notice.hidden=false;notice.lang=locale==='bn'?'bn':'en';notice.textContent=registry.ui(locale,'prajna.notes.loading',locale==='bn'?'বাংলা সংস্করণ পরীক্ষা করা হচ্ছে…':'Checking '+label(locale)+' version…');
    if(!requests.has(locale))requests.set(locale,load(location.href,locale));
    const data=await requests.get(locale);if(turn!==serial)return;
    if(!data)requests.delete(locale);
    translated=apply(copy,data,kind,locale);
   }
   const current=roots(document,kind),next=roots(copy,kind);
   for(let i=0;i<current.length;i++){
    const [key,old]=current[i],newRoot=next.find(([k])=>k===key)?.[1];if(!newRoot)continue;
    newRoot.lang=translated?language:'en';old.replaceWith(document.importNode(newRoot,true));
   }
   const reading=document.querySelector('#notes-text');if(kind==='chapter'&&reading)math(reading);
   notice.hidden=language==='en'||translated;notice.textContent=missingMessageFor(language);notice.lang=language==='bn'||registry.ui(language,'prajna.notes.missing',null)!=null?language:'en';
   onChange?.({translated,language});
  }
  paint();button.addEventListener('click',()=>{language=next(language);saveLanguage(language);refresh();});
  refresh();return {refresh,get language(){return language;}};
 }
 window.PrajnaNotesLanguage={entries:extraction,apply,load,mount,readLanguage,missingMessage,missingMessageFor,translationURL};
})();
