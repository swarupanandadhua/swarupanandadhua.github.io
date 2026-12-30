(async()=>{
 'use strict';
 const $=id=>document.getElementById(id), nav=$('book-list'), query=$('book-query'), body=$('work-text'), title=$('work-title'), part=$('part-title'), status=$('reading-status'), navstatus=$('books-status');
 const drawer=SiteReaderUI.initSidebar($('chapter-sidebar'),$('menu-button'));
 const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text!==undefined)e.textContent=text;return e};
 const norm=s=>String(s||'').normalize('NFC').replace(/[\u200c\u200d]/g,'').replace(/য়/g,'য়').replace(/ড়/g,'ড়').replace(/ঢ়/g,'ঢ়').toLowerCase();
 const labels={offline:'পূর্ণ পাঠ',partial:'আংশিক পাঠ',local:'পূর্ণ পাঠ',series:'উপলব্ধ পর্ব',online:'অনলাইন',catalogue:'গ্রন্থতথ্য'};
 const cache=new Map();
 let data, authors=new Map(), ticket=0, current={};
 const params=()=>new URLSearchParams(location.hash.slice(1));
 const hash=(a,w,p)=>'#'+new URLSearchParams({author:a.id,...(w?{work:w.id}:{}),...(Number.isInteger(p)?{part:String(p)}:{})});
 function link(a,w,p,text){
   const e=node('a','tagore-link',text??w?.title??a.name);
   e.href=w?.state==='local'?w.href:hash(a,w,p);
   if(w?.state!=='local'){
     e.dataset.author=a.id;e.dataset.work=w?.id||'';e.dataset.part=String(p??'');
   }return e;
 }
 const detail=(label)=>{const d=node('details','tagore-node'), s=node('summary',null,label), box=node('div','node-items');d.append(s,box);return [d,box,s]};
 function renderNav(){
   const tokens=norm(query.value.trim()).split(/\s+/).filter(Boolean);const relevant=(s)=>tokens.every(t=>norm(s).includes(t));nav.replaceChildren();
   for(const g of data.groups){
     const [group,items]=detail(g.label);
     for(const aid of g.authors){
       const a=authors.get(aid);if(!a)continue;
       const authorMatch=relevant(a.name), works=a.works.filter(w=>authorMatch||relevant(a.name+' '+w.title));
       if(tokens.length&&!authorMatch&&!works.length)continue;
       const [author,rows,summary]=detail(a.name);
       author.dataset.authorGroup=aid;
       rows.append(link(a,null,null,'লেখকের গ্রন্থতালিকা'));
       if(a.localCollection){const aLink=node('a','tagore-link','সম্পূর্ণ রবীন্দ্র-পাঠাগার');aLink.href=a.localCollection;rows.append(aLink)}
       for(const w of works){
         if(w.sections?.length>1){
           const [work,chapters,ws]=detail(w.title+' · '+labels[w.state]);
           work.dataset.workGroup=w.id;
           for(const [i,text] of w.sections.entries())chapters.append(link(a,w,i,text));
           work.open=current.author===a.id&&current.work===w.id;rows.append(work);
         } else {
           const l=link(a,w,w.sections?0:null,w.title);
           const badge=node('small','author-badge',' · '+labels[w.state]);l.append(badge);rows.append(l);
         }
       }
       author.open=tokens.length>0||current.author===a.id;items.append(author);
     }
     if(items.children.length){group.open=tokens.length>0||g.authors.includes(current.author);nav.append(group)}
   }
   navstatus.textContent=nav.children.length?'':'এই নামে কোনও রচনা পাওয়া যায়নি।';
   for(const l of nav.querySelectorAll('a[data-author]')){
     if(l.dataset.author===current.author&&l.dataset.work===(current.work||'')&&(!l.dataset.part||Number(l.dataset.part)===current.part)){l.setAttribute('aria-current','page');}
   }
 }
 const publish=(heading,sub)=>{title.textContent=heading;part.textContent=sub||'';part.hidden=!sub;document.title=heading+' | Akshara';body.replaceChildren();body.hidden=false;body.setAttribute('aria-busy','false');status.textContent='';};
 const note=(text)=>body.append(node('p','author-catalogue-note',text));
 function external(url,label){if(!/^https:\/\//i.test(url||''))return;const a=node('a','author-outlink',label);a.href=url;a.target='_blank';a.rel='noopener noreferrer';body.append(a)}
 async function sync(){
   const seq=++ticket,p=params(),a=authors.get(p.get('author')),w=a?.works.find(w=>w.id===p.get('work'));
   const n=Math.max(0,parseInt(p.get('part')||'0',10)||0);current={author:a?.id,work:w?.id,part:n};
   renderNav();
   if(!a){publish('বাংলা লেখক ও রচনা','');note('বাঁ পাশের সূচি থেকে লেখক, রচনা বা অধ্যায় নির্বাচন করুন। অফলাইন পাঠ ও গ্রন্থতথ্য আলাদা করে চিহ্নিত করা হয়েছে।');return}
   if(!w){publish(a.name,'রচনার সূচি');note(a.note||'বাঁ পাশের সূচিতে এই লেখকের নির্বাচিত গ্রন্থ ও উপলব্ধ রচনাগুলি রয়েছে।');if(a.reference)external(a.reference.url,a.reference.label+' ↗');return}
   if(w.state==='local'){location.href=w.href;return}
   if(w.state==='series'){
     publish(w.title,a.name);
     note(w.note);
     note('বাঁ পাশের সূচিতে উপলব্ধ প্রতিটি পর্ব আলাদা করে নির্বাচন করা যায়।');return
   }
   if(!w.file){
     publish(w.title,a.name);note('এই রচনার অনুমোদিত পূর্ণ পাঠ অফলাইনে যোগ হয়নি।');
     if(w.url)external(w.url,(w.publisher||'অনলাইন মূল প্রকাশনা')+' ↗');
     else if(a.reference)external(a.reference.url,a.reference.label+' ↗');
     else note('যাচাই করা মুক্ত বা অনুমোদিত সংস্করণ পাওয়া গেলে মূল পাঠ যোগ করা হবে।');
     return
   }
   publish(w.title,a.name);
   body.hidden=true;body.setAttribute('aria-busy','true');status.textContent='পাঠ লোড হচ্ছে…';
   try{
     if(!cache.has(w.file))cache.set(w.file,SiteReaderUI.loadJson('authors-data/'+w.file,v=>Array.isArray(v.chapters)));
     const book=await cache.get(w.file);if(seq!==ticket)return;const c=book.chapters[Math.min(n,book.chapters.length-1)];
     if(!c)throw Error('No chapter');
     publish(w.title,[a.name,c.title].filter(Boolean).join(' · '));
     if(w.note)note(w.note);
     if(w.state==='partial'&&!w.note)note('উপলব্ধ অংশ; পূর্ণ গ্রন্থ নয়।');
     for(const text of c.paragraphs)body.append(node('p','passage',text));
     const credit=node('p','author-license','পাঠের সংস্করণ ও লাইসেন্স · ');const l=node('a',null,'তথ্য');l.href='licenses/CLASSIC-BENGALI-SOURCES.txt';credit.append(l);body.append(credit);
   }catch(err){if(seq!==ticket)return;cache.delete(w.file);status.textContent='';body.hidden=false;body.setAttribute('aria-busy','false');SiteReaderUI.renderStatus(body,'পাঠটি লোড করা যায়নি।',{error:true});console.error(err)}
   window.scrollTo(0,0);
 }
 try{
   data=await SiteReaderUI.loadJson('authors-data/catalog.json',d=>Array.isArray(d.authors)&&Array.isArray(d.groups));authors=new Map(data.authors.map(a=>[a.id,a]));
   query.addEventListener('input',renderNav);
   nav.addEventListener('click',e=>{const l=e.target.closest('a');if(!l)return;drawer.close();if(l.hash&&l.hash===location.hash)sync()});
   window.addEventListener('hashchange',sync);await sync();
 }catch(err){navstatus.textContent='সূচি লোড করা যায়নি।';console.error(err)}
})();
