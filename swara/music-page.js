(() => {
  'use strict';
  const $=id=>document.getElementById(id), input=$('song-search'), artist=$('artist-filter'), language=$('language-filter'), sort=$('sort-filter'), host=$('song-list'), status=$('song-status'), next=$('show-more');
  const node=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  const safeLink=(url,label)=>{
    let u;try{u=new URL(url)}catch{return null}
    if(u.protocol!=='https:'||u.hostname!=='www.youtube.com')return null;
    const a=node('a',label,'swara-link');a.href=u.href;a.target='_blank';a.rel='noopener noreferrer';return a;
  };
  const norm=window.SiteSearchNormalize??(s=>String(s||'').normalize('NFKC').toLocaleLowerCase().trim());
  let data, limit=40, matches=[], artistMap=new Map(), searchIndex=new Map();
  // Recording-language availability is catalogue-derived: a disabled interface
  // locale (e.g. Hindi) does not remove existing Hindi recordings.
  const recordingLanguageNames=Object.freeze({bn:'Bengali',hi:'Hindi',sa:'Sanskrit',mr:'Marathi',en:'English'});
  const existingLanguageOrder=Object.keys(recordingLanguageNames);
  const languageName=code=>{
    if(typeof code!=='string')return '';
    if(Object.hasOwn(recordingLanguageNames,code))return recordingLanguageNames[code];
    const shared=window.SiteLanguages?.locales;
    if(shared&&Object.hasOwn(shared,code))return shared[code].label||code;
    try{return new Intl.DisplayNames(['en'],{type:'language',fallback:'code'}).of(code)||code}catch{return code}
  };
  function populateRecordingLanguages(songs){
    const codes=[...new Set(songs.map(s=>s.language).filter(code=>typeof code==='string'&&/^[a-z]{2,3}(?:-[A-Za-z0-9]{2,8})*$/u.test(code)))];
    codes.sort((a,b)=>{
      const ia=existingLanguageOrder.indexOf(a),ib=existingLanguageOrder.indexOf(b);
      return (ia<0?Infinity:ia)-(ib<0?Infinity:ib)||languageName(a).localeCompare(languageName(b),'en');
    });
    const selected=language.value,all=node('option','All languages');all.value='';
    language.replaceChildren(all);
    for(const code of codes){const option=node('option',languageName(code));option.value=code;language.append(option)}
    if(codes.includes(selected))language.value=selected;
  }
  function translatedSearchMetadata(track){
    const translations=track.translations;
    if(!translations||typeof translations!=='object'||Array.isArray(translations))return [];
    return Object.values(translations).flatMap(t=>t&&typeof t==='object'&&!Array.isArray(t)?
      [t.title,t.album,...(Array.isArray(t.aliases)?t.aliases:[])].filter(value=>typeof value==='string'):[]);
  }
  const streamOnly = false; // @swara-stream-only
  const streamBase = 'https://swarupanandadhua.github.io/swara/';
  function mediaURL(path) {
    if (typeof path !== 'string' || !/^audio\/[^/\\?#%]+\.mp3$/u.test(path)) return null;
    return new URL(path, streamOnly ? streamBase : new URL('.', location.href)).href;
  }
  function track(x){
    const item=node('article',null,'swara-song'),icon=node('div','♫','swara-note-icon');icon.setAttribute('aria-hidden','true');item.dataset.songId=x.id;
    const info=node('div',null,'swara-song-info');info.append(node('h3',x.nativeTitle||x.title),node('p',x.artistNames.join(' · '),'swara-artists'),node('p',x.album+' · '+x.year+' · '+languageName(x.language),'swara-meta'));if(x.nativeTitle&&x.nativeTitle!==x.title)info.append(node('p',x.title,'swara-meta'));
    const actions=node('div',null,'swara-actions');
    for(const [url,label] of [[x.links.youtube||x.links.youtubeSearch,x.links.youtube?'YouTube':'YouTube search']]){const a=safeLink(url,label);if(a){a.setAttribute('aria-label',label+' for '+x.title);actions.append(a)}}
    item.append(icon,info,actions);
    if(x.kind==='original'&&x.id==='swarupananda-ushasi-jagrati-2026'){
      const lyrics=node('a','Lyrics','swara-link');lyrics.href='#lyrics-ushasi-jagarti';lyrics.addEventListener('click',()=>{const target=$('lyrics-ushasi-jagarti');if(target)target.open=true});actions.append(lyrics);
    }
    const url=mediaURL(x.audio);
    if(url){
      const player=node('audio',null,'swara-audio');player.controls=true;player.preload='none';player.hidden=true;
      player.setAttribute('aria-label','Play '+x.title);
      const play=node('button','Play online','swara-link swara-play-online');play.type='button';
      const feedback=node('p',null,'swara-stream-feedback');feedback.setAttribute('role','status');
      let focusFromPlay=false;
      // Disabling/hiding the initiating button can move keyboard focus to
      // BODY. Restore it only if the listener still owns that lost focus;
      // users who have moved to another control must not be interrupted.
      const ownsFocus=()=>focusFromPlay&&item.isConnected&&[document.body,play,player].includes(document.activeElement);
      const fail=()=>{
        const restore=ownsFocus()||(item.isConnected&&document.activeElement===player);
        feedback.textContent='Could not stream this recording. Check your internet connection and try again.';
        play.disabled=false;play.hidden=false;play.textContent='Retry playback';
        player.pause();player.removeAttribute('src');player.load();player.hidden=true;
        if(restore)play.focus({preventScroll:true});
        focusFromPlay=false;
      };
      const playing=()=>{
        const restore=ownsFocus();
        feedback.textContent='';play.hidden=true;
        if(restore)player.focus({preventScroll:true});
        focusFromPlay=false;
      };
      player.addEventListener('play',()=>document.querySelectorAll('.swara-audio').forEach(a=>{if(a!==player)a.pause()}));
      player.addEventListener('error',()=>{if(player.hasAttribute('src'))fail()});
      player.addEventListener('playing',playing);
      play.addEventListener('click',async()=>{
        focusFromPlay=document.activeElement===play;
        play.disabled=true;play.hidden=false;
        feedback.textContent='Connecting to online recording…';
        try{
          player.hidden=false;
          if(!player.hasAttribute('src'))player.src=url;
          await player.play();playing();
        }catch(_){if(item.isConnected)fail()}finally{play.disabled=false}
      });
      actions.append(play);
      if(!streamOnly){const download=node('a','Download MP3','swara-link');download.href=url;download.download=x.title+'.mp3';actions.append(download);}
      item.append(player,feedback);
    }
    return item;
  }
  function render(){
    const terms=norm(input.value).split(/\s+/).filter(Boolean);
    matches=data.songs.filter(x=>(!artist.value||x.artists.includes(artist.value))&&(!language.value||x.language===language.value)&&terms.every(t=>searchIndex.get(x.id).includes(t)));
    if(sort.value==='title')matches.sort((a,b)=>a.title.localeCompare(b.title,'en'));
    if(sort.value==='newest')matches.sort((a,b)=>b.year-a.year);
    if(sort.value==='oldest')matches.sort((a,b)=>a.year-b.year);
    // Keep the actual audio controls and their playback state when a song
    // remains visible after a filter, sort or Show more. Only stop players
    // whose cards leave the catalogue results; the separate original-
    // recordings section is not touched.
    const visible=matches.slice(0,limit),wanted=new Set(visible.map(x=>x.id));
    const existing=new Map(Array.from(host.children).filter(el=>el.dataset.songId).map(el=>[el.dataset.songId,el]));
    for(const item of Array.from(host.children)){
      if(wanted.has(item.dataset.songId))continue;
      for(const player of item.querySelectorAll('audio')){
        player.pause();
        if(player.hasAttribute('src')){player.removeAttribute('src');player.load()}
      }
      item.remove();
    }
    visible.forEach((song,i)=>{
      const item=existing.get(song.id)||track(song);
      if(host.children[i]!==item)host.insertBefore(item,host.children[i]||null);
    });
    if(!matches.length)host.append(node('p','No matching songs. Try another artist or search term.','swara-empty'));
    status.textContent=matches.length?Math.min(limit,matches.length)+' of '+matches.length+' songs':'No matching songs';
    next.hidden=matches.length<=limit;
    for(const b of $('artist-chips').querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.artist===artist.value));
  }
  function reset(){limit=40;render()}
  function browse(id,query=''){
    artist.value=id;language.value='bn';input.value=query;sort.value='curated';reset();
    $('catalogue').scrollIntoView({block:'start',behavior:'auto'});
    input.focus({preventScroll:true});
  }
  function renderPlaylists(){
    const section=$('playlists'),host=$('playlist-list'),groups=data.playlists||[];
    if(!groups.length){section.hidden=true;return}
    $('playlist-count').textContent=groups.reduce((n,g)=>n+g.items.length,0)+' individual recordings';
    for(const [i,g] of groups.entries()){
      const box=node('details',null,'swara-playlist-card');box.open=i===0;
      const summary=node('summary',null,'swara-playlist-summary');
      summary.append(node('strong',g.displayTitle||g.playlistTitle),node('span',g.items.length+' recordings','swara-meta'));
      box.append(summary,node('p',g.note||'','swara-meta'));
      const list=node('ol',null,'swara-playlist-tracks');
      for(const item of g.items){
        const li=node('li',null,'swara-playlist-track'),info=node('div');
        info.append(node('strong',item.title),node('small',[item.artist,item.channel].filter(Boolean).join(' · '),'swara-meta'));
        const a=safeLink(item.url,'Listen ↗');if(a){a.setAttribute('aria-label','Listen to '+item.title+' on YouTube');li.append(info,a);list.append(li)}
      }
      box.append(list);host.append(box);
    }
  }
  function renderFeatured(){
    const tabs=$('featured-artists'),panel=$('featured-panel');
    const entries=(data.featuredArtists||[]).filter(f=>artistMap.has(f.artistId));
    if(!entries.length){$('featured').hidden=true;return}
    const byId=new Map(data.songs.map(s=>[s.id,s]));
    const marks={subhamita:'শু',shreya:'শ্রে',srikanta:'শ্রী'};
    const tracks=id=>data.songs.filter(s=>s.language==='bn'&&s.artists.includes(id)).length;
    const search=(q,id)=>'https://www.youtube.com/results?search_query='+encodeURIComponent(q+' '+artistMap.get(id).name);
    function songLine(f,row){
      const line=node('li',null,'swara-feature-line'),song=byId.get(row.trackId);
      const label=node('span',row.title,'swara-feature-name');line.append(label);
      if(song){
        label.append(node('small',song.album+' · '+song.year));
        const button=node('button','গান দেখুন','swara-mini');button.type='button';button.addEventListener('click',()=>browse(f.artistId,row.title));line.append(button);
      }else{
        label.append(node('small','রেকর্ডিং যাচাই করা হয়নি'));
        const link=safeLink(row.searchUrl,'খুঁজুন ↗')||safeLink(search(row.title,f.artistId),'খুঁজুন ↗');if(link)line.append(link);
      }
      return line;
    }
    function albumLine(f,row){
      const li=node('li',null,'swara-feature-line'),name=node('span',row.title,'swara-feature-name');
      const status=row.verified?String(row.year)+(row.trackIds.length?' · '+row.trackIds.length+' songs':' · release listed'):String(row.requestedYear)+' · বছর যাচাই করা হয়নি';
      name.append(node('small',status));
      if(row.note)name.append(node('small',row.note,'swara-source-note'));
      li.append(name);
      if(row.trackIds.length){
        const button=node('button','অ্যালবাম','swara-mini');button.type='button';button.addEventListener('click',()=>browse(f.artistId,row.title));li.append(button);
      }else{
        const link=safeLink(row.sourceUrl,'অ্যালবাম ↗')||safeLink(row.searchUrl,'খুঁজুন ↗')||safeLink(search(row.title,f.artistId),'খুঁজুন ↗');if(link)li.append(link)
      }
      return li;
    }
    function section(name,rows,renderer,f){
      const section=node('section',null,'swara-feature-section');section.append(node('h3',name));
      const list=node('ul',null,'swara-feature-list');rows.forEach(r=>list.append(renderer(f,r)));section.append(list);return section;
    }
    function select(f){
      for(const b of tabs.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b.dataset.artist===f.artistId));
      const a=artistMap.get(f.artistId),heading=node('div',null,'swara-feature-artist');
      const title=node('div');title.append(node('h3',a.nativeName),node('p',a.name+' · '+tracks(a.id)+' Bengali songs','swara-meta'));
      const all=node('button','সব গান →','swara-primary');all.type='button';all.addEventListener('click',()=>browse(a.id));
      heading.append(title,all);
      const cols=node('div',null,'swara-feature-columns'),songs=node('div'),albums=node('div');
      const knownSongs=f.songs.filter(x=>x.verified),unknownSongs=f.songs.filter(x=>!x.verified);
      songs.append(section('নির্বাচিত গান',knownSongs,songLine,f));
      const groups=[...new Set(f.albums.map(x=>x.category))];
      for(const g of groups){
        const known=f.albums.filter(x=>x.verified&&x.category===g);
        if(known.length)albums.append(section(g==='Rabindra Sangeet'?'রবীন্দ্রসংগীতের অ্যালবাম':'প্রধান অ্যালবাম',known,albumLine,f));
      }
      cols.append(songs,albums);
      const details=node('details',null,'swara-discovery'),pending=f.albums.filter(x=>!x.verified);
      details.append(node('summary','আরও খুঁজুন · '+(pending.length+unknownSongs.length)+' unverified leads'),node('p','এই শিরোনামগুলি অনুসন্ধানের জন্য রাখা হয়েছে; প্রকাশনা বা শিল্পীর রেকর্ডিং এখনও যাচাই করা হয়নি।','swara-meta'));
      if(unknownSongs.length)details.append(section('গান',unknownSongs,songLine,f));
      if(pending.length)details.append(section('অ্যালবাম',pending,albumLine,f));
      panel.replaceChildren(heading,cols,details);
      details.hidden=!pending.length&&!unknownSongs.length;
    }
    for(const f of entries){
      const a=artistMap.get(f.artistId),b=node('button',null,'swara-feature-tab');b.type='button';b.dataset.artist=a.id;
      const badge=node('span',marks[a.id]||'♪','swara-feature-mark'),label=node('span',null,'swara-feature-label');badge.setAttribute('aria-hidden','true');
      label.append(node('strong',a.nativeName),node('small',tracks(a.id)+' বাংলা গান'));
      b.append(badge,label);b.addEventListener('click',()=>select(f));tabs.append(b)
    }
    select(entries[0])
  }
  async function renderLyrics(){
    const host=$('lyrics-list'), toggle=$('lyrics-meaning-toggle');
    try{
      const res=await fetch('lyrics.json');if(!res.ok)throw Error(res.status);
      const catalogue=await res.json();if(!Array.isArray(catalogue.songs))throw Error('Invalid lyrics catalogue');
      const fragment=document.createDocumentFragment();
      for(const song of catalogue.songs){
        const card=node('details',null,'swara-lyric-card');card.id='lyrics-'+song.id;
        const summary=node('summary',null,'swara-playlist-summary'),name=node('span',null,'swara-lyric-name');
        const title=node('strong',song.title);title.lang='sa';
        name.append(title);
        if(song.subtitle){const subtitle=node('small',song.subtitle);subtitle.lang='bn';name.append(subtitle)}
        summary.append(name);card.append(summary);
        const body=node('div',null,'swara-lyric-body');
        if(song.trackId){
          const listen=node('a','Listen','swara-link');listen.href='#originals';body.append(listen);
        }else if(song.kind==='Rigvedic-inspired original lyrics'){
          body.append(node('p','Rigvedic-inspired new lyrics, not a traditional hymn.','swara-meta'));
        }
        for(const verse of song.verses){
          const section=node('section',null,'swara-lyric-verse');
          const label=node('h3',verse.label,'swara-meta');
          section.append(label);
          const hasMeaning=typeof verse.bn==='string'&&verse.bn.trim().length>0;
          const lines=verse.text.split('\n'), meanings=hasMeaning?verse.bn.split('\n'):[];
          if(hasMeaning&&song.meaningLayout==='line'&&lines.length===meanings.length){
            for(const [i,text] of lines.entries()){
              const pair=node('div',null,'swara-lyric-pair');
              const lyrics=node('p',text,'swara-lyric-text');lyrics.lang='sa';
              const meaning=node('p',meanings[i],'swara-lyric-meaning');meaning.lang='bn';meaning.hidden=true;
              pair.append(lyrics,meaning);section.append(pair);
            }
          }else{
            const lyrics=node('p',verse.text,'swara-lyric-text');lyrics.lang='sa';
            section.append(lyrics);
            if(hasMeaning){const meaning=node('p',verse.bn,'swara-lyric-meaning');meaning.lang='bn';meaning.hidden=true;section.append(meaning)}
          }
          body.append(section);
        }
        card.append(body);fragment.append(card);
      }
      host.replaceChildren(fragment);
      toggle.disabled=false;
      toggle.addEventListener('click',()=>{
        const on=toggle.getAttribute('aria-pressed')!=='true';toggle.setAttribute('aria-pressed',String(on));
        host.querySelectorAll('.swara-lyric-meaning').forEach(p=>p.hidden=!on);
      });
      const openHash=()=>{let name;try{name=decodeURIComponent(location.hash.slice(1))}catch{return}if(!name.startsWith('lyrics-'))return;const card=$(name);if(card instanceof HTMLDetailsElement){card.open=true;card.scrollIntoView({block:'start'})}};
      window.addEventListener('hashchange',openHash);openHash();
    }catch(e){host.replaceChildren(node('p','Lyrics could not be loaded.','swara-meta'));console.warn(e)}
  }
  renderLyrics();
  (async()=>{
    try{
      const res=await fetch('music.json');if(!res.ok)throw Error(res.status);data=await res.json();
      if(!Array.isArray(data.songs)||!Array.isArray(data.artists))throw Error('Invalid catalogue');
      artistMap=new Map(data.artists.map(a=>[a.id,a]));
      populateRecordingLanguages(data.songs);
      searchIndex=new Map(data.songs.map(x=>[x.id,norm([x.title,x.nativeTitle,x.album,x.year,x.collectionYear,...(x.aliases||[]),...translatedSearchMetadata(x),x.artistNames.join(' '),...x.artists.map(a=>artistMap.get(a)?.nativeName)].join(' '))]));
      $('song-stat').textContent=data.songs.length+' songs';$('artist-stat').textContent=data.artists.length+' artists';
      for(const a of data.artists){const o=node('option',a.name);o.value=a.id;artist.append(o)}
      for(const a of [{id:'',name:'All artists'},...data.artists]){const b=node('button',a.name,'swara-chip');b.type='button';b.dataset.artist=a.id;b.addEventListener('click',()=>{artist.value=a.id;reset()});$('artist-chips').append(b)}
      for(const d of data.devotionalLinks||[]){const el=node('article',null,'swara-devotion');el.append(node('strong',d.title),node('span',[d.author,d.artist].filter(Boolean).join(' · ')));const a=safeLink(d.url,'Open on YouTube');if(a)el.append(a);$('devotional-list').append(el)}
      document.addEventListener('keydown',e=>{
        if(e.defaultPrevented||e.isComposing||e.ctrlKey||e.metaKey||e.altKey)return;
        const editing=e.target instanceof Element&&e.target.closest('input,textarea,select,[contenteditable="true"]');
        if(e.key==='/'&&!editing){e.preventDefault();input.focus()}
        if(e.key==='Escape'&&document.activeElement===input&&input.value){e.preventDefault();input.value='';reset()}
      });
      input.addEventListener('input',reset);for(const el of [artist,language,sort])el.addEventListener('change',reset);
      next.addEventListener('click',()=>{limit+=40;render()});
      const originals=data.songs.filter(x=>x.kind==='original'&&x.audio);
      if(originals.length){$('originals').hidden=false;for(const x of originals)$('original-list').append(track(x))}
      renderPlaylists();renderFeatured();render();
    }catch(e){status.textContent='Could not load the catalogue. Use the website or installed app rather than opening the HTML file directly.';console.warn(e)}
  })();
})();
