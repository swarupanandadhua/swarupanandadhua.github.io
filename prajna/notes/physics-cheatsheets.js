'use strict';
(()=>{
 const sidebar=document.querySelector('#chapter-sidebar'),toggle=document.querySelector('#menu-button'),nav=document.querySelector('#cheat-nav');
 const drawer=window.SiteReaderUI?.initSidebar(sidebar,toggle);
 document.querySelector('#cheat-print')?.addEventListener('click',()=>window.print());
 let lastGroup='';
 for(const [i,section] of [...document.querySelectorAll('.cheat-topic')].entries()){
  const group=section.closest('.cheat-group')?.dataset.group||'';
  if(group!==lastGroup){const label=document.createElement('div');label.className='cheat-nav-group';label.textContent=group;nav.append(label);lastGroup=group}

  if(!section.id)section.id='topic-'+(i+1);
  const link=document.createElement('a');link.href='#'+encodeURIComponent(section.id);link.textContent=section.querySelector('h2,h3')?.textContent||'Topic '+(i+1);link.addEventListener('click',()=>drawer?.close?.());nav.append(link)
 }
 function mark(){const id=decodeURIComponent(location.hash.slice(1));for(const a of nav.querySelectorAll('a'))if(a.hash==='#'+encodeURIComponent(id))a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')}
 window.addEventListener('hashchange',mark);mark();
})();
