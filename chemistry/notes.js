'use strict';
const menu=window.SiteReaderUI?.initSidebar(document.getElementById('chapter-sidebar'),document.getElementById('menu-button'));
const nav=document.getElementById('chem-nav');
for(const heading of document.querySelectorAll('.notes-content h2')){const a=document.createElement('a');a.href='#'+heading.id;a.textContent=heading.textContent;a.addEventListener('click',()=>menu?.close());nav.append(a);}
