'use strict';
(async function(){
 const menu=window.SiteReaderUI?.initSidebar(document.getElementById('chapter-sidebar'),document.getElementById('menu-button'));
 const $=id=>document.getElementById(id), nav=$('chem-nav'), container=$('questions-container'), retry=$('retry');
 let questions=[], answers=new Map(), wrong=new Set(), retryIds=null, set=0, originalSet=0; const size=10;
 const correct=(q,n)=>Array.isArray(q.key)?q.key.includes(n):q.key===n;
 const ids=()=>retryIds??questions.map((_,i)=>i);
 const total=()=>Math.ceil(ids().length/size);
 function go(i){set=Math.max(0,Math.min(i,total()-1));render();window.scrollTo({top:0,behavior:'smooth'});}
 function render(){
  nav.replaceChildren(); const list=ids();
  for(let i=0;i<total();i++){const b=document.createElement('button');b.type='button';b.textContent=`${retryIds?'Retry set':'Set'} ${i+1} (${i*size+1}–${Math.min((i+1)*size,list.length)})`;if(i===set)b.setAttribute('aria-current','page');b.onclick=()=>{go(i);menu?.close();};nav.append(b);}
  $('indicator').textContent=`${retryIds?'Retry · ':''}Set ${set+1} of ${total()} · ${list.length} questions`;
  retry.textContent=retryIds?`Back to all sets (${wrong.size} wrong)`:`Retry Wrong Questions (${wrong.size})`;retry.disabled=!retryIds&&!wrong.size;
  container.replaceChildren();
  for(const id of list.slice(set*size,(set+1)*size)){
   const q=questions[id], selected=answers.get(id), revealed=answers.has(id), card=document.createElement('article');card.className='q-card';
   const num=document.createElement('div');num.className='q-num';num.textContent=q.num;card.append(num);
   const text=document.createElement('div');text.className='q-text';text.innerHTML=q.q;card.append(text);
   const grid=document.createElement('div');grid.className='options-grid';
   q.opts.forEach((opt,i)=>{const n=i+1,b=document.createElement('button');b.type='button';b.className='opt-btn';b.innerHTML=`<span class="opt-num">${n}</span><span class="opt-label">${opt}</span>`;if(revealed){b.disabled=true;if(correct(q,n))b.classList.add('correct');else if(n===selected)b.classList.add('wrong');}b.onclick=()=>{if(answers.has(id))return;answers.set(id,n);if(correct(q,n))wrong.delete(id);else wrong.add(id);const y=window.scrollY;render();window.scrollTo(0,y);};grid.append(b);});card.append(grid);
   if(revealed){const f=document.createElement('div');const ok=correct(q,selected);f.className='q-footer '+(ok?'ok':'err');f.textContent=`${ok?'✓ Correct':'✗ Incorrect — Your answer: '+selected} | Answer: ${Array.isArray(q.key)?q.key.join(' or '):q.key}`;card.append(f);}container.append(card);
  }
 }
 retry.onclick=()=>{if(retryIds){retryIds=null;go(originalSet);}else if(wrong.size){originalSet=set;retryIds=[...wrong].sort((a,b)=>a-b);retryIds.forEach(i=>answers.delete(i));go(0);}};
 try{const response=await fetch(document.body.dataset.questions);if(!response.ok)throw Error(`HTTP ${response.status}`);questions=await response.json();if(!Array.isArray(questions)||!questions.length||!questions.every(q=>typeof q.q==='string'&&Array.isArray(q.opts)))throw Error('Invalid question data');render();}catch(e){container.textContent='Unable to load questions. Keep the JSON beside this page and open via an HTTP server. '+e.message;retry.disabled=true;}
})();
