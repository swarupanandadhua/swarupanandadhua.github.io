(() => {
  'use strict';
  const notesRoot=new URL('.',document.currentScript.src);
  const $=s=>document.getElementById(s),nav=$('notes-navigation'),query=$('chapter-query'),reading=$('notes-text');
  const ui=window.SiteReaderUI,drawer=ui.initSidebar($('chapter-sidebar'),$('menu-button'));
  const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e};
  const chapterId=document.body.dataset.chapter||'',groups=[],chapters=new Map();
  const norm=window.SiteSearchNormalize??(text=>String(text??'').normalize('NFKC').toLowerCase().trim());
  const includes=window.SanskritiContentModules,withTests=includes==null||includes.includes('tests');
  for(const n of document.querySelectorAll('[data-requires-tests]'))n.hidden=!withTests;
  function chapterLink(c){const a=node('a',c.title);a.href=new URL(c.file,notesRoot).href;return a;}
  function build(catalog){
    for(const d of catalog.subjects){
      const outer=node('details',null,'subject-group');outer.append(node('summary',d.subject));
      const topics=new Map();for(const c0 of d.chapters){
        const c={...c0,subject:d.subject};chapters.set(c.id,c);
        let g=topics.get(c.group);
        if(!g){const details=node('details',null,'class-group'),list=node('ul',null,'chapter-list');details.append(node('summary',c.group),list);outer.append(details);g={details,list,rows:[]};topics.set(c.group,g);}
        const li=node('li'),a=chapterLink(c);li.append(a);g.list.append(li);g.rows.push({li,link:a,search:norm(c.title+' '+d.subject+' '+c.group)});
        if(c.id===chapterId){
          a.setAttribute('aria-current','page');outer.open=true;g.details.open=true;
          const sectionList=node('ul',null,'chapter-sections');
          for(const s of c.sections||[]){const target=document.getElementById(s.id);if(!target)continue;
            const item=node('li'),link=node('a',(s.number?s.number+' ':'')+s.title);
            link.href='#'+s.id;link.className='section-link level-'+Math.min(3,s.level||1);
            link.addEventListener('click',()=>drawer.close());item.append(link);sectionList.append(item);}
          li.append(sectionList);
        }
      }
      nav.append(outer);groups.push({outer,topics});
    }
  }
  function filter(){
    const text=norm(query.value);let count=0;
    for(const {outer,topics} of groups){
      let sum=0;for(const {details,rows} of topics.values()){
        let n=0;for(const {li,link,search} of rows){li.hidden=!(search.includes(text)||norm(link.textContent).includes(text));if(!li.hidden)n++}
        details.hidden=n===0;if(text&&n)details.open=true;sum+=n;
      }outer.hidden=sum===0;if(text&&sum)outer.open=true;count+=sum;
    }$('nav-status').hidden=count!==0;
  }
  function showIndex(){
    let requested='';
    try{requested=decodeURIComponent(location.hash.slice(1));}catch{/* Invalid shared fragment: show the chapter index. */}
    if(chapters.has(requested)){location.replace(chapterLink(chapters.get(requested)).href);return}
    const wrap=node('div',null,'ncert-index');
    for(const {outer,topics} of groups){
      outer.open=true;const subject=node('section',null,'ncert-section');subject.append(node('h2',outer.querySelector('summary').textContent));
      for(const {details,rows} of topics.values()){
        const heading=node('h3',details.querySelector('summary').textContent);subject.append(heading);
        const list=node('ul',null,'chapter-index-list');for(const {li} of rows){const a=li.querySelector('a').cloneNode(true),item=node('li');item.append(a);list.append(item)}
        subject.append(list);
      }wrap.append(subject);
    }reading.replaceChildren(wrap);
  }
  query.addEventListener('input',filter);
  function syncTranslatedNav(){
    for(const a of nav.querySelectorAll('.section-link')){
      const id=decodeURIComponent(a.hash.slice(1));const heading=document.getElementById(id)?.querySelector('h2,h3,h4,h5');
      if(heading)a.textContent=heading.textContent.trim().replace(/\s+/g,' ');
    }
    const current=nav.querySelector('a[aria-current=page]'),title=$('chapter-title');
    if(current&&title)current.textContent=title.textContent;
    if(query.value.trim())filter();
  }
  if(chapterId)window.PrajnaNotesLanguage?.mount('chapter',{onChange:syncTranslatedNav});
  (async()=>{
    try{
      const r=await fetch(new URL('chapters/catalog.json',notesRoot));if(!r.ok)throw Error(r.status);const catalog=await r.json();if(!Array.isArray(catalog.subjects))throw Error('Chapter catalogue is invalid');
      build(catalog);if(chapterId)syncTranslatedNav();
      if(!chapterId){showIndex();window.addEventListener('hashchange',showIndex);}
      else if(!window.PrajnaNotesLanguage){
        window.renderMathInElement?.(reading,{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true},{left:'$$',right:'$$',display:true}],throwOnError:false,strict:false,trust:false});
      }
    }catch(e){if(!chapterId)ui.renderStatus(reading,'Could not load the chapter catalogue. '+e.message,{error:true});else console.warn(e);}
  })();
})();
