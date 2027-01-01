(() => {
'use strict';
const root=document.querySelector('[data-education-root]');
if(!root||document.body.dataset.siteApp!=='smriti')return;
const $=id=>document.getElementById(id), n=(t,text,cl)=>{const e=document.createElement(t);if(text!=null)e.textContent=text;if(cl)e.className=cl;return e;};
const L=(en,bn)=>root.dataset.educationLanguage==='bn'?bn:en;
const txt=x=>x[root.dataset.educationLanguage==='bn'?1:0];
const num=x=>new Intl.NumberFormat(root.dataset.educationLanguage==='bn'?'bn-IN':'en-IN',{useGrouping:false}).format(x);
const ns='http://www.w3.org/2000/svg';
function el(t,a={},text){const e=document.createElementNS(ns,t);for(const [k,v] of Object.entries(a))e.setAttribute(k,v);if(text!=null)e.textContent=text;return e;}
const paint={green:'#4cb8a0',blue:'#6caee3',pink:'#e8a2be',yellow:'#efbc4e',ink:'#24505b',paper:'#fdfdf6',leaf:'#81be73'};
const circle=(cx,cy,r,col=paint.yellow)=>el('circle',{cx,cy,r,fill:col,stroke:paint.ink,'stroke-width':2});
const rect=(x,y,w,h,col=paint.blue,rx=4)=>el('rect',{x,y,width:w,height:h,rx,fill:col,stroke:paint.ink,'stroke-width':2});
const line=(x1,y1,x2,y2,col=paint.ink)=>el('line',{x1,y1,x2,y2,stroke:col,'stroke-width':3,'stroke-linecap':'round'});
const path=(d,fill='none',stroke=paint.ink)=>el('path',{d,fill,stroke,'stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'});
const label=(x,y,v,size=15)=>el('text',{x,y,'font-size':size,fill:paint.ink,'text-anchor':'middle','font-weight':'700','font-family':'inherit'},v);
function group(s,x,y,scale=1){const g=el('g',{transform:'translate('+x+' '+y+') scale('+scale+')'});s.append(g);return g;}
function draw(s,id){
 const [key,param='']=id.split(':');const vals=param.split(',');
 switch(key){
 case 'book':s.append(path('M7 17 Q29 10 48 23 Q67 10 89 17 V65 Q65 58 48 73 Q25 58 7 65 Z',paint.blue),line(48,23,48,73),line(17,32,35,35),line(60,35,79,30));break;
 case 'bag':s.append(path('M35 26 V14 Q48 3 61 14 V26', 'none'),rect(22,22,52,53,paint.pink,10),rect(31,50,34,17,paint.yellow,4),line(32,29,64,29));break;
 case 'cat':s.append(path('M24 37 L21 11 L41 25 Q48 21 55 25 L75 11 L72 37 Q82 66 48 71 Q14 66 24 37 Z',paint.yellow),circle(37,43,3,paint.ink),circle(60,43,3,paint.ink),path('M42 52 H54 L48 58 Z',paint.pink),line(24,52,12,49),line(24,60,12,62),line(72,52,84,49),line(72,60,84,62));break;
 case 'sun':s.append(circle(48,43,22,paint.yellow));for(let i=0;i<8;i++){let a=i*Math.PI/4;s.append(line(48+29*Math.cos(a),43+29*Math.sin(a),48+36*Math.cos(a),43+36*Math.sin(a)));}break;
 case 'ball':s.append(circle(48,43,28,paint.blue),path('M21 41 Q48 15 75 44 M24 55 Q48 38 72 57'));break;
 case 'wash':s.append(path('M13 23 H62 V30 H50 V41 H40 V30 H13 Z',paint.blue),rect(15,15,20,8,paint.blue),path('M42 43 Q34 56 42 59 Q50 56 42 43 Z',paint.blue),path('M13 67 Q34 47 47 65 Q65 48 84 67 L77 74 H20 Z',paint.pink),circle(60,49,5,paint.paper),circle(74,41,4,paint.paper));break;
 case 'circle':s.append(circle(48,43,28));break;
 case 'square':s.append(rect(20,15,56,56,paint.blue));break;
 case 'triangle':s.append(path('M48 12 L82 73 H14 Z',paint.pink));break;
 case 'pattern': vals.forEach((v,i)=>{const g=group(s,i*23,33,.22);if(v==='?'){g.append(label(48,52,'?',48));}else draw(g,v);});break;
 case 'dots':case 'array':{
 const all=Number(param);if(key==='dots'&&all>4){for(let i=0;i<all;i++){const cols=Math.min(4,all-i+ i%4);s.append(circle(48+((i%4)-(cols-1)/2)*20,31+Math.floor(i/4)*23,7,paint.green));}break;}const rows=key==='array'?Number(vals[0]):1,count=key==='array'?Number(vals[1]):all;
 const cols=count,dx=cols>4?14:22,dy=20;for(let i=0;i<rows;i++)for(let j=0;j<cols;j++)s.append(circle(48+(j-(cols-1)/2)*dx,43+(i-(rows-1)/2)*dy,7,paint.green));break;}
 case 'tree':s.append(rect(44,40,8,29,'#b78458',2),circle(48,25,20,paint.leaf),circle(34,31,13,paint.leaf),circle(62,31,13,paint.leaf));
 s.append(circle(param==='beside'?78:48,param==='above'?6:param==='under'?78:65,7,paint.pink));break;
 case 'rain':s.append(path('M17 38 Q9 19 28 19 Q36 3 52 14 Q69 9 75 24 Q92 27 81 40 Z',paint.blue));[25,45,65].forEach(x=>s.append(line(x,48,x-6,65,paint.blue)));break;
 case 'umbrella':s.append(path('M10 43 Q12 9 48 8 Q84 9 86 43 Q76 34 66 43 Q57 34 48 43 Q38 34 28 43 Q19 34 10 43 Z',paint.pink),path('M48 44 V68 Q48 78 58 77 Q67 76 67 68'),line(48,8,48,4));break;
 case 'hat':s.append(path('M20 51 Q15 19 48 19 Q76 19 77 51 Z',paint.yellow),path('M12 50 H84 Q86 64 71 64 H24 Q10 62 12 50 Z',paint.pink));break;
 case 'mirror':{s.append(line(48,6,48,80));const x=param==='right'?53:7;[[0,0],[1,0],[0,1],[0,2]].forEach(([a,b])=>s.append(rect(x+(param==='right'?1-a:a)*16,18+b*17,14,14,paint.pink,2)));break;}
 case 'plants':case 'leaves':{
 const amounts=key==='plants'?vals.map(Number):[Number(param)];
 amounts.forEach((a,i)=>{const g=group(s,amounts.length===1?20:i*48,12,.62);g.append(line(42,64,42,9),rect(24,63,36,16,'#c28a54',1));for(let j=0;j<a;j++){const y=18+j*10;g.append(el('ellipse',{cx:j%2?56:28,cy:y,rx:12,ry:6,fill:paint.leaf,stroke:paint.ink,'stroke-width':2,transform:'rotate('+(j%2?-25:25)+' '+(j%2?56:28)+' '+y+')'}));}if(amounts.length===2)g.append(label(42,97,L(i?'B':'A',i?'খ':'ক'),20));});break;}
 case 'plant-stage':{
 s.append(rect(8,57,80,22,'#bf8858',5),line(8,57,88,57));
 if(param==='seed'||param==='root')s.append(el('ellipse',{cx:48,cy:65,rx:8,ry:5,fill:paint.yellow,stroke:paint.ink,'stroke-width':2}));
 if(param==='root')s.append(path('M48 67 Q54 71 57 76 M48 63 Q47 54 48 48','none'));
 if(param==='sprout'||param==='flower'){s.append(line(48,66,48,param==='flower'?22:38,paint.ink),path('M48 45 Q24 28 27 45 Q34 55 48 45 Z',paint.leaf),path('M48 38 Q72 22 70 40 Q62 48 48 38 Z',paint.leaf));}
 if(param==='flower'){for(let i=0;i<5;i++){const a=i*2*Math.PI/5;s.append(circle(48+9*Math.cos(a),18+9*Math.sin(a),6,paint.pink));}s.append(circle(48,18,6,paint.yellow));}
 break;}
 case 'plant-sequence': vals.forEach((v,i)=>{const g=group(s,i*24,32,.22);if(v==='?')g.append(label(48,52,'?',58));else draw(g,'plant-stage:'+v);});break;
 case 'pictograph':for(let i=0;i<Number(param);i++)s.append(rect(8+i*21,30,17,24,paint.blue,2));break;
 case 'number':s.append(label(48,57,num(Number(param)),40));break;
 case 'seed':s.append(path('M44 69 Q9 49 8 12 Q37 21 48 53 Q59 15 88 12 Q86 49 53 69 Z',paint.yellow),circle(48,66,9,paint.green),path('M48 68 L22 25 M48 68 L73 25'));break;
 case 'stone':s.append(path('M10 52 L27 23 63 17 84 43 75 71 25 73 Z','#a7abb1'));break;
 case 'glass':s.append(path('M23 12 H73 L65 76 H31 Z','#b9e5ef'),line(28,43,68,43,paint.blue));break;
 case 'grid':{const col='ABC'.indexOf(param[0]);const row=Number(param[1])-1;for(let a=0;a<3;a++){s.append(label(29+a*22,13,'ABC'[a],12),label(9,33+a*22,num(a+1),12));for(let b=0;b<3;b++)s.append(rect(19+b*22,17+a*22,20,20,a===row&&b===col?paint.green:paint.paper,2));}break;}
 case 'bars':case 'compare':{const sizes=vals.map(Number);s.append(line(12,75,87,75));sizes.forEach((v,i)=>{s.append(rect(22+i*36,68-v*9,24,v*9, i?paint.green:paint.blue,2),label(34+i*36,81,L(i?'B':'A',i?'খ':'ক'),12),label(34+i*36,62-v*9,num(v),14));});break;}
 case 'trophy':s.append(path('M32 13 H68 V37 Q68 49 50 52 Q32 49 32 37 Z',paint.yellow),path('M32 20 H18 Q15 44 34 44 M68 20 H81 Q85 44 66 44'),line(50,52,50,72),line(34,73,66,73));break;
 case 'equal':s.append(line(19,35,77,35),line(19,55,77,55));break;
 case 'fraction':for(let i=0;i<Number(vals[1]);i++)s.append(rect(10+(i%4)*20,14+Math.floor(i/4)*20,17,17,i<Number(vals[0])?paint.green:paint.paper,2));break;
 case 'vapour':s.append(path('M22 67 Q13 55 25 45 Q36 34 25 21 M48 67 Q39 55 51 45 Q62 34 51 21 M71 67 Q62 55 74 45 Q85 34 74 21', 'none','#589ab6'));break;
 case 'cloud':s.append(path('M17 38 Q9 19 28 19 Q36 3 52 14 Q69 9 75 24 Q92 27 81 40 Z',paint.blue));[24,45,66].forEach(x=>s.append(path('M'+x+' 48 Q'+(x-8)+' 60 '+x+' 66 Q'+(x+8)+' 61 '+x+' 48 Z',paint.blue)));break;
 case 'sand':s.append(path('M10 66 Q30 35 49 48 Q70 25 86 66 Z',paint.yellow));[30,43,67].forEach((x,i)=>s.append(circle(x,57-i*2,2,paint.ink)));break;
 case 'colour':s.append(rect(18,15,60,56,param==='red'?'#d96162':'#6dbb87'));break;
 case 'stop':s.append(path('M30 10 H66 L86 30 V56 L66 76 H30 L10 56 V30 Z','#db5d66'),el('text',{x:48,y:48,'font-size':16,'text-anchor':'middle',fill:'#fff','font-weight':'bold'},L('STOP','থামো')));break;
 case 'world':s.append(circle(48,43,33,paint.blue),path('M25 25 L44 15 57 26 44 40 67 52 56 69 35 55 25 39 Z',paint.leaf));break;
 case 'creative':s.append(path('M18 68 L64 12 80 25 32 78 14 80 Z',paint.yellow),path('M62 13 L78 26 M18 68 L32 78'),circle(25,21,10,paint.pink),rect(70,55,16,17,paint.blue,2));break;
 case 'play':s.append(rect(19,17,58,52,paint.green,10),circle(35,33,5,paint.paper),circle(61,33,5,paint.paper),circle(48,43,5,paint.paper),circle(35,56,5,paint.paper),circle(61,56,5,paint.paper));break;
 case 'explore':s.append(circle(40,34,22,paint.blue),line(55,51,80,74),circle(40,34,12,paint.paper));break;
 default:s.append(rect(19,17,58,52,paint.blue),label(48,51,'?',30));
 }
}
function art(id){const s=el('svg',{viewBox:'0 0 96 88','aria-hidden':'true',focusable:'false',class:'kids-art'});draw(s,id);return s;}
function arrowIcon(kind){const s=el('svg',{viewBox:'0 0 24 24','aria-hidden':'true',focusable:'false',class:'kids-action-icon'});const p=kind==='undo'?'M9 5L3 11l6 6M3 11h10a7 7 0 0 1 7 7':kind==='prev'?'M15 5l-7 7 7 7':'M9 5l7 7-7 7';s.append(el('path',{d:p,fill:'none',stroke:'currentColor','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'}));return s;}
const subNames={language:['Words','ভাষা','book'],mathematics:['Numbers','গণিত','array:2,3'],world:['Our world','আমাদের জগৎ','world'],creative:['Create','সৃষ্টি','creative']};
const modes=[['learn','Learn','শেখো','book'],['play','Play','খেলো','play'],['explore','Explore','খুঁজে দেখো','explore']];
const state={adult:false,mode:'learn',grade:0,subject:null,chosen:null,grid:new Set(),hist:[0,0,0],feedback:null};
const stageNav=$('education-stages'), library=$('education-resources'), search=$('education-search'), status=$('education-status'), play=$('smriti-play-zone');
const lessonSection=library.closest('section'), blueprint=$('education-blueprint').closest('section'),scope=root.querySelector('.education-scope'),intro=root.querySelector('.home-intro');
let resources=[],challenges=[],games=[],ready=false,openedKey=null,locked=false,autoTimer=null;
const modeNav=n('div',null,'kids-modes');modeNav.setAttribute('role','group');
const subNav=n('div',null,'kids-subjects');subNav.setAttribute('role','group');
const quick=n('section',null,'kids-quick');quick.id='kids-quick';
const parentArea=n('details',null,'kids-grownups'),parentSummary=n('summary'),libraryToggle=n('button',null,'education-chip');libraryToggle.type='button';parentArea.append(parentSummary,libraryToggle);
const gradeStrip=n('div',null,'kids-current-grade'),gradeLabel=n('strong'),backGrade=iconButton('prev','Change class',()=>{location.hash='';});gradeStrip.append(backGrade,gradeLabel);gradeStrip.hidden=true;
const sessionBar=n('section',null,'kids-session-bar'),sessionSkill=n('h2',null,'kids-session-skill'),sessionStatus=n('p',null,'kids-session-status'),retryLater=n('button',null,'kids-retry');retryLater.type='button';retryLater.hidden=true;sessionStatus.setAttribute('role','status');
const progress=n('details',null,'kids-progress'),progressTitle=n('summary'),progressRows=n('div',null,'kids-progress-rows');progress.append(progressTitle,progressRows);sessionBar.append(sessionSkill,sessionStatus,retryLater,progress);sessionBar.hidden=true;
const guide=[...root.children].find(x=>x.tagName==='P'&&x.querySelector('a[href="learning-pathways.html"]'));
stageNav.before(modeNav);stageNav.after(gradeStrip,subNav,sessionBar,quick,play);quick.hidden=true;subNav.hidden=true;modeNav.hidden=true;
function iconButton(kind,aria,fn){const b=n('button',null,'kids-icon-button');b.type='button';b.append(arrowIcon(kind));b.title=aria;b.setAttribute('aria-label',aria);b.addEventListener('click',fn);return b;}
function resetQuick(){state.chosen=null;state.grid.clear();state.hist=[0,0,0];state.feedback=null;}
function changeMode(mode){if(!state.adult)return;if(state.mode!==mode){state.mode=mode;resetQuick();}if(mode==='play'&&state.grade)setPlayGrade();renderNav();}
function setPlayGrade(){const btn=play.querySelector('[data-control="grade-'+state.grade+'"]');if(btn&&btn.getAttribute('aria-pressed')!=='true')btn.click();}
function selectSubject(s){state.subject=s;resetQuick();renderNav();}
function refreshText(){
 root.classList.add('kids-ready'); root.dataset.kidsMode=state.mode;
 const para=intro.querySelector('p:not(.home-kicker)');if(para)para.textContent=L('Pick a class. Let’s play!','শ্রেণি বেছে নাও। খেলতে শেখো!');
 intro.querySelector('.home-kicker').textContent=L('Classes 1–4','শ্রেণি ১–৪');if(!state.adult&&para)para.textContent=L('Choose your class','তোমার শ্রেণি বেছে নাও');
 root.querySelector('.education-language-label')?.replaceChildren(L('Language','ভাষা'));
 root.querySelector('.library-search label')?.replaceChildren(L('Find a lesson','পাঠ খোঁজো'));search.placeholder=L('Search','খোঁজো');
 parentSummary.textContent=L('Grown-ups','বড়দের জন্য');libraryToggle.textContent=state.adult?L('Back to practice','অনুশীলনে ফিরো'):L('Open lesson library','পাঠাগার খোলো');retryLater.textContent=L('Retry later','পরে আবার');progressTitle.textContent=L('My progress','আমার অগ্রগতি');
 lessonSection.querySelector('h2').textContent=L('Lessons','পাঠ');
 lessonSection.querySelector('.education-note').textContent='';
 for(const b of root.querySelectorAll('.education-check')){b.textContent=L('Submit','জমা দাও');}
 for(const d of library.querySelectorAll('.kids-detail summary'))d.textContent=d.closest('.kids-why')?L('Why?','কেন?'):L('Read more','আরও পড়ো');
 for(const d of library.querySelectorAll('.kids-step-label')){const item=d.closest('.education-resource');d.textContent=num(Number(item.dataset.kidsStep||0)+1)+' / '+num(item.querySelectorAll('.education-quiz').length);}
}
function renderNav(){
 const oldFocus=document.activeElement,modeFocus=oldFocus?.dataset.kidsModeButton,subFocus=oldFocus?.dataset.subject;
 refreshText();
 modeNav.setAttribute('aria-label',L('Choose an activity','কাজ বেছে নাও'));subNav.setAttribute('aria-label',L('Choose a subject','বিষয় বেছে নাও'));
 modeNav.replaceChildren();for(const [id,en,bn,icon] of modes){const b=n('button',null,'kids-mode');b.type='button';b.dataset.kidsModeButton=id;b.setAttribute('aria-pressed',String(state.mode===id));b.append(art(icon),n('span',L(en,bn)));b.addEventListener('click',()=>changeMode(id));modeNav.append(b);}
 for(const a of stageNav.querySelectorAll('a')){const id=a.hash.slice(1);const grade=Number(id.replace('class-',''));if(!grade){a.hidden=true;continue;}a.classList.add('kids-grade');a.replaceChildren(art(['book','array:2,3','world','creative'][grade-1]),n('strong',L('Class ','শ্রেণি ')+num(grade)));if(state.grade===grade)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');}
 modeNav.hidden=!state.adult;subNav.replaceChildren();subNav.hidden=!state.adult||!state.grade||state.mode==='play';
 root.classList.toggle('kids-session-view',!state.adult);
 const practicing=!state.adult&&state.grade>0;root.classList.toggle('kids-practicing',practicing);gradeStrip.hidden=!practicing;stageNav.hidden=practicing;gradeLabel.textContent=L('Class ','শ্রেণি ')+num(state.grade);backGrade.title=L('Change class','শ্রেণি বদলাও');backGrade.setAttribute('aria-label',backGrade.title);
 if(!state.adult){lessonSection.hidden=true;search.closest('.library-search').hidden=true;renderPractice();return;}
 search.closest('.library-search').hidden=false;sessionBar.hidden=true;window.SmritiGameSession?.close();openedKey=null;
 for(const [id,[en,bn,icon]] of Object.entries(subNames)){const b=n('button',null,'kids-subject');b.type='button';b.dataset.subject=id;b.setAttribute('aria-pressed',String(state.subject===id));b.append(art(icon),n('span',L(en,bn)));b.addEventListener('click',()=>selectSubject(id));subNav.append(b);}
 const searching=Boolean(search.value.trim());lessonSection.hidden=state.mode!=='learn'||(!state.subject&&!searching);
 library.dataset.kidsSubject=searching?'all':state.subject||'all';play.hidden=state.mode!=='play';quick.hidden=state.mode==='play'||!state.grade||!state.subject||searching;
 if(state.mode==='play'&&state.grade)setPlayGrade();
 if(!quick.hidden)renderChallenge();
 if(modeFocus)modeNav.querySelector('[data-kids-mode-button="'+modeFocus+'"]')?.focus({preventScroll:true});else if(subFocus)subNav.querySelector('[data-subject="'+subFocus+'"]')?.focus({preventScroll:true});
}
function challengeFeedback(c){const out=$('kids-result');if(!out)return;out.dataset.correct=state.feedback===true?'true':state.feedback===false?'false':'';out.textContent=state.feedback===true?L('Great! ','দারুণ! ')+txt(c.why):state.feedback===false?L('Try again','আবার চেষ্টা করো'):'';}
function renderHistogram(c){
 quick.replaceChildren();quick.append(n('p',L('Draw the histogram','হিস্টোগ্রাম আঁকো'),'kids-question'));
 const values=n('div',null,'kids-hist-values');values.setAttribute('role','group');values.setAttribute('aria-label',L('Reading minutes','পড়ার মিনিট'));values.append(n('strong',L('Reading minutes','পড়ার মিনিট')));c.values.forEach(v=>values.append(n('span',num(v))));quick.append(values,n('p',L('Count','বারসংখ্যা'),'kids-hist-y-label'));
 const graph=n('div',null,'kids-histogram'),axis=n('div',null,'kids-hist-axis'),columns=n('div',null,'kids-hist-columns');axis.setAttribute('aria-hidden','true');for(let h=5;h>=1;h--)axis.append(n('span',num(h)));
 const rangeText=i=>num(i*10)+'–'+num(i*10+9);const refresh=()=>{for(const b of columns.querySelectorAll('button[data-height]')){const col=Number(b.dataset.bin),h=Number(b.dataset.height);b.setAttribute('aria-pressed',String(h<=state.hist[col]));}for(const x of columns.querySelectorAll('[data-bin-value]'))x.textContent=num(state.hist[Number(x.dataset.binValue)]);};
 for(let i=0;i<3;i++){const column=n('div',null,'kids-hist-column'),bar=n('div',null,'kids-hist-bar');bar.setAttribute('role','group');bar.setAttribute('aria-label',rangeText(i)+L(' minutes',' মিনিট'));for(let h=5;h>=1;h--){const b=n('button',null,'kids-hist-cell');b.type='button';b.dataset.bin=i;b.dataset.height=h;b.setAttribute('aria-label',rangeText(i)+L(' minutes, height ',' মিনিট, উচ্চতা ')+num(h));b.addEventListener('click',()=>{state.hist[i]=state.hist[i]===h?0:h;state.feedback=null;refresh();challengeFeedback(c);});bar.append(b);}const range=n('strong',rangeText(i),'kids-hist-range'),readout=n('span',num(state.hist[i]),'kids-hist-count');readout.dataset.binValue=i;readout.setAttribute('aria-label',L('Frequency','বারসংখ্যা'));column.append(bar,range,readout);columns.append(column);}
 graph.append(axis,columns);quick.append(graph,n('p',L('Minutes','মিনিট'),'kids-hist-x-label'));
 const ctr=n('div',null,'kids-quick-controls'),submit=n('button',L('Submit','জমা দাও'),'kids-submit');submit.type='button';submit.addEventListener('click',()=>{if(locked)return;state.feedback=c.counts.every((v,i)=>v===state.hist[i]);challengeFeedback(c);recordResult(state.feedback);});const restart=iconButton('undo',L('Reset','আবার শুরু করো'),()=>{resetQuick();renderHistogram(c);quick.querySelector('.kids-icon-button')?.focus({preventScroll:true});});ctr.append(submit,restart);const result=n('p',null,'kids-result');result.id='kids-result';result.setAttribute('role','status');quick.append(ctr,result);refresh();challengeFeedback(c);
}
function renderChallenge(){
 const c=state.adult?challenges.find(x=>x.g===state.grade&&x.s===state.subject):currentSession()?.current?.quick;if(!c)return;
 if(c.format==='histogram'){renderHistogram(c);return;}

 quick.replaceChildren();const title=n('h2',L('Quick play','ছোট খেলা'),'kids-quick-heading');quick.append(title,n('p',txt(c.q),'kids-question'));
 if(c.scene){const s=n('div',null,'kids-scene');const descriptions={'pattern:circle,square,circle,?':['Circle, square, circle, blank','বৃত্ত, বর্গ, বৃত্ত, খালি ঘর'],'mirror:left':['Shape on the left of a vertical mirror line','আয়নার রেখার বাম দিকে আকার'],'rain':['Rain cloud','বৃষ্টির মেঘ'],'plants:2,4':['Plant A has two leaves, plant B has four leaves','ক গাছে দুটি পাতা, খ গাছে চারটি পাতা'],'pictograph:4':['Four squares','চারটি বর্গ'],'bars:3,5':['Bar A: 3, bar B: 5','ক স্তম্ভ: ৩, খ স্তম্ভ: ৫'],'vapour':['Water vapour rising','জলীয় বাষ্প উপরে উঠছে']};s.setAttribute('role','img');s.setAttribute('aria-label',c.scene.startsWith('plant-sequence:')?c.scene.split(':')[1].split(',').map(v=>txt(plantLabels[v]||['blank','খালি'])).join(', '):c.scene.startsWith('pictograph:')?L(c.scene.split(':')[1]+' squares','বর্গ '+num(Number(c.scene.split(':')[1]))+'টি'):txt(descriptions[c.scene]||c.q));s.append(art(c.scene));if(c.scene.startsWith('plant-sequence:'))s.classList.add('kids-wide-scene');quick.append(s);}
 const counting=c.g===1&&c.s==='mathematics',fractions=c.g===4&&c.s==='mathematics',coords=c.g===3&&c.s==='creative';
 const grid=n('div',null,'kids-choice-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label',txt(c.q));
 if(counting||fractions||coords){
  grid.classList.add('kids-touch-grid');const count=coords?9:fractions?12:10;
  if(coords)grid.classList.add('kids-coordinates');if(fractions)grid.classList.add('kids-fraction-grid');
  for(let i=0;i<count;i++){
   const b=n('button',null,'kids-tap');b.type='button';b.dataset.cell=i;
   const selected=coords?state.chosen===i:state.grid.has(i);b.setAttribute('aria-pressed',String(selected));
   const aria=coords?('ABC'[i%3]+num(Math.floor(i/3)+1)):L('Square ','ঘর ')+num(i+1);
   b.setAttribute('aria-label',aria);b.append(coords?n('span',aria):art(counting?'circle':'square'));b.addEventListener('click',()=>{if(coords){state.chosen=i;}else if(state.grid.has(i)){state.grid.delete(i);}else state.grid.add(i);state.feedback=null;b.setAttribute('aria-pressed',String(coords?state.chosen===i:state.grid.has(i)));if(coords)for(const other of grid.children)other.setAttribute('aria-pressed',String(other===b));challengeFeedback(c);});grid.append(b);
  }
 }else{
  const visualOnly=(c.g<=2&&!(c.g===2&&c.s==='world'))||(c.g===3&&c.s==='world');
  c.opts.forEach((option,i)=>{const b=n('button',null,'kids-option');b.type='button';b.dataset.option=i;b.setAttribute('aria-label',txt(option));b.setAttribute('aria-pressed',String(state.chosen===i));b.append(art(option[2]),n('span',txt(option),visualOnly?'kids-visually-hidden':''));b.addEventListener('click',()=>{state.chosen=i;state.feedback=null;for(const other of grid.children)other.setAttribute('aria-pressed',String(other===b));challengeFeedback(c);});grid.append(b);});
 }
 const ctr=n('div',null,'kids-quick-controls'),submit=n('button',L('Submit','জমা দাও'),'kids-submit');submit.type='button';submit.addEventListener('click',()=>{if(!state.adult&&locked)return;
 if((!counting&&!fractions&&state.chosen===null)||(counting||fractions)&&state.grid.size===0){const out=$('kids-result');out.textContent=L('Choose first','আগে বেছে নাও');return;}
 state.feedback=counting?state.grid.size===(c.target||5):fractions?state.grid.size===(c.target||3):coords?state.chosen===(c.target??4):state.chosen===c.a;challengeFeedback(c);if(!state.adult)recordResult(state.feedback);});
 const restart=iconButton('undo',L('Reset','আবার শুরু করো'),()=>{resetQuick();renderChallenge();quick.querySelector('.kids-icon-button')?.focus({preventScroll:true});});ctr.append(submit,restart);
 const result=n('p',null,'kids-result');result.id='kids-result';result.setAttribute('role','status');result.tabIndex=-1;quick.append(grid,ctr,result);challengeFeedback(c);
 if(state.adult&&state.mode==='explore'){const actions={language:['Draw a picture and tell a story.','একটি ছবি এঁকে গল্প বলো।'],mathematics:['Draw groups on paper. Count and compare.','কাগজে দল এঁকে গোনো আর তুলনা করো।'],world:['Look around. Draw what you notice.','চারপাশে দেখে যা খেয়াল করো তা আঁকো।'],creative:['Use paper to make a shape or pattern.','কাগজে আকার বা নকশা বানাও।']};const h=n('details',null,'kids-detail');h.append(n('summary',L('Away from screen','পর্দার বাইরে')),n('p',txt(actions[state.subject])));quick.append(h);}
}
function decorateLesson(item,r){
 if(item.dataset.kidsEnhanced)return;item.dataset.kidsEnhanced='1';item.dataset.kidsSubject=r.subject;
 const sum=item.querySelector('summary');sum.prepend(art(subNames[r.subject]?.[2]||'book'));
 const model=item.querySelector('.education-model');const qs=[...model.querySelectorAll('.education-quiz')];
 const full=n('details',null,'kids-detail');full.append(n('summary',L('Read more','আরও পড়ো')));
 [...model.children].filter(e=>!e.classList.contains('education-quiz')).forEach(e=>full.append(e));model.append(full);
 if(!qs.length)return;
 for(const q of qs){const out=q.querySelector('.education-feedback');const compact=n('p',null,'kids-compact-feedback');compact.setAttribute('role','status');const why=n('details',null,'kids-detail kids-why');why.hidden=true;why.append(n('summary',L('Why?','কেন?')));out.removeAttribute('role');out.removeAttribute('aria-live');out.before(compact,why);why.append(out);const show=()=>{const v=out.dataset.correct;compact.textContent=!out.textContent?'':v==='true'?L('Great!','দারুণ!'):v==='false'?L('Try again','আবার চেষ্টা করো'):L('Choose first','আগে বেছে নাও');compact.dataset.correct=v||'';why.hidden=!v;if(!v)why.open=false;};new MutationObserver(show).observe(out,{childList:true,attributes:true,attributeFilter:['data-correct']});}
 const bar=n('div',null,'kids-steps'),label=n('span',null,'kids-step-label');let step=0;
 const setStep=()=>{item.dataset.kidsStep=step;label.textContent=num(step+1)+' / '+num(qs.length);qs.forEach((q,i)=>q.hidden=i!==step);prev.disabled=step===0;next.disabled=step===qs.length-1;prev.title=L('Previous','আগের প্রশ্ন');prev.setAttribute('aria-label',prev.title);next.title=L('Next','পরের প্রশ্ন');next.setAttribute('aria-label',next.title);};
 const prev=iconButton('prev',L('Previous','আগের প্রশ্ন'),()=>{step--;setStep();});
 const next=iconButton('next',L('Next','পরের প্রশ্ন'),()=>{step++;setStep();});
 bar.append(prev,label,next);model.insertBefore(bar,model.firstChild);setStep();
}
// Local, mixed practice: no class ranking, timer, account or network tracking.
const SAVE='smriti-mixed-practice-v1';
let saved={stats:{},sessions:{}};
try{const data=JSON.parse(localStorage.getItem(SAVE)||'null');if(data&&data.stats&&data.sessions)saved=data;}catch(_){}
function persist(){try{localStorage.setItem(SAVE,JSON.stringify(saved));}catch(_){}}
function currentSession(){return state.grade?(saved.sessions[state.grade]??=( {deck:[],deferred:[],current:null,attempts:0,sequence:0,last:null,lastRounds:{}} )):null;}
function shuffle(a){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const rand=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
function stretchRound(r,variant){
 if(variant==='clock-halves'){ r.hour=rand(1,12);r.minute=rand(0,1)*30;if(r.hour===12&&r.minute===0)r.hour=1;r.minuteStep=30; }
 if(variant==='clock-elapsed'){const startHour=rand(1,12),startMinute=rand(0,11)*5,elapsed=rand(1,12)*5,t=(startHour%12)*60+startMinute+elapsed;r.hour=Math.floor(t/60)%12||12;r.minute=t%60;r.elapsed={hour:startHour,minute:startMinute,minutes:elapsed};}
 if(variant==='chart-small'){r.series=r.series.map(x=>({...x,count:rand(1,5)}));}
 return r;
}
function extraGameEntries(grade){return grade===2?[{type:'game',id:'clock-builder',variant:'clock-halves'}]:grade===3?[{type:'game',id:'chart-builder',variant:'chart-small'}]:grade===4?[{type:'game',id:'clock-builder',variant:'clock-elapsed'}]:[];}
function localRound(game){
 const r=JSON.parse(JSON.stringify(game.rounds[rand(0,game.rounds.length-1)]));
 switch(game.kind){
 case 'count':r.target=rand(2,12);break;
 case 'sort':r.items=shuffle(['circle','square','triangle',...Array.from({length:3},()=>['circle','square','triangle'][rand(0,2)])]);break;
 case 'pattern':r.cycle=shuffle(['circle','square','triangle']).slice(0,rand(2,3));r.prefix=r.cycle.length*2;r.blanks=3;break;
 case 'story':r.order=shuffle(r.cards.map((_,i)=>i));break;
 case 'place':r.target=rand(11,99);break;
 case 'memory':r.pairs=shuffle(r.pairs);r.memoryOrder=shuffle(r.pairs.flatMap(id=>[{id,word:true},{id,word:false}]));break;
 case 'market':r.items=r.items.map(x=>({...x,price:rand(2,15)}));break;
 case 'clock':r.hour=rand(1,12);r.minute=rand(0,11)*5;if(r.hour===12&&r.minute===0)r.minute=5;break;
 case 'array':r.rows=rand(2,5);r.cols=rand(2,5);break;
 case 'fraction':r.denominator=rand(2,8);r.numerator=rand(1,r.denominator-1);break;
 case 'symmetry':r.left=shuffle(Array.from({length:8},(_,i)=>i)).slice(0,rand(2,7));break;
 case 'map':{
  let x=rand(0,3),y=rand(0,3);r.start=[x,y];r.steps=[];const seen=new Set([x+','+y]);const dirs=[['N',0,-1],['S',0,1],['E',1,0],['W',-1,0]];
  for(let i=0;i<4;i++){const options=dirs.filter(([_,dx,dy])=>x+dx>=0&&x+dx<4&&y+dy>=0&&y+dy<4&&!seen.has((x+dx)+','+(y+dy)));if(!options.length)break;const [d,dx,dy]=options[rand(0,options.length-1)];r.steps.push(d);x+=dx;y+=dy;seen.add(x+','+y);}break;
 }
 case 'letters':r.items=shuffle(r.items);break;
 case 'length':r.target=rand(2,9);break;
 case 'sentence':r.order=shuffle(r.order);break;
 case 'waste':r.items=shuffle(r.items);break;
 case 'balance':r.fixed=Array.from({length:2},()=>[1,2,5,10][rand(0,3)]);break;
 case 'shadow':r.start=rand(0,2);r.target=rand(0,1)?'longest':'shortest';break;
 case 'chart':r.series=r.series.map(item=>({...item,count:rand(1,7)}));break;
 case 'tiling':r.rows=2*rand(1,2);r.cols=rand(2,4);break;
 case 'numberbond':r.whole=rand(5,10);r.fixed=rand(1,r.whole-1);break;
 case 'wordbuild':{
  const a=shuffle(r.starts.map((_,i)=>i)),b=shuffle(r.ends.map((_,i)=>i));r.starts=a.map(i=>r.starts[i]);r.ends=b.map(i=>r.ends[i]);r.answer=[a.indexOf(r.answer[0]),b.indexOf(r.answer[1])];break;}
 case 'share':r.groups=rand(2,4);r.total=r.groups*rand(2,4);break;
 case 'pictureplan':r.items=shuffle(r.items);break;
 case 'absorb':r.drops=2*rand(1,4);r.goal=rand(0,1)?'most':'least';r.items=shuffle(r.items);break;
 case 'scalegraph':r.key=rand(2,4);r.rows=r.rows.map(x=>({...x,count:rand(2,Math.floor(18/r.key))}));break;
 case 'decimalgrid':r.hundredths=rand(11,89);break;
 case 'budget':r.items=shuffle(r.items);break;
 }
 return r;
}
const plantLabels={seed:['Seed','বীজ'],root:['Root emerging','শিকড় বেরোচ্ছে'],sprout:['Seedling','চারা'],flower:['Flowering plant','ফুল-সহ গাছ']};
function generatedVisual(id){
 if(id==='more-dots'){const counts=shuffle(Array.from({length:8},(_,i)=>i+1)).slice(0,3);const most=rand(0,1)===1,target=most?Math.max(...counts):Math.min(...counts);return {g:1,s:id,q:most?['Most dots?','সবচেয়ে বেশি?']:['Fewest dots?','সবচেয়ে কম?'],opts:counts.map(v=>[v+' dots',new Intl.NumberFormat('bn-IN').format(v)+'টি বিন্দু','dots:'+v]),a:counts.indexOf(target),why:['Count and compare.','গুনে তুলনা করো।']};}
 if(id==='plant-sequence'){const stages=['seed','root','sprout','flower'],missing=rand(0,3),answer=stages[missing],scene=[...stages];scene[missing]='?';const opts=shuffle(stages).slice(0,3);if(!opts.includes(answer))opts[0]=answer;const choices=shuffle(opts);return {g:2,s:id,q:['Fill the gap','খালি জায়গাটি পূরণ করো'],scene:'plant-sequence:'+scene.join(','),opts:choices.map(v=>[...plantLabels[v],'plant-stage:'+v]),a:choices.indexOf(answer),why:['Seed, root, seedling, flower.','বীজ, শিকড়, চারা, ফুল।']};}
 if(id==='histogram'){const counts=[rand(1,4),rand(1,4),rand(1,4)],values=shuffle(counts.flatMap((count,i)=>Array.from({length:count},()=>rand(i*10,i*10+9))));return {g:4,s:id,format:'histogram',counts,values,q:['Draw the histogram','হিস্টোগ্রাম আঁকো'],why:['Each bar counts readings in its range.','প্রতি স্তম্ভ ওই সময়সীমায় কতটি তথ্য আছে তা দেখায়।']};}
 throw Error('Unknown visual challenge');
}
function extraVisualEntries(grade){const id={1:'more-dots',2:'plant-sequence',4:'histogram'}[grade];return id?[{type:'visual',id}]:[];}
const skillNames={'more-dots':['Compare quantities','সংখ্যা তুলনা'],'plant-sequence':['Plant growth','গাছের বৃদ্ধি'],histogram:['Histogram','হিস্টোগ্রাম'],count:['Counting','গোনা'],sort:['Shapes','আকার'],pattern:['Patterns','নকশা'],story:['Stories','গল্প'],place:['Place value','স্থানীয় মান'],memory:['Word pairs','শব্দজোড়া'],market:['Money','টাকা'],clock:['Clock','ঘড়ি'],array:['Rows','সারি'],fraction:['Fractions','ভগ্নাংশ'],symmetry:['Mirror','প্রতিবিম্ব'],map:['Routes','পথ'],letters:['Letters','বর্ণ'],length:['Length','দৈর্ঘ্য'],sentence:['Sentences','বাক্য'],waste:['Materials','উপকরণ'],balance:['Balance','ভারসাম্য'],shadow:['Shadows','ছায়া'],chart:['Bar chart','স্তম্ভচিত্র'],tiling:['Tiling','টালি'],numberbond:['Number bonds','সংখ্যার অংশ'],wordbuild:['Word building','শব্দ গঠন'],share:['Sharing','ভাগ'],pictureplan:['Position','অবস্থান'],absorb:['Absorption','শোষণ'],scalegraph:['Pictograph','চিত্রলিপি'],decimalgrid:['Decimals','দশমিক'],budget:['Budget','বাজেট'],'quick-language':['Reading','পাঠ'],'quick-mathematics':['Number practice','সংখ্যা অনুশীলন'],'quick-world':['Our world','আমাদের জগৎ'],'quick-creative':['Create','সৃষ্টি']};
function localizedQuick(c){
 c=JSON.parse(JSON.stringify(c));
 if(c.g===1&&c.s==='mathematics'){c.target=rand(3,8);c.q=['Make '+c.target,'বানাও '+new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(c.target)];c.why=['That is '+c.target+'.','এটাই ঠিক সংখ্যা।'];}
 if(c.g===4&&c.s==='mathematics'){const divisor=[2,3,4][rand(0,2)];c.target=12/divisor;c.q=['Shade 1/'+divisor+' of 12','১২-এর ১/'+new Intl.NumberFormat('bn-IN').format(divisor)+' রং করো'];c.why=['12 ÷ '+divisor+' = '+c.target,'১২ ÷ '+new Intl.NumberFormat('bn-IN').format(divisor)+' = '+new Intl.NumberFormat('bn-IN').format(c.target)];}
 if(c.g===3&&c.s==='creative'){c.target=rand(0,8);const pos='ABC'[c.target%3]+(Math.floor(c.target/3)+1);c.q=['Find '+pos,pos+' খুঁজে নাও'];c.why=['You found '+pos,pos+' পেয়ে গেছ।'];}
 if(c.g===3&&c.s==='mathematics'){const key=rand(2,4),count=rand(2,4),total=key*count;c.q=['Each square = '+key+'. Total?','প্রতি বর্গ = '+new Intl.NumberFormat('bn-IN').format(key)+'। মোট?'];c.scene='pictograph:'+count;c.opts=[total,total+key,total-1].map(v=>[String(v),new Intl.NumberFormat('bn-IN').format(v),'number:'+v]);c.a=0;c.why=[count+' × '+key+' = '+total,'গুণ করলে মোট হয় '+new Intl.NumberFormat('bn-IN').format(total)+'।'];}
 const order=shuffle(c.opts.map((_,i)=>i));c.opts=order.map(i=>c.opts[i]);c.a=order.indexOf(c.a);return c;
}
function entrySkill(entry){return entry.type==='game'?games.find(g=>g.id===entry.id)?.kind:entry.type==='visual'?entry.id:'quick-'+entry.id;}
function nextDescriptor(entry,s){
 if(entry.type==='visual'){let quick=generatedVisual(entry.id);const last=s.lastRounds[entry.id];for(let i=0;i<5&&JSON.stringify(quick)===last;i++)quick=generatedVisual(entry.id);s.lastRounds[entry.id]=JSON.stringify(quick);return {type:'quick',id:entry.id,skill:entry.id,quick};}
 if(entry.type==='game'){const g=games.find(g=>g.id===entry.id);let round=stretchRound(localRound(g),entry.variant);const last=s.lastRounds[entry.id];for(let i=0;i<5&&JSON.stringify(round)===last;i++)round=stretchRound(localRound(g),entry.variant);s.lastRounds[entry.id]=JSON.stringify(round);return {type:'game',id:g.id,skill:g.kind,round};}
 const q=challenges.find(c=>c.g===state.grade&&c.s===entry.id);return {type:'quick',id:entry.id,skill:'quick-'+entry.id,quick:localizedQuick(q)};
}
function beginNext(){
 const s=currentSession();if(!s)return;
 let d=null;
 const due=s.deferred.findIndex(x=>x.readyAt<=s.sequence&&x.challenge.skill!==s.last);
 if(due>=0)d=s.deferred.splice(due,1)[0].challenge;
 if(!d){if(!s.deck.length){s.deck=shuffle([...games.filter(x=>x.grade===state.grade).map(x=>({type:'game',id:x.id})),...extraGameEntries(state.grade),...extraVisualEntries(state.grade),...challenges.filter(x=>x.g===state.grade).map(x=>({type:'quick',id:x.s}))]);}
  let idx=s.deck.findIndex(x=>entrySkill(x)!==s.last);if(idx<0)idx=0;
  d=nextDescriptor(s.deck.splice(idx,1)[0],s);
 }
 s.sequence++;s.current={...d,key:'g'+state.grade+'-'+s.sequence};s.attempts=0;s.last=d.skill;locked=false;quick.inert=false;play.inert=false;resetQuick();sessionStatus.textContent='';openedKey=null;persist();renderPractice();
}
function progressView(){
 const records=saved.stats[state.grade]||{};progressRows.replaceChildren();
 const legend=n('div',null,'kids-progress-legend');legend.append(n('span',L('Skill','দক্ষতা')));for(const x of [L('Correct challenges','সঠিক চ্যালেঞ্জ'),L('Incorrect attempts','ভুল চেষ্টা'),L('Deferred','পরে')])legend.append(n('span',x));progressRows.append(legend);
 for(const [skill,counts] of Object.entries(records)){const r=n('div',null,'kids-progress-row');r.append(n('strong',txt(skillNames[skill]||[skill,skill])));for(const [key,label] of [['correct',L('Correct challenges','সঠিক চ্যালেঞ্জ')],['incorrect',L('Incorrect attempts','ভুল চেষ্টা')],['deferred',L('Deferred','পরে')]]){const c=n('span',num(counts[key]||0));c.dataset.count=key;c.setAttribute('aria-label',label+': '+num(counts[key]||0));c.title=label;r.append(c);}progressRows.append(r);}
 if(!Object.keys(records).length)progressRows.append(n('p',L('Play to begin.','খেলে শুরু করো।')));
}
function stopTimer(){if(autoTimer)clearTimeout(autoTimer);autoTimer=null;locked=false;quick.inert=false;play.inert=false;sessionStatus.textContent='';openedKey=null;window.SmritiGameSession?.close();}
function recordResult(correct){
 const s=currentSession();if(!s?.current||state.adult||locked)return;
 const record=(saved.stats[state.grade]??={})[s.current.skill]??=((saved.stats[state.grade])[s.current.skill]={correct:0,incorrect:0,deferred:0});
 if(correct){record.correct++;locked=true;quick.inert=true;play.inert=true;const grade=state.grade;const key=s.current.key;s.current=null;s.attempts=0;persist();sessionStatus.textContent=L('Great!','দারুণ!');retryLater.hidden=true;progressView();
  autoTimer=setTimeout(()=>{autoTimer=null;if(!state.adult&&state.grade===grade){locked=false;beginNext();}},850);
 }else{record.incorrect++;s.attempts++;persist();retryLater.hidden=s.attempts<3;sessionStatus.textContent=L('Try again','আবার চেষ্টা করো');progressView();}
}
retryLater.addEventListener('click',()=>{const s=currentSession();if(!s?.current||s.attempts<3||state.adult||locked)return;const record=saved.stats[state.grade][s.current.skill];record.deferred++;s.deferred.push({challenge:s.current,readyAt:s.sequence+3});s.current=null;s.attempts=0;persist();beginNext();});
function renderPractice(){
 if(!state.grade){sessionBar.hidden=true;quick.hidden=true;play.hidden=true;window.SmritiGameSession?.close();return;}
 sessionBar.hidden=false;const s=currentSession();progressView();
 if(locked)return;
 if(!s.current){beginNext();return;}
 const d=s.current;retryLater.hidden=s.attempts<3;sessionSkill.textContent=txt(skillNames[d.skill]||[d.skill,d.skill]);sessionBar.dataset.challenge=d.key;sessionBar.dataset.skill=d.skill;
 if(d.type==='quick'){window.SmritiGameSession?.close();play.hidden=true;quick.hidden=false;state.subject=d.id;if(openedKey!==d.key){resetQuick();openedKey=d.key;}renderChallenge();}
 else{quick.hidden=true;play.hidden=false;if(openedKey!==d.key&&window.SmritiGameSession?.open(d.id,d.round,d.key))openedKey=d.key;}
}
window.addEventListener('smriti-game-result',e=>{if(!state.adult&&currentSession()?.current?.key===e.detail.key)recordResult(e.detail.correct);});
window.addEventListener('smriti-games-ready',()=>{if(ready&&!state.adult)renderPractice();});
libraryToggle.addEventListener('click',()=>{stopTimer();state.adult=!state.adult;state.mode='learn';state.subject=null;if(state.adult){quick.hidden=true;parentArea.open=false;}else if(resources.some(r=>r.id===currentHash())){location.hash=state.grade?'class-'+state.grade:'';}renderNav();});
function currentHash(){try{return decodeURIComponent(location.hash.slice(1));}catch{return '';}}
function route(){
 const h=currentHash(),r=resources.find(x=>x.id===h),g=/^class-([1-4])$/.exec(h);
 if(r){state.adult=true;state.grade=Number(r.stage.split('-')[1]);state.subject=r.subject;state.mode='learn';resetQuick();stopTimer();}
 else if(g){const v=Number(g[1]);if(state.grade!==v){stopTimer();state.grade=v;state.subject=null;resetQuick();parentArea.open=false;progress.open=false;window.scrollTo(0,0);}}
 else{state.grade=0;state.subject=null;stopTimer();window.scrollTo(0,0);}
 renderNav();
}
search.addEventListener('input',()=>{if(state.adult){state.mode='learn';renderNav();}});
window.addEventListener('hashchange',()=>{if(ready)route();});
new MutationObserver(()=>{if(ready){for(const i of library.querySelectorAll('.kids-steps')){const prev=i.firstElementChild,next=i.lastElementChild;prev.title=L('Previous','আগের প্রশ্ন');prev.setAttribute('aria-label',prev.title);next.title=L('Next','পরের প্রশ্ন');next.setAttribute('aria-label',next.title);}renderNav();}}).observe(root,{attributes:true,attributeFilter:['data-education-language']});
Promise.all([fetch('resources.json').then(r=>{if(!r.ok)throw Error('resources');return r.json()}),fetch('kids-activities.json').then(r=>{if(!r.ok)throw Error('activities');return r.json()}),fetch('play-data.json').then(r=>{if(!r.ok)throw Error('games');return r.json()})]).then(([d,q,g])=>{
 resources=d.resources;challenges=q;games=g.games;
 const init=()=>{if(!library.querySelector('.education-resource'))return false;root.append(parentArea);parentArea.append(scope,blueprint);if(guide)parentArea.append(guide);modeNav.hidden=false;for(const r of resources){const i=$(r.id);if(i)decorateLesson(i,r);}ready=true;route();return true;};
 if(!init()){const ob=new MutationObserver(()=>{if(init())ob.disconnect();});ob.observe(library,{childList:true});}
}).catch(()=>{/* original reader remains available */});
})();
