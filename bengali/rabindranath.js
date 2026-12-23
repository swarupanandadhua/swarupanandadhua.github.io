"use strict";
(() => {
  const $=id=>document.getElementById(id);
  const nav=$('book-list'),query=$('book-query'),sidebar=$('chapter-sidebar'),menu=$('menu-button');
  const title=$('work-title'),partTitle=$('part-title'),status=$('reading-status'),text=$('work-text');
  const catOrder=['কবিতা','ছোটগল্প','উপন্যাস','নাটক','গান','প্রবন্ধ','চিঠিপত্র','ভ্রমণকাহিনি','আত্মকথা','অন্যান্য'];
  const highlights=['নৈবেদ্য','চৈতালি','গীতাঞ্জলি (১৯১৩)','গোরা','গীতাঞ্জলি','গল্পগুচ্ছ','শেষের কবিতা'];
  const bn=new Intl.NumberFormat('bn-BD'), collator=new Intl.Collator('bn',{numeric:true});
  const norm=s=>String(s||'').normalize('NFC').replace(/[\u200c\u200d]/g,'').replace(/য়/g,'য়').replace(/ড়/g,'ড়').replace(/ঢ়/g,'ঢ়').toLocaleLowerCase('bn');
  const chapterLink=(id,n=0)=>'#পাঠ='+encodeURIComponent(id)+(n?'&অংশ='+(n+1):'');
  const nodeKey=path=>JSON.stringify(path);
  const leafKey=(id,n)=>id+':'+n;
  const cache=new Map(), itemIndex=new Map(), leafIndex=new Map(), links=new Map(), tabs=new Map(), population=new Map();
  let works=[],aliases={},leaves=[],tree=null,current=null,active=null,ticket=0;
  const make=(tag,value,cls)=>{const e=document.createElement(tag);if(value!==undefined)e.textContent=value;if(cls)e.className=cls;return e};
  const drawer=window.SiteReaderUI?.initSidebar(sidebar,menu)||{
    close(){document.body.classList.remove('reader-menu-open');menu.setAttribute('aria-expanded','false')}
  };
  if(!window.SiteReaderUI)menu.addEventListener('click',()=>{const v=document.body.classList.toggle('reader-menu-open');menu.setAttribute('aria-expanded',String(v))});
  async function json(name){
    if(!cache.has(name)){
      const p=fetch('tagore-data/'+name).then(r=>{if(!r.ok)throw Error('পাঠ পাওয়া যায়নি।');return r.json()}).catch(e=>{cache.delete(name);throw e});
      cache.set(name,p);
    }
    return cache.get(name)
  }
  function buildLeaves(){
    const aliasTitles=new Map();
    for(const a of Object.values(aliases)){
      const k=leafKey(a.id,a.part);if(!aliasTitles.has(k))aliasTitles.set(k,[]);aliasTitles.get(k).push(a.title);
    }
    leaves=[];
    for(const w of works){
      const collection=w.collection?w.collection.split(/\s+·\s+/).filter(Boolean):[];
      const path=[w.genre,...collection];
      const hasParts=Array.isArray(w.parts)&&w.parts.length>1;
      if(hasParts && collection[collection.length-1]!==w.title)path.push(w.title);
      const parts=hasParts?w.parts:[w.title];
      parts.forEach((p,n)=>{
        const label=(p||'অংশ '+bn.format(n+1));
        const key=leafKey(w.id,n);
        const leaf={key,id:w.id,part:n,label,path:[...path],search:norm([...path,w.title,label,...(aliasTitles.get(key)||[])].join(' ')),item:w};
        leaves.push(leaf);leafIndex.set(key,leaf);
      });
    }
  }
  function newNode(label,path){return {label,path,children:new Map(),leaves:[]}}
  function makeTree(list){
    const root=newNode('',[]);
    for(const l of list){
      let node=root;
      for(const p of l.path){
        if(!node.children.has(p))node.children.set(p,newNode(p,[...node.path,p]));
        node=node.children.get(p);
      }
      node.leaves.push(l);
    }
    return root;
  }
  function groupSort(node,a,b){
    if(!node.path.length)return catOrder.indexOf(a)-catOrder.indexOf(b);
    if(node.path.length===1){
      const ax=highlights.indexOf(a),bx=highlights.indexOf(b);
      if(ax!==bx)return (ax<0?highlights.length:ax)-(bx<0?highlights.length:bx);
      return collator.compare(a,b)
    }
    // Match the supplied order within book/collection subsections.
    return 0;
  }
  function chapterAnchor(l){
    const a=make('a',l.label,'tagore-link');a.href=chapterLink(l.id,l.part);a.dataset.key=l.key;links.set(l.key,a);
    if(current?.key===l.key)a.setAttribute('aria-current','page');
    a.addEventListener('click',e=>{
      if(e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      if(menu.getAttribute('aria-expanded')==='true')drawer.close();
      if(location.hash===a.hash)sync();else location.hash=a.hash;
    });
    return a;
  }
  function buildNode(node){
    const k=nodeKey(node.path),d=make('details',undefined,'tagore-node'+(node.path.length===1?' genre-node':''));
    const summary=make('summary',node.label);const items=make('div',undefined,'node-items');
    d.append(summary,items);tabs.set(k,d);
    const populate=()=>{
      if(items.childElementCount)return;
      for(const child of [...node.children.values()].sort((a,b)=>groupSort(node,a.label,b.label)))items.append(buildNode(child));
      for(const l of node.leaves)items.append(chapterAnchor(l));
    };
    population.set(k,populate);
    d.addEventListener('toggle',()=>{
      if(!d.open)return;
      populate();
      // Only collapse siblings, not parent/child hierarchy.
      for(const peer of d.parentElement?.children||[])if(peer!==d&&peer.tagName==='DETAILS'&&peer.open)peer.open=false;
    });
    return d;
  }
  function openPath(path){
    for(let i=1;i<=path.length;i++){
      const k=nodeKey(path.slice(0,i)),d=tabs.get(k);
      if(!d)break;
      population.get(k)?.();
      d.open=true;
    }
  }
  function renderNav(reveal=false){
    const words=norm(query.value.trim()).split(/\s+/).filter(Boolean);
    const filtered=words.length?leaves.filter(l=>words.every(w=>l.search.includes(w))):leaves;
    tree=makeTree(filtered);links.clear();tabs.clear();population.clear();
    nav.replaceChildren(...[...tree.children.values()].sort((a,b)=>groupSort(tree,a.label,b.label)).map(buildNode));
    $('books-status').textContent=filtered.length?'':'এই নামে কোনো রচনা পাওয়া যায়নি।';
    if(current&&filtered.some(l=>l.key===current.key)){
      if(reveal||!words.length)markCurrent(current,true);
    }else if(words.length&&filtered.length){
      // Expand a unique search branch: broad searches remain grouped.
      const exact=filtered.find(l=>[l.item.collection,l.item.title,l.label].some(v=>norm(v)===norm(query.value.trim())));
      if(exact){openPath(exact.path);return}
      const first=filtered[0].path;
      let common=first.length;
      for(const l of filtered)while(common&&l.path.slice(0,common).join('\u0001')!==first.slice(0,common).join('\u0001'))common--;
      if(common)openPath(first.slice(0,common));
    }
  }
  function markCurrent(l,scroll){
    for(const a of nav.querySelectorAll('[aria-current]'))a.removeAttribute('aria-current');
    for(const d of nav.querySelectorAll('.current-node'))d.classList.remove('current-node');
    // A deep link may be outside the current filter.
    if(tree&&!tabs.has(nodeKey(l.path.slice(0,1)))){
      if(query.value){query.value='';renderNav(false)}
    }
    openPath(l.path);
    const a=links.get(l.key);
    if(!a&&query.value){query.value='';renderNav(false);return markCurrent(l,scroll)}
    if(a){
      a.setAttribute('aria-current','page');
      for(let i=1;i<=l.path.length;i++)tabs.get(nodeKey(l.path.slice(0,i)))?.classList.add('current-node');
      if(scroll)requestAnimationFrame(()=>{
        if(sidebar.inert)return;
        const area=a.closest('.genre-node')?.lastElementChild||nav;
        const r=a.getBoundingClientRect(),n=area.getBoundingClientRect();
        if(r.top<n.top||r.bottom>n.bottom)area.scrollTop+=r.top-n.top-area.clientHeight/3
      })
    }
  }
  async function sync(){
    const token=++ticket;
    const params=new URLSearchParams(location.hash.slice(1));let id=params.get('পাঠ');
    let n=Number(params.get('অংশ')||1)-1;
    if(aliases[id]){
      const dest=aliases[id];id=dest.id;n=dest.part;history.replaceState(null,'',chapterLink(id,n));
    }
    if(!id){
      current=null;active=null;title.textContent='রবীন্দ্রনাথ ঠাকুর';partTitle.hidden=true;text.hidden=true;text.setAttribute('aria-busy','false');
      status.textContent='বাঁ পাশের সূচি থেকে গ্রন্থ বা রচনা নির্বাচন করুন।';document.title='রবীন্দ্র-পাঠাগার';return;
    }
    const w=itemIndex.get(id);
    if(!w){status.textContent='এই রচনাটি সূচিতে নেই।';text.hidden=true;partTitle.hidden=true;return}
    const max=(w.parts?.length||1)-1;
    n=Number.isInteger(n)?Math.max(0,Math.min(max,n)):0;
    current=leafIndex.get(leafKey(id,n));
    if(current)markCurrent(current,true);
    title.textContent=w.title;
    partTitle.hidden=true;status.textContent='মূল পাঠ আসছে…';text.hidden=true;text.setAttribute('aria-busy','true');
    document.title=w.title+' | রবীন্দ্র-পাঠাগার';
    try{
      if(active?.id!==id){
        const data=await json(w.file);if(token!==ticket)return;
        const record=data[id];if(!record?.sections?.length)throw Error('পাঠ পাওয়া যায়নি।');
        active={id,sections:record.sections}
      }
      if(token!==ticket)return;
      const s=active.sections[n];if(!s)throw Error('অংশটি পাওয়া যায়নি।');
      const sTitle=s.title;
      if(sTitle&&sTitle!==w.title&&s.text.split('\n',1)[0].trim()!==sTitle){
        partTitle.textContent=sTitle;partTitle.hidden=false;
      }
      text.replaceChildren(make('div',s.text,'passage'));text.hidden=false;status.textContent='';
      text.setAttribute('aria-busy','false');
      if(menu.getAttribute('aria-expanded')==='true')drawer.close();
      title.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});
    }catch(e){if(token!==ticket)return;status.textContent='রচনাটি খোলা গেল না। আবার নির্বাচন করুন।';text.setAttribute('aria-busy','false');console.error(e)}
  }
  query.addEventListener('input',()=>renderNav(false));
  json('catalog.json').then(data=>{
    works=data.works;aliases=data.aliases||{};
    for(const w of works)itemIndex.set(w.id,w);
    buildLeaves();
    const requested=new URLSearchParams(location.search).get('গ্রন্থ');
    if(requested)query.value=requested;
    renderNav(false);
    window.addEventListener('hashchange',sync);
    sync();
  }).catch(e=>{
    $('books-status').textContent='সূচি খোলা গেল না।';status.textContent='পাঠাগারটি ওয়েব সার্ভার থেকে খুলুন।';console.error(e)
  });
})();
