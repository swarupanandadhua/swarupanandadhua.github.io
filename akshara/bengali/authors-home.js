(async()=>{
  'use strict';
  const $=id=>document.getElementById(id), root=$('featured-authors'), search=$('author-search'), status=$('author-status');
  const norm=s=>String(s||'').normalize('NFC').replace(/[\u200c\u200d]/g,'').replace(/য়/g,'য়').replace(/ড়/g,'ড়').replace(/ঢ়/g,'ঢ়').toLowerCase();
  const node=(tag,cls,text)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(text)e.textContent=text;return e;};
  const dest=(a,w)=>w?.state==='local'?w.href:'authors.html#'+new URLSearchParams({author:a.id,...(w?{work:w.id}:{})});
  const labels={offline:'অফলাইনে সম্পূর্ণ পাঠ',partial:'অফলাইনে উপলব্ধ অংশ',local:'অফলাইনে পাঠ',series:'উপলব্ধ পর্ব',online:'অনলাইন প্রকাশনা বা গ্রন্থতথ্য',catalogue:'গ্রন্থতালিকায় আছে; পূর্ণ পাঠ যোগ হয়নি'};
  try{
    const d=await SiteReaderUI.loadJson('authors-data/catalog.json',v=>Array.isArray(v.authors)&&Array.isArray(v.groups));const authors=new Map(d.authors.map(a=>[a.id,a]));
    root.replaceChildren();
    const sections=[];
    for(const group of d.groups){
      const section=node('section','author-group');section.dataset.group=group.id;
      const heading=node('h2',null,group.label);section.append(heading);
      const grid=node('div','author-grid');section.append(grid);root.append(section);const cards=[];
      for(const id of group.authors){
        const a=authors.get(id);if(!a)continue;
        const card=node('article','author-card');
        const name=node('a','author-name',a.name);name.href=dest(a);card.append(name);
        const list=node('ul','featured-list');
        for(const title of a.featured){
          const w=a.works.find(w=>w.title===title);if(!w)continue;
          const link=node('a','featured-work',title);link.href=dest(a,w);link.dataset.state=w.state;link.title=labels[w.state];link.setAttribute('aria-label',title+' — '+labels[w.state]);const li=node('li');li.append(link);list.append(li);
        }
        if(list.children.length)card.append(list);grid.append(card);
        cards.push({card,text:norm([a.name,...a.featured].join(' '))});
      }
      sections.push({section,cards});
    }
    function filter(){const q=norm(search.value.trim()).split(/\s+/).filter(Boolean);let total=0;for(const {section,cards} of sections){let count=0;for(const {card,text} of cards){card.hidden=!q.every(w=>text.includes(w));if(!card.hidden)count++}section.hidden=count===0;total+=count}status.textContent=total?'':'এই নামে কোনও লেখক বা নির্বাচিত রচনা পাওয়া যায়নি।';}
    search.addEventListener('input',filter);
    document.addEventListener('keydown',e=>{if(e.defaultPrevented||e.isComposing||e.metaKey||e.altKey||e.ctrlKey)return;if(e.key==='/'&&!e.target.closest('input,textarea,select,[contenteditable]')){e.preventDefault();search.focus()}if(e.key==='Escape'&&document.activeElement===search&&search.value){search.value='';filter()}});
  }catch(e){root.replaceChildren(node('p',null,'লেখকদের সূচি লোড করা যায়নি।'));console.error(e)}
})();
