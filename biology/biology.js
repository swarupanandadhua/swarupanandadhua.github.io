'use strict';
const nav=document.getElementById('bio-nav');
const menu=window.SiteReaderUI?.initSidebar(document.getElementById('chapter-sidebar'),document.getElementById('menu-button'));
const el=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
if(document.body.dataset.questions){
 const host=document.getElementById('bio-questions'),progress=document.getElementById('bio-progress');
 const selections=new Map();
 fetch(document.body.dataset.questions).then(r=>{if(!r.ok)throw Error('HTTP '+r.status);return r.json();}).then(data=>{
 const sets=[...new Set(data.map(q=>q.set))];
 function render(set){
 const qs=data.filter(q=>q.set===set);host.replaceChildren();
 for(const b of nav.children){if(Number(b.dataset.set)===set)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');}
 function update(){const answered=qs.filter(q=>selections.has(q.num));const correct=answered.filter(q=>selections.get(q.num)===q.a).length;progress.textContent=`Set ${set} · ${answered.length}/${qs.length} answered · ${correct} correct`;}
 for(const q of qs){const card=el('article','bio-question');card.append(el('div','bio-qnum','Question '+q.num),el('p','',q.q));const options=el('div','bio-options'),feedback=el('div','bio-feedback');feedback.setAttribute('aria-live','polite');const buttons=q.opts.map((o,i)=>{const b=el('button','bio-option',String.fromCharCode(65+i)+'. '+o);b.type='button';b.addEventListener('click',()=>{if(selections.has(q.num))return;selections.set(q.num,i);reveal();update();});options.append(b);return b;});function reveal(){if(!selections.has(q.num))return;const chosen=selections.get(q.num);buttons.forEach((b,i)=>{b.disabled=true;if(i===q.a)b.classList.add('correct');else if(i===chosen)b.classList.add('wrong');});feedback.textContent=(chosen===q.a?'Correct. ':'Incorrect. ')+ 'Answer: '+q.opts[q.a]+(q.explanation?' — '+q.explanation:'');}card.append(options,feedback);host.append(card);reveal();}update();}
 for(const set of sets){const qs=data.filter(q=>q.set===set);const b=el('button','',`Set ${set} · Q${qs[0].num}–${qs.at(-1).num}`);b.type='button';b.dataset.set=set;b.addEventListener('click',()=>{render(set);menu?.close();window.scrollTo(0,0);});nav.append(b);}render(sets[0]);
 }).catch(e=>{host.textContent='Unable to load questions. Serve this website over HTTP and check the JSON file. ('+e.message+')';});
}else{for(const h of document.querySelectorAll('.bio-notes h2,.bio-notes h3')){const a=el('a','',h.textContent);a.href='#'+h.id;a.addEventListener('click',()=>{for(const x of nav.children)x.removeAttribute('aria-current');a.setAttribute('aria-current','location');menu?.close();});nav.append(a);}}
