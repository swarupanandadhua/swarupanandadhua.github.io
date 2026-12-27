'use strict';
(() => {
 const page=location.pathname.split('/').pop(), book=page.startsWith('mahabharata')?'mahabharata':'ramayana', story=page.includes('_stories');
 let h='';try{h=decodeURIComponent(location.hash.slice(1))}catch{}
 const digits=s=>String(s).replace(/[०-९]/g,c=>'०१२३४५६७८९'.indexOf(c));
 let target=story?book+'-stories':book;
 if(h){
  if(/^(ramayana|mahabharata)-(?:story|part)-/.test(h))target=h;
  else if(story&&/^\d+$/.test(digits(h)))target=book+'-story-'+digits(h).padStart(3,'0');
  else if(!story&&h.includes('/'))target=h;
  else if(!story&&/^\d+$/.test(digits(h)))target=book+'-part-01-'+digits(h).padStart(3,'0');
 }
 location.replace('epics.html#'+encodeURIComponent(target));
})();
