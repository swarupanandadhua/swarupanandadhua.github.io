/* Local, reviewed Bengali overlays. Source HTML remains the only layout and
   formula/diagram representation; translations replace text nodes, not markup. */
(()=>{
 'use strict';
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
 function apply(doc,data,kind='chapter'){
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
  if(!bengali)return false;
  list.forEach((e,i)=>{e.node.nodeValue=values[i];});return true;
 }
 function readLanguage(defaultLanguage='en'){
  const lang=new URLSearchParams(location.search).get('lang');if(lang==='bn'||lang==='en')return lang;
  try{const p=window.AppProgress?.getItem?.(KEY);if(p==='bn'||p==='en')return p;}catch{}
  try{return (localStorage.getItem(KEY)??localStorage.getItem('biology-question-language'))==='bn'?'bn':defaultLanguage;}catch{return defaultLanguage;}
 }
 function saveLanguage(lang){
  try{window.AppProgress?.setItem?.(KEY,lang);}catch{}
  try{localStorage.setItem(KEY,lang);}catch{}
  try{const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url.pathname+url.search+url.hash);}catch{}
 }
 function translationURL(url){const u=new URL(url,location.href);u.pathname=u.pathname.replace(/\.html$/i,'.bn.json');u.search='';u.hash='';return u.href;}
 async function load(url){
  try{const response=await fetch(translationURL(url));if(response.ok)return await response.json();}catch{}
  return null;
 }
 const missingMessage='এই অধ্যায়ের যাচাইকৃত সম্পূর্ণ বাংলা সংস্করণ এখনও প্রস্তুত নয়। মূল ইংরেজি পাঠটি দেখানো হয়েছে।';
 function math(root){try{window.renderMathInElement?.(root,{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true},{left:'$$',right:'$$',display:true}],throwOnError:false,strict:false,trust:false});}catch{}}
 function mount(kind='chapter',{onChange}={}){
  const source=document.cloneNode(true);
  const anchor=kind==='cheatsheet'?document.querySelector('.cheat-heading'):document.querySelector('.chapter-heading');
  if(!anchor)return null;
  const toolbar=document.createElement('div');toolbar.className='notes-language-toolbar';
  const button=document.createElement('button');button.id='notes-language-toggle';button.className='notes-language-toggle';button.type='button';toolbar.append(button);
  const notice=document.createElement('p');notice.className='notes-translation-notice';notice.lang='bn';notice.hidden=true;notice.setAttribute('role','status');
  anchor.before(toolbar,notice);
  let language=readLanguage(),request,serial=0;
  function paint(){
   button.textContent=language==='bn'?'English':'বাংলা';button.lang=language==='bn'?'en':'bn';
   button.setAttribute('aria-label',language==='bn'?'Read in English':'বাংলায় পড়ুন');button.setAttribute('aria-pressed',String(language==='bn'));
  }
  async function refresh(){
   const turn=++serial;paint();
   const copy=source.cloneNode(true);let translated=false;
   if(language==='bn'){
    notice.hidden=false;notice.textContent='বাংলা সংস্করণ পরীক্ষা করা হচ্ছে…';
    request??=load(location.href);const data=await request;if(turn!==serial)return;
    translated=apply(copy,data,kind);
   }
   const current=roots(document,kind),next=roots(copy,kind);
   for(let i=0;i<current.length;i++){
    const [key,old]=current[i],newRoot=next.find(([k])=>k===key)?.[1];if(!newRoot)continue;
    newRoot.lang=translated?'bn':'en';old.replaceWith(document.importNode(newRoot,true));
   }
   const reading=document.querySelector('#notes-text');if(kind==='chapter'&&reading)math(reading);
   notice.hidden=language!=='bn'||translated;notice.textContent=missingMessage;
   onChange?.({translated,language});
  }
  paint();button.addEventListener('click',()=>{language=language==='bn'?'en':'bn';saveLanguage(language);refresh();});
  refresh();return {refresh,get language(){return language;}};
 }
 window.PrajnaNotesLanguage={entries:extraction,apply,load,mount,readLanguage,missingMessage};
})();
