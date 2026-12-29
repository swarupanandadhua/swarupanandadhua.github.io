(() => {
  'use strict';
  const $=id=>document.getElementById(id), input=$('song-search'), artist=$('artist-filter'), language=$('language-filter'), sort=$('sort-filter'), host=$('song-list'), status=$('song-status'), next=$('show-more');
  const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const safeLink=(url,label)=>{
    let u;try{u=new URL(url)}catch{return null}
    if(u.protocol!=='https:'||!['www.youtube.com','open.spotify.com','music.apple.com'].includes(u.hostname))return null;
    const a=node('a',label,'swara-link');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;
  };
  const norm=s=>String(s||'').normalize('NFKC').toLocaleLowerCase().trim();
  let data, limit=40, matches=[], artistMap=new Map(), searchIndex=new Map();
  function track(x){
    const item=node('article',null,'swara-song'),icon=node('div','♫','swara-note-icon');icon.setAttribute('aria-hidden','true');
    const info=node('div',null,'swara-song-info');info.append(node('h3',x.title),node('p',x.artistNames.join(' · '),'swara-artists'),node('p',x.album+' · '+x.year+' · '+(x.language==='bn'?'Bengali':'Hindi'),'swara-meta'));
    const actions=node('div',null,'swara-actions');
    for(const [url,label] of [[x.links.youtube||x.links.youtubeSearch,x.links.youtube?'YouTube':'YouTube search'],[x.links.spotify||x.links.spotifySearch,x.links.spotify?'Spotify':'Spotify search'],[x.links.appleMusic,'Apple Music']]){const a=safeLink(url,label);if(a){a.setAttribute('aria-label',label+' for '+x.title);actions.append(a)}}
    item.append(icon,info,actions);return item;
  }
  function render(){
    const terms=norm(input.value).split(/\s+/).filter(Boolean);
    matches=data.songs.filter(x=>(!artist.value||x.artists.includes(artist.value))&&(!language.value||x.language===language.value)&&terms.every(t=>searchIndex.get(x.id).includes(t)));
    if(sort.value==='title')matches.sort((a,b)=>a.title.localeCompare(b.title,'en'));
    if(sort.value==='newest')matches.sort((a,b)=>b.year-a.year);
    if(sort.value==='oldest')matches.sort((a,b)=>a.year-b.year);
    const fragment=document.createDocumentFragment();for(const x of matches.slice(0,limit))fragment.append(track(x));
    if(!matches.length)fragment.append(node('p','No matching songs. Try another artist or search term.','swara-empty'));
    host.replaceChildren(fragment);
    status.textContent=matches.length?Math.min(limit,matches.length)+' of '+matches.length+' songs':'No matching songs';
    next.hidden=matches.length<=limit;
    for(const b of $('artist-chips').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.artist===artist.value));
  }
  function reset(){limit=40;render()}
  (async()=>{
    try{
      const res=await fetch('music.json');if(!res.ok)throw Error(res.status);data=await res.json();
      if(!Array.isArray(data.songs)||!Array.isArray(data.artists))throw Error('Invalid catalogue');
      artistMap=new Map(data.artists.map(a=>[a.id,a]));
      searchIndex=new Map(data.songs.map(x=>[x.id,norm([x.title,x.album,x.year,x.collectionYear,...(x.aliases||[]),x.artistNames.join(' '),...x.artists.map(a=>artistMap.get(a)?.nativeName)].join(' '))]));
      $('song-stat').textContent=data.songs.length+' songs';$('artist-stat').textContent=data.artists.length+' artists';
      for(const a of data.artists){const o=node('option',a.name);o.value=a.id;artist.append(o)}
      for(const a of [{id:'',name:'All artists'},...data.artists]){const b=node('button',a.name,'swara-chip');b.type='button';b.dataset.artist=a.id;b.addEventListener('click',()=>{artist.value=a.id;reset()});$('artist-chips').append(b)}
      for(const d of data.devotionalLinks||[]){const el=node('article',null,'swara-devotion');el.append(node('strong',d.title),node('span',d.artist));const a=safeLink(d.url,'Open on YouTube');if(a)el.append(a);$('devotional-list').append(el)}
      document.addEventListener('keydown',e=>{
        if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
        const editing=e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable="true"]');
        if(e.key==='/'&&!editing){e.preventDefault();input.focus()}
        if(e.key==='Escape'&&document.activeElement===input&&input.value){e.preventDefault();input.value='';reset()}
      });
      input.addEventListener('input',reset);for(const el of [artist,language,sort])el.addEventListener('change',reset);
      next.addEventListener('click',()=>{limit+=40;render()});render();
    }catch(e){status.textContent='Could not load the catalogue. Use the website or installed app rather than opening the HTML file directly.';console.warn(e)}
  })();
})();
