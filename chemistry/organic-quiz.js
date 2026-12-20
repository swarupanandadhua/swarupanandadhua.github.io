(() => {
 const byId=id=>document.getElementById(id);
 const nav=byId('chem-nav'), root=byId('questions-container');
 const ui=window.SiteReaderUI;
 if(!ui){root.textContent='Unable to load ../reader-ui.js. Open this page in the chemistry folder of the site.';return}
 const sidebar=ui.initSidebar(byId('chapter-sidebar'),byId('menu-button'));
 const answers=new Map();
 function make(tag,parent,label){
   const el=document.createElement(tag);
   if(label!==undefined)el.textContent=label;
   parent.append(el);
   return el;
 }
 function show(set,selected){
   ui.setCurrent(nav,'button',b=>b===selected);
   byId('set-title').textContent=set.chapter;
   byId('indicator').textContent=set.title+' · '+set.questions.length+' questions';
   root.replaceChildren();
   for(const q of set.questions){
     const card=make('article',root);
     card.className='oq';
     if(q.code)make('small',card,q.code);
     if(q.exam)make('strong',card,q.exam);
     const stem=make('div',card);
     stem.className='oq-stem';
     stem.innerHTML=q.number+'. '+q.question;
     const buttons=q.options.map((o,i)=>{
       const button=make('button',card);
       button.type='button';
       make('span',button,'('+(i+1)+')');
       make('span',button).innerHTML=o;
       button.onclick=()=>{answers.set(q,i+1);paint()};
       return button;
     });
     const feedback=make('div',card);
     feedback.setAttribute('aria-live','polite');
     function paint(){
       const choice=answers.get(q);
       buttons.forEach((button,i)=>{
         const chosen=choice===i+1;
         button.setAttribute('aria-pressed',String(chosen));
         button.classList.toggle('correct',choice!==undefined && q.answer===i+1);
         button.classList.toggle('wrong',chosen && choice!==q.answer);
       });
       feedback.textContent=!choice?'':choice===q.answer?'Correct':'Incorrect — correct option: '+q.answer;
     }
     paint();
   }
   root.querySelectorAll('svg.chem').forEach(svg=>{
     const {x,y,width,height}=svg.firstElementChild.getBBox();
     svg.setAttribute('viewBox',[x-5,y-5,width+10,height+10].join(' '));
     svg.setAttribute('width',width+10);
     svg.setAttribute('aria-label',Array.from(svg.querySelectorAll('text'),t=>t.textContent).join(' ')||'Chemical structure');
   });
 }
 ui.loadJson(document.body.dataset.questions,d=>Array.isArray(d.sets)&&d.sets.length).then(data=>{
   const topics=new Map();
   data.sets.forEach((set,i)=>{
     let topic=topics.get(set.chapter);
     if(!topic){
       topic=make('details',nav);
       topic.open=i===0;
       make('summary',topic,set.chapter);
       topics.set(set.chapter,topic);
     }
     const button=make('button',topic,set.title+' ('+set.questions.length+')');
     button.type='button';
     button.onclick=()=>{
       show(set,button);
       sidebar.close();
       window.scrollTo(0,0);
     };
     if(!i)show(set,button);
   });
 }).catch(err=>ui.renderStatus(root,err.message,{error:true}));
})();
