(async()=>{
 const $=id=>document.getElementById(id), nav=$('book-list'), body=$('work-text'), title=$('work-title'), subtitle=$('part-title'), query=$('book-query');
 const helper=SiteReaderUI, sidebar=helper.initSidebar($('chapter-sidebar'),$('menu-button'));
 const el=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
 let authors=[], index=new Map(), textWorks=new Map();
 function renderNav(){
   const q=query.value.trim().normalize('NFC').toLowerCase();nav.replaceChildren();
   for(const [kind,label] of [['text','অফলাইনে পাঠযোগ্য'],['online','অনলাইন মূল প্রকাশনা']]){
     const group=el('section','modern-group');group.append(el('h3',null,label));let n=0;
     for(const author of authors.filter(a=>a.kind===kind)){
       const works=author.works.filter(w=>!q||[author.name,w.title].join(' ').normalize('NFC').toLowerCase().includes(q));
       if(!works.length)continue;n++;
       const node=el('details','tagore-node'), summary=el('summary',null,author.name);node.append(summary);
       const items=el('div','node-items');
       for(const w of works){const a=el('a','tagore-link',w.title);a.href='#'+encodeURIComponent(w.id);a.dataset.work=w.id;items.append(a);}
       node.append(items);if(q||works.some(w=>w.id===decodeHash()))node.open=true;group.append(node);
     }
     if(n)nav.append(group);
   }
   helper.setCurrent(nav,'[data-work]',a=>a.dataset.work===decodeHash());
   if(!nav.children.length)nav.append(el('p','nav-status','কোনও গল্প পাওয়া যায়নি।'));
 }
 function decodeHash(){try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}}
 function show(id){
   const entry=index.get(id);if(!entry)return;
   const {author,w}=entry;title.textContent=w.title;subtitle.textContent=author.name+(author.collection?' · '+author.collection:'');subtitle.hidden=false;body.replaceChildren();
   if(author.kind==='text'){
     const story=textWorks.get(w.id);
     if(!story){helper.renderStatus(body,'গল্পটি লোড করা যায়নি।',{error:true});return;}
     const card=el('div','reading-card modern-text');
     for(const para of story.paragraphs)card.append(el('p','passage',para));
     body.append(card);
     const credit=el('p','text-credit',author.name+' · '+author.collection+' · '+author.license+' · ');const a=el('a',null,'লাইসেন্স ও তথ্য');a.href='../licenses/BENGALI-MODERN-SOURCES.txt';credit.append(a);body.append(credit);
     if(author.textStatus!=='born-digital')body.append(el('p','text-credit','মুদ্রিত পাঠ থেকে OCR-এ রূপান্তরিত। কিছু মুদ্রণপাঠ এখনও মিলিয়ে দেখা বাকি।'));
   }else{
     const card=el('div','publication');
     card.append(el('p',null,w.publisher+(w.date?' · '+w.date:'')+' · '+(w.format||'গল্প')+' · ইন্টারনেট প্রয়োজন।'));
     if(w.status)card.append(el('p',null,w.status));
     const a=el('a',null,w.format==='শ্রবণ'?'মূল গল্পপাঠ শুনুন':'মূল প্রকাশনা খুলুন');a.href=w.url;a.target='_blank';a.rel='noopener noreferrer';card.append(a);body.append(card);
   }
   document.title=w.title+' | Sanskriti';
   helper.setCurrent(nav,'[data-work]',a=>a.dataset.work===id);
   const current=nav.querySelector('[aria-current="page"]');if(current?.closest('details'))current.closest('details').open=true;
   window.scrollTo(0,0);
 }
 try{
   const data=await helper.loadJson('modern-data/catalog.json',d=>Array.isArray(d.authors));authors=data.authors;
   for(const author of authors){
     if(author.kind==='text'&&author.data){
       const book=await helper.loadJson('modern-data/'+author.data,d=>Array.isArray(d.works));
       for(const work of book.works)textWorks.set(work.id,work);
     }
     for(const w of author.works)index.set(w.id,{author,w});
   }
   renderNav();show(decodeHash());
   query.addEventListener('input',renderNav);
   nav.addEventListener('click',e=>{let a=e.target.closest('[data-work]');if(a){sidebar.close();if(decodeHash()===a.dataset.work)show(a.dataset.work);}});
   window.addEventListener('hashchange',()=>show(decodeHash()));
 }catch(e){helper.renderStatus(body,'সূচি লোড করা যায়নি।',{error:true});console.error(e);}
})();
