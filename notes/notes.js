(() => {
  'use strict';
  const $=s=>document.getElementById(s);
  const nav=$('notes-navigation'),query=$('chapter-query'),title=$('chapter-title'),meta=$('chapter-meta'),reading=$('notes-text');
  const ui=window.SiteReaderUI,drawer=ui.initSidebar($('chapter-sidebar'),$('menu-button'));
  const node=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=String(text);if(cls)e.className=cls;return e};
  const chapters=new Map(),links=new Map(),groups=[];
  const extract=document.body.dataset.notesMode==='extract';
  const included=window.SanskritiContentModules;
  const combined=extract&&(included==null||included.includes('tests'));
  const biologyRoute=c=>'../tests/biology-mcq.html?chapter='+encodeURIComponent(c.id.slice(4));
  let topicGroups={};
  const makeMath=root=>window.renderMathInElement?.(root,{delimiters:[{left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true},{left:'$$',right:'$$',display:true}],throwOnError:false,strict:false,trust:false});
  function renderBlock(block){
    if(!block||typeof block!=='object')return null;
    if(block.type==='paragraph')return node('p',block.text);
    if(block.type==='verbatim')return node('div',block.text,'verbatim-block');
    if(block.type==='list'){
      const list=node('ul');for(const i of block.items||[])list.append(node('li',i));return list;
    }
    if(block.type==='table'){
      const wrapper=node('div',null,'table-scroll'),table=node('table');
      if(block.headers?.length){const thead=node('thead'),tr=node('tr');for(const h of block.headers){const th=node('th',h);th.scope='col';tr.append(th)}thead.append(tr);table.append(thead)}
      const body=node('tbody');for(const row of block.rows||[]){const tr=node('tr');for(const c of row)tr.append(node('td',c));body.append(tr)}table.append(body);wrapper.append(table);return wrapper;
    }
    if(block.type==='formula'){
      const raw=String(block.text||'');
      return node('div',raw.startsWith('\\[')||raw.startsWith('\\(')||raw.startsWith('$$')?raw:'\\['+raw+'\\]','formula-block');
    }
    if(block.type==='figure'){
      const src=String(block.src||'');
      if(!src||/^([a-z]+:|\/)/i.test(src)||src.split('/').includes('..'))return null;
      const figure=node('figure'),img=node('img');img.src=src;img.alt=String(block.alt||block.caption||'Study diagram');img.loading='lazy';
      figure.append(img);if(block.caption)figure.append(node('figcaption',block.caption));return figure;
    }
    return null;
  }
  function render(id){
    let c=chapters.get(id);if(!c)c=combined?[...chapters.values()].find(c=>c.subject==='Chemistry'):chapters.values().next().value;if(!c)return;
    if(combined&&c.subject==='Biology'){location.replace(biologyRoute(c));return;}
    for(const [key,a] of links){if(key===c.id){a.setAttribute('aria-current','page');a.closest('.class-group').open=true;a.closest('.subject-group').open=true}else a.removeAttribute('aria-current')}
    title.textContent=c.title;meta.textContent=c.subject+' · '+(topicGroups[c.id]||c.group||'');
    document.title=c.title+' | Sanskriti';
    const fragment=document.createDocumentFragment();
    for(const section of c.sections||[]){
      const card=node('section',null,'ncert-section');
      if(section.id)card.id=String(section.id);
      if(section.title)card.append(node('h2',(section.number?section.number+' ':'')+section.title));
      for(const block of section.blocks||[]){const b=renderBlock(block);if(b)card.append(b)}
      fragment.append(card);
    }
    if(!fragment.childNodes.length)fragment.append(node('p','Original textbook extract not imported yet.','status'));
    reading.replaceChildren(fragment);if(!extract)makeMath(reading);reading.dataset.current=c.id;
    drawer.close();window.scrollTo({top:0,behavior:'instant'});
  }
  function build(data){
    for(const d of data){
      const outer=node('details',null,'subject-group');outer.append(node('summary',d.subject));
      const classes=new Map();
      for(const c0 of d.chapters){
        const c={...c0,subject:d.subject};if(chapters.has(c.id))throw Error('Duplicate chapter identifier');chapters.set(c.id,c);
        const topic=topicGroups[c.id]||c.group||d.subject;let g=classes.get(topic);
        if(!g){
          const details=node('details',null,'class-group'),list=node('ul',null,'chapter-list');details.append(node('summary',topic),list);outer.append(details);g={details,list,rows:[]};classes.set(topic,g)
        }
        const li=node('li'),a=node('a',c.title);a.href=combined&&c.subject==='Biology'?biologyRoute(c):'#'+encodeURIComponent(c.id);li.append(a);g.list.append(li);links.set(c.id,a);g.rows.push({li,search:(c.title+' '+d.subject+' '+topic).toLowerCase()});
        a.addEventListener('click',()=>{if(location.hash===a.hash)render(c.id)});
      }
      nav.append(outer);groups.push({outer,classes});
    }
    const sync=()=>render(decodeURIComponent(location.hash.slice(1)));
    window.addEventListener('hashchange',sync);sync();
  }
  function filter(){
    const text=query.value.trim().toLowerCase();let count=0;
    for(const {outer,classes} of groups){
      let sum=0;
      for(const {details,rows} of classes.values()){
        let n=0;for(const {li,search} of rows){li.hidden=!search.includes(text);if(!li.hidden)n++}
        details.hidden=n===0;if(text&&n)details.open=true;sum+=n;
      }
      outer.hidden=sum===0;if(text&&sum)outer.open=true;count+=sum;
    }
    $('nav-status').hidden=count!==0;
  }
  query.addEventListener('input',filter);
  (async()=>{
    try{
      topicGroups=await ui.loadJson('topic-groups.json',d=>typeof d==='object');
      const index=await ui.loadJson(extract?'extract/index.json':'index.json',d=>Array.isArray(d.subjects));
      const data=await Promise.all(index.subjects.map(s=>ui.loadJson(s.file,d=>Array.isArray(d.chapters)&&!!d.subject)));
      build(data);
    }catch(e){ui.renderStatus(reading,'Could not load the NCERT revision notes. '+e.message,{error:true})}
  })();
})();
