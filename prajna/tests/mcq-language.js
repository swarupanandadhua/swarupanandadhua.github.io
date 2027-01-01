/* Shared question-language controller. The question card, option indices, answer
   keys, progress and diagrams always use the same subject renderer and source ID. */
(() => {
  'use strict';
  const KEY = 'prajna-question-language';
  const registry=window.SiteLanguages, moduleId='prajna';
  const enabled=()=>registry.list(moduleId).map(x=>x.id);
  const valid=code=>enabled().includes(registry.normalize(code));
  const label=code=>registry.label(code);
  const next=code=>enabled()[(enabled().indexOf(code)+1)%enabled().length]||'en';
  const filenameFor=(subject,locale)=>subject.toLowerCase()+'-'+(locale==='bn'?'bengali':locale)+'.json';
  const allowed = ['q','opts','stem','table','optionTable','boxed','explanation',
    'richText','diagramSvg','optionSvg','molecules','optionMolecules','reaction'];
  const own=(obj,key)=>Object.prototype.hasOwnProperty.call(obj,key);
  // Stable source signature detects stale overlays if a question, its graphics,
  // option sequence or answer key changes. Independent language review is still required.
  function sourceFingerprint(original){
    const serialized=JSON.stringify([original.id,original.a,...allowed.map(k=>original[k]??null)]);
    let hash=2166136261;
    for(let i=0;i<serialized.length;i++)hash=Math.imul(hash^serialized.charCodeAt(i),16777619);
    return 'q1-'+(hash>>>0).toString(16).padStart(8,'0');
  }
  function sameDisplayShape(source,translated){
    if(typeof source==='string')return typeof translated==='string'&&(!source.trim()||!!translated.trim());
    if(Array.isArray(source))return Array.isArray(translated)&&source.length===translated.length&&source.every((v,i)=>sameDisplayShape(v,translated[i]));
    if(source&&typeof source==='object')return !!translated&&typeof translated==='object'&&!Array.isArray(translated)&&Object.keys(source).length===Object.keys(translated).length&&Object.keys(source).every(k=>own(translated,k)&&sameDisplayShape(source[k],translated[k]));
    return source===translated;
  }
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
    let language=valid(fromURL)?registry.choose(fromURL,moduleId):
      preferDefault?registry.choose(defaultLanguage,moduleId):valid(saved)?registry.choose(saved,moduleId):registry.choose(defaultLanguage,moduleId);
    // Separate locales are lazy loaded. Existing Bengali filenames are retained.
    const translationMaps=new Map(), pending=new Map();
    let serial=0;
    const cards=new WeakMap();
    const button=document.getElementById('language-toggle');
    function paint(){
      const target=next(language);
      button.textContent=label(target);button.lang=target;
      button.setAttribute('aria-pressed',String(language!=='en'));
      button.setAttribute('aria-label',registry.ui(target,'prajna.questions.switch',target==='bn'?'বাংলায় প্রশ্ন দেখাও':target==='en'?'Show English questions':'Show '+label(target)+' questions'));
      document.body.classList.toggle('bengali-questions',language==='bn');
    }
    function setTranslations(doc,locale=language==='en'?'bn':language){
      locale=registry.normalize(locale);
      if(!locale||locale==='en'||!valid(locale)|| (doc?.language!=null&&registry.normalize(doc.language)!==locale) || (locale!=='bn'&&(doc?.language!==locale||doc?.reviewed!==true)))throw Error('Invalid translation locale.');
      const raw=doc?.questions;
      if(doc?.version!==1||!raw||typeof raw!=='object'||Array.isArray(raw))throw Error('Invalid translation JSON.');
      translationMaps.set(locale,raw);
    }
    async function load(locale=language){
      if(locale==='en'||translationMaps.has(locale)||!valid(locale))return;
      if(!pending.has(locale)){
        const request=(async()=>{
          try{const response=await fetch(filenameFor(subject,locale));if(response.ok)setTranslations(await response.json(),locale);}
          catch(e){console.info(label(locale)+' translations unavailable for '+subject);}
        })();
        pending.set(locale,request);
        request.finally(()=>pending.delete(locale));
      }
      await pending.get(locale);
    }
    function localize(original){
      if(language==='en')return {q:original,translated:false};
      const translations=translationMaps.get(language);
      const t=translations&&own(translations,original.id)?translations[original.id]:null;
      if(!t||typeof t.q!=='string'||!t.q.trim()||!Array.isArray(t.opts)||
         t.opts.length!==original.opts.length||!t.opts.every(v=>typeof v==='string')){
        return {q:original,translated:false};
      }
      if(language!=='bn'&&(t.sourceFingerprint!==sourceFingerprint(original)||
        !sameDisplayShape(original.opts,t.opts)||allowed.some(k=>own(t,k)&&k!=='q'&&k!=='opts'&&(!own(original,k)||!sameDisplayShape(original[k],t[k]))))){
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
      if(language!=='en'&&!translated){
        const fallback=language==='bn'?'বাংলা অনুবাদ এখনও যোগ করা হয়নি। নিচে ইংরেজি প্রশ্নটি দেখানো হয়েছে।':label(language)+' translation is not yet available. Showing the English question.';
        const note=make('p','bio-translation-pending',registry.ui(language,'prajna.questions.missing',fallback));
        note.lang=language==='bn'||registry.ui(language,'prajna.questions.missing',null)!=null?language:'en';card.append(note);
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
      const source=make('p','question-source-attribution',registry.ui(language,'prajna.source',language==='bn'?'উৎস: ':'Source: ')+q.tag+' · Q'+(q.sourceNum??q.chapterNum)+(q.sourceAdapted?' · Adapted':''));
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
    async function selectLanguage(locale,host,afterChange){
      if(!valid(locale))return;
      const turn=++serial;language=registry.choose(locale,moduleId);write(KEY,language);
      paint();changeAddress();
      await load(language);if(turn!==serial)return;
      refreshCards(host);afterChange?.();
    }
    function switchLanguage(host,afterChange){return selectLanguage(next(language),host,afterChange);}
    paint();
    return {get filename(){return filenameFor(subject,language==='en'?'bn':language);},get language(){return language;},load,setTranslations,localize,missing,sourceAttribution,rememberCard,
      refreshCards,changeAddress,selectLanguage,switchLanguage,button};
  }
  // Cards are replaced when a question is manually moved to Retry/Done.
  // Keep keyboard context without changing the stored question state.
  function captureEditedCardFocus(card,host){
    const focused=document.activeElement;if(!card.contains(focused))return null;
    const cards=[...host.querySelectorAll('.bio-question')],i=cards.indexOf(card);
    return {focused,label:focused.getAttribute('aria-label'),following:cards.slice(i+1),preceding:cards.slice(0,i).reverse()};
  }
  function restoreEditedCardFocus(state,replacement,host){
    if(!state)return;
    const active=document.activeElement;
    // Preserve focus that another control has already acquired.
    if(active!==document.body&&active!==document.documentElement&&active!==state.focused&&active?.isConnected)return;
    if(replacement){
      const equivalent=[...replacement.querySelectorAll('button')].find(b=>!b.disabled&&b.getAttribute('aria-label')===state.label);
      (equivalent||replacement).focus({preventScroll:true});return;
    }
    const nearby=[...state.following,...state.preceding].find(card=>card.isConnected&&!card.hidden&&card.getClientRects().length);
    const target=nearby||host.querySelector('.empty-set')||host;
    if(!target.hasAttribute('tabindex'))target.tabIndex=-1;
    target.focus();
  }
  window.PrajnaQuestionLanguage={create,sourceFingerprint,captureEditedCardFocus,restoreEditedCardFocus};
})();
