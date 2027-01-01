(() => {
'use strict';
const zone=document.getElementById('smriti-play-zone'),root=document.querySelector('[data-education-root]');
if(!zone||!root)return;
const n=(tag,text,cls)=>{const e=document.createElement(tag);if(text!=null)e.textContent=text;if(cls)e.className=cls;return e;};
const locales=window.SiteLanguages;
const lang=()=>locales.choose(root.dataset.educationLanguage,'smriti');
const tr=(en,bn)=>locales.ui(lang(),en,locales.value({en,bn},lang()));
const tx=(p,id=lang())=>locales.value(p,id)??'';
const num=x=>new Intl.NumberFormat(locales.locales[lang()]?.numberLocale||lang(),{useGrouping:false}).format(x);
const completeLocale=(obj,id)=>{
 if(Array.isArray(obj))return obj.every(x=>completeLocale(x,id));
 if(!obj||typeof obj!=='object')return true;
 if(Object.hasOwn(obj,'en')){
  const value=obj.translations?.[id]??obj[id];
  return Array.isArray(obj.en)?Array.isArray(value)&&value.length===obj.en.length&&value.every(x=>typeof x==='string'&&x.trim()):typeof value==='string'&&!!value.trim();
 }
 return Object.values(obj).every(x=>completeLocale(x,id));
};
const svg=(tag,attrs={})=>{const e=document.createElementNS('http://www.w3.org/2000/svg',tag);Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v));return e;};
// Original geometric drawings; no images, fonts, libraries or media are downloaded.
const art={
 circle:[['circle',{cx:24,cy:24,r:17,fill:'#eac254',stroke:'#895f19'}]],
 square:[['rect',{x:7,y:7,width:34,height:34,rx:3,fill:'#85d0d2',stroke:'#367b87'}]],
 triangle:[['path',{d:'M24 5 L44 42 H4 Z',fill:'#eda4b5',stroke:'#a34561'}]],
 star:[['path',{d:'M24 4 L30 17 44 18 34 29 36 43 24 36 12 43 14 29 4 18 18 17 Z',fill:'#f1ca57',stroke:'#866317'}]],
 diamond:[['path',{d:'M24 3 L45 24 24 45 3 24 Z',fill:'#bfa4de',stroke:'#704c9b'}]],
 leaf:[['path',{d:'M7 39 C3 13 22 5 43 5 C44 28 30 45 7 39 Z',fill:'#8acb8a',stroke:'#356d3a'}],['path',{d:'M9 39 L35 13',fill:'none',stroke:'#356d3a'}]],
 sun:[['circle',{cx:24,cy:24,r:12,fill:'#f3d36c',stroke:'#a87523'}],['path',{d:'M24 2 V9 M24 39 V46 M2 24 H9 M39 24 H46 M8 8 L13 13 M35 35 L40 40 M8 40 L13 35 M35 13 L40 8',stroke:'#ad7620',fill:'none'}]],
 cup:[['path',{d:'M8 12 H33 V29 Q33 40 20 40 Q8 40 8 29 Z',fill:'#a5d2e8',stroke:'#386f91'}],['path',{d:'M33 17 H37 Q46 17 43 26 Q41 33 33 32',fill:'none',stroke:'#386f91'}]],
 book:[['path',{d:'M4 9 Q15 5 24 13 Q33 5 44 9 V39 Q33 34 24 42 Q15 34 4 39 Z',fill:'#a9b4e7',stroke:'#4b5f9e'}],['path',{d:'M24 13 V42 M9 17 L18 19 M30 19 L39 17',fill:'none',stroke:'#4b5f9e'}]],
 flower:[['path',{d:'M24 8 C33 -2 43 14 34 21 C48 20 46 38 33 36 C34 48 15 48 16 36 C2 38 0 20 14 21 C5 14 15 -2 24 8 Z',fill:'#e8a7be',stroke:'#b85879'}],['circle',{cx:24,cy:24,r:7,fill:'#f4d261',stroke:'#b85879'}]],
 fruit:[['path',{d:'M24 14 C3 3 4 41 19 42 Q24 40 29 42 C44 41 45 3 24 14 Z',fill:'#eda39b',stroke:'#ac4e46'}],['path',{d:'M24 15 Q22 8 29 5 M25 9 Q35 1 39 7 Q32 15 25 9',fill:'none',stroke:'#3b7953'}]],
 blocks:[[5,5],[25,5],[5,25],[25,25]].map(([x,y])=>['rect',{x,y,width:18,height:18,rx:2,fill:'#91cdbc',stroke:'#376f64'}]),
 coin:[['circle',{cx:24,cy:24,r:19,fill:'#f0c66a',stroke:'#93641c'}],['path',{d:'M16 14 H32 M16 20 H32 M17 14 Q30 14 29 22 Q27 30 17 27 L30 36',fill:'none',stroke:'#93641c'}]],
 clock:[['circle',{cx:24,cy:24,r:20,fill:'#cdeaf3',stroke:'#397c96'}],['path',{d:'M24 10 V24 L35 28',fill:'none',stroke:'#397c96'}]],
 pencil:[['path',{d:'M8 33 L30 7 41 18 19 43 6 44 Z',fill:'#f1c365',stroke:'#916417'}],['path',{d:'M8 33 L19 43 M30 7 L41 18',fill:'none',stroke:'#916417'}]],
 ruler:[['rect',{x:4,y:15,width:40,height:18,rx:3,fill:'#f1c365',stroke:'#916417'}],['path',{d:'M10 15 V23 M17 15 V23 M24 15 V23 M31 15 V23 M38 15 V23',fill:'none',stroke:'#916417'}]],
 fraction:Array.from({length:4},(_,i)=>['rect',{x:3+i*11,y:14,width:10,height:20,rx:2,fill:i<3?'#80cbb0':'#fff',stroke:'#356d61'}]),
 map:[['path',{d:'M3 10 L17 5 31 10 45 5 V38 L31 43 17 38 3 43 Z',fill:'#b3dcb1',stroke:'#4e8158'}],['path',{d:'M17 5 V38 M31 10 V43 M8 29 L18 20 28 30 39 15',fill:'none',stroke:'#4e8158'}]],
 pond:[['ellipse',{cx:24,cy:24,rx:20,ry:14,fill:'#a8dbe8',stroke:'#397c96'}],['path',{d:'M11 24 Q16 21 21 24 T31 24 T39 24',fill:'none',stroke:'#397c96'}]],
 paper:[['path',{d:'M9 4 H30 L39 13 V44 H9 Z',fill:'#e8ecdc',stroke:'#57735e'}],['path',{d:'M30 4 V13 H39 M15 21 H32 M15 27 H32 M15 33 H30',fill:'none',stroke:'#57735e'}]],
 bottle:[['path',{d:'M18 4 H30 V13 L38 22 V42 H10 V22 L18 13 Z',fill:'#9bd5eb',stroke:'#3b829c'}],['path',{d:'M18 8 H30 M11 27 H37',fill:'none',stroke:'#3b829c'}]],
 peel:[['path',{d:'M24 5 Q31 8 30 19 Q42 14 44 24 Q35 40 24 44 Q12 40 4 26 Q7 15 18 19 Q17 10 24 5 Z',fill:'#f4d27d',stroke:'#9d6e20'}]],
 scale:[['path',{d:'M24 10 V42 M12 42 H36 M4 12 H44 M9 12 L2 27 H16 Z M39 12 L32 27 H46 Z',fill:'#a9d5bd',stroke:'#52745f'}]],
 chart:[['rect',{x:5,y:25,width:9,height:17,rx:2,fill:'#9dd8bf',stroke:'#377c68'}],['rect',{x:19,y:12,width:9,height:30,rx:2,fill:'#9dd8bf',stroke:'#377c68'}],['rect',{x:33,y:4,width:9,height:38,rx:2,fill:'#9dd8bf',stroke:'#377c68'}]],
 domino:[['rect',{x:7,y:3,width:34,height:42,rx:6,fill:'#eecb92',stroke:'#86653e'}],['line',{x1:7,y1:24,x2:41,y2:24,stroke:'#86653e'}],['circle',{cx:24,cy:14,r:4,fill:'#86653e'}],['circle',{cx:24,cy:34,r:4,fill:'#86653e'}]],
 explorer:[['circle',{cx:24,cy:15,r:9,fill:'#f4cfa4',stroke:'#6d5037'}],['path',{d:'M9 44 V35 Q11 23 24 23 Q37 23 39 35 V44 Z',fill:'#abaddb',stroke:'#5d609d'}]]
};
function icon(id){const s=svg('svg',{viewBox:'0 0 48 48',class:'play-icon','aria-hidden':'true',focusable:'false'});(art[id]||art.star).forEach(([tag,a])=>s.append(svg(tag,{'stroke-width':2,'stroke-linecap':'round','stroke-linejoin':'round',...a})));return s;}
let data,filter='all',active=null,managedGame=null,managedState=null,managedKey=null;
const states=new Map(), sym=id=>tx(data.symbols[id]);
const head=n('header',null,'play-heading'),title=n('h2'),intro=n('p'),methods=n('p',null,'play-methods'),fallbackNote=n('p',null,'education-language-note');title.id='education-play-heading';head.append(title,intro,methods,fallbackNote);
const filters=n('div',null,'play-filters');filters.setAttribute('role','group');
const listing=n('div',null,'play-game-list'),panel=n('article',null,'play-game-panel');panel.hidden=true;
const h=n('header',null,'play-board-header'),gameTitle=n('h3'),skill=n('p'),instructions=n('p',null,'play-instruction'),board=n('div',null,'play-board'),ctrl=n('div',null,'play-global-controls'),feedback=n('p',null,'play-feedback'),home=n('details',null,'play-at-home');
gameTitle.id='play-current-heading';panel.setAttribute('aria-labelledby',gameTitle.id);h.append(gameTitle,skill);feedback.setAttribute('role','status');feedback.setAttribute('aria-live','polite');feedback.setAttribute('aria-atomic','true');
panel.append(h,instructions,board,ctrl,feedback,home);zone.replaceChildren(head,filters,listing,panel);
function fresh(g,i){
 const r=g.rounds[i],base={round:i,message:null};
 switch(g.kind){
 case 'count':return {...base,count:0};
 case 'sort':return {...base,selected:null,placed:r.items.map(()=>null)};
 case 'pattern':case 'story':return {...base,sequence:[]};
 case 'place':return {...base,tens:0,ones:0};
 case 'memory':return {...base,flipped:[],matched:[]};
 case 'market':return {...base,payment:[]};
 case 'clock':return {...base,hour:12,minute:0};
 case 'array':return {...base,rows:1,cols:1};
 case 'fraction':case 'symmetry':return {...base,shaded:[]};
 case 'map':return {...base,pos:[...r.start],steps:[]};
 case 'letters':return {...base,selected:null,assigned:r.items.map(()=>null)};
 case 'length':return {...base,length:0};
 case 'sentence':return {...base,sequence:[]};
 case 'waste':return {...base,selected:null,placed:r.items.map(()=>null)};
 case 'balance':return {...base,weights:[]};
 case 'shadow':return {...base,light:r.start};
 case 'chart':return {...base,bars:r.series.map(()=>0)};
 case 'tiling':return {...base,tiles:[],direction:'H'};
 case 'numberbond':return {...base,part:0};
 case 'wordbuild':return {...base,start:null,end:null};
 case 'share':return {...base,sequence:[]};
 case 'pictureplan':return {...base,selected:null,placed:r.items.map(()=>null)};
 case 'absorb':return {...base,drops:1,tests:r.items.map(()=>null),selected:null};
 case 'scalegraph':return {...base,counts:r.rows.map(()=>0)};
 case 'decimalgrid':return {...base,tens:0,ones:0};
 case 'budget':return {...base,selected:[]};


 default:return base;
 }
}
function state(g){if(g===managedGame)return managedState;if(!states.has(g.id))states.set(g.id,fresh(g,0));return states.get(g.id);}
function btn(label,key,fn,cls='play-button'){
 const b=n('button',label,cls);b.type='button';b.dataset.control=key;b.addEventListener('click',fn);
 const actions={undo:['Undo','ফেরাও','M9 5L3 11l6 6M3 11h10a7 7 0 0 1 7 7'],reset:['Restart','আবার শুরু','M4 6v6h6M4 12a8 8 0 1 1 3 6'], 'turn-back':['Turn back','উল্টে দাও','M9 5L3 11l6 6M3 11h10a7 7 0 0 1 7 7']};
 if(actions[key]){const [en,bn,d]=actions[key],i=svg('svg',{viewBox:'0 0 24 24',class:'play-control-icon','aria-hidden':'true',focusable:'false'});i.append(svg('path',{d,fill:'none',stroke:'currentColor','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'}));b.replaceChildren(i);b.classList.add('play-icon-button');b.setAttribute('aria-label',tr(en,bn));b.title=tr(en,bn);}
 if(key==='check'||key==='pair-check')b.textContent=tr('Submit','জমা দাও');
 if(key==='next')b.textContent=tr('Next','পরেরটি');
 return b;
}
function press(b,on){b.setAttribute('aria-pressed',String(on));return b;}
function focusKey(key,fallback){if(!key)return;const b=[...zone.querySelectorAll('[data-control]')].find(e=>e.dataset.control===key&&!e.disabled&&!e.hidden);(b||fallback)?.focus({preventScroll:true});}
function say(g,s,kind){s.message=kind;showFeedback(g,s);}
function showFeedback(g,s){
 if(!s.message){feedback.textContent='';delete feedback.dataset.result;return;}
 feedback.dataset.result=s.message==='success'?'success':'guide';
 feedback.textContent=({success:tx(g.success),hint:tx(g.hint),
 select:tr('Choose a shape card first.','প্রথমে আকারের কার্ড বেছে নাও।'),pair:tr('A pair matches! Keep finding the rest.','একটি জোড়া মিলেছে! এবার বাকিগুলি খোঁজো।'),
 boundary:tr('That is the edge of the map. Try another direction.','এটি মানচিত্রের সীমানা। অন্য দিক চেষ্টা করো।'),
 letterSelect:tr('Choose a picture first.','প্রথমে একটি ছবি বেছে নাও।'),
 wasteSelect:tr('Choose a material card first.','প্রথমে উপকরণের একটি কার্ড বেছে নাও।'),
 tileFit:tr('The tile would overlap or go outside the tray. Try an empty neighbouring pair.','টালি অন্যটির ওপর পড়বে বা ট্রের বাইরে যাবে। পাশের দুটি খালি ঘর চেষ্টা করো।')})[s.message]||tx(g.hint);
}
function change(g,s,fn){const key=document.activeElement?.dataset.control;fn();s.message=null;draw(g,s);focusKey(key,board.querySelector('button:not(:disabled)'));}
function target(text){return n('p',text,'play-target');}
function readout(label,value){return n('p',label+': '+num(value),'play-readout');}
function tokens(ids,cls='play-tokens'){const row=n('div',null,cls);ids.forEach(id=>row.append(icon(id)));return row;}
function choice(id,key,fn){const b=btn(null,key,fn,'play-button play-symbol-button');b.append(icon(id),n('span',sym(id)));return b;}
function counter(label,value,min,max,action,key){
 const row=n('div',null,'play-counter'),minus=btn('−',key+'-minus',()=>action(-1)),plus=btn('+',key+'-plus',()=>action(1));
 minus.disabled=value<=min;plus.disabled=value>=max;minus.setAttribute('aria-label',tr('Remove ','সরাও ')+label);plus.setAttribute('aria-label',tr('Add ','যোগ করো ')+label);row.append(n('strong',label+': '+num(value)),minus,plus);return row;
}
function evaluated(g,s,ok){say(g,s,ok?'success':'hint');if(g===managedGame)window.dispatchEvent(new CustomEvent('smriti-game-result',{detail:{id:g.id,key:managedKey,correct:ok}}));}
function check(g,s,test){board.append(btn(tr('Submit','জমা দাও'),'check',()=>evaluated(g,s,test()),'play-button play-primary'));}
function undo(g,s,arr){const b=btn(tr('Undo last','শেষটি ফিরিয়ে নাও'),'undo',()=>change(g,s,()=>arr.pop()));b.disabled=!arr.length;board.append(b);}
const brief={
 count:['Fill the basket.','ঝুড়ি ভরো।'],sort:['Match shapes.','আকার মেলাও।'],pattern:['Finish the pattern.','নকশা পুরো করো।'],story:['Put events in order.','ঘটনা সাজাও।'],place:['Build the number.','সংখ্যা বানাও।'],memory:['Find picture + word.','ছবি ও শব্দ মেলাও।'],market:['Pay the total.','মোট দাম দাও।'],clock:['Match the time.','সময় মেলাও।'],array:['Build equal rows.','সমান সারি বানাও।'],fraction:['Shade the parts.','ভাগে রং করো।'],symmetry:['Make a mirror image.','প্রতিবিম্ব বানাও।'],map:['Follow the arrows.','তীর অনুসরণ করো।'],letters:['Match first letters.','প্রথম বর্ণ মেলাও।'],length:['Match the length.','দৈর্ঘ্য মেলাও।'],sentence:['Put words in order.','শব্দ সাজাও।'],waste:['Sort the pictures.','ছবি ভাগ করো।'],balance:['Balance the scale.','দাঁড়িপাল্লা সমান করো।'],shadow:['Move the light.','আলোর অবস্থান বদলাও।'],chart:['Match the bars.','স্তম্ভ মেলাও।'],tiling:['Cover every square.','প্রতিটি ঘর ঢাকো।'],numberbond:['Fill the empty spots.','খালি ঘর ভরো।'],wordbuild:['Build the word.','শব্দ বানাও।'],share:['Share equally.','সমান ভাগ করো।'],pictureplan:['Place the pictures.','ছবি বসাও।'],absorb:['Model: test, then choose.','মডেল: পরীক্ষা, তারপর বাছো।'],scalegraph:['Use the picture key.','ছবির চাবি কাজে লাগাও।'],decimalgrid:['Shade the grid.','ঘরে রং করো।'],budget:['Choose within budget.','বাজেট মেনে বাছো।']
};
function draw(g,s){
 const r=g.rounds[s.round];board.replaceChildren();board.dataset.kind=g.kind;gameTitle.textContent=tx(g.title);skill.textContent=tx(g.skill);instructions.textContent=brief[g.kind]?tr(...brief[g.kind]):tx(g.instruction);
 home.replaceChildren(n('summary',tr('Help & away from screen','সহায়তা ও পর্দার বাইরে')),n('p',tx(g.instruction)),n('strong',tr('Away from screen','পর্দার বাইরে')),n('p',tx(g.home)));
 ctrl.replaceChildren(n('span',tr('Challenge ','চ্যালেঞ্জ ')+num(s.round+1)+' / '+num(g.rounds.length),'play-round'),btn(tr('Reset this activity','আবার শুরু করো'),'reset',()=>{Object.assign(s,fresh(g,s.round));draw(g,s);focusKey('reset');}),btn(tr('Another challenge','আরেকটি চ্যালেঞ্জ'),'next',()=>{Object.assign(s,fresh(g,(s.round+1)%g.rounds.length));draw(g,s);focusKey('next');},'play-button play-next'));
 switch(g.kind){
 case 'count':{
  const basket=n('div',null,'play-basket');basket.setAttribute('role','img');basket.setAttribute('aria-label',num(s.count)+tr(' fruits in your basket','টি ফল ঝুড়িতে'));basket.append(tokens(Array(s.count).fill('fruit')));
  board.append(target(tr('Make ','বানাও ')+num(r.target)+tr(' fruits','টি ফল')),basket,counter(tr('Fruits','ফল'),s.count,0,12,v=>change(g,s,()=>s.count+=v),'fruit'));check(g,s,()=>s.count===r.target);break;
 }
 case 'sort':{
  const pool=n('div',null,'play-card-row');r.items.forEach((id,i)=>{const b=choice(id,'shape-'+i,()=>change(g,s,()=>s.selected=i));press(b,s.selected===i);if(s.placed[i])b.classList.add('is-sorted');b.setAttribute('aria-label',sym(id)+' '+num(i+1)+(s.placed[i]?tr(', in ',', আছে ')+sym(s.placed[i]):''));pool.append(b);});
  const bins=n('div',null,'play-bins');['circle','square','triangle'].forEach(id=>{const b=btn(null,'bin-'+id,()=>s.selected===null?say(g,s,'select'):change(g,s,()=>{s.placed[s.selected]=id;s.selected=null;}),'play-button play-bin');b.append(icon(id),n('strong',sym(id)),tokens(r.items.filter((_,i)=>s.placed[i]===id),'play-bin-items'));b.setAttribute('aria-label',tr('Put selected card in ','বাছা কার্ড রাখো ')+sym(id)+tr(' box',' বাক্সে'));bins.append(b);});
  board.append(pool,bins,readout(tr('Placed cards','রাখা হয়েছে'),s.placed.filter(Boolean).length));check(g,s,()=>r.items.every((v,i)=>v===s.placed[i]));break;
 }
 case 'pattern':{
  const prefix=Array.from({length:r.prefix},(_,i)=>r.cycle[i%r.cycle.length]),row=tokens(prefix,'play-pattern');
  for(let i=0;i<r.blanks;i++){const cell=n('span',null,'play-pattern-cell');if(s.sequence[i])cell.append(icon(s.sequence[i]));else cell.textContent='?';row.append(cell);}
  row.setAttribute('role','img');row.setAttribute('aria-label',prefix.concat(s.sequence).map(sym).join(', ')+', '+num(r.blanks-s.sequence.length)+tr(' spaces left','টি খালি ঘর'));
  const choices=n('div',null,'play-card-row');[...new Set(r.cycle)].forEach(id=>{const b=choice(id,'pattern-'+id,()=>change(g,s,()=>s.sequence.push(id)));b.disabled=s.sequence.length>=r.blanks;choices.append(b);});board.append(row,choices);undo(g,s,s.sequence);check(g,s,()=>s.sequence.length===r.blanks&&s.sequence.every((x,i)=>x===r.cycle[(i+r.prefix)%r.cycle.length]));break;
 }
 case 'story':{
  const cards=n('div',null,'play-story-cards');r.order.forEach(i=>{const b=btn(tx(r.cards[i]),'story-'+i,()=>change(g,s,()=>s.sequence.push(i)),'play-button play-story-card');b.disabled=s.sequence.includes(i);cards.append(b);});
  const seq=n('ol',null,'play-story-sequence');if(!s.sequence.length)seq.append(n('li',tr('Choose the first event.','প্রথম ঘটনাটি বেছে নাও।')));else s.sequence.forEach(i=>seq.append(n('li',tx(r.cards[i]))));board.append(cards,seq);undo(g,s,s.sequence);check(g,s,()=>s.sequence.length===r.cards.length&&s.sequence.every((x,i)=>x===i));break;
 }
 case 'place':{
  const blocks=n('div',null,'play-place-blocks'),tens=n('div',null,'play-tens'),ones=n('div',null,'play-ones');for(let i=0;i<s.tens;i++)tens.append(n('span',null,'play-ten-stick'));for(let i=0;i<s.ones;i++)ones.append(n('span',null,'play-one-block'));
  blocks.setAttribute('role','img');blocks.setAttribute('aria-label',num(s.tens)+tr(' tens, ','টি দশক, ')+num(s.ones)+tr(' ones','টি একক'));blocks.append(tens,ones);
  board.append(target(tr('Build ','বানাও ')+num(r.target)),blocks,readout(tr('Your number','তোমার সংখ্যা'),10*s.tens+s.ones),counter(tr('Tens','দশক'),s.tens,0,9,v=>change(g,s,()=>s.tens+=v),'tens'),counter(tr('Ones','একক'),s.ones,0,9,v=>change(g,s,()=>s.ones+=v),'ones'));check(g,s,()=>10*s.tens+s.ones===r.target);break;
 }
 case 'memory':{
  const order=r.memoryOrder||[{id:r.pairs[1],word:true},{id:r.pairs[0],word:false},{id:r.pairs[2],word:true},{id:r.pairs[1],word:false},{id:r.pairs[0],word:true},{id:r.pairs[2],word:false}];
  const cards=n('div',null,'play-memory');order.forEach((c,i)=>{const visible=s.flipped.includes(i)||s.matched.includes(i),b=btn(null,'memory-'+i,()=>change(g,s,()=>s.flipped.push(i)),'play-button play-memory-card');b.disabled=visible||s.flipped.length===2;if(s.matched.includes(i))b.classList.add('is-matched');if(visible){if(c.word)b.textContent=sym(c.id);else b.append(icon(c.id));}else b.textContent='?';b.setAttribute('aria-label',visible?sym(c.id)+(c.word?tr(' word',' শব্দ'):tr(' picture',' ছবি')):tr('Turn card ','কার্ড উল্টাও ')+num(i+1));cards.append(b);});
  const pair=btn(tr('Check pair','জোড়া মেলাও'),'pair-check',()=>{const [a,b]=s.flipped;if(order[a].id===order[b].id&&order[a].word!==order[b].word){s.matched.push(a,b);s.flipped=[];s.message=s.matched.length===6?'success':'pair';draw(g,s);if(s.matched.length===6&&g===managedGame)window.dispatchEvent(new CustomEvent('smriti-game-result',{detail:{id:g.id,key:managedKey,correct:true}}));focusKey('memory-'+order.findIndex((_,i)=>!s.matched.includes(i)),ctrl.querySelector('button'));}else {evaluated(g,s,false);focusKey('turn-back');}},'play-button play-primary');pair.disabled=s.flipped.length!==2;
  const back=btn(tr('Turn cards back','কার্ড আবার উল্টাও'),'turn-back',()=>change(g,s,()=>s.flipped=[]));back.disabled=!s.flipped.length;board.append(cards,readout(tr('Matching pairs','মিলে যাওয়া জোড়া'),s.matched.length/2),pair,back);break;
 }
 case 'market':{
  const items=n('ul',null,'play-market-items');r.items.forEach(x=>{const li=n('li');li.append(icon(x.icon),n('span',tx(x.name)),n('strong','₹'+num(x.price)));items.append(li);});
  const tray=n('div',null,'play-money-tray');s.payment.forEach(x=>tray.append(n('span','₹'+num(x),'play-money')));
  const coins=n('div',null,'play-card-row');[1,2,5,10,20].forEach(x=>{const b=btn('₹'+num(x),'coin-'+x,()=>change(g,s,()=>s.payment.push(x)),'play-button play-coin');b.disabled=s.payment.length>=20;coins.append(b);});
  board.append(items,tray,readout(tr('Your payment (₹)','তোমার দেওয়া টাকা (₹)'),s.payment.reduce((a,b)=>a+b,0)),coins);undo(g,s,s.payment);check(g,s,()=>s.payment.reduce((a,b)=>a+b,0)===r.items.reduce((a,b)=>a+b.price,0));break;
 }
 case 'clock':{
  const time=(h,m)=>num(h)+':'+(m<10?num(0):'')+num(m);
  const clock=svg('svg',{viewBox:'0 0 220 220',class:'play-clock',role:'img','aria-label':tr('Your clock: ','তোমার ঘড়ি: ')+time(s.hour,s.minute)});
  clock.append(svg('circle',{cx:110,cy:110,r:104,fill:'#fbf8e8',stroke:'#547361','stroke-width':5}));
  for(let i=1;i<=12;i++){const a=i*Math.PI/6,e=svg('text',{x:110+85*Math.sin(a),y:115-85*Math.cos(a),'text-anchor':'middle','font-size':16,fill:'#24402f','font-weight':600});e.textContent=num(i);clock.append(e);}
  const hand=(angle,length,width,color)=>clock.append(svg('line',{x1:110,y1:110,x2:110+length*Math.sin(angle*Math.PI/180),y2:110-length*Math.cos(angle*Math.PI/180),stroke:color,'stroke-width':width,'stroke-linecap':'round'}));
  hand((s.hour%12)*30+s.minute*.5,50,8,'#51654a');hand(s.minute*6,72,4,'#537ca1');clock.append(svg('circle',{cx:110,cy:110,r:6,fill:'#24402f'}));
  const step=r.minuteStep||5;const c=n('div',null,'play-card-row');c.append(btn(tr('Hour −','ঘণ্টা −'),'hour-minus',()=>change(g,s,()=>s.hour=(s.hour+10)%12+1)),btn(tr('Hour +','ঘণ্টা +'),'hour-plus',()=>change(g,s,()=>s.hour=s.hour%12+1)),btn(num(step)+tr(' min −',' মিনিট −'),'minute-minus',()=>change(g,s,()=>s.minute=(s.minute+60-step)%60)),btn(num(step)+tr(' min +',' মিনিট +'),'minute-plus',()=>change(g,s,()=>s.minute=(s.minute+step)%60)));
  board.append(target(r.elapsed?time(r.elapsed.hour,r.elapsed.minute)+' + '+num(r.elapsed.minutes)+tr(' min = ?',' মিনিট = ?'):tr('Show ','সময় দেখাও ')+time(r.hour,r.minute)),clock,readout(tr('Hours','ঘণ্টা'),s.hour),readout(tr('Minutes','মিনিট'),s.minute),c);check(g,s,()=>s.hour===r.hour&&s.minute===r.minute);break;
 }
 case 'array':{
  const arr=n('div',null,'play-array');arr.setAttribute('role','img');arr.setAttribute('aria-label',num(s.rows)+tr(' rows, ',' সারি, ')+num(s.cols)+tr(' columns',' স্তম্ভ'));
  for(let i=0;i<s.rows;i++){const row=n('div',null,'play-array-row');for(let j=0;j<s.cols;j++)row.append(n('span',null,'play-array-tile'));arr.append(row);}
  board.append(target(num(r.rows)+tr(' rows of ',' সারি, প্রতি সারিতে ')+num(r.cols)+tr(' tiles','টি ঘর')),arr,n('p',num(s.rows)+' × '+num(s.cols)+' = '+num(s.rows*s.cols),'play-readout'),counter(tr('Rows','সারি'),s.rows,1,6,v=>change(g,s,()=>s.rows+=v),'rows'),counter(tr('Columns','স্তম্ভ'),s.cols,1,6,v=>change(g,s,()=>s.cols+=v),'cols'));check(g,s,()=>s.rows===r.rows&&s.cols===r.cols);break;
 }
 case 'fraction':{
  const strip=n('div',null,'play-fraction-strip');for(let i=0;i<r.denominator;i++){const on=s.shaded.includes(i),b=btn(on?'✓':num(i+1),'part-'+i,()=>change(g,s,()=>on?s.shaded.splice(s.shaded.indexOf(i),1):s.shaded.push(i)),'play-button play-fraction-part');press(b,on);b.setAttribute('aria-label',tr('Equal part ','সমান ভাগ ')+num(i+1)+(on?tr(', shaded',', রং করা'):tr(', unshaded',', রং করা হয়নি')));strip.append(b);}
  board.append(target(tr('Shade ','রং করো ')+num(r.numerator)+'/'+num(r.denominator)),strip,n('p',tr('Shaded: ','রং করা হয়েছে: ')+num(s.shaded.length)+'/'+num(r.denominator),'play-readout'));check(g,s,()=>s.shaded.length===r.numerator);break;
 }
 case 'symmetry':{
  const grid=n('div',null,'play-mirror-grid');
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){const left=x<2,k=y*2+(left?x:3-x),on=left?r.left.includes(k):s.shaded.includes(k);
    if(left){const e=n('span',on?'●':'','play-mirror-fixed'+(on?' is-filled':''));e.setAttribute('role','img');e.setAttribute('aria-label',tr('Fixed square row ','বাঁ দিকের ঘর, সারি ')+num(y+1)+tr(', column ', ', স্তম্ভ ')+num(x+1)+(on?tr(', filled',', রং করা'):tr(', blank',', খালি')));grid.append(e);}
    else{const b=btn(on?'●':'','mirror-'+k,()=>change(g,s,()=>on?s.shaded.splice(s.shaded.indexOf(k),1):s.shaded.push(k)),'play-button play-mirror-cell');press(b,on);b.setAttribute('aria-label',tr('Right square row ','ডান দিকের ঘর, সারি ')+num(y+1)+tr(', column ', ', স্তম্ভ ')+num(x+1));grid.append(b);}}
  board.append(grid,readout(tr('Right-side shaded squares','ডান দিকে রং করা ঘর'),s.shaded.length));check(g,s,()=>s.shaded.length===r.left.length&&r.left.every(x=>s.shaded.includes(x)));break;
 }
 case 'letters':{
  // Keep a phonics challenge in one language: partial word/letter translation
  // would invalidate its matching answer. The zone identifies English fallback.
  const puzzleLocale=completeLocale(r.items,lang())?lang():'en';
  const label=p=>tx(p,puzzleLocale);
  const cards=n('div',null,'play-card-row');
  r.items.forEach((item,i)=>{const b=btn(null,'letter-card-'+i,()=>change(g,s,()=>s.selected=i),'play-button play-letter-card');b.append(icon(item.icon),n('strong',label(item.word)),n('span',s.assigned[i]===null?'?':label(r.items[s.assigned[i]].letter),'play-letter-slot'));press(b,i===s.selected);b.setAttribute('aria-label',label(item.word)+tr(', first letter: ',', প্রথম বর্ণ: ')+(s.assigned[i]===null?tr('not chosen','বাছা হয়নি'):label(r.items[s.assigned[i]].letter)));cards.append(b);});
  const choices=n('div',null,'play-card-row');[...r.items.keys()].reverse().forEach(i=>{const b=btn(label(r.items[i].letter),'letter-choice-'+i,()=>s.selected===null?say(g,s,'letterSelect'):change(g,s,()=>{s.assigned[s.selected]=i;s.selected=null;}),'play-button play-letter-choice');choices.append(b);});
  board.append(cards,choices);check(g,s,()=>s.assigned.every((x,i)=>x===i));break;
 }
 case 'length':{
  const strips=n('div',null,'play-length-strips');
  function strip(label,len,cls){const row=n('div',null,'play-length-row');row.append(n('strong',label+': '+num(len)));const blocks=n('div',null,'play-length-blocks');blocks.setAttribute('role','img');blocks.setAttribute('aria-label',num(len)+tr(' identical units','টি সমান একক'));for(let i=0;i<len;i++)blocks.append(n('span',null,'play-length-block '+cls));row.append(blocks);return row;}
  strips.append(strip(tr('Blue strip','নীল ফালি'),r.target,'play-length-blue'),strip(tr('Orange strip','কমলা ফালি'),s.length,'play-length-orange'));
  board.append(strips,counter(tr('Orange units','কমলা একক'),s.length,0,10,v=>change(g,s,()=>s.length+=v),'length'));
  const comparison=s.length<r.target?tr('Orange is shorter.','কমলা ফালি ছোট।'):s.length>r.target?tr('Orange is longer.','কমলা ফালি লম্বা।'):tr('The strips are equal.','দুই ফালি সমান।');
  board.append(n('p',comparison,'play-readout'));check(g,s,()=>s.length===r.target);break;
 }
 case 'sentence':{
  const candidate=locales.value(r.words,lang());const words=completeLocale(r.words,lang())?candidate:r.words.en;board.append(target(words.join(' ')));
  const cards=n('div',null,'play-card-row');r.order.forEach(i=>{const b=btn(words[i],'word-'+i,()=>change(g,s,()=>s.sequence.push(i)),'play-button play-word-tile');b.disabled=s.sequence.includes(i);cards.append(b);});
  const seq=n('div',null,'play-sentence-builder');seq.setAttribute('role','group');seq.setAttribute('aria-label',tr('Your sentence','তোমার বাক্য'));
  for(let i=0;i<words.length;i++){const word=n('span',s.sequence[i]===undefined?'…':words[s.sequence[i]],'play-sentence-slot');seq.append(word);}
  board.append(cards,seq);undo(g,s,s.sequence);check(g,s,()=>s.sequence.length===words.length&&s.sequence.every((x,i)=>x===i));break;
 }
 case 'waste':{
  const labels={paper:tr('Paper','কাগজ'),plastic:tr('Plastic','প্লাস্টিক'),food:tr('Food scraps','খাবারের উচ্ছিষ্ট')};
  const cards=n('div',null,'play-card-row');r.items.forEach((item,i)=>{const b=btn(null,'waste-'+i,()=>change(g,s,()=>s.selected=i),'play-button play-symbol-button');b.append(icon(item.icon),n('span',tx(item.name)));press(b,s.selected===i);if(s.placed[i])b.classList.add('is-sorted');b.setAttribute('aria-label',tx(item.name)+(s.placed[i]?tr(', in ',', আছে ')+labels[s.placed[i]]:''));cards.append(b);});
  const bins=n('div',null,'play-bins');Object.entries(labels).forEach(([id,label])=>{const b=btn(null,'waste-bin-'+id,()=>s.selected===null?say(g,s,'wasteSelect'):change(g,s,()=>{s.placed[s.selected]=id;s.selected=null;}),'play-button play-bin');b.append(icon(id==='paper'?'paper':id==='plastic'?'bottle':'peel'),n('strong',label));const placed=n('div',null,'play-bin-items');r.items.filter((_,i)=>s.placed[i]===id).forEach(item=>{const pic=n('span',null,'play-waste-placed');pic.append(icon(item.icon),n('span',tx(item.name)));placed.append(pic);});b.append(placed);bins.append(b);});
  board.append(cards,bins,readout(tr('Placed cards','রাখা হয়েছে'),s.placed.filter(Boolean).length));check(g,s,()=>r.items.every((v,i)=>v.type===s.placed[i]));break;
 }
 case 'balance':{
  const left=r.fixed.reduce((a,b)=>a+b,0),right=s.weights.reduce((a,b)=>a+b,0),tilt=left===right?0:left>right?-9:9;
  const scale=svg('svg',{viewBox:'0 0 280 145',class:'play-scale-figure',role:'img','aria-label':tr('Left weight ','বাঁ পাশের ওজন ')+num(left)+tr(', right weight ',', ডান পাশের ওজন ')+num(right)});
  scale.append(svg('path',{d:'M140 36 L112 133 H168 Z',fill:'#a9d5bd',stroke:'#376c53','stroke-width':3}));
  const beam=svg('g',{transform:'rotate('+tilt+' 140 36)'});beam.append(svg('line',{x1:37,y1:36,x2:243,y2:36,stroke:'#52745f','stroke-width':8,'stroke-linecap':'round'}));[45,235].forEach(x=>{beam.append(svg('path',{d:'M'+x+' 37 L'+(x-28)+' 91 H'+(x+28)+' Z',fill:'none',stroke:'#52745f','stroke-width':2}),svg('path',{d:'M'+(x-28)+' 91 Q'+x+' 115 '+(x+28)+' 91',fill:'#f2da9a',stroke:'#946d32','stroke-width':3}));});scale.append(beam,svg('circle',{cx:140,cy:36,r:7,fill:'#325644'}));
  const weights=n('div',null,'play-scale-weights');
  function side(label,values){const d=n('div',null,'play-scale-side');d.append(n('strong',label));const pieces=n('div',null,'play-weight-pieces');values.forEach(v=>pieces.append(n('span',num(v),'play-weight-token')));d.append(pieces,n('span',tr('Total: ','মোট: ')+num(values.reduce((a,b)=>a+b,0))));return d;}
  weights.append(side(tr('Fixed weights','নির্দিষ্ট ভার'),r.fixed),side(tr('Your weights','তোমার ভার'),s.weights));
  const choices=n('div',null,'play-card-row');[1,2,5,10].forEach(v=>{const b=btn('+'+num(v),'weight-'+v,()=>change(g,s,()=>s.weights.push(v)),'play-button play-weight-token');b.disabled=s.weights.length>=18;choices.append(b);});
  board.append(scale,weights,choices);undo(g,s,s.weights);check(g,s,()=>left===right);break;
 }
 case 'shadow':{
  const labels=[tr('Low light','নিচু আলো'),tr('Middle light','মাঝারি আলো'),tr('High light','উঁচু আলো')],lengths=[120,70,35],length=lengths[s.light],targetIndex={longest:0,middle:1,shortest:2}[r.target],targetLabel=[tr('Longest shadow','সবচেয়ে লম্বা ছায়া'),tr('Middle-length shadow','মাঝারি ছায়া'),tr('Shortest shadow','সবচেয়ে ছোট ছায়া')][targetIndex];
  const diagram=svg('svg',{viewBox:'0 0 250 165',class:'play-shadow-figure',role:'img','aria-label':labels[s.light]+', '+[tr('long shadow','লম্বা ছায়া'),tr('medium shadow','মাঝারি ছায়া'),tr('short shadow','ছোট ছায়া')][s.light]});
  const sunX=100-length/2,sunY=62.5;
  diagram.append(svg('rect',{x:0,y:145,width:250,height:20,rx:3,fill:'#b3dcb1'}),svg('line',{x1:100,y1:146,x2:100+length,y2:146,stroke:'#52745f','stroke-width':9,'stroke-linecap':'round'}),svg('line',{x1:100,y1:90,x2:100,y2:145,stroke:'#805f35','stroke-width':7}),svg('path',{d:'M'+sunX+' '+sunY+' L100 90 L'+(100+length)+' 145',fill:'none',stroke:'#cb8d28','stroke-width':2,'stroke-dasharray':'5 4'}),svg('circle',{cx:sunX,cy:sunY,r:12,fill:'#f3d36c',stroke:'#a87523','stroke-width':2}));
  const choices=n('div',null,'play-card-row');labels.forEach((label,i)=>{const b=btn(label,'light-'+i,()=>change(g,s,()=>s.light=i));press(b,s.light===i);choices.append(b);});
  board.append(target(tr('Make the ','বানাও ')+targetLabel),diagram,n('p',tr('A simple model of light and shadow','আলো ও ছায়ার সহজ মডেল'),'play-readout'),choices);check(g,s,()=>s.light===targetIndex);break;
 }
 case 'chart':{
  const pic=n('div',null,'play-pictograph');
  r.series.forEach(item=>{const row=n('div',null,'play-pictograph-row');row.append(n('strong',sym(item.icon)),tokens(Array(item.count).fill(item.icon),'play-chart-pics'));row.setAttribute('aria-label',sym(item.icon)+': '+num(item.count));pic.append(row);});
  const blocks=n('div',null,'play-chart-bars');blocks.setAttribute('aria-label',tr('Your bar chart','তোমার স্তম্ভচিত্র'));
  r.series.forEach((item,i)=>{const col=n('div',null,'play-chart-column'),tower=n('div',null,'play-chart-tower');for(let y=7;y>=1;y--)tower.append(n('span',null,'play-chart-unit'+(s.bars[i]>=y?' is-filled':'')));const a=btn('−','bar-minus-'+i,()=>change(g,s,()=>s.bars[i]--)),b=btn('+','bar-plus-'+i,()=>change(g,s,()=>s.bars[i]++));a.disabled=s.bars[i]===0;b.disabled=s.bars[i]===7;a.setAttribute('aria-label',tr('Remove from ','কমানো ')+sym(item.icon));b.setAttribute('aria-label',tr('Add to ','যোগ করো ')+sym(item.icon));
    const count=n('strong',num(s.bars[i])),barButtons=n('div',null,'play-bar-buttons');barButtons.append(a,b);col.append(tower,count,icon(item.icon),n('span',sym(item.icon),'play-chart-label'),barButtons);blocks.append(col);});
  board.append(pic,blocks);check(g,s,()=>r.series.every((item,i)=>item.count===s.bars[i]));break;
 }
 case 'tiling':{
  const orientations=n('div',null,'play-card-row');[['H',tr('Sideways','আড়াআড়ি')],['V',tr('Vertical','লম্বা')]].forEach(([key,label])=>{const b=btn(label,'tile-dir-'+key,()=>change(g,s,()=>s.direction=key));press(b,s.direction===key);orientations.append(b);});
  const grid=n('div',null,'play-tiling-grid');grid.dataset.cols=String(r.cols);
  const occupied=new Map();s.tiles.forEach((pair,i)=>pair.forEach(c=>occupied.set(c,i)));
  for(let i=0;i<r.rows*r.cols;i++){const tile=occupied.get(i),b=btn(tile===undefined?'·':num(tile+1),'tile-'+i,()=>{
    const x=i%r.cols,y=Math.floor(i/r.cols),j=s.direction==='H'?i+1:i+r.cols;
    if(occupied.has(i)||occupied.has(j)||(s.direction==='H'?x+1>=r.cols:y+1>=r.rows)){say(g,s,'tileFit');return;}
    change(g,s,()=>s.tiles.push([i,j]));
  },'play-button play-tiling-cell');if(tile!==undefined)b.classList.add('play-domino-tone-'+(tile%4));
    b.setAttribute('aria-label',tr('Row ','সারি ')+num(Math.floor(i/r.cols)+1)+tr(', column ',', স্তম্ভ ')+num(i%r.cols+1)+(tile===undefined?tr(', empty',', খালি'):tr(', tile ',', টালি ')+num(tile+1)));grid.append(b);}
  board.append(orientations,grid,readout(tr('Covered squares','ঢাকা ঘর'),occupied.size));undo(g,s,s.tiles,tr('Undo tile','শেষ টালি ফিরিয়ে নাও'));check(g,s,()=>occupied.size===r.rows*r.cols);break;
 }

 case 'numberbond':{
  const grid=n('div',null,'play-bond-grid');
  grid.setAttribute('role','img');grid.setAttribute('aria-label',num(r.whole)+tr(' squares: fixed ','টি ঘর: নির্দিষ্ট ')+num(r.fixed)+tr(', added ',', যোগ ')+num(s.part));
  for(let i=0;i<r.whole;i++)grid.append(n('span',i<r.fixed?'●':i<r.fixed+s.part?'◆':'□','play-bond-cell'+(i<r.fixed?' fixed':i<r.fixed+s.part?' added':'')));
  board.append(target(tr('Complete ','পুরো করো ')+num(r.whole)),grid,n('p',num(r.fixed)+' + '+num(s.part)+' = '+num(r.fixed+s.part),'play-readout'),counter(tr('Your counters','তোমার গুটি'),s.part,0,r.whole-r.fixed,v=>change(g,s,()=>s.part+=v),'bond'));
  check(g,s,()=>r.fixed+s.part===r.whole);break;
 }
 case 'wordbuild':{
  const box=n('div',null,'play-word-image');box.append(icon(r.icon));box.setAttribute('role','img');box.setAttribute('aria-label',sym(r.icon));
  // A learner can select a complete written word without requiring audio.
  const start=n('div',null,'play-card-row'),end=n('div',null,'play-card-row');
  const partLabel=(p)=>tx(p);
  r.starts.forEach((p,i)=>{const b=btn(partLabel(p),'word-start-'+i,()=>change(g,s,()=>s.start=i),'play-button play-word-tile');press(b,s.start===i);start.append(b);});
  r.ends.forEach((p,i)=>{const b=btn(partLabel(p),'word-end-'+i,()=>change(g,s,()=>s.end=i),'play-button play-word-tile');press(b,s.end===i);end.append(b);});
  const assembled=(s.start===null?'…':partLabel(r.starts[s.start]))+(s.end===null?'…':partLabel(r.ends[s.end]));
  board.append(box,n('strong',tr('Beginning','শুরুর অংশ')),start,n('strong',tr('Ending','শেষের অংশ')),end,n('p',tr('Your word: ','তোমার শব্দ: ')+assembled,'play-word-result'));
  check(g,s,()=>s.start===r.answer[0]&&s.end===r.answer[1]);break;
 }
 case 'share':{
  const pool=n('div',null,'play-share-pool');pool.append(tokens(Array(r.total-s.sequence.length).fill('fruit')));
  pool.setAttribute('role','img');pool.setAttribute('aria-label',num(r.total-s.sequence.length)+tr(' fruit still to share','টি ফল এখনো ভাগ বাকি'));
  const groups=n('div',null,'play-share-groups');
  for(let i=0;i<r.groups;i++){const count=s.sequence.filter(x=>x===i).length;
    const b=btn(null,'share-'+i,()=>change(g,s,()=>s.sequence.push(i)),'play-button play-share-group');b.disabled=s.sequence.length===r.total;
    b.append(n('strong',tr('Basket ','ঝুড়ি ')+num(i+1)+': '+num(count)),tokens(Array(count).fill('fruit'),'play-share-fruit'));b.setAttribute('aria-label',tr('Add to basket ','ঝুড়িতে যোগ করো ')+num(i+1)+tr(', contains ',', আছে ')+num(count));groups.append(b);
  }
  board.append(readout(tr('Fruit remaining','বাকি ফল'),r.total-s.sequence.length),pool,groups);undo(g,s,s.sequence);check(g,s,()=>s.sequence.length===r.total&&Array.from({length:r.groups},(_,i)=>s.sequence.filter(x=>x===i).length).every(x=>x===r.total/r.groups));break;
 }
 case 'pictureplan':{
  const cards=n('div',null,'play-card-row');r.items.forEach((it,i)=>{
   const b=choice(it.icon,'picture-choice-'+i,()=>change(g,s,()=>s.selected=i));press(b,s.selected===i);
   if(s.placed[i]!==null)b.classList.add('is-sorted');cards.append(b);
  });
  const grid=n('div',null,'play-picture-grid');
  for(let i=0;i<9;i++){
   const occupied=s.placed.indexOf(i),b=btn(null,'picture-cell-'+i,()=>{
    if(s.selected===null){say(g,s,'hint');return;}
    change(g,s,()=>{if(occupied>=0)s.placed[occupied]=null;s.placed[s.selected]=i;s.selected=null;});
   },'play-button play-picture-cell');
   if(occupied>=0)b.append(icon(r.items[occupied].icon));else b.textContent='·';
   b.setAttribute('aria-label',tr('Row ','সারি ')+num(Math.floor(i/3)+1)+tr(', column ',', স্তম্ভ ')+num(i%3+1)+(occupied>=0?', '+sym(r.items[occupied].icon):tr(', empty',', খালি')));grid.append(b);
  }
  board.append(target(tx(r.clue)),cards,grid,readout(tr('Placed pictures','রাখা ছবি'),s.placed.filter(x=>x!==null).length));check(g,s,()=>r.items.every((it,i)=>s.placed[i]===it.cell));break;
 }
 case 'absorb':{
  const goal=r.goal==='most'?tr('Most absorbed drops','সবচেয়ে বেশি শোষিত ফোঁটা'):tr('Fewest absorbed drops','সবচেয়ে কম শোষিত ফোঁটা');
  board.append(target(goal+' — '+num(r.drops)+tr(' drops per test',' ফোঁটা প্রতি পরীক্ষা')),counter(tr('Drops to test','পরীক্ষার ফোঁটা'),s.drops,1,8,v=>change(g,s,()=>s.drops+=v),'absorb-drops'));
  const records=n('div',null,'play-test-records');
  r.items.forEach((item,i)=>{
   const row=n('div',null,'play-test-row'),test=s.tests[i];row.append(n('strong',tx(item.name)));
   const action=btn(tr('Test','পরীক্ষা'),'absorb-test-'+i,()=>change(g,s,()=>{s.tests[i]={drops:s.drops,absorbed:Math.floor(s.drops*item.rate)};s.selected=null;}));
   row.append(action,n('span',test?num(test.absorbed)+' / '+num(test.drops)+tr(' absorbed (model)',' শোষিত (মডেল)'):tr('Not tested','পরীক্ষা হয়নি'),'play-test-result'));
   const choose=btn(tr('Choose','বেছে নাও'),'absorb-choose-'+i,()=>change(g,s,()=>s.selected=i));choose.disabled=!test;press(choose,s.selected===i);choose.setAttribute('aria-label',tr('Choose ','বেছে নাও ')+tx(item.name));row.append(choose);records.append(row);
  });
  board.append(records);check(g,s,()=>{
   if(s.selected===null||!s.tests.every(t=>t&&t.drops===r.drops))return false;
   const values=s.tests.map(t=>t.absorbed),extreme=r.goal==='most'?Math.max(...values):Math.min(...values);
   return values[s.selected]===extreme;
  });break;
 }
 case 'scalegraph':{
  board.append(target(tr('Key: one picture = ','সূচক: একটি ছবি = ')+num(r.key)+tr(' objects','টি বস্তু')));
  const rows=n('div',null,'play-test-records');
  r.rows.forEach((item,i)=>{
   const row=n('div',null,'play-key-row');
   const pics=tokens(Array(item.count).fill(item.icon),'play-chart-pics');pics.setAttribute('role','img');pics.setAttribute('aria-label',sym(item.icon)+': '+num(item.count)+tr(' pictures','টি ছবি'));
   row.append(n('strong',sym(item.icon)),pics,counter(tr('Total','মোট')+' '+sym(item.icon),s.counts[i],0,18,v=>change(g,s,()=>s.counts[i]+=v),'scaled-'+i));rows.append(row);
  });
  board.append(rows);check(g,s,()=>r.rows.every((x,i)=>s.counts[i]===x.count*r.key));break;
 }
 case 'decimalgrid':{
  const count=10*s.tens+s.ones,grid=n('div',null,'play-decimal-grid');
  grid.setAttribute('role','img');grid.setAttribute('aria-label',num(count)+tr(' shaded cells out of 100','টি রঙিন ঘর ১০০টির মধ্যে'));
  for(let i=0;i<100;i++)grid.append(n('span',null,'play-decimal-cell'+(i<count?' is-filled':'')));
  board.append(target(tr('Show ','দেখাও ')+num(r.hundredths)+'/'+num(100)),grid,n('p',num(count)+'/'+num(100)+' = '+num(0)+'.'+num(s.tens)+num(s.ones),'play-readout'));
  board.append(counter(tr('Full rows (tenths)','পুরো সারি (দশমাংশ)'),s.tens,0,9,v=>change(g,s,()=>s.tens+=v),'decimal-tens'),counter(tr('Separate cells (hundredths)','আলাদা ঘর (শতকাংশ)'),s.ones,0,9,v=>change(g,s,()=>s.ones+=v),'decimal-ones'));
  check(g,s,()=>count===r.hundredths);break;
 }
 case 'budget':{
  const list=n('div',null,'play-budget-list');
  r.items.forEach((item,i)=>{
   const b=btn(null,'budget-'+i,()=>change(g,s,()=>s.selected.includes(i)?s.selected.splice(s.selected.indexOf(i),1):s.selected.push(i)),'play-button play-budget-item');
   press(b,s.selected.includes(i));const text=n('span',null,'play-budget-text');text.append(n('strong',tx(item.name)),n('small',tx(item.group)));b.append(icon(item.icon),text,n('strong','₹'+num(item.price)));
   list.append(b);
  });
  const total=s.selected.reduce((acc,i)=>acc+r.items[i].price,0);
  board.append(target(tr('Budget: ₹','বাজেট: ₹')+num(r.budget)),n('p',tx(r.goal)),list,readout(tr('Selected items','বাছা জিনিস'),s.selected.length),readout(tr('Total price (₹)','মোট দাম (₹)'),total),n('p',total<=r.budget?tr('Money remaining: ₹','বাকি টাকা: ₹')+num(r.budget-total):tr('Over budget by ₹','বাজেটের বেশি ₹')+num(total-r.budget),'play-readout'));
  check(g,s,()=>s.selected.length===r.count&&total<=r.budget&&r.required.every(c=>s.selected.some(i=>r.items[i].type===c)));break;
 }

 case 'map':{
  const dirs={N:['North','উত্তর','↑',0,-1],S:['South','দক্ষিণ','↓',0,1],W:['West','পশ্চিম','←',-1,0],E:['East','পূর্ব','→',1,0]};
  const end=[...r.start];r.steps.forEach(d=>{end[0]+=dirs[d][3];end[1]+=dirs[d][4];});
  const grid=n('div',null,'play-map-grid');grid.setAttribute('role','img');grid.setAttribute('aria-label',tr('Explorer at row ','অভিযাত্রী সারি ')+num(s.pos[1]+1)+tr(', column ',', স্তম্ভ ')+num(s.pos[0]+1)+tr('. Pond at row ', '। পুকুর সারি ')+num(end[1]+1)+tr(', column ',', স্তম্ভ ')+num(end[0]+1));
  for(let y=0;y<4;y++)for(let x=0;x<4;x++){const c=n('div',null,'play-map-cell');if(x===end[0]&&y===end[1])c.append(icon('pond'));if(x===s.pos[0]&&y===s.pos[1])c.append(icon('explorer'));grid.append(c);}
  const actions=n('div',null,'play-card-row');['N','W','S','E'].forEach(d=>{const a=dirs[d],b=btn(a[2]+' '+tr(a[0],a[1]),'move-'+d,()=>{const x=s.pos[0]+a[3],y=s.pos[1]+a[4];if(x<0||x>3||y<0||y>3){say(g,s,'boundary');return;}change(g,s,()=>{s.pos=[x,y];s.steps.push(d);});});b.disabled=s.steps.length>=12;actions.append(b);});
  const u=btn(tr('Undo step','শেষ ধাপ ফিরিয়ে নাও'),'undo',()=>change(g,s,()=>{const d=dirs[s.steps.pop()];s.pos=[s.pos[0]-d[3],s.pos[1]-d[4]];}));u.disabled=!s.steps.length;
  board.append(target(r.steps.map(x=>tr(dirs[x][0],dirs[x][1])).join(' → ')),grid,actions,n('p',tr('Steps: ','ধাপ: ')+(s.steps.map(d=>tr(dirs[d][0],dirs[d][1])).join(' → ')||'—'),'play-readout'),u);check(g,s,()=>s.steps.length===r.steps.length&&r.steps.every((v,i)=>v===s.steps[i]));break;
 }
 }
 showFeedback(g,s);
}
function render(){
 const key=zone.contains(document.activeElement)?document.activeElement.dataset.control:null;
 title.textContent=tr('Play','খেলো');
 intro.textContent=tr('Choose a game.','খেলা বেছে নাও।');
 methods.textContent=tr('See • Move • Think • Talk','দেখো • সরাও • ভাবো • বলো');
 // A locale with partial game content must not imply all games are translated.
 // EN/BN ship complete; future locale descriptors may mark play UI ready.
 const id=lang(),usesFallback=id!=='en'&&(!completeLocale(data,id)||!locales.locales[id].playUiReady);
 fallbackNote.hidden=!usesFallback;
 fallbackNote.textContent=locales.ui(id,'play.fallback.note','Some play activities or controls may appear in English until translations are ready.');
 fallbackNote.lang=locales.locales[id].messages?.['play.fallback.note']?id:'en';
 filters.replaceChildren();filters.setAttribute('aria-label',tr('Filter games by class','শ্রেণি অনুযায়ী খেলা বেছে নাও'));
 ['all',1,2,3,4].forEach(g=>{const b=btn(g==='all'?tr('All classes','সব শ্রেণি'):tr('Class ','শ্রেণি ')+num(g),'grade-'+g,()=>{filter=g;if(active&&!data.games.some(x=>x.id===active&&(g==='all'||x.grade===g)))active=null;render();},'play-button play-grade');press(b,g===filter);filters.append(b);});
 listing.replaceChildren();const shown=managedGame?[managedGame]:data.games.filter(g=>filter==='all'||g.grade===filter);
 shown.forEach(g=>{const b=btn(null,'game-'+g.id,()=>{active=g.id;render();panel.scrollIntoView({block:'nearest'});},'play-game-card');b.append(icon(g.icon),n('span',tx(g.title),'play-game-title'),n('span',tr('Class ','শ্রেণি ')+num(g.grade),'play-game-grade'),n('span',tx(g.skill),'play-game-skill'));press(b,g.id===active);listing.append(b);});
 const g=shown.find(x=>x.id===active);panel.hidden=!g;if(g)draw(g,state(g));focusKey(key,panel.hidden?filters.querySelector('[aria-pressed=true]'):board.querySelector('button:not(:disabled)'));
}
window.SmritiGameSession={
 ready:()=>Boolean(data),
 open:(id,round,key)=>{if(!data)return false;const source=data.games.find(g=>g.id===id);if(!source)return false;if(managedKey===key&&managedGame)return true;managedGame={...source,rounds:[round]};managedKey=key;managedState=fresh(managedGame,0);active=id;zone.classList.add('smriti-managed-play');render();return true;},
 close:()=>{if(!managedGame)return;managedGame=null;managedState=null;managedKey=null;active=null;zone.classList.remove('smriti-managed-play');if(data)render();}
};
fetch(new URL('play-data.json',new URL('.',location.href))).then(r=>{if(!r.ok)throw Error('Play data unavailable');return r.json();}).then(d=>{
 if(d.schema!==1||!Array.isArray(d.games)||!d.symbols)throw Error('Invalid play data');data=d;render();window.dispatchEvent(new Event('smriti-games-ready'));
 new MutationObserver(render).observe(root,{attributes:true,attributeFilter:['data-education-language']});
}).catch(()=>{const fail=()=>{title.textContent=tr('Play & Explore','খেলতে খেলতে শেখো');intro.textContent=tr('Local play activities could not be opened. Try refreshing.','স্থানীয় খেলাগুলি খোলা যায়নি। পাতাটি আবার খোলার চেষ্টা করো।');};fail();new MutationObserver(fail).observe(root,{attributes:true,attributeFilter:['data-education-language']});});
})();
