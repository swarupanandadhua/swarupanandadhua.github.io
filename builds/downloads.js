(() => {
  'use strict';
  const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;if(cls)n.className=cls;return n};
  async function load(file, prefix=''){
    try{
      const res=await fetch(file);
      if(!res.ok)throw new Error('Release manifest unavailable');
      const data=await res.json();
      if(!prefix && /^\d{4}-\d{2}-\d{2}$/.test(data.date)){
        const date=new Date(data.date+'T00:00:00Z');
        const node=document.getElementById('release-date');
        node.textContent='Release: '+date.toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
        node.hidden=false;
      }
      for(const app of data.apps||[]){
        const section=document.getElementById(prefix+app.id);if(!section)continue;
        const detail=section.querySelector('.checksum-details'),list=section.querySelector('.checksum-list'),status=section.querySelector('.checksum-status');
        for(const f of app.files||[]){
          if(!/^[a-zA-Z]+\.(apk|dmg|exe)$/.test(f.filename)||!/^([0-9a-f]{64})$/i.test(f.sha256))continue;
          const link=[...section.querySelectorAll('a.download')].find(a=>a.getAttribute('href')===f.filename);
          if(!link)continue;
          if(Number.isFinite(f.bytes)&&f.bytes>0)link.querySelector('span').textContent=(f.bytes/1e6).toFixed(2)+' MB · '+f.filename.split('.').pop().toUpperCase();
          const row=el('div',null,'checksum-row'),label=el('label',f.platform+' · '+f.filename),input=el('input'),button=el('button','Copy');
          input.type='text';input.id='sha-'+f.filename.replace('.','-');input.value=f.sha256;input.readOnly=true;input.spellcheck=false;label.htmlFor=input.id;
          button.type='button';button.setAttribute('aria-label','Copy SHA-256 checksum for '+f.filename);
          button.addEventListener('click',async()=>{
            let ok=false;
            try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(input.value);ok=true}}catch(e){}
            if(!ok){input.focus();input.select();try{ok=document.execCommand('copy')}catch(e){}}
            status.textContent=ok?'Copied '+f.filename+' checksum.':'Checksum selected. Copy it using your device.';
          });
          row.append(label,input,button);list.append(row);
        }
        if(list.children.length)detail.hidden=false;
      }
    }catch(e){/* Static links and manifest link remain available offline. */}
  }
  load('release-manifest.json');
  load('release-manifest-v1.3.json', 'legacy-');
})();
