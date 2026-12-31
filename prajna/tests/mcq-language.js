/* Shared question-language controller. The question card, option indices, answer
   keys, progress and diagrams always use the same subject renderer and source ID. */
(() => {
  'use strict';
  const KEY = 'prajna-question-language';
  const allowed = ['q','opts','stem','table','optionTable','boxed','explanation',
    'richText','diagramSvg','optionSvg','molecules','optionMolecules','reaction'];
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  function read(key){
    try {const value=window.AppProgress?.getItem?.(key);if(value!=null)return value;}catch{}
    try{return localStorage.getItem(key);}catch{return null;}
  }
  function write(key,value){
    try{window.AppProgress?.setItem?.(key,value);}catch{}
    try{localStorage.setItem(key,value);}catch{}
  }
  function create(subject,{defaultLanguage='en',preferDefault=false}={}){
    const params=new URLSearchParams(location.search);
    const fromURL=params.get('lang');
    const saved=read(KEY)??read('biology-question-language');
    let language=fromURL==='bn'||fromURL==='en'?fromURL:
      preferDefault?defaultLanguage:saved==='bn'||saved==='en'?saved:defaultLanguage;
    let translations=Object.create(null);
    const filename=subject.toLowerCase()+'-bengali.json';
    const cards=new WeakMap();
    const button=document.getElementById('language-toggle');
    function paint(){
      button.textContent=language==='bn'?'English':'বাংলা';
      button.lang=language==='bn'?'en':'bn';
      button.setAttribute('aria-pressed',String(language==='bn'));
      button.setAttribute('aria-label',language==='bn'?'Show English questions':'বাংলায় প্রশ্ন দেখাও');
      document.body.classList.toggle('bengali-questions',language==='bn');
    }
    function setTranslations(doc){
      const raw=doc?.questions;
      if(!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid translation JSON.');
      translations=raw;
    }
    async function load(){
      try{
        const response=await fetch(filename);
        if(response.ok)setTranslations(await response.json());
      }catch(e){console.info('Bengali translations unavailable for '+subject);}
    }
    function localize(original){
      if(language!=='bn')return {q:original,translated:false};
      const t=own(translations,original.id)?translations[original.id]:null;
      if(!t||typeof t.q!=='string'||!t.q.trim()||!Array.isArray(t.opts)||
         t.opts.length!==original.opts.length||!t.opts.every(v=>typeof v==='string')){
        return {q:original,translated:false};
      }
      const q={...original};
      // Only display fields may change; translated data cannot alter progress,
      // identifiers, option order, key, source attribution or chapter metadata.
      for(const key of allowed)if(own(t,key))q[key]=t[key];
      if(original.stem&&!t.stem)q.stem=t.q;
      return {q,translated:true};
    }
    function missing(card,make,translated){
      if(language==='bn'&&!translated){
        const note=make('p','bio-translation-pending','বাংলা অনুবাদ এখনও যোগ করা হয়নি। নিচে ইংরেজি প্রশ্নটি দেখানো হয়েছে।');
        note.lang='bn';card.append(note);
      }
    }
    function sourceAttribution(card,make,q){
      // Never label an existing third-party question as original. Once it has
      // been independently rewritten, the audit lineage stays in the dataset
      // for stable progress migration; the card displays only the question code.
      if(q.practiceOrigin==='independent-original'||q.rights==='Original independently authored educational question')return;
      if(!q.tag)return;
      const isOfficial=/^NEET[- ]|^RE-?NEET[- ]/i.test(q.tag);
      const coaching=/PW|ALLEN|AAKASH|MTG/i.test(q.tag);
      if(!isOfficial&&!coaching&&!q.sourceAdapted)return;
      const source=make('p','question-source-attribution',(language==='bn'?'উৎস: ':'Source: ')+q.tag+' · Q'+(q.sourceNum??q.chapterNum)+(q.sourceAdapted?' · Adapted':''));
      card.append(source);
    }
    function rememberCard(card,rebuild){cards.set(card,rebuild);}
    function refreshCards(host){
      for(const card of host.querySelectorAll('.bio-question')){
        const rebuild=cards.get(card);
        if(rebuild)card.replaceWith(rebuild());
      }
    }
    function changeAddress(){
      try{
        const url=new URL(location.href);
        url.searchParams.set('lang',language);
        history.replaceState(null,'',url.pathname+url.search+url.hash);
      }catch{}
    }
    function switchLanguage(host,afterChange){
      language=language==='en'?'bn':'en';write(KEY,language);
      paint();changeAddress();refreshCards(host);
      afterChange?.();
    }
    paint();
    return {filename, get language(){return language;},load,setTranslations,localize,missing,sourceAttribution,rememberCard,
      refreshCards,changeAddress,switchLanguage,button};
  }
  window.PrajnaQuestionLanguage={create};
})();
