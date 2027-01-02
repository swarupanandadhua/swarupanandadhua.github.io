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
 case 'cluster':{
  const amount=Number(vals[0]),layout=vals[1],positions=layout==='loose'?[[18,23],[74,56],[43,13],[29,70],[81,22],[55,40],[12,49]]:[[22,30],[48,30],[74,30],[22,57],[48,57],[74,57],[48,76]];
  positions.slice(0,amount).forEach(([x,y])=>s.append(circle(x,y,7,paint.green)));break;}
 case 'fish':s.append(path('M14 44 Q37 11 70 39 L88 25 V61 L70 49 Q37 76 14 44 Z',paint.blue),circle(27,40,3,paint.ink),path('M44 40 Q53 53 40 55'));break;
 case 'bird':s.append(path('M12 55 Q31 31 52 40 Q50 14 70 17 Q83 18 82 33 L94 38 82 42 Q78 72 49 67 L14 73 23 61 Z',paint.yellow),circle(73,30,3,paint.ink),path('M40 48 Q63 40 58 59 L43 61 Z',paint.blue),line(51,67,47,77),line(60,67,63,77));break;
 case 'rabbit':s.append(el('ellipse',{cx:60,cy:55,rx:24,ry:19,fill:paint.paper,stroke:paint.ink,'stroke-width':2}),circle(34,46,17,paint.paper),el('ellipse',{cx:27,cy:22,rx:8,ry:19,fill:paint.pink,stroke:paint.ink,'stroke-width':2,transform:'rotate(-18 27 22)'}),el('ellipse',{cx:43,cy:21,rx:8,ry:19,fill:paint.pink,stroke:paint.ink,'stroke-width':2,transform:'rotate(18 43 21)'}),circle(28,43,3,paint.ink),circle(83,51,9,paint.paper),path('M22 51 L17 48 M18 53 H10'));break;
 case 'pond':s.append(el('ellipse',{cx:48,cy:49,rx:43,ry:25,fill:paint.blue,stroke:paint.ink,'stroke-width':2}),path('M15 44 Q26 37 37 44 T60 44 M31 58 Q43 51 55 58 T79 58'),path('M12 27 L16 9 M19 26 L26 11 M77 30 L80 13 M84 30 L91 17','none',paint.leaf));break;
 case 'nest':s.append(path('M5 69 Q48 63 91 69 L89 78 H7 Z','#b78458'),path('M12 45 Q48 81 84 45 Q81 71 48 73 Q15 71 12 45 Z','#b78458'),el('ellipse',{cx:34,cy:44,rx:10,ry:15,fill:paint.paper,stroke:paint.ink,'stroke-width':2}),el('ellipse',{cx:59,cy:44,rx:10,ry:15,fill:paint.paper,stroke:paint.ink,'stroke-width':2}),path('M12 48 Q48 59 84 48 M17 57 Q48 68 79 57','none'));break;
 case 'burrow':s.append(path('M6 71 Q20 15 48 17 Q76 15 90 71 Z','#b78458'),path('M28 71 V54 Q28 34 48 34 Q68 34 68 54 V71 Z',paint.ink),line(5,73,91,73,paint.leaf),path('M15 68 L11 56 M19 68 L24 58 M81 68 L87 56','none',paint.leaf));break;
 case 'water-scale':{
  const level=Number(param),bottom=75,step=12;
  const top=bottom-level*step;s.append(rect(22,top,40,level*step,'#6caee3',0),path('M18 9 V78 Q18 81 22 81 H62 Q66 81 66 78 V9','none'));
  for(let i=0;i<=5;i++){const y=bottom-i*step;s.append(line(54,y,66,y),label(80,y+4,num(i*100),10));}
  s.append(label(80,8,'mL',9));break;}
 case 'fence-grid':{
  const w=Number(vals[0]),h=Number(vals[1]),step=Math.min(8,54/h),x=43-w*step/2,y=43-h*step/2;
  s.append(rect(x,y,w*step,h*step,paint.leaf,0));
  for(let i=1;i<w;i++)s.append(el('line',{x1:x+i*step,y1:y,x2:x+i*step,y2:y+h*step,stroke:paint.paper,'stroke-width':1}));
  for(let j=1;j<h;j++)s.append(el('line',{x1:x,y1:y+j*step,x2:x+w*step,y2:y+j*step,stroke:paint.paper,'stroke-width':1}));
  s.append(el('rect',{x,y,width:w*step,height:h*step,fill:'none',stroke:paint.ink,'stroke-width':3}),label(43,y-5,num(w)+' m',12),label(84,47,num(h)+' m',12));break;}
 case 'outline-match':{
  const shape=vals[0],fill=vals[1]==='dark'?paint.ink:paint.yellow;
  if(shape==='kite'){s.append(path('M48 9 L80 37 L48 64 L16 37 Z',fill),path('M48 64 Q36 72 49 78 Q62 83 70 75','none'));}
  if(shape==='spoon')s.append(path('M34 27 Q34 4 48 4 Q62 4 62 27 Q62 38 53 42 V78 Q48 84 43 78 V42 Q34 38 34 27 Z',fill));
  if(shape==='key'){s.append(path('M19 13 H44 L57 26 V43 L48 52 V75 H39 V64 H30 V52 L17 43 V26 Z M28 29 A8 8 0 1 0 44 29 A8 8 0 1 0 28 29 Z',fill));s.lastChild.setAttribute('fill-rule','evenodd');}
  break;}
 case 'tally':{
  const count=Number(param),full=Math.floor(count/5),tail=count%5;
  for(let g=0;g<full+(tail>0?1:0);g++){
   const x=8+g*29,n=g<full?4:tail;
   for(let k=0;k<n;k++)s.append(line(x+k*5,22,x+k*5,62));
   if(g<full)s.append(line(x-1,61,x+17,24,paint.green));
  }
  break;}
 case 'grain':s.append(line(48,76,48,10),...Array.from({length:4},(_,i)=>path('M48 '+(19+i*12)+' Q'+(15+i*2)+' '+(7+i*12)+' '+(22+i*2)+' '+(24+i*12)+' Q36 '+(35+i*12)+' 48 '+(24+i*12)+' Z',paint.yellow)),...Array.from({length:4},(_,i)=>path('M48 '+(19+i*12)+' Q'+(81-i*2)+' '+(7+i*12)+' '+(74-i*2)+' '+(24+i*12)+' Q60 '+(35+i*12)+' 48 '+(24+i*12)+' Z',paint.yellow)));break;
 case 'leaf':s.append(path('M13 67 Q13 12 81 8 Q83 69 24 74 Z',paint.leaf),line(18,72,70,17),path('M25 59 L21 38 M36 49 L58 51 M48 37 L43 25','none'));break;
 case 'mouse':s.append(path('M70 53 Q93 53 89 73 Q82 86 74 76','none'),el('ellipse',{cx:53,cy:51,rx:25,ry:18,fill:'#b5bac2',stroke:paint.ink,'stroke-width':2}),path('M34 34 Q8 26 9 43 Q8 54 34 58 Z','#b5bac2'),circle(27,34,9,paint.pink),circle(17,43,2,paint.ink),circle(10,49,2,paint.ink));break;
 case 'owl':s.append(path('M24 30 L20 9 L39 23 Q48 19 57 23 L76 9 72 30 Q87 56 66 76 H30 Q9 56 24 30 Z','#bb9967'),circle(36,42,12,paint.paper),circle(60,42,12,paint.paper),circle(36,42,5,paint.ink),circle(60,42,5,paint.ink),path('M43 49 H53 L48 57 Z',paint.yellow),path('M36 65 Q48 73 60 65','none'));break;
 case 'caterpillar':{
  for(let i=0;i<6;i++){const x=13+i*12,y=53-(i%2)*7;s.append(circle(x,y,10,paint.leaf));if(i<5)s.append(line(x,y+8,x-3,y+14));}
  s.append(circle(76,42,11,paint.green),circle(80,39,2,paint.ink),line(74,32,69,23),line(81,32,86,23));break;}
 case 'grass':s.append(path('M10 75 Q22 36 19 14 Q42 42 44 75 Q54 35 67 9 Q60 51 64 75 Q78 49 88 35 L85 75 Z',paint.leaf));break;
 case 'grasshopper':s.append(path('M24 38 Q47 23 73 34 L86 46 Q60 56 25 51 Z',paint.leaf),circle(24,40,11,paint.green),circle(19,37,3,paint.ink),path('M18 31 L11 17 M27 31 L32 13 M53 43 L38 64 L71 76 M61 43 L75 64 L87 62 M37 50 L32 67','none'));break;
 case 'frog':s.append(path('M15 63 Q6 47 31 38 Q33 23 40 27 H56 Q63 23 65 38 Q90 47 81 63 Q71 73 48 69 Q25 73 15 63 Z',paint.green),circle(35,34,9,paint.leaf),circle(61,34,9,paint.leaf),circle(35,34,3,paint.ink),circle(61,34,3,paint.ink),path('M33 51 Q48 60 63 51 M15 61 L7 73 H28 M81 61 L89 73 H68','none'));break;
 case 'food-chain':{
  vals.forEach((v,i)=>{if(v==='?')s.append(label(i*34+15,48,'?',30));else draw(group(s,i*34,30,.31),v);});
  for(const x of [28,62])s.append(path('M'+x+' 43 H'+(x+6)+' L'+(x+3)+' 40 M'+(x+6)+' 43 L'+(x+3)+' 46','none'));break;}
 case 'angle':{
  const angle=Number(param),rad=angle*Math.PI/180,cx=46,cy=66,r=33,x=cx+r*Math.cos(rad),y=cy-r*Math.sin(rad),ax=cx+14*Math.cos(rad),ay=cy-14*Math.sin(rad);
  s.append(line(cx,cy,85,cy),line(cx,cy,x,y),path('M'+(cx+14)+' '+cy+' A14 14 0 0 0 '+ax+' '+ay,'none',paint.green),circle(cx,cy,2,paint.ink));
  break;}

 case 'bell':s.append(path('M24 57 Q28 46 29 32 Q29 15 48 15 Q67 15 67 32 Q68 46 72 57 Z',paint.yellow),circle(48,63,6,paint.ink),line(44,10,52,10));break;
 case 'rose':s.append(line(48,76,48,33,paint.leaf),path('M48 63 Q25 37 20 53 Q23 71 48 63 Z',paint.leaf),circle(48,28,17,paint.pink),path('M40 26 Q55 13 58 30 Q48 45 40 26'));break;
 case 'eye':s.append(path('M9 43 Q48 11 87 43 Q48 75 9 43 Z',paint.paper),circle(48,43,15,paint.blue),circle(48,43,6,paint.ink));break;
 case 'ear':s.append(path('M30 55 Q8 21 38 10 Q66 2 76 27 Q83 48 61 57 Q55 78 42 78 Q31 77 32 63 Z',paint.pink),path('M37 44 Q22 21 45 20 Q64 20 60 37 Q55 44 46 44 Q47 59 39 63','none'));break;
 case 'nose':s.append(path('M44 9 Q44 28 31 48 L24 58 Q34 70 48 62 Q62 70 72 58 L59 48 Q46 28 49 9',paint.pink),path('M31 57 Q38 52 45 57 M51 57 Q58 52 65 57','none'));break;
 case 'turn-arrow':{
  const deg=Number(param);const a=el('g',{transform:'rotate('+deg+' 48 44)'});
  a.append(path('M48 6 L72 32 H60 V75 H36 V32 H24 Z',paint.blue));s.append(a);break;}
 case 'thermometer':{
  const temp=Number(param),y=72-temp*1.15;
  s.append(rect(33,12,15,60,paint.paper,7),rect(38,y,5,72-y,'#e8a2be',2),circle(40.5,72,11,paint.pink));
  for(let i=0;i<=50;i+=10){const yy=72-i*1.15;s.append(line(48,yy,58,yy),label(74,yy+3,num(i),10));}
  s.append(label(74,7,'°C',9));break;}
 case 'table-grid':{
  const values=vals.map(Number),xs=[45,77],ys=[39,66];
  s.append(rect(29,25,64,54,paint.paper,0),line(61,25,61,79),line(29,52,93,52));
  const a=group(s,33,0,.25),b=group(s,65,0,.25);draw(a,'sun');draw(b,'rain');
  const c=group(s,3,26,.23),d=group(s,3,53,.23);draw(c,'book');draw(d,'ball');
  for(let i=0;i<2;i++)for(let j=0;j<2;j++)s.append(label(xs[j],ys[i]+4,num(values[i*2+j]),16));break;}

 case 'vocab-apple':s.append(path('M48 23 Q18 7 13 38 Q8 63 25 76 Q39 86 48 75 Q57 86 72 76 Q89 63 83 38 Q78 7 48 23 Z','#e97874'),path('M48 22 Q45 9 53 5'),path('M48 15 Q62 -1 76 10 Q66 25 48 15 Z',paint.leaf));break;
 case 'vocab-banana':s.append(path('M14 21 Q26 54 63 53 Q78 51 83 36 L88 44 Q85 70 59 77 Q22 87 9 29 Z',paint.yellow),path('M18 30 Q30 66 61 63 Q76 62 82 49','none'),path('M9 29 L6 17 L14 13 L18 24 Z','#b78458'));break;
 case 'vocab-mango':s.append(path('M55 16 Q27 3 12 31 Q-1 59 29 76 Q59 90 78 66 Q96 44 75 35 Q65 27 55 16 Z',paint.yellow),path('M55 16 Q66 6 71 5'),path('M61 13 Q77 1 89 12 Q79 23 61 13 Z',paint.leaf));break;
 case 'vocab-orange':s.append(circle(48,46,31,'#ef9d43'),path('M47 15 Q49 10 52 8'),path('M52 13 Q70 1 84 15 Q71 25 52 13 Z',paint.leaf));[[30,31],[45,36],[65,38],[39,59],[62,65]].forEach(([x,y])=>s.append(circle(x,y,1.7,'#d98528')));break;
 case 'vocab-grapes':s.append(path('M48 14 Q48 5 57 5 M49 13 Q29 1 20 15 Q34 24 49 13 Z',paint.leaf));[[35,25],[58,25],[23,40],[46,42],[70,41],[35,57],[59,58],[47,73]].forEach(([x,y])=>s.append(circle(x,y,12,'#a68bc9')));break;
 case 'vocab-watermelon':s.append(path('M9 32 A39 39 0 0 0 87 32 Z',paint.leaf),path('M15 33 A33 33 0 0 0 81 33 Z',paint.pink));[[26,41],[46,43],[65,41],[36,56],[56,56]].forEach(([x,y])=>s.append(el('ellipse',{cx:x,cy:y,rx:2,ry:4,fill:paint.ink})));break;
 case 'vocab-rose':s.append(line(48,77,48,34,paint.leaf),path('M48 65 Q25 40 18 57 Q21 72 48 65 Z',paint.leaf),path('M25 28 Q16 11 34 10 Q48 -1 61 10 Q80 9 78 30 Q74 52 48 55 Q22 51 25 28 Z','#e97874'),path('M33 29 Q39 10 58 17 Q72 31 52 39 Q38 44 33 29 Q44 23 54 28','none'));break;
 case 'vocab-sunflower':s.append(line(48,77,48,40,paint.leaf),path('M48 64 Q27 43 20 55 Q23 72 48 64 Z',paint.leaf));for(let i=0;i<10;i++){const a=i*Math.PI/5;s.append(el('ellipse',{cx:48+22*Math.cos(a),cy:32+22*Math.sin(a),rx:12,ry:7,transform:'rotate('+i*36+' '+(48+22*Math.cos(a))+' '+(32+22*Math.sin(a))+')',fill:paint.yellow,stroke:paint.ink,'stroke-width':1.6}));}s.append(circle(48,32,16,'#9b704b'));break;
 case 'vocab-lotus':s.append(path('M4 68 Q45 54 92 68 Q85 83 48 79 Q11 83 4 68 Z',paint.leaf),path('M48 64 Q2 47 12 26 Q35 31 48 64 Z',paint.pink),path('M48 64 Q94 47 84 26 Q61 31 48 64 Z',paint.pink),path('M48 64 Q21 28 48 7 Q75 28 48 64 Z','#e978a4'),path('M48 64 Q19 55 26 37 Q42 41 48 64 Z','#f3c9da'),path('M48 64 Q77 55 70 37 Q54 41 48 64 Z','#f3c9da'));break;
 case 'vocab-hibiscus':s.append(line(45,77,48,44,paint.leaf),path('M46 64 Q23 46 16 60 Q27 74 46 64 Z',paint.leaf));for(let i=0;i<5;i++){const a=i*2*Math.PI/5;s.append(el('ellipse',{cx:48+14*Math.cos(a),cy:36+14*Math.sin(a),rx:21,ry:14,transform:'rotate('+i*72+' '+(48+14*Math.cos(a))+' '+(36+14*Math.sin(a))+')',fill:'#e97874',stroke:paint.ink,'stroke-width':1.5}));}s.append(path('M48 36 Q57 18 78 9','none','#edb54f'),circle(78,9,5,paint.yellow));break;
 case 'vocab-marigold':s.append(line(48,76,48,47,paint.leaf),path('M48 64 Q28 48 20 60 Q25 74 48 64 Z',paint.leaf));for(let i=0;i<12;i++){const a=i*Math.PI/6;s.append(circle(48+20*Math.cos(a),32+20*Math.sin(a),11,'#f1a943'));}s.append(circle(48,32,17,paint.yellow));for(let i=0;i<6;i++){const a=i*Math.PI/3;s.append(path('M48 32 Q'+(48+14*Math.cos(a))+' '+(32+14*Math.sin(a))+' '+(48+10*Math.cos(a+.3))+' '+(32+10*Math.sin(a+.3)),'none','#c67e27'));}break;
 case 'vocab-carrot':s.append(path('M22 26 Q47 15 68 31 L43 79 Q36 85 33 75 Z','#f1a05d'),path('M44 22 Q15 7 27 1 Q42 4 46 20 Q52 -4 63 4 Q67 12 51 25 Z',paint.leaf),path('M31 40 L47 46 M35 56 L46 60','none'));break;
 case 'vocab-eggplant':s.append(path('M52 20 Q28 20 16 44 Q7 70 31 81 Q57 91 72 62 Q82 40 60 20 Z','#a68bc9'),path('M35 27 L47 14 L53 5 L59 12 L57 19 L70 31 L55 28 L48 37 L44 27 Z',paint.leaf));break;
 case 'vocab-peas':s.append(path('M9 24 Q40 9 86 29 Q89 62 60 73 Q22 68 9 24 Z',paint.leaf),path('M9 24 Q35 51 86 29','none'));[[28,43],[44,49],[60,48],[74,40]].forEach(([x,y])=>s.append(circle(x,y,8,paint.green)));break;
 case 'vocab-cauliflower':s.append(path('M48 80 Q9 70 10 27 Q31 36 48 66 Q70 38 86 27 Q88 69 48 80 Z',paint.leaf));[[29,30],[48,22],[66,31],[24,47],[46,43],[68,47],[48,61]].forEach(([x,y])=>s.append(circle(x,y,16,paint.paper)));s.append(path('M48 80 Q31 63 15 53 M48 80 Q64 65 81 53','none',paint.leaf));break;
 case 'vocab-cucumber':s.append(path('M13 58 Q11 45 28 29 L63 9 Q78 2 87 16 Q94 29 80 41 L39 72 Q24 83 13 58 Z',paint.leaf),path('M25 52 L72 17 M37 63 L81 30','none','#4b835a'));break;

 case 'vocab-bird':draw(s,'bird');break;
 case 'vocab-cat':draw(s,'cat');break;
 case 'vocab-rabbit':draw(s,'rabbit');break;
 case 'vocab-fish':draw(s,'fish');break;
 case 'vocab-dog':s.append(path('M24 30 Q14 10 8 33 L14 54 Q20 62 28 49 M72 30 Q82 10 88 33 L82 54 Q76 62 68 49','#b78458'),circle(48,46,29,'#dcb482'),circle(36,41,4,paint.ink),circle(60,41,4,paint.ink),el('ellipse',{cx:48,cy:57,rx:18,ry:13,fill:paint.paper,stroke:paint.ink,'stroke-width':2}),path('M42 51 H54 L48 57 Z',paint.ink),path('M48 57 V62 Q40 62 38 58 M48 62 Q56 62 58 58','none'));break;
 case 'vocab-cow':s.append(path('M30 25 Q16 5 11 18 L20 34 M66 25 Q80 5 85 18 L76 34',paint.yellow),path('M27 30 Q9 18 4 33 Q11 47 29 43 M69 30 Q87 18 92 33 Q85 47 67 43',paint.paper),path('M28 24 Q48 14 68 24 L76 57 Q76 79 48 79 Q20 79 20 57 Z',paint.paper),path('M30 28 Q51 21 47 44 Q31 51 27 40 Z',paint.ink),circle(36,44,4,paint.ink),circle(60,44,4,paint.ink),el('ellipse',{cx:48,cy:65,rx:23,ry:12,fill:paint.pink,stroke:paint.ink,'stroke-width':2}),circle(39,65,3,paint.ink),circle(57,65,3,paint.ink));break;
 case 'vocab-elephant':s.append(el('ellipse',{cx:52,cy:48,rx:37,ry:25,fill:'#b4bbc7',stroke:paint.ink,'stroke-width':2}),rect(37,63,10,16,'#b4bbc7',2),rect(68,63,10,16,'#b4bbc7',2),circle(30,36,22,'#b4bbc7'),el('ellipse',{cx:38,cy:37,rx:15,ry:18,fill:paint.pink,stroke:paint.ink,'stroke-width':2}),path('M10 43 Q4 70 18 74 Q33 78 33 65 L24 63 Q25 70 20 67 Q16 63 21 47 Z','#b4bbc7'),circle(17,34,3,paint.ink),path('M81 43 Q95 42 92 57','none'));break;
 case 'vocab-book':draw(s,'book');break;
 case 'vocab-bag':draw(s,'bag');break;
 case 'vocab-umbrella':draw(s,'umbrella');break;
 case 'vocab-bell':draw(s,'bell');break;
 case 'vocab-spoon':draw(s,'outline-match:spoon,colour');break;
 case 'vocab-key':draw(s,'outline-match:key,colour');break;
 case 'vocab-owl':draw(s,'owl');break;
 case 'vocab-duck':s.append(path('M12 53 Q30 36 53 43 Q46 15 64 14 Q82 13 82 34 L94 41 L81 47 Q74 76 42 73 Q15 72 12 53 Z',paint.yellow),path('M81 34 L94 41 L81 47 Z','#f4a54c'),circle(72,28,3,paint.ink),path('M21 58 Q42 38 63 56 Q50 68 26 63 Z',paint.paper),path('M42 74 L39 82 H31 M57 74 L60 82 H68','none'));break;
 case 'vocab-parrot':s.append(path('M26 46 Q16 20 42 11 Q63 3 76 20 Q86 35 72 48 Q67 78 49 70 L28 86 L32 62 Z',paint.leaf),path('M68 19 Q87 17 90 31 Q87 41 75 43 L67 30 Z','#e97874'),circle(65,23,4,paint.ink),path('M34 38 Q62 32 62 53 Q50 73 34 63 Z',paint.green),line(45,70,74,70,'#b78458'));break;
 case 'vocab-peacock':{
  for(let i=0;i<7;i++){const a=(-150+i*20)*Math.PI/180,x=48+34*Math.cos(a),y=61+48*Math.sin(a);s.append(el('ellipse',{cx:x,cy:y,rx:10,ry:18,transform:'rotate('+(-60+i*20)+' '+x+' '+y+')',fill:paint.leaf,stroke:paint.ink,'stroke-width':1.5}),circle(x,y,5,paint.blue));}
  s.append(path('M34 65 Q41 48 49 46 V27 Q45 16 55 15 Q66 15 66 25 L77 29 L66 34 V54 Q69 72 50 78 Q33 77 34 65 Z',paint.blue),circle(61,23,2.5,paint.ink),path('M51 15 L47 5 M56 14 V3 M61 16 L65 7','none'),line(45,77,40,84),line(57,78,61,84));break;}
 case 'vocab-crow':s.append(path('M8 70 L33 47 Q36 27 51 24 Q54 9 70 13 Q85 13 83 30 L95 36 L82 41 Q76 68 53 63 L15 79 Z','#555d68'),path('M33 47 Q52 31 66 47 Q57 61 39 60 Z','#38434c'),circle(74,25,3,paint.paper),line(54,65,51,78),line(64,64,68,77));break;
 case 'vocab-butterfly':s.append(path('M46 40 Q14 3 7 27 Q5 47 36 52 Q1 57 17 76 Q32 89 46 53 M50 40 Q82 3 89 27 Q91 47 60 52 Q95 57 79 76 Q64 89 50 53 Z',paint.pink),path('M48 26 Q41 30 44 66 Q48 74 52 66 Q55 30 48 26 Z',paint.ink),line(46,30,39,15),line(50,30,57,15));break;
 case 'vocab-snail':s.append(path('M7 68 Q14 54 43 57 L62 49 Q63 37 75 38 Q85 38 86 49 L92 66 Q57 79 7 68 Z',paint.leaf),circle(38,43,24,'#b78458'),path('M38 43 Q53 31 49 49 Q37 64 24 48 Q15 31 34 24','none'),line(72,39,68,25),line(80,40,87,26),circle(68,25,2,paint.ink),circle(87,26,2,paint.ink));break;
 case 'vocab-earthworm':s.append(path('M9 66 Q24 31 46 52 T81 28','none','#b78458'),el('path',{d:'M9 66 Q24 31 46 52 T81 28',fill:'none',stroke:'#c49179','stroke-width':13,'stroke-linecap':'round'}),...[[14,56,22,62],[24,45,29,54],[39,47,36,57],[54,57,56,47],[68,51,72,59],[78,39,87,41]].map(v=>line(...v,'#8d6049')));break;

 case 'vocab-read':{
  s.append(circle(48,19,12,paint.yellow),path('M33 35 Q48 27 63 35 L67 72 H29 Z',paint.green),path('M14 40 Q31 36 48 46 Q65 36 82 40 V67 Q64 63 48 74 Q30 63 14 67 Z',paint.paper),line(48,46,48,74),line(22,48,39,51),line(57,51,74,48));break;}
 case 'vocab-run':{
  s.append(circle(60,15,9,paint.yellow),path('M57 26 L47 46 L65 52 L79 73 M47 46 L30 63 L13 64 M54 32 L72 38 L82 26 M54 32 L34 34 L26 47','none'),line(9,31,21,31),line(6,40,17,40));break;}
 case 'vocab-jump':{
  s.append(circle(48,16,9,paint.yellow),path('M48 26 V48 M48 34 L26 17 M48 34 L70 17 M48 48 L28 58 L19 49 M48 48 L68 58 L77 49','none'),path('M38 68 L38 78 M58 68 L58 78','none'),el('ellipse',{cx:48,cy:82,rx:31,ry:3,fill:'#b4bbc7'}));break;}
 case 'vocab-write':{
  s.append(path('M12 16 H70 V77 H12 Z',paint.paper),line(20,28,55,28),line(20,36,49,36),line(20,44,43,44),path('M37 60 L73 20 L85 32 L49 72 L34 76 Z',paint.yellow),path('M73 20 L79 14 L91 26 L85 32 Z',paint.pink),path('M37 60 L49 72 L34 76 Z','#b78458'));break;}
 case 'vocab-swim':{
  s.append(path('M5 57 Q17 48 29 57 T53 57 T77 57 T94 57 M5 70 Q17 61 29 70 T53 70 T77 70 T94 70','none',paint.blue),circle(72,38,11,paint.yellow),path('M16 51 L42 36 L57 47 L70 47 M42 36 L36 17 L49 10 M16 51 L7 43','none'));break;}
 case 'vocab-sleep':{
  s.append(path('M7 26 V76 M89 51 V76 M7 70 H89','none'),rect(8,50,80,20,paint.blue),circle(27,41,11,paint.yellow),path('M36 43 Q56 30 84 43 V58 H36 Z',paint.green),path('M22 41 Q27 44 32 41','none'),label(58,17,'Z',14),label(76,9,'Z',12));break;}

 case 'equivalent-strip':{
  const [a,b]=vals.map(Number),w=84/b;
  for(let i=0;i<b;i++){const x=6+i*w;s.append(el('rect',{x,y:4,width:w,height:22,fill:i<a?paint.green:paint.paper,stroke:paint.ink,'stroke-width':.8}));if(i<a)s.append(el('path',{d:'M'+(x+w*.22)+' 23 L'+(x+w*.78)+' 7',stroke:paint.ink,'stroke-width':.9,fill:'none'}));}
  s.append(label(48,39,num(a)+'/'+num(b),10));break;}
 case 'fraction-bar':{
  const [a,b]=vals.map(Number),w=80/b;s.append(rect(8,21,80,37,paint.paper,0));for(let i=0;i<b;i++)s.append(rect(8+i*w,21,w,37,i<a?paint.green:paint.paper,0));s.append(label(48,76,num(a)+'/'+num(b),14));break;}
 case 'route-grid':{
  const route=vals.map(Number),point=i=>[16+(i%3)*32,16+Math.floor(i/3)*30];
  for(let i=0;i<9;i++){const [x,y]=point(i);s.append(circle(x,y,5,paint.paper));}
  for(let i=1;i<route.length;i++){const [x,y]=point(route[i-1]),[xx,yy]=point(route[i]);s.append(line(x,y,xx,yy,paint.blue));}
  const [x,y]=point(route[0]),[xx,yy]=point(route.at(-1));s.append(circle(x,y,8,paint.green),rect(xx-7,yy-7,14,14,paint.yellow,2));break;}

 case 'read-shapes':{
  const [shape,color,countStr]=vals,count=Number(countStr),fill={red:'#e97874',blue:paint.blue,green:paint.leaf}[color];
  for(let i=0;i<count;i++){const x=count===1?48:count===2?29+i*38:20+i*28,y=43;if(shape==='circle')s.append(circle(x,y,11,fill));else if(shape==='square')s.append(rect(x-11,y-11,22,22,fill,1));else s.append(path('M'+x+' '+(y-13)+' L'+(x+13)+' '+(y+11)+' H'+(x-13)+' Z',fill));}break;}
 case 'map-house':s.append(path('M10 43 L48 11 L86 43 H77 V77 H19 V43 Z',paint.yellow),rect(41,54,15,23,'#b78458',1),rect(27,47,11,11,paint.blue,1),rect(60,47,11,11,paint.blue,1));break;
 case 'map-hill':s.append(path('M3 73 L31 18 L49 52 L68 28 L93 73 Z',paint.leaf),path('M22 35 L31 18 L40 35 Z',paint.paper),line(3,74,93,74,paint.ink));break;
 case 'map-tree':s.append(rect(43,45,10,33,'#b78458',2),circle(31,33,19,paint.leaf),circle(65,33,19,paint.leaf),circle(48,20,19,paint.leaf));break;
 case 'map-compass':{
  // Fixed N/E/S/W orientation, with school at the centre.
  const positions=[[37,10],[68,33],[37,57],[7,33]];
  s.append(line(48,13,48,75,'#b4bbc7'),line(17,44,79,44,'#b4bbc7'),path('M38 42 L48 34 L58 42 H55 V53 H41 V42 Z',paint.yellow),rect(46,46,4,7,paint.paper,0));
  // Draw the four local landmarks just outside the school centre.
  for(let i=0;i<4;i++){const [x,y]=positions[i],a=group(s,x,y,.22);draw(a,vals[i]);}
  s.append(label(48,8,L('N','উ'),9),label(92,47,L('E','পূ'),8),label(48,87,L('S','দ'),8),label(4,47,L('W','প'),8));break;}
 case 'scale-road':{
  const steps=Number(vals[0]),vertical=vals[1]==='v',x=12,y=8,d=(vertical?68:72)/steps;
  for(let i=0;i<steps;i++){if(vertical)s.append(rect(36,y+i*d,24,d,i%2?paint.paper:paint.green,0));else s.append(rect(x+i*d,32,d,24,i%2?paint.paper:paint.green,0));}
  if(vertical)s.append(label(22,y+4,'A',11),label(22,y+72,'B',11));else s.append(label(x,25,'A',11),label(x+72,25,'B',11));
  break;}

 case 'vocab-shirt':s.append(path('M34 12 L15 20 L4 42 L22 51 L28 39 V77 H68 V39 L74 51 L92 42 L81 20 L62 12 Q48 31 34 12 Z',paint.blue),path('M34 12 Q48 23 62 12','none'));break;
 case 'vocab-trousers':s.append(path('M24 12 H72 L81 78 H55 L48 39 L41 78 H15 Z',paint.blue),line(25,22,71,22),line(48,22,48,39));break;
 case 'vocab-shoes':s.append(path('M8 20 H30 L39 46 Q47 55 45 65 H7 Z','#b78458'),path('M51 20 H73 L82 46 Q90 55 88 65 H50 Z','#b78458'),line(8,65,45,65),line(51,65,88,65),line(22,31,34,31),line(65,31,77,31));break;
 case 'vocab-socks':s.append(path('M10 9 H35 V45 L48 57 Q52 71 35 75 H12 Q2 65 10 51 Z',paint.pink),path('M53 9 H78 V45 L91 57 Q95 71 78 75 H55 Q45 65 53 51 Z',paint.green),line(10,18,35,18),line(53,18,78,18));break;
 case 'vocab-hat':draw(s,'hat');break;
 case 'vocab-dress':s.append(path('M33 10 L20 19 L31 33 L19 76 H77 L65 33 L76 19 L63 10 Q48 29 33 10 Z',paint.pink),line(31,33,65,33),path('M40 38 L32 72 M56 38 L64 72','none'));break;
 case 'vocab-head':case 'vocab-shoulder':case 'vocab-elbow':case 'vocab-hand':case 'vocab-knee':case 'vocab-foot':{
  s.append(circle(48,13,11,paint.yellow),path('M48 25 V49 M48 29 L32 30 L21 43 L12 55 M48 29 L64 30 L75 43 L84 55 M48 49 L37 65 L34 80 H27 M48 49 L59 65 L62 80 H69','none'));
  const points={head:[48,13],shoulder:[32,30],elbow:[21,43],hand:[12,55],knee:[37,65],foot:[31,80]},[x,y]=points[key.slice(6)];s.append(el('circle',{cx:x,cy:y,r:7,fill:'#e97874',stroke:paint.ink,'stroke-width':1.5,opacity:.88}));break;}
 case 'vocab-iron-nail':s.append(path('M34 12 H62 V21 H53 V62 L48 80 L43 62 V21 H34 Z','#b4bbc7'),line(48,23,48,59));break;
 case 'vocab-steel-clip':s.append(path('M27 66 V25 Q27 9 48 9 Q69 9 69 25 V64 Q69 78 54 78 Q39 78 39 64 V29 Q39 22 48 22 Q57 22 57 29 V58','none','#737e90'));break;
 case 'vocab-iron-washer':s.append(circle(48,44,31,'#b4bbc7'),circle(48,44,13,paint.paper));break;
 case 'vocab-wood-spoon':s.append(path('M32 26 Q32 6 48 6 Q64 6 64 26 Q64 38 53 42 V76 Q48 83 43 76 V42 Q32 38 32 26 Z','#b78458'),path('M39 18 Q48 13 57 18','none'));break;
 case 'vocab-plastic-cup':s.append(path('M16 15 H80 L70 77 H26 Z',paint.blue),path('M16 15 Q48 24 80 15','none'),line(23,30,73,30));break;
 case 'vocab-copper-wire':s.append(path('M8 67 Q10 18 48 20 Q86 20 86 48 Q86 72 62 72 Q38 72 38 48 Q38 33 53 33 Q68 33 68 48 Q68 57 58 57','none','#b78458'));break;
 case 'vocab-aluminium-foil':s.append(path('M12 12 L83 15 L90 70 L21 79 Z','#c6ccd4'),path('M22 23 L75 29 M31 48 L65 40 M24 67 L78 59 M45 19 L53 73','none','#737e90'));break;
 case 'timeline-meal':s.append(circle(48,43,30,paint.paper),circle(48,43,19,paint.yellow),path('M38 38 Q48 28 59 40 Q55 57 42 55 Z',paint.leaf),line(11,17,11,71),line(7,18,7,34),line(15,18,15,34),path('M85 17 Q73 28 85 38 V71','none'));break;

 case 'same-length-bar':{
  const length=Number(vals[0]),w=length*10,x=vals[1]==='right'?88-w:8;
  s.append(rect(x,34,w,18,paint.green,2));break;}
 case 'nz-ruler':{
  const start=Number(vals[0]),length=Number(vals[1]),left=8,step=8,end=start+length;
  s.append(rect(left,45,80,26,paint.yellow,1));
  for(let i=0;i<=10;i++){const x=left+i*step,tick=line(x,45,x,53),number=label(x,66,num(i),8);if(i===start||i===end){tick.setAttribute('data-ruler-endpoint','tick');number.setAttribute('data-ruler-endpoint','number');}s.append(tick,number);}
  const first=line(left+start*step,34,left+start*step,44),last=line(left+end*step,34,left+end*step,44);first.setAttribute('data-ruler-endpoint','tick');last.setAttribute('data-ruler-endpoint','tick');s.append(rect(left+start*step,23,length*step,10,'#b78458',1),first,last,label(48,83,'cm',10));break;}
 case 'vocab-mountain':s.append(path('M4 77 L48 8 L92 77 Z','#b4bbc7'),path('M32 34 L48 8 L64 34 L54 30 L48 39 L42 30 Z',paint.paper),path('M4 77 L23 53 L34 77 Z',paint.leaf));break;
 case 'vocab-river':s.append(rect(4,4,88,80,paint.leaf,3),path('M35 4 Q75 22 39 38 Q6 54 45 68 L67 84 H42 L27 74 Q-5 54 19 39 Q52 24 16 4 Z',paint.blue),path('M69 7 L63 19 M80 44 L74 53 M12 65 L9 76','none'));break;
 case 'vocab-lake':s.append(rect(4,4,88,80,paint.leaf,3),el('ellipse',{cx:48,cy:43,rx:33,ry:26,fill:paint.blue,stroke:paint.ink,'stroke-width':2}),path('M24 35 Q36 29 48 35 M42 52 Q55 46 68 52','none'),path('M12 21 L14 8 M80 76 L83 64','none'));break;
 case 'vocab-waterfall':s.append(path('M5 12 H62 V48 H91 V79 H5 Z','#b78458'),path('M15 9 H50 V20 H35 V59 Q35 69 48 70 H78 V78 H20 Q17 58 17 20 H15 Z',paint.blue),path('M24 25 V55 M30 36 V62 M44 73 H71','none'),line(62,12,62,48));break;
 case 'vocab-island':s.append(rect(4,4,88,80,paint.blue,3),el('ellipse',{cx:48,cy:52,rx:31,ry:20,fill:paint.yellow,stroke:paint.ink,'stroke-width':2}),path('M47 50 Q49 31 44 20','none','#b78458'),path('M44 20 Q24 8 19 24 Q33 15 44 20 Q36 5 47 8 Q52 12 44 20 Q66 4 75 20 Q61 15 44 20 Q65 21 66 38 Q56 28 44 20 Z',paint.leaf));break;
 case 'vocab-valley':s.append(path('M4 74 V13 Q30 9 43 54 L48 64 Q68 24 92 19 V74 Z',paint.leaf),path('M36 74 Q48 64 60 74 Z','#b78458'),path('M4 74 H92','none'));break;
 case 'unit-area':{
  const rows=vals.map(Number),cell=15,x=10,y=20;
  rows.forEach((w,r)=>{for(let j=0;j<w;j++)s.append(rect(x+j*cell,y+r*cell,cell,cell,paint.green,0));});break;}

 case 'vocab-chair':s.append(rect(27,9,42,36,'#b78458',3),rect(21,45,54,12,'#b78458',2),line(27,57,23,78),line(69,57,73,78),line(28,45,28,10));break;
 case 'vocab-table':s.append(rect(9,24,78,12,'#b78458',2),rect(17,36,9,42,'#b78458',1),rect(70,36,9,42,'#b78458',1));break;
 case 'vocab-bed':s.append(path('M8 13 V76 M88 42 V76','none'),rect(9,42,79,24,paint.blue,2),rect(14,28,25,14,paint.paper,5),rect(39,32,49,13,paint.green,3));break;
 case 'vocab-fan':s.append(circle(48,32,27,paint.paper),circle(48,32,5,paint.ink),path('M48 27 Q23 7 37 12 Q49 13 48 27 M53 32 Q74 8 71 26 Q67 38 53 32 M46 37 Q54 64 40 56 Q29 49 46 37 Z',paint.blue),line(48,59,48,76),rect(26,76,44,6,paint.green,2));break;
 case 'vocab-cup':s.append(path('M18 20 H67 V62 Q67 71 42 71 Q18 71 18 62 Z',paint.pink),path('M67 28 H76 Q94 28 86 49 Q80 59 67 57','none'),path('M17 20 Q42 13 67 20','none'),line(12,75,76,75));break;
 case 'vocab-clock':s.append(circle(48,43,34,paint.paper),line(48,43,48,22),line(48,43,64,51),circle(48,43,3,paint.ink));for(let i=0;i<12;i++){const a=i*Math.PI/6;s.append(line(48+28*Math.sin(a),43-28*Math.cos(a),48+31*Math.sin(a),43-31*Math.cos(a)));}break;
 case 'vocab-rice':s.append(path('M9 43 Q48 35 87 43 Q81 74 48 77 Q15 74 9 43 Z',paint.blue),path('M10 43 Q17 21 33 27 Q47 9 60 25 Q79 21 87 43 Q48 53 10 43 Z',paint.paper));[[24,32],[35,36],[46,27],[56,34],[65,32],[73,39]].forEach(([x,y])=>s.append(path('M'+x+' '+y+' l4 -2','none','#a5b5b7')));break;
 case 'vocab-roti':s.append(el('ellipse',{cx:48,cy:49,rx:40,ry:31,fill:'#c28a54',stroke:paint.ink,'stroke-width':2}),el('ellipse',{cx:48,cy:45,rx:33,ry:29,fill:'#e1b778',stroke:paint.ink,'stroke-width':2}));[[29,32],[51,27],[67,43],[38,57],[60,58],[23,47]].forEach(([x,y])=>s.append(circle(x,y,2,'#b78458')));break;
 case 'vocab-bread':s.append(path('M23 17 Q4 8 5 32 Q6 42 17 42 V75 H79 V42 Q90 42 91 32 Q92 8 73 17 Q48 1 23 17 Z','#b78458'),path('M26 24 Q12 16 13 31 Q14 37 25 37 V66 H71 V37 Q82 37 83 31 Q84 16 70 24 Q48 9 26 24 Z',paint.paper));break;
 case 'vocab-milk':s.append(path('M20 10 H76 L68 77 H28 Z','#d6e9ef'),path('M24 26 Q48 33 72 26 L67 75 H29 Z',paint.paper),line(20,10,76,10));break;
 case 'vocab-egg':s.append(path('M48 7 Q66 7 78 36 Q91 76 48 80 Q5 76 18 36 Q30 7 48 7 Z',paint.paper),path('M29 29 Q22 43 27 53','none','#b4bbc7'));break;
 case 'vocab-dal':s.append(path('M9 43 Q48 35 87 43 Q81 74 48 77 Q15 74 9 43 Z',paint.green),el('ellipse',{cx:48,cy:43,rx:39,ry:14,fill:paint.yellow,stroke:paint.ink,'stroke-width':2}));[[25,42],[40,37],[53,44],[68,39],[37,47],[59,35]].forEach(([x,y])=>s.append(circle(x,y,3,'#c28a54')));break;

 case 'cycle-evaporate':{
  s.append(circle(72,17,12,paint.yellow),path('M6 66 Q48 52 90 66 V82 H6 Z',paint.blue),path('M25 60 Q34 47 26 36 L26 22 M48 60 Q57 45 49 34 L49 18','none'),path('M21 28 L26 22 L31 28 M44 24 L49 18 L54 24','none'));break;}
 case 'cycle-cloud':{
  s.append(path('M11 43 Q4 30 22 22 Q27 5 45 15 Q58 1 72 19 Q93 17 91 38 Q89 45 79 45 H18 Z',paint.paper));
  [[25,30],[43,33],[61,26],[79,32]].forEach(([x,y])=>s.append(circle(x,y,3,paint.blue)));break;}
 case 'cycle-rain':{
  s.append(path('M11 38 Q4 25 22 19 Q27 5 45 12 Q58 1 72 16 Q93 13 91 34 Q89 41 79 41 H18 Z','#b4bbc7'));
  [[23,46],[44,46],[66,46],[84,46]].forEach(([x,y])=>s.append(path('M'+x+' '+y+' Q'+(x-6)+' '+(y+9)+' '+(x-1)+' '+(y+13)+' Q'+(x+5)+' '+(y+10)+' '+x+' '+y+' Z',paint.blue)));
  s.append(path('M6 72 Q48 62 90 72 V82 H6 Z',paint.blue));break;}


 case 'vocab-sunshine':{
  s.append(circle(48,43,18,paint.yellow));for(let i=0;i<8;i++){const a=i*Math.PI/4;s.append(line(48+25*Math.cos(a),43+25*Math.sin(a),48+36*Math.cos(a),43+36*Math.sin(a)));}break;}
 case 'vocab-weather-cloud':{
  s.append(path('M22 63 Q8 63 9 50 Q10 38 26 36 Q27 16 47 16 Q64 16 70 36 Q86 33 88 49 Q91 63 74 63 Z',paint.paper));break;}
 case 'vocab-weather-rain':{
  s.append(path('M22 40 Q8 40 9 29 Q10 19 26 17 Q35 2 50 8 Q67 8 70 19 Q86 18 88 29 Q91 40 74 40 Z',paint.blue));for(const x of [24,48,72])s.append(path('M'+x+' 51 Q'+(x-9)+' 65 '+x+' 70 Q'+(x+9)+' 65 '+x+' 51 Z',paint.blue));break;}
 case 'vocab-lightning':{
  s.append(path('M22 33 Q8 33 10 22 Q13 12 28 12 Q37 2 52 8 Q65 5 72 15 Q88 12 87 25 Q87 34 73 34 Z',paint.paper),path('M55 30 L30 56 H46 L36 80 L69 48 H52 Z',paint.yellow));break;}
 case 'vocab-rainbow':{
  const colors=['#ed8b73','#efbc4e','#81be73','#6caee3','#a59bd8'];for(let i=0;i<5;i++){const r=40-i*6;s.append(el('path',{d:'M'+(48-r)+' 67 A'+r+' '+r+' 0 0 1 '+(48+r)+' 67',fill:'none',stroke:colors[i],'stroke-width':5}));}s.append(path('M8 67 A40 40 0 0 1 88 67 M32 67 A16 16 0 0 1 64 67','none'));break;}
 case 'vocab-wind':{
  s.append(path('M31 81 Q29 50 54 32 L57 40 Q40 58 41 81 Z','#b78458'),path('M37 42 Q27 24 45 16 Q46 4 61 10 Q75 7 80 23 Q92 29 83 43 Q69 50 55 41 Q44 51 37 42 Z',paint.leaf),path('M3 16 H20 M4 30 H27 M47 56 H83 Q94 56 91 47 M48 68 H70','none'),path('M70 9 Q85 0 87 10 Q78 18 70 9 Z',paint.green));break;}
 case 'vocab-bus':{
  s.append(rect(8,15,80,52,paint.yellow,8),rect(15,23,14,21,paint.paper,2),rect(34,23,14,21,paint.paper,2),rect(53,23,14,21,paint.paper,2),rect(72,23,10,35,paint.paper,2),line(9,53,66,53),circle(25,69,10,paint.ink),circle(72,69,10,paint.ink),circle(25,69,4,paint.paper),circle(72,69,4,paint.paper));break;}
 case 'vocab-train':{
  s.append(rect(12,30,51,36,paint.blue,3),rect(55,16,28,50,paint.green,3),rect(59,24,17,17,paint.paper,1),rect(17,12,13,18,paint.ink,1),rect(13,9,21,6,paint.ink,1),path('M12 53 L4 66 H12 Z',paint.yellow),line(5,77,92,77),circle(25,68,10,paint.ink),circle(49,68,10,paint.ink),circle(72,68,10,paint.ink));break;}
 case 'vocab-bicycle':{
  s.append(circle(20,59,17,paint.paper),circle(76,59,17,paint.paper),path('M20 59 L37 29 L53 59 H20 L48 38 L76 59 L65 26','none'),line(65,26,62,18),line(62,18,73,18),line(30,29,43,29),circle(53,59,4,paint.yellow));break;}
 case 'vocab-sailboat':{
  s.append(path('M9 58 H87 L72 75 H24 Z','#b78458'),line(48,8,48,58),path('M45 11 L11 53 H45 Z',paint.paper),path('M51 16 L80 53 H51 Z',paint.blue),path('M8 80 Q18 75 28 80 T48 80 T68 80 T88 80','none',paint.blue));break;}
 case 'vocab-ship':{
  s.append(path('M5 57 H91 L77 76 H19 Z',paint.blue),rect(25,39,51,18,paint.paper,1),rect(37,23,30,16,paint.paper,1),rect(47,9,12,14,'#b78458',1),circle(35,48,3,paint.ink),circle(49,48,3,paint.ink),circle(63,48,3,paint.ink),path('M8 81 Q18 77 28 81 T48 81 T68 81 T88 81','none',paint.blue));break;}
 case 'vocab-aeroplane':{
  s.append(path('M48 6 Q53 6 54 15 V37 L86 59 V66 L54 54 V70 L65 78 V83 L48 78 L31 83 V78 L42 70 V54 L10 66 V59 L42 37 V15 Q43 6 48 6 Z',paint.blue),path('M44 19 Q48 15 52 19','none'));break;}
 case 'vocab-helicopter':{
  s.append(path('M13 48 Q13 30 34 27 H54 Q70 27 76 43 L91 38 V49 L74 54 Q69 65 48 65 H33 Q13 65 13 48 Z',paint.yellow),path('M20 42 Q27 34 42 34 V48 H20 Z',paint.paper),line(45,27,45,13),line(14,13,76,13),line(34,65,31,75),line(60,65,63,75),path('M21 75 H75 M87 32 V55 M80 43 H94','none'));break;}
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
function art(id){const equivalent=id?.startsWith('equivalent-strip:');const s=el('svg',{viewBox:equivalent?'0 0 96 42':'0 0 96 88','aria-hidden':'true',focusable:'false',class:equivalent?'kids-art kids-equivalent-strip':'kids-art'});draw(s,id);return s;}
function arrowIcon(kind){const s=el('svg',{viewBox:'0 0 24 24','aria-hidden':'true',focusable:'false',class:'kids-action-icon'});const p=kind==='undo'?'M9 5L3 11l6 6M3 11h10a7 7 0 0 1 7 7':kind==='prev'?'M15 5l-7 7 7 7':'M9 5l7 7-7 7';s.append(el('path',{d:p,fill:'none',stroke:'currentColor','stroke-width':2.5,'stroke-linecap':'round','stroke-linejoin':'round'}));return s;}
const subNames={language:['Words','ভাষা','book'],mathematics:['Numbers','গণিত','array:2,3'],world:['Our world','আমাদের জগৎ','world'],creative:['Create','সৃষ্টি','creative']};
const modes=[['learn','Learn','শেখো','book'],['play','Play','খেলো','play'],['explore','Explore','খুঁজে দেখো','explore']];
const state={adult:false,mode:'learn',grade:0,subject:null,chosen:null,grid:new Set(),hist:[0,0,0],matchMap:{},matchSelected:null,animalBins:{},animalSelected:null,orderMap:{},orderSelected:null,orderLocale:null,calendarPick:null,roundPick:null,circuitSwitches:null,slide:null,feedback:null};
const stageNav=$('education-stages'), library=$('education-resources'), search=$('education-search'), status=$('education-status'), play=$('smriti-play-zone');
const lessonSection=library.closest('section'), blueprint=$('education-blueprint').closest('section'),scope=root.querySelector('.education-scope'),intro=root.querySelector('.home-intro');
let resources=[],challenges=[],games=[],ready=false,openedKey=null,locked=false,autoTimer=null;
let keyboardActivation=null,pendingKeyboardFocus=null;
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
function resetQuick(){state.chosen=null;state.grid.clear();state.hist=[0,0,0];state.matchMap={};state.matchSelected=null;state.animalBins={};state.animalSelected=null;state.orderMap={};state.orderSelected=null;state.orderLocale=null;state.calendarPick=null;state.roundPick=null;state.circuitSwitches=null;state.slide=null;state.feedback=null;}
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
function challengeFeedback(c){const out=$('kids-result');if(!out)return;out.setAttribute('aria-live',!state.adult&&state.feedback!==null?'off':'polite');out.dataset.correct=state.feedback===true?'true':state.feedback===false?'false':'';out.textContent=state.feedback===true?L('Great! ','দারুণ! ')+txt(c.why):state.feedback===false?L('Try again','আবার চেষ্টা করো'):'';}
function renderHistogram(c){
 quick.replaceChildren();quick.append(n('p',L('Draw the histogram','হিস্টোগ্রাম আঁকো'),'kids-question'));
 const values=n('div',null,'kids-hist-values');values.setAttribute('role','group');values.setAttribute('aria-label',L('Reading minutes','পড়ার মিনিট'));values.append(n('strong',L('Reading minutes','পড়ার মিনিট')));c.values.forEach(v=>values.append(n('span',num(v))));quick.append(values,n('p',L('Count','বারসংখ্যা'),'kids-hist-y-label'));
 const graph=n('div',null,'kids-histogram'),axis=n('div',null,'kids-hist-axis'),columns=n('div',null,'kids-hist-columns');axis.setAttribute('aria-hidden','true');for(let h=5;h>=1;h--)axis.append(n('span',num(h)));
 const rangeText=i=>num(i*10)+'–'+num(i*10+9);const refresh=()=>{for(const b of columns.querySelectorAll('button[data-height]')){const col=Number(b.dataset.bin),h=Number(b.dataset.height);b.setAttribute('aria-pressed',String(h<=state.hist[col]));}for(const x of columns.querySelectorAll('[data-bin-value]'))x.textContent=num(state.hist[Number(x.dataset.binValue)]);};
 for(let i=0;i<3;i++){const column=n('div',null,'kids-hist-column'),bar=n('div',null,'kids-hist-bar');bar.setAttribute('role','group');bar.setAttribute('aria-label',rangeText(i)+L(' minutes',' মিনিট'));for(let h=5;h>=1;h--){const b=n('button',null,'kids-hist-cell');b.type='button';b.dataset.bin=i;b.dataset.height=h;b.setAttribute('aria-label',rangeText(i)+L(' minutes, height ',' মিনিট, উচ্চতা ')+num(h));b.addEventListener('click',()=>{state.hist[i]=state.hist[i]===h?0:h;state.feedback=null;refresh();challengeFeedback(c);});bar.append(b);}const range=n('strong',rangeText(i),'kids-hist-range'),readout=n('span',num(state.hist[i]),'kids-hist-count');readout.dataset.binValue=i;readout.setAttribute('aria-label',L('Frequency','বারসংখ্যা'));column.append(bar,range,readout);columns.append(column);}
 graph.append(axis,columns);quick.append(graph,n('p',L('Minutes','মিনিট'),'kids-hist-x-label'));
 const ctr=n('div',null,'kids-quick-controls'),submit=n('button',L('Submit','জমা দাও'),'kids-submit');submit.type='button';submit.addEventListener('click',()=>{if(locked)return;state.feedback=c.counts.every((v,i)=>v===state.hist[i]);challengeFeedback(c);recordResult(state.feedback);});const restart=iconButton('undo',L('Reset','আবার শুরু করো'),()=>{resetQuick();renderHistogram(c);quick.querySelector('.kids-icon-button')?.focus({preventScroll:true});});ctr.append(submit,restart);const result=n('p',null,'kids-result');result.id='kids-result';result.setAttribute('role','status');quick.append(ctr,result);refresh();challengeFeedback(c);
}

function interactiveControls(c, submitWork, redraw, afterFeedback){
 const ctr=n('div',null,'kids-quick-controls'),submit=n('button',L('Submit','জমা দাও'),'kids-submit');submit.type='button';
 submit.addEventListener('click',()=>{if(locked)return;const result=submitWork();if(result===null){$('kids-result').setAttribute('aria-live','polite');$('kids-result').textContent=L('Finish first','আগে সম্পূর্ণ করো');return;}state.feedback=result;if(afterFeedback)afterFeedback();challengeFeedback(c);recordResult(result);});
 ctr.append(submit,iconButton('undo',L('Reset','আবার শুরু করো'),()=>{resetQuick();redraw(c);quick.querySelector('.kids-icon-button')?.focus({preventScroll:true});}));
 const result=n('p',null,'kids-result');result.id='kids-result';result.setAttribute('role','status');quick.append(ctr,result);challengeFeedback(c);
}
function tapOrKey(button, action){
 let press=null;
 button.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0)press={id:e.pointerId,x:e.clientX,y:e.clientY};});
 button.addEventListener('pointerup',e=>{if(press?.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<=8&&button.contains(document.elementFromPoint(e.clientX,e.clientY)))action();press=null;});
 button.addEventListener('pointercancel',()=>{press=null;});
 button.addEventListener('click',e=>{if(e.detail===0)action();});
}
function renderVocabulary(c){
 quick.replaceChildren();quick.append(n('p',txt(c.q),'kids-question'));
 const board=n('div',null,'kids-match-board'),left=n('div',null,'kids-match-side'),right=n('div',null,'kids-match-side'),lines=el('svg',{class:'kids-match-lines',viewBox:'0 0 100 100',preserveAspectRatio:'none','aria-hidden':'true'});
 const prompt=n('p',L('Drag or tap','টেনে আনো বা ছোঁও'),'kids-match-help');
 const wordName=v=>txt(v.slice(1)),findWord=id=>c.words.find(v=>v[0]===id),findFigure=id=>c.figures.find(v=>v[0]===id);
 const resultFor=(source,target)=>state.feedback===false&&target?(source===target?'correct':'retry'):'';
 const resultLabel=result=>result==='retry'?L(', try this pair again',', এই জোড়াটি আবার মেলাও'):result==='correct'?L(', correct pair',', জোড়াটি সঠিক'):'';
 const refresh=()=>{
  lines.replaceChildren();
  c.words.forEach((w,i)=>{const target=state.matchMap[w[0]],f=c.figures.findIndex(v=>v[0]===target),result=resultFor(w[0],target);if(f>=0){const line=el('line',{x1:42,y1:(i+.5)*100/3,x2:58,y2:(f+.5)*100/3,stroke:result==='retry'?'#b35c24':'#347e69','stroke-width':2,'vector-effect':'non-scaling-stroke','data-match-result':result});if(result==='retry')line.setAttribute('stroke-dasharray','4 3');lines.append(line);}});
  left.querySelectorAll('button').forEach(b=>{const id=b.dataset.matchSource,linked=state.matchMap[id],w=findWord(id),result=resultFor(id,linked);b.setAttribute('aria-pressed',String(state.matchSelected===id));b.classList.toggle('kids-linked',Boolean(linked));b.classList.toggle('kids-needs-retry',result==='retry');b.setAttribute('aria-label',wordName(w)+(linked?L(', linked to ',', মেলানো হয়েছে ')+wordName(findFigure(linked)):'' )+resultLabel(result));});
  right.querySelectorAll('button').forEach(b=>{const id=b.dataset.matchTarget,w=c.words.find(v=>state.matchMap[v[0]]===id),result=w?resultFor(w[0],id):'';b.classList.toggle('kids-linked',Boolean(w));b.classList.toggle('kids-needs-retry',result==='retry');b.setAttribute('aria-label',wordName(findFigure(id))+(w?L(', linked from ',', মেলানো হয়েছে ')+wordName(w):'')+resultLabel(result));});
 };
 function connect(source,target){if(locked||!findWord(source)||!findFigure(target))return;for(const k of Object.keys(state.matchMap))if(k!==source&&state.matchMap[k]===target)delete state.matchMap[k];state.matchMap[source]=target;state.matchSelected=null;state.feedback=null;refresh();challengeFeedback(c);}
 for(const w of c.words){const b=n('button',wordName(w),'kids-match-word');b.type='button';b.dataset.matchSource=w[0];let press=null,moved=false;const select=()=>{if(locked)return;state.matchSelected=state.matchSelected===w[0]?null:w[0];refresh();};
  b.addEventListener('click',e=>{if(e.detail===0)select();});
  b.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary||e.button!==0)return;press={id:e.pointerId,x:e.clientX,y:e.clientY,selected:state.matchSelected};moved=false;b.setPointerCapture(e.pointerId);});
  b.addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId)return;if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>8)moved=true;if(moved){state.matchSelected=w[0];refresh();const bounds=board.getBoundingClientRect(),i=c.words.indexOf(w);lines.append(el('line',{x1:42,y1:(i+.5)*100/3,x2:(e.clientX-bounds.left)/bounds.width*100,y2:(e.clientY-bounds.top)/bounds.height*100,stroke:'#347e69','stroke-dasharray':'4 3','stroke-width':2,'vector-effect':'non-scaling-stroke'}));}});
  b.addEventListener('pointerup',e=>{if(!press||press.id!==e.pointerId)return;if(moved){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-match-target]');if(target&&right.contains(target))connect(w[0],target.dataset.matchTarget);else{state.matchSelected=press.selected;refresh();}}else if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))select();press=null;moved=false;});
  b.addEventListener('pointercancel',e=>{if(press?.id===e.pointerId)state.matchSelected=press.selected;press=null;moved=false;refresh();});left.append(b);
 }
 for(const f of c.figures){const b=n('button',null,'kids-match-picture');b.type='button';b.dataset.matchTarget=f[0];b.append(art('vocab-'+f[0]));tapOrKey(b,()=>{if(state.matchSelected)connect(state.matchSelected,f[0]);});right.append(b);}
 board.append(left,lines,right);quick.append(prompt,board);interactiveControls(c,()=>Object.keys(state.matchMap).length!==c.words.length?null:c.words.every(v=>state.matchMap[v[0]]===v[0]),renderVocabulary,refresh);refresh();
}
function renderSliding(c){
 quick.replaceChildren();quick.append(n('p',txt(c.q),'kids-question'));
 if(!state.slide)state.slide=[...c.tiles];
 const goal=n('div',null,'kids-slide-goal');goal.setAttribute('role','img');goal.setAttribute('aria-label',L('Target order: 1, 2, 3, 4, 5, empty','লক্ষ্য: ১, ২, ৩, ৪, ৫, খালি'));c.target.forEach(v=>goal.append(n('span',v?num(v):'',v?'':'kids-slide-empty')));
 const board=n('div',null,'kids-slide-board');board.setAttribute('role','group');board.setAttribute('aria-label',L('Sliding puzzle','ঘর সরানোর ধাঁধা'));
 function move(i){if(locked)return;const empty=state.slide.indexOf(0);if(slidingNeighbours(empty).includes(i)){[state.slide[empty],state.slide[i]]=[state.slide[i],state.slide[empty]];state.feedback=null;refresh();board.querySelector('[data-slide-index="'+empty+'"]')?.focus({preventScroll:true});challengeFeedback(c);}}
 function refresh(){board.replaceChildren();state.slide.forEach((v,i)=>{if(v===0){const blank=n('div',null,'kids-slide-empty');blank.dataset.slideIndex=i;blank.setAttribute('aria-label',L('Empty','খালি'));board.append(blank);return;}const b=n('button',num(v),'kids-slide-tile');b.type='button';b.dataset.slideIndex=i;b.setAttribute('aria-label',L('Tile ','ঘর ')+num(v));let press=null;
  b.addEventListener('click',e=>{if(e.detail===0)move(i);});b.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary||e.button!==0)return;press={x:e.clientX,y:e.clientY,id:e.pointerId};b.setPointerCapture(e.pointerId);});b.addEventListener('pointerup',e=>{if(press&&press.id===e.pointerId&&Math.hypot(e.clientX-press.x,e.clientY-press.y)>10){const empty=state.slide.indexOf(0),dx=e.clientX-press.x,dy=e.clientY-press.y,dir=Math.abs(dx)>Math.abs(dy)?[Math.sign(dx),0]:[0,Math.sign(dy)];if(empty%3-i%3===dir[0]&&Math.floor(empty/3)-Math.floor(i/3)===dir[1])move(i);}else if(press?.id===e.pointerId&&b.contains(document.elementFromPoint(e.clientX,e.clientY)))move(i);press=null;});
  b.addEventListener('pointercancel',()=>{press=null;});board.append(b);});}
 quick.append(goal,board);interactiveControls(c,()=>state.slide.every((v,i)=>v===c.target[i]),renderSliding);refresh();
}

function renderAnimalSort(c){
 quick.replaceChildren();quick.append(n('p',txt(c.q),'kids-question'),n('p',L('Drag or tap','টেনে আনো বা ছোঁও'),'kids-match-help'));
 const tray=n('div',null,'kids-sort-tray'),bins=n('div',null,'kids-sort-bins'),sourceButtons=new Map();
 const move=(id,to)=>{if(locked)return;state.animalBins[id]=to;state.animalSelected=null;state.feedback=null;refresh();sourceButtons.get(id)?.focus({preventScroll:true});challengeFeedback(c);};
 function makeCard(animal){
  const id=animal[0],name=txt(animal.slice(1,3)),b=n('button',null,'kids-sort-animal');b.type='button';b.dataset.animal=id;b.append(art('vocab-'+id),n('span',name));
  let press=null,dragged=false;const select=()=>{state.animalSelected=state.animalSelected===id?null:id;refresh();sourceButtons.get(id)?.focus({preventScroll:true});};
  b.addEventListener('click',e=>{if(e.detail===0)select();});
  b.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary||e.button!==0)return;press={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false;b.setPointerCapture(e.pointerId);});
  b.addEventListener('pointermove',e=>{if(!press||press.id!==e.pointerId)return;if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>8){dragged=true;b.classList.add('kids-dragging');b.style.transform='translate('+(e.clientX-press.x)+'px,'+(e.clientY-press.y)+'px)';}});
  b.addEventListener('pointerup',e=>{if(!press||press.id!==e.pointerId)return;b.classList.remove('kids-dragging');b.style.transform='';if(dragged){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-sort-bin]');if(target&&bins.contains(target))move(id,Number(target.dataset.sortBin));else if(document.elementFromPoint(e.clientX,e.clientY)?.closest('.kids-sort-tray'))move(id,-1);}else if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))select();press=null;});
  b.addEventListener('pointercancel',()=>{press=null;b.classList.remove('kids-dragging');b.style.transform='';});sourceButtons.set(id,b);return b;
 }
 const columns=c.bins.map((name,i)=>{const group=n('div',null,'kids-sort-column');group.dataset.sortBin=i;const heading=n('button',txt(name),'kids-sort-heading');heading.type='button';heading.dataset.chooseBin=i;tapOrKey(heading,()=>{if(state.animalSelected)move(state.animalSelected,i);});const contents=n('div',null,'kids-sort-contents');group.append(heading,contents);bins.append(group);return {group,contents};});
 c.items.forEach(animal=>makeCard(animal));
 function refresh(){
  for(const animal of c.items){const id=animal[0],b=sourceButtons.get(id),to=state.animalBins[id];b.setAttribute('aria-pressed',String(state.animalSelected===id));b.setAttribute('aria-label',txt(animal.slice(1,3))+(to===0||to===1?', '+txt(c.bins[to]):''));const parent=to===0||to===1?columns[to].contents:tray;if(b.parentElement!==parent)parent.append(b);}
 }
 quick.append(tray,bins);interactiveControls(c,()=>c.items.some(v=>state.animalBins[v[0]]!==0&&state.animalBins[v[0]]!==1)?null:c.items.every(v=>state.animalBins[v[0]]===v[3]),renderAnimalSort);refresh();
}

function renderOrdering(c){
 quick.replaceChildren();quick.append(n('p',txt(c.q),'kids-question'),n('p',L('Drag or tap','টেনে আনো বা ছোঁও'),'kids-match-help'));
 const lang=root.dataset.educationLanguage==='bn'?1:0;
 if(c.kind==='spelling'&&state.orderLocale!==lang){state.orderMap={};state.orderSelected=null;state.feedback=null;state.orderLocale=lang;}
 let target,order,makeToken,tokenName;
 if(c.kind==='spelling'){
  target=c.item.parts[lang];order=c.orders[lang];const picture=n('div',null,'kids-order-scene');picture.setAttribute('role','img');picture.setAttribute('aria-label',c.item.word[lang]);picture.append(art(c.item.art));quick.append(picture);makeToken=v=>n('span',v);tokenName=v=>v;
 }else if(c.kind==='fraction'){
  target=c.values.map(v=>v.join('/'));order=c.order;makeToken=v=>art('fraction-bar:'+v.replace('/',','));tokenName=v=>v.split('/').map(Number).map(num).join('/');
 }else if(c.kind==='water-cycle'){
  target=c.items.map(v=>v.id);order=c.order;const item=id=>c.items.find(v=>v.id===id);
  makeToken=id=>{const v=item(id),box=n('span',null,'kids-timeline-card');box.append(art(v.art),n('span',txt(v.name)));return box;};
  tokenName=id=>txt(item(id).name);
 }else if(c.kind==='timeline'){
  target=c.items.map(v=>v.id);order=c.order;
  const item=id=>c.items.find(v=>v.id===id),time=v=>num(Math.floor(v.minutes/60)%12||12)+':'+(v.minutes%60===0?num(0)+num(0):num(v.minutes%60))+' '+(v.minutes<720?'AM':'PM');
  makeToken=id=>{const v=item(id),box=n('span',null,'kids-timeline-card');box.append(art(v.art),n('span',txt(v.name)),n('strong',time(v)));return box;};
  tokenName=id=>{const v=item(id);return txt(v.name)+', '+time(v);};
 }else{
  target=c.steps;order=c.order;makeToken=v=>art(directions[v][2]);tokenName=v=>txt(directions[v]);const route=n('div',null,'kids-order-scene');route.setAttribute('role','img');route.setAttribute('aria-label',L('Route from round start to square finish: ','গোল চিহ্ন থেকে চৌকো চিহ্নের পথ: ')+c.steps.map(v=>txt(directions[v])).join(', '));route.append(art('route-grid:'+c.path.join(',')));quick.append(route);
 }
 const tray=n('div',null,'kids-order-tray'),slots=n('div',null,'kids-order-slots'),buttons=[],slotButtons=[];
 if(c.kind==='fraction'){tray.classList.add('kids-fraction-order');slots.classList.add('kids-fraction-order');}
 if(c.kind==='timeline'||c.kind==='water-cycle'){tray.classList.add('kids-timeline-order');slots.classList.add('kids-timeline-order');}
 const place=(token,index)=>{if(locked)return;for(const i of Object.keys(state.orderMap))if(state.orderMap[i]===token)delete state.orderMap[i];state.orderMap[index]=token;state.orderSelected=null;state.feedback=null;refresh();challengeFeedback(c);};
 function refresh(){
  buttons.forEach((b,i)=>{b.classList.toggle('kids-linked',Object.values(state.orderMap).includes(i));b.setAttribute('aria-pressed',String(state.orderSelected===i));});
  slotButtons.forEach((b,i)=>{const token=state.orderMap[i],filled=token!==undefined;b.replaceChildren(n('small',num(i+1),'kids-slot-number'),filled?makeToken(target[token]):n('span','·'));b.setAttribute('aria-label',L('Position ','স্থান ')+num(i+1)+(filled?', '+tokenName(target[token]):L(', empty',', খালি')));b.classList.toggle('kids-linked',filled);});
 }
 order.forEach(token=>{
  const b=n('button',null,'kids-order-token');b.type='button';b.dataset.orderToken=token;b.setAttribute('aria-label',tokenName(target[token]));b.append(makeToken(target[token]));buttons[token]=b;
  let press=null,dragged=false;const select=()=>{if(locked)return;state.orderSelected=state.orderSelected===token?null:token;refresh();};
  b.addEventListener('click',e=>{if(e.detail===0)select();});
  b.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary||e.button!==0)return;press={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false;b.setPointerCapture(e.pointerId);});
  b.addEventListener('pointermove',e=>{if(press?.id!==e.pointerId)return;if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>8){dragged=true;b.classList.add('kids-dragging');b.style.transform='translate('+(e.clientX-press.x)+'px,'+(e.clientY-press.y)+'px)';}});
  b.addEventListener('pointerup',e=>{if(press?.id!==e.pointerId)return;b.classList.remove('kids-dragging');b.style.transform='';const hit=document.elementFromPoint(e.clientX,e.clientY);if(dragged){const dest=hit?.closest('[data-order-slot]');if(dest&&slots.contains(dest))place(token,Number(dest.dataset.orderSlot));}else if(b.contains(hit))select();press=null;});
  b.addEventListener('pointercancel',()=>{press=null;b.classList.remove('kids-dragging');b.style.transform='';});tray.append(b);
 });
 target.forEach((_,i)=>{const b=n('button',null,'kids-order-slot');b.type='button';b.dataset.orderSlot=i;tapOrKey(b,()=>{if(state.orderSelected!==null)place(state.orderSelected,i);else if(state.orderMap[i]!==undefined){delete state.orderMap[i];state.feedback=null;refresh();challengeFeedback(c);}});slots.append(b);slotButtons.push(b);});
 quick.append(tray,slots);interactiveControls(c,()=>Object.keys(state.orderMap).length!==target.length?null:target.every((v,i)=>target[state.orderMap[i]]===v),renderOrdering);refresh();
}


// Small non-answer-revealing cues after two unsuccessful scored attempts.
function scaffoldKind(){
 if(state.adult)return '';
 const session=currentSession(),c=session?.current?.quick;
 if(!c||session.attempts<2)return '';
 if(c.s==='ruler-difference')return 'ruler';
 if(c.s==='calendar-travel'&&Math.abs(c.delta)>=2)return 'calendar';
 if(c.s==='round-ten')return 'round';
 return '';
}
function scaffoldText(kind){
 if(kind==='ruler')return L('Read both marks.','দুটি দাগ পড়ো।');
 if(kind==='calendar')return L('Count from the first step.','প্রথম ধাপ থেকে গোনো।');
 if(kind==='round')return L('Find the middle tick.','মাঝের দাগটি দেখো।');
 return '';
}
function decorateCalendarDate(b,c,day){
 const firstStep=scaffoldKind()==='calendar'&&day===c.start+Math.sign(c.delta);
 b.classList.toggle('kids-calendar-start',day===c.start);b.classList.toggle('kids-calendar-first-step',firstStep);
 if(firstStep)b.dataset.hintDirection=c.delta>0?'after':'before';else delete b.dataset.hintDirection;
 b.setAttribute('aria-pressed',String(state.calendarPick===day));
 const weekday=txt(calendarFullDays[(c.first+day-1)%7]),month=txt(gregorianMonths[c.month]),date=L(weekday+', '+month+' '+num(day)+', '+num(c.year),weekday+', '+num(day)+' '+month+' '+num(c.year));
 b.setAttribute('aria-label',date+(day===c.start?L(', marked date',', চিহ্নিত দিন'):'')+(firstStep?L(', first counting step',', প্রথম গণনার ধাপ'):''));
}
function applyScaffold(){
 const kind=scaffoldKind();
 for(const k of ['ruler','calendar','round'])quick.classList.toggle('kids-scaffold-'+k,k===kind);
 if(kind==='calendar'){const c=currentSession().current.quick;for(const b of quick.querySelectorAll('[data-calendar-date]'))decorateCalendarDate(b,c,Number(b.dataset.calendarDate));}
 return kind;
}
function retryStatus(kind){
 const hint=scaffoldText(kind);return L('Try again','আবার চেষ্টা করো')+(hint?' · '+hint:'');
}
function renderCalendar(c){
 quick.replaceChildren();quick.append(n('p',txt(c.q),'kids-question'));
 const title=n('h3',txt(gregorianMonths[c.month])+' '+num(c.year),'kids-calendar-title'),grid=n('div',null,'kids-calendar-grid');
 grid.setAttribute('role','group');grid.setAttribute('aria-label',title.textContent);
 for(const d of calendarDays)grid.append(n('span',txt(d),'kids-calendar-day'));
 for(let i=0;i<c.first;i++)grid.append(n('span',null,'kids-calendar-empty'));
 const buttons=[];
 const refresh=()=>buttons.forEach((b,i)=>decorateCalendarDate(b,c,i+1));
 for(let day=1;day<=c.days;day++){const b=n('button',num(day),'kids-calendar-date');b.type='button';b.dataset.calendarDate=day;tapOrKey(b,()=>{if(locked)return;state.calendarPick=day;state.feedback=null;refresh();challengeFeedback(c);});grid.append(b);buttons.push(b);}
 quick.append(title,grid);interactiveControls(c,()=>state.calendarPick===null?null:state.calendarPick===c.answer,renderCalendar,refresh);refresh();
}
function renderRoundTen(c){
 quick.replaceChildren();quick.append(n('p',txt(c.q),'kids-question'),n('p',L('Exactly halfway? Round up.','ঠিক মাঝখানে হলে বড় দশক নাও।'),'kids-match-help'));
 const board=n('div',null,'kids-round-board'),rail=n('div',null,'kids-round-rail'),scale=n('div',null,'kids-round-scale');
 scale.setAttribute('aria-hidden','true');for(let i=0;i<=10;i++){const tick=n('span',null,'kids-round-tick');tick.style.left=(i*10)+'%';if(i===0||i===5||i===10)tick.classList.add('kids-round-major');if(i===5)tick.dataset.roundMidpoint='true';scale.append(tick);}
 const number=n('button',num(c.number),'kids-round-marker');number.type='button';number.dataset.roundMarker='true';number.style.left=(10+c.offset*8)+'%';number.setAttribute('aria-label',L('Drag number ','সংখ্যাটি টেনে আনো ')+num(c.number));number.tabIndex=-1;
 const ends=n('div',null,'kids-round-ends'),endButtons=[];
 const refresh=()=>endButtons.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.roundEnd)===state.roundPick)));
 const choose=val=>{if(locked)return;state.roundPick=val;state.feedback=null;refresh();challengeFeedback(c);};
 for(const val of [c.low,c.high]){const b=n('button',num(val),'kids-round-end');b.type='button';b.dataset.roundEnd=val;b.setAttribute('aria-label',L('Round to ','দশক নাও ')+num(val));tapOrKey(b,()=>choose(val));ends.append(b);endButtons.push(b);}
 let press=null,dragged=false;
 number.addEventListener('pointerdown',e=>{if(locked||!e.isPrimary||e.button!==0)return;press={id:e.pointerId,x:e.clientX,y:e.clientY};dragged=false;number.setPointerCapture(e.pointerId);});
 number.addEventListener('pointermove',e=>{if(press?.id!==e.pointerId)return;if(Math.hypot(e.clientX-press.x,e.clientY-press.y)>8){dragged=true;number.classList.add('kids-round-dragging');number.style.transform='translate('+ (e.clientX-press.x)+'px,'+(e.clientY-press.y)+'px) translateX(-50%)';}});
 number.addEventListener('pointerup',e=>{if(press?.id!==e.pointerId)return;number.classList.remove('kids-round-dragging');number.style.transform='';if(dragged){const hit=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-round-end]');if(hit&&ends.contains(hit))choose(Number(hit.dataset.roundEnd));else{const box=rail.getBoundingClientRect(),x=(e.clientX-box.left)/box.width;if(e.clientY>=box.top&&e.clientY<=box.bottom){if(x>=0&&x<=.16)choose(c.low);else if(x>=.84&&x<=1)choose(c.high);}}}press=null;});
 number.addEventListener('pointercancel',()=>{press=null;number.classList.remove('kids-round-dragging');number.style.transform='';});
 rail.setAttribute('role','group');rail.setAttribute('aria-label',L('Number line from ','সংখ্যারেখা ')+num(c.low)+L(' to ',' থেকে ')+num(c.high)+L(', marker at ',', চিহ্ন ')+num(c.number));rail.append(scale,number);board.append(rail,ends);quick.append(board);interactiveControls(c,()=>state.roundPick===null?null:state.roundPick===c.answer,renderRoundTen,refresh);refresh();
}

function renderSeriesSwitch(c){
 quick.replaceChildren();quick.append(n('p',txt(c.q),'kids-question'));
 if(!state.circuitSwitches)state.circuitSwitches=[...c.switches];
 const diagram=el('svg',{viewBox:'0 0 300 160',class:'kids-circuit-diagram',role:'img'}),controls=n('div',null,'kids-circuit-controls'),status=n('p',null,'kids-circuit-status');
 status.setAttribute('role','status');
 const buttons=[];
 function refresh(){
  const sw=state.circuitSwitches,glows=sw.every(Boolean);diagram.replaceChildren();diagram.setAttribute('aria-label',L('Virtual series loop. Switch A ','কাল্পনিক শ্রেণি বর্তনী। সুইচ A ')+(sw[0]?L('closed','বন্ধ'):L('open','খোলা'))+L(', switch B ',', সুইচ B ')+(sw[1]?L('closed','বন্ধ'):L('open','খোলা'))+L(', lamp ',', বাতি ')+(glows?L('glowing','জ্বলছে'):L('off','নিভে আছে')));
  // Diagram of an isolated fictional circuit: no physical wiring instructions.
  diagram.append(path('M30 130 V35 H65 M105 35 H170 M210 35 H270 V63 M270 97 V130 H151 M139 130 H30','none'),line(139,114,139,146),line(151,121,151,139));
  [65,170].forEach((x,i)=>{diagram.append(circle(x,35,4,paint.ink),circle(x+40,35,4,paint.ink),line(x,35,x+40,sw[i]?35:12,sw[i]?'#347e69':'#b35c24'),label(x+20,61,i===0?'A':'B',13));});
  diagram.append(circle(270,80,17,glows?paint.yellow:paint.paper),path('M259 69 L281 91 M281 69 L259 91','none'));
  if(glows){for(const [x1,y1,x2,y2] of [[270,57,270,50],[289,63,295,58],[289,97,295,102],[250,63,244,58],[250,97,244,102]])diagram.append(line(x1,y1,x2,y2,'#ecb348'));}
  buttons.forEach((b,i)=>{const name=i===0?'A':'B';b.textContent=name+' · '+(sw[i]?L('Closed','বন্ধ'):L('Open','খোলা'));b.setAttribute('aria-pressed',String(sw[i]));b.setAttribute('aria-label',L('Switch ','সুইচ ')+name+', '+(sw[i]?L('closed','বন্ধ'):L('open','খোলা')));});
  status.textContent=glows?L('Lamp on','বাতি জ্বলছে'):L('Lamp off','বাতি নিভে আছে');status.dataset.glow=String(glows);
 }
 for(let i=0;i<2;i++){const b=n('button',null,'kids-circuit-switch');b.type='button';b.dataset.circuitSwitch=i;tapOrKey(b,()=>{if(locked)return;state.circuitSwitches[i]=!state.circuitSwitches[i];state.feedback=null;refresh();challengeFeedback(c);});controls.append(b);buttons.push(b);}
 quick.append(diagram,controls,status);
 interactiveControls(c,()=>c.mode==='glow'?state.circuitSwitches.every(Boolean):state.circuitSwitches.filter(v=>!v).length===1,renderSeriesSwitch,refresh);refresh();
}
function renderChallenge(){
 const c=state.adult?challenges.find(x=>x.g===state.grade&&x.s===state.subject):currentSession()?.current?.quick;if(!c)return;
 if(c.format==='histogram'){renderHistogram(c);return;}
 if(c.format==='vocab-match'){renderVocabulary(c);return;}
 if(c.format==='sliding'){renderSliding(c);return;}
 if(c.format==='animal-sort'){renderAnimalSort(c);return;}
 if(c.format==='order'){renderOrdering(c);return;}
 if(c.format==='calendar'){renderCalendar(c);return;}
 if(c.format==='round-ten'){renderRoundTen(c);return;}
 if(c.format==='series-switch'){renderSeriesSwitch(c);return;}

 quick.replaceChildren();const title=n('h2',L('Quick play','ছোট খেলা'),'kids-quick-heading');quick.append(title,n('p',txt(c.q),'kids-question'));
 if(c.scene){const s=n('div',null,'kids-scene');const descriptions={'pattern:circle,square,circle,?':['Circle, square, circle, blank','বৃত্ত, বর্গ, বৃত্ত, খালি ঘর'],'mirror:left':['Shape on the left of a vertical mirror line','আয়নার রেখার বাম দিকে আকার'],'rain':['Rain cloud','বৃষ্টির মেঘ'],'plants:2,4':['Plant A has two leaves, plant B has four leaves','ক গাছে দুটি পাতা, খ গাছে চারটি পাতা'],'pictograph:4':['Four squares','চারটি বর্গ'],'bars:3,5':['Bar A: 3, bar B: 5','ক স্তম্ভ: ৩, খ স্তম্ভ: ৫'],'vapour':['Water vapour rising','জলীয় বাষ্প উপরে উঠছে']};s.setAttribute('role','img');s.setAttribute('aria-label',c.sceneLabel?txt(c.sceneLabel):c.scene.startsWith('plant-sequence:')?c.scene.split(':')[1].split(',').map(v=>txt(plantLabels[v]||['blank','খালি'])).join(', '):c.scene.startsWith('pictograph:')?L(c.scene.split(':')[1]+' squares','বর্গ '+num(Number(c.scene.split(':')[1]))+'টি'):txt(descriptions[c.scene]||c.q));s.append(art(c.scene));if(c.scene.startsWith('plant-sequence:')||c.scene.startsWith('food-chain:'))s.classList.add('kids-wide-scene');quick.append(s);}
 const counting=c.g===1&&c.s==='mathematics',fractions=c.g===4&&c.s==='mathematics',coords=c.g===3&&c.s==='creative';
 const grid=n('div',null,'kids-choice-grid');if(c.s==='equivalent-fraction')grid.classList.add('kids-equivalent-grid');grid.setAttribute('role','group');grid.setAttribute('aria-label',txt(c.q));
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
  const visualOnly=c.s==='equivalent-fraction'||(c.g<=2&&!(c.g===2&&c.s==='world'))||(c.g===3&&c.s==='world');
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

// Independent vocabulary pools; each round selects only three distinct words.
const vocabularyPools={
 'weather-match':{g:2,items:[['sunshine','Sunshine','রোদ'],['weather-cloud','Cloud','মেঘ'],['weather-rain','Rain','বৃষ্টি'],['lightning','Lightning','বিদ্যুৎ চমক'],['rainbow','Rainbow','রামধনু'],['wind','Wind','হাওয়া']]},

 'transport-match':{g:1,items:[['bus','Bus','বাস'],['train','Train','ট্রেন'],['bicycle','Bicycle','সাইকেল'],['sailboat','Sailboat','পালতোলা নৌকা'],['ship','Ship','জাহাজ'],['aeroplane','Aeroplane','বিমান'],['helicopter','Helicopter','হেলিকপ্টার']]},

 'household-match':{g:1,items:[['chair','Chair','চেয়ার'],['table','Table','টেবিল'],['bed','Bed','খাট'],['fan','Fan','পাখা'],['cup','Cup','কাপ'],['clock','Clock','ঘড়ি']]},
 'staple-food-match':{g:2,items:[['rice','Cooked rice','ভাত'],['roti','Roti','রুটি'],['bread','Sliced bread','পাউরুটি'],['milk','Milk','দুধ'],['egg','Egg','ডিম'],['dal','Dal','ডাল']]},

 'landform-match':{g:3,items:[['mountain','Mountain','পর্বত'],['river','River','নদী'],['lake','Lake','হ্রদ'],['waterfall','Waterfall','জলপ্রপাত'],['island','Island','দ্বীপ'],['valley','Valley','উপত্যকা']]},

 'clothes-match':{g:1,items:[['shirt','Shirt','জামা'],['trousers','Trousers','প্যান্ট'],['shoes','Shoes','জুতো'],['socks','Socks','মোজা'],['hat','Hat','টুপি'],['dress','Dress','ফ্রক']]},
 'body-match':{g:2,items:[['head','Head','মাথা'],['shoulder','Shoulder','কাঁধ'],['elbow','Elbow','কনুই'],['hand','Hand','হাত'],['knee','Knee','হাঁটু'],['foot','Foot','পায়ের পাতা']]},

 'action-match':{g:1,items:[['read','Read','পড়া'],['run','Run','দৌড়ানো'],['jump','Jump','লাফানো'],['write','Write','লেখা'],['swim','Swim','সাঁতার কাটা'],['sleep','Sleep','ঘুমানো']]},
 'animal-match':{g:1,items:[['cat','Cat','বিড়াল'],['dog','Dog','কুকুর'],['cow','Cow','গরু'],['elephant','Elephant','হাতি'],['rabbit','Rabbit','খরগোশ'],['fish','Fish','মাছ']]},
 'object-match':{g:2,items:[['book','Book','বই'],['bag','Bag','ব্যাগ'],['umbrella','Umbrella','ছাতা'],['bell','Bell','ঘণ্টা'],['spoon','Spoon','চামচ'],['key','Key','চাবি']]},
 'bird-match':{g:3,items:[['duck','Duck','হাঁস'],['parrot','Parrot','টিয়া'],['peacock','Peacock','ময়ূর'],['crow','Crow','কাক'],['owl','Owl','পেঁচা']]},

 'fruit-match':{g:1,items:[['apple','Apple','আপেল'],['banana','Banana','কলা'],['mango','Mango','আম'],['orange','Orange','কমলালেবু'],['grapes','Grapes','আঙুর'],['watermelon','Watermelon','তরমুজ']]},
 'flower-match':{g:2,items:[['rose','Rose','গোলাপ'],['sunflower','Sunflower','সূর্যমুখী'],['lotus','Lotus','পদ্ম'],['hibiscus','Hibiscus','জবা'],['marigold','Marigold','গাঁদা']]},
 'vegetable-match':{g:3,items:[['carrot','Carrot','গাজর'],['eggplant','Eggplant','বেগুন'],['peas','Peas','মটরশুঁটি'],['cauliflower','Cauliflower','ফুলকপি'],['cucumber','Cucumber','শসা']]}
};

const backboneAnimals=[
 ['fish','Fish','মাছ',0],['cat','Cat','বিড়াল',0],['rabbit','Rabbit','খরগোশ',0],['duck','Duck','হাঁস',0],
 ['butterfly','Butterfly','প্রজাপতি',1],['snail','Snail','শামুক',1],['earthworm','Earthworm','কেঁচো',1]
];

const spellingWords=[
 {art:'vocab-cat',word:['cat','বিড়াল'],parts:[['c','a','t'],['বি','ড়া','ল']]},
 {art:'vocab-fish',word:['fish','মাছ'],parts:[['f','i','s','h'],['মা','ছ']]},
 {art:'vocab-book',word:['book','বই'],parts:[['b','o','o','k'],['ব','ই']]},
 {art:'vocab-bird',word:['bird','পাখি'],parts:[['b','i','r','d'],['পা','খি']]},
 {art:'vocab-rose',word:['rose','গোলাপ'],parts:[['r','o','s','e'],['গো','লা','প']]},
 {art:'sun',word:['sun','সূর্য'],parts:[['s','u','n'],['সূ','র্য']]}
];
const directions={U:['Up','উপরে','turn-arrow:0'],D:['Down','নীচে','turn-arrow:180'],L:['Left','বামে','turn-arrow:270'],R:['Right','ডানে','turn-arrow:90']};
function shuffledOrder(values){
 let indices=shuffle(values.map((_,i)=>i));if(indices.every((v,i)=>values[v]===values[i])){const j=indices.findIndex(v=>values[v]!==values[indices[0]]);if(j>0)[indices[0],indices[j]]=[indices[j],indices[0]];}return indices;
}
function routeSteps(path){return path.slice(1).map((v,i)=>v===path[i]+3?'D':v===path[i]-3?'U':v===path[i]+1?'R':'L');}

const magneticObjects=[
 ['iron-nail','Iron nail','লোহার পেরেক',0],['steel-clip','Ordinary steel clip','সাধারণ স্টিলের ক্লিপ',0],['iron-washer','Iron washer','লোহার ওয়াশার',0],
 ['wood-spoon','Wooden spoon','কাঠের চামচ',1],['plastic-cup','Plastic cup','প্লাস্টিকের কাপ',1],['copper-wire','Copper wire','তামার তার',1],['aluminium-foil','Aluminium foil','অ্যালুমিনিয়ামের পাত',1]
];
const timelineEvents=[
 {id:'wake',name:['Wake up','ঘুম থেকে ওঠা'],art:'sun',hour:6},
 {id:'school',name:['School','বিদ্যালয়'],art:'vocab-book',hour:8},
 {id:'lunch',name:['Lunch','দুপুরের খাবার'],art:'timeline-meal',hour:12},
 {id:'play',name:['Play','খেলাধুলো'],art:'ball',hour:16},
 {id:'dinner',name:['Dinner','রাতের খাবার'],art:'timeline-meal',hour:19},
 {id:'sleep',name:['Sleep','ঘুম'],art:'vocab-sleep',hour:21}
];

const gregorianMonths=[['January','জানুয়ারি'],['February','ফেব্রুয়ারি'],['March','মার্চ'],['April','এপ্রিল'],['May','মে'],['June','জুন'],['July','জুলাই'],['August','আগস্ট'],['September','সেপ্টেম্বর'],['October','অক্টোবর'],['November','নভেম্বর'],['December','ডিসেম্বর']];
const calendarDays=[['Sun','রবি'],['Mon','সোম'],['Tue','মঙ্গল'],['Wed','বুধ'],['Thu','বৃহঃ'],['Fri','শুক্র'],['Sat','শনি']];
const calendarFullDays=[['Sunday','রবিবার'],['Monday','সোমবার'],['Tuesday','মঙ্গলবার'],['Wednesday','বুধবার'],['Thursday','বৃহস্পতিবার'],['Friday','শুক্রবার'],['Saturday','শনিবার']];
function slidingNeighbours(index){return Array.from({length:6},(_,i)=>i).filter(i=>Math.abs(i%3-index%3)+Math.abs(Math.floor(i/3)-Math.floor(index/3))===1);}
function generatedVisual(id){
 if(id==='more-dots'){const counts=shuffle(Array.from({length:8},(_,i)=>i+1)).slice(0,3);const most=rand(0,1)===1,target=most?Math.max(...counts):Math.min(...counts);return {g:1,s:id,q:most?['Most dots?','সবচেয়ে বেশি?']:['Fewest dots?','সবচেয়ে কম?'],opts:counts.map(v=>[v+' dots',new Intl.NumberFormat('bn-IN').format(v)+'টি বিন্দু','dots:'+v]),a:counts.indexOf(target),why:['Count and compare.','গুনে তুলনা করো।']};}
 if(id==='plant-sequence'){const stages=['seed','root','sprout','flower'],missing=rand(0,3),answer=stages[missing],scene=[...stages];scene[missing]='?';const opts=shuffle(stages).slice(0,3);if(!opts.includes(answer))opts[0]=answer;const choices=shuffle(opts);return {g:2,s:id,q:['Fill the gap','খালি জায়গাটি পূরণ করো'],scene:'plant-sequence:'+scene.join(','),opts:choices.map(v=>[...plantLabels[v],'plant-stage:'+v]),a:choices.indexOf(answer),why:['Seed, root, seedling, flower.','বীজ, শিকড়, চারা, ফুল।']};}
 if(id==='histogram'){const counts=[rand(1,4),rand(1,4),rand(1,4)],values=shuffle(counts.flatMap((count,i)=>Array.from({length:count},()=>rand(i*10,i*10+9))));return {g:4,s:id,format:'histogram',counts,values,q:['Draw the histogram','হিস্টোগ্রাম আঁকো'],why:['Each bar counts readings in its range.','প্রতি স্তম্ভ ওই সময়সীমায় কতটি তথ্য আছে তা দেখায়।']};}
 if(id==='same-count'){
  const count=rand(3,7),choices=shuffle([count,...shuffle([2,3,4,5,6,7].filter(v=>v!==count)).slice(0,2)]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:1,s:id,q:['Same number?','সমান সংখ্যা?'],scene:'cluster:'+count+',loose',sceneLabel:[count+' dots spread out',bn(count)+'টি ছড়ানো বিন্দু'],opts:choices.map(v=>[v+' dots',bn(v)+'টি বিন্দু','cluster:'+v+',row']),a:choices.indexOf(count),why:['The number stays the same, even when dots move.','বিন্দু সাজানোর ধরন বদলালেও সংখ্যা একই থাকে।']};
 }
 if(id==='animal-home'){
  const homes=[{animal:'fish',question:['Fish lives where?','মাছ কোথায় থাকে?'],name:['Fish','মাছ'],home:'pond',why:['A fish can live in water.','মাছ জলে থাকতে পারে।']},{animal:'bird',question:['Bird keeps eggs where?','পাখি ডিম রাখে কোথায়?'],name:['Bird','পাখি'],home:'nest',why:['A bird can keep eggs in a nest.','পাখি বাসায় ডিম রাখতে পারে।']},{animal:'rabbit',question:['Rabbit shelters where?','খরগোশ কোথায় আশ্রয় নেয়?'],name:['Rabbit','খরগোশ'],home:'burrow',why:['A rabbit can shelter in a burrow.','খরগোশ গর্তে আশ্রয় নিতে পারে।']}];
  const chosen=homes[rand(0,homes.length-1)],choices=shuffle([['Pond','পুকুর','pond'],['Nest','পাখির বাসা','nest'],['Burrow','গর্ত','burrow']]);
  return {g:2,s:id,q:chosen.question,scene:chosen.animal,sceneLabel:chosen.name,opts:choices,a:choices.findIndex(v=>v[2]===chosen.home),why:chosen.why};
 }
 if(id==='water-scale'){
  const level=rand(1,5),answer=100*level,choices=shuffle([answer,...shuffle([100,200,300,400,500].filter(v=>v!==answer)).slice(0,2)]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:3,s:id,q:['How much water (mL)?','কত মিলিলিটার জল?'],scene:'water-scale:'+level,sceneLabel:['Water at mark '+level+', each step 100 mL','জল '+bn(level)+' নম্বর দাগে; প্রতি ধাপ ১০০ মিলিলিটার'],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(answer),why:[level+' steps × 100 mL = '+answer+' mL.',bn(level)+' ধাপ × ১০০ মিলিলিটার = '+bn(answer)+' মিলিলিটার।']};
 }
 if(id==='fence-length'){
  const w=rand(3,8),h=rand(2,5),answer=2*(w+h),choices=shuffle([answer,...[w+h,w*h,answer+2,answer-2].filter((v,i,a)=>v!==answer&&a.indexOf(v)===i).slice(0,2)]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:4,s:id,q:['Fence length (m)?','বেড়ার মোট দৈর্ঘ্য (মিটার)?'],scene:'fence-grid:'+w+','+h,sceneLabel:['Rectangular garden '+w+' m by '+h+' m','আয়তাকার বাগান '+bn(w)+' মিটার × '+bn(h)+' মিটার'],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(answer),why:[w+' + '+h+' + '+w+' + '+h+' = '+answer+' m.',bn(w)+' + '+bn(h)+' + '+bn(w)+' + '+bn(h)+' = '+bn(answer)+' মিটার।']};
 }
 if(id==='outline-match'){
  const names={kite:['Kite','ঘুড়ি'],spoon:['Spoon','চামচ'],key:['Key','চাবি']},keys=Object.keys(names),target=keys[rand(0,2)],choices=shuffle(keys);
  return {g:1,s:id,q:['Match the outline','আকারটি মেলাও'],scene:'outline-match:'+target+',colour',sceneLabel:names[target],opts:choices.map(v=>[...names[v],'outline-match:'+v+',dark']),a:choices.indexOf(target),why:['The matching shape has the same outline.','মিলে যাওয়া আকারটির বাইরের রেখা একই।']};
 }
 if(id==='tally-count'){
  const count=rand(5,14),groups=Math.floor(count/5),tail=count%5,choices=shuffle([count,count-1,count+1]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:2,s:id,q:['Count the tally marks','ট্যালি চিহ্ন গোনো'],scene:'tally:'+count,sceneLabel:[groups+' groups of five and '+tail+' extra marks',bn(groups)+'টি পাঁচের দল ও '+bn(tail)+'টি আলাদা দাগ'],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(count),why:['Each crossed bundle has five marks. Total '+count+'.','প্রতি আড়াআড়ি কাটা দলে পাঁচটি দাগ। মোট '+bn(count)+'।']};
 }
 if(id==='food-chain'){
  const names={grain:['Grain','শস্য'],mouse:['Mouse','ইঁদুর'],owl:['Owl','পেঁচা'],rabbit:['Rabbit','খরগোশ'],fish:['Fish','মাছ'],leaf:['Leaf','পাতা'],caterpillar:['Caterpillar','শুঁয়োপোকা'],bird:['Bird','পাখি'],grass:['Grass','ঘাস'],grasshopper:['Grasshopper','ঘাসফড়িং'],frog:['Frog','ব্যাঙ'],seed:['Seed','বীজ']};
  const examples=[{chain:['grain','mouse'],choices:['owl','rabbit','fish'],why:['An owl can hunt a mouse.','পেঁচা ইঁদুর শিকার করতে পারে।']},{chain:['leaf','caterpillar'],choices:['bird','rabbit','seed'],why:['A bird can eat a caterpillar.','পাখি শুঁয়োপোকা খেতে পারে।']},{chain:['grass','grasshopper'],choices:['frog','rabbit','leaf'],why:['A frog can eat a grasshopper.','ব্যাঙ ঘাসফড়িং খেতে পারে।']}];
  const r=examples[rand(0,2)],target=r.choices[0],choices=shuffle(r.choices);
  return {g:3,s:id,q:['Who may eat the second?','দ্বিতীয়টিকে কে খেতে পারে?'],scene:'food-chain:'+r.chain.concat('?').join(','),sceneLabel:[names[r.chain[0]][0]+' → '+names[r.chain[1]][0]+' → ?',names[r.chain[0]][1]+' → '+names[r.chain[1]][1]+' → ?'],opts:choices.map(v=>[...names[v],v]),a:choices.indexOf(target),why:r.why};
 }
 if(id==='angle-kind'){
  const kind=rand(0,2),angle=kind===1?90:kind===0?rand(30,60):rand(120,150),options=[['Acute','সূক্ষ্মকোণ','angle:45'],['Right','সমকোণ','angle:90'],['Obtuse','স্থূলকোণ','angle:135']],choices=shuffle(options),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v),facts=[['Smaller than a right angle.','সমকোণের চেয়ে ছোট।'],['Exactly one quarter turn.','ঠিক এক-চতুর্থাংশ ঘূর্ণন।'],['Larger than a right angle but below a straight angle.','সমকোণের চেয়ে বড়, সরলকোণের চেয়ে ছোট।']];
  return {g:4,s:id,q:['Which kind of angle?','কোন ধরনের কোণ?'],scene:'angle:'+angle,sceneLabel:['An angle of '+angle+' degrees',bn(angle)+' ডিগ্রির একটি কোণ'],opts:choices,a:choices.findIndex(v=>v===options[kind]),why:facts[kind]};
 }

 if(id==='sense-match'){
  const options=[['Eyes','চোখ','eye'],['Ears','কান','ear'],['Nose','নাক','nose']],r=[
   {scene:'sun',label:['Sunlight','সূর্যের আলো'],question:['See the light with?','আলো দেখি কী দিয়ে?'],target:'eye',why:['Eyes help us see.','চোখ দিয়ে আমরা দেখি।']},
   {scene:'bell',label:['Ringing bell','ঘণ্টা'],question:['Hear the bell with?','ঘণ্টার শব্দ শুনি কী দিয়ে?'],target:'ear',why:['Ears help us hear.','কান দিয়ে আমরা শুনি।']},
   {scene:'rose',label:['A rose','গোলাপ'],question:['Smell the rose with?','গোলাপের গন্ধ নিই কী দিয়ে?'],target:'nose',why:['The nose helps us smell.','নাক দিয়ে আমরা গন্ধ পাই।']}
  ][rand(0,2)],choices=shuffle(options);
  return {g:1,s:id,q:r.question,scene:r.scene,sceneLabel:r.label,opts:choices,a:choices.findIndex(v=>v[2]===r.target),why:r.why};
 }
 if(id==='quarter-turn'){
  const start=rand(0,3),right=rand(0,1)===1,target=(start+(right?1:3))%4,names=[['Up','উপরে'],['Right','ডানে'],['Down','নীচে'],['Left','বামে']],choices=shuffle([target,...shuffle([0,1,2,3].filter(v=>v!==target)).slice(0,2)]);
  return {g:2,s:id,q:right?['Turn a quarter clockwise','ঘড়ির কাঁটার দিকে চার ভাগের এক ভাগ ঘোরাও']:['Turn a quarter anticlockwise','ঘড়ির কাঁটার বিপরীত দিকে চার ভাগের এক ভাগ ঘোরাও'],scene:'turn-arrow:'+start*90,sceneLabel:['Arrow points '+names[start][0], 'তীর '+names[start][1]+' দেখাচ্ছে'],opts:choices.map(v=>[...names[v],'turn-arrow:'+v*90]),a:choices.indexOf(target),why:[names[start][0]+' → '+names[target][0],names[start][1]+' → '+names[target][1]]};
 }
 if(id==='temperature'){
  const value=rand(1,4)*10,bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v),choices=shuffle([value,value-10,value+10]);
  return {g:3,s:id,q:['Read the thermometer (°C)','থার্মোমিটারের পাঠ (°C)'],scene:'thermometer:'+value,sceneLabel:['The liquid reaches graduation '+value+' degrees Celsius','তরল '+bn(value)+' ডিগ্রি সেলসিয়াস দাগ পর্যন্ত উঠেছে'],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(value),why:['Follow the top of the coloured liquid to the scale.','রঙিন তরলের উপরের সীমা থেকে স্কেলের পাঠ নাও।']};
 }
 if(id==='data-table'){
  const values=shuffle(Array.from({length:14},(_,i)=>i+2)).slice(0,4),target=rand(0,3),row=target<2?['Books','বই']:['Balls','বল'],col=target%2===0?['Sunny day','রোদের দিন']:['Rainy day','বৃষ্টির দিন'],choices=shuffle([values[target],...shuffle(values.filter(v=>v!==values[target])).slice(0,2)]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:4,s:id,q:[row[0]+' on '+col[0].toLowerCase()+'?',col[1]+' '+row[1]+' কত?'],scene:'table-grid:'+values.join(','),sceneLabel:['Sunny day, rainy day: books '+values[0]+', '+values[1]+'; balls '+values[2]+', '+values[3],'রোদের দিন, বৃষ্টির দিন: বই '+bn(values[0])+', '+bn(values[1])+'; বল '+bn(values[2])+', '+bn(values[3])],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(values[target]),why:['Find the row and column; read their meeting cell.','সারি ও স্তম্ভ মেলাও; যেখানে মিলেছে সেই ঘরের সংখ্যা পড়ো।']};
 }

 if(vocabularyPools[id]){
  const p=vocabularyPools[id],words=shuffle(p.items).slice(0,3),figures=shuffle(words);
  // Never start with every correct pair already visually aligned.
  if(figures.every((v,i)=>v[0]===words[i][0]))[figures[0],figures[1]]=[figures[1],figures[0]];
  return {g:p.g,s:id,format:'vocab-match',q:['Match names to pictures','নামের সঙ্গে ছবি মেলাও'],words,figures,why:['Each name matches its picture.','প্রতিটি নামের সঙ্গে তার ছবি মেলে।']};
 }
 if(id==='slide-puzzle'){
  const target=[1,2,3,4,5,0],tiles=[...target];let blank=5,previous=-1,steps=rand(5,9);
  for(let i=0;i<steps;i++){const moves=slidingNeighbours(blank).filter(v=>v!==previous),next=moves[rand(0,moves.length-1)];[tiles[blank],tiles[next]]=[tiles[next],tiles[blank]];previous=blank;blank=next;}
  if(tiles.every((v,i)=>v===target[i])){const next=slidingNeighbours(blank)[0];[tiles[blank],tiles[next]]=[tiles[next],tiles[blank]];}
  return {g:4,s:id,format:'sliding',q:['Slide into order','খালি ঘরে সরিয়ে সাজাও'],tiles,target,why:['The tiles are in order.','সংখ্যাগুলি ক্রমানুসারে সাজানো হয়েছে।']};
 }

 if(id==='backbone-sort'){
  const items=shuffle([0,1].flatMap(bin=>shuffle(backboneAnimals.filter(v=>v[3]===bin)).slice(0,2)));
  return {g:4,s:id,format:'animal-sort',q:['Sort the animals','প্রাণীগুলি ভাগ করো'],bins:[['Has a backbone','মেরুদণ্ড আছে'],['No backbone','মেরুদণ্ড নেই']],items,why:['Fish, birds and mammals have backbones; butterflies, earthworms and snails do not.','মাছ, পাখি ও স্তন্যপায়ীর মেরুদণ্ড আছে; প্রজাপতি, কেঁচো ও শামুকের নেই।']};
 }

 if(id==='spelling-order'){
  const item=spellingWords[rand(0,spellingWords.length-1)],orders=item.parts.map(shuffledOrder);
  return {g:2,s:id,format:'order',kind:'spelling',q:['Build the picture word','ছবির নামটি সাজাও'],item,orders,why:['The picture word is '+item.word[0]+'.','ছবির নাম '+item.word[1]+'।']};
 }

 if(id==='equivalent-fraction'){
  const seeds=[];for(let b=2;b<=5;b++)for(let a=1;a<b;a++)if(!Array.from({length:a-1},(_,i)=>i+2).some(d=>a%d===0&&b%d===0))for(let k=2;k<=3;k++)if(b*k<=12)seeds.push([a,b,k]);
  const [a,b,k]=seeds[rand(0,seeds.length-1)],den=b*k,target=a*k,choices=shuffle([target-1,target,target+1]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v),des=(n,d)=>[n+' of '+d+' equal parts shaded',bn(d)+'টি সমান ভাগের '+bn(n)+'টি রঙিন'];
  return {g:4,s:id,q:['Match the shaded amount','সমান রঙিন অংশ মেলাও'],scene:'equivalent-strip:'+a+','+b,sceneLabel:des(a,b),opts:choices.map(n=>[...des(n,den),'equivalent-strip:'+n+','+den]),a:choices.indexOf(target),why:[a+'/'+b+' = '+target+'/'+den,bn(a)+'/'+bn(b)+' = '+bn(target)+'/'+bn(den)]};
 }
 if(id==='fraction-order'){
  const candidates=[];for(let d=3;d<=8;d++)for(let a=1;a<d;a++)candidates.push([a,d]);
  const values=[];for(const f of shuffle(candidates)){if(!values.some(v=>v[0]*f[1]===f[0]*v[1]))values.push(f);if(values.length===3)break;}
  values.sort((a,b)=>a[0]*b[1]-b[0]*a[1]);const keys=values.map(v=>v.join('/')),order=shuffledOrder(keys);
  return {g:3,s:id,format:'order',kind:'fraction',q:['Smallest to largest','ছোট থেকে বড় সাজাও'],values,order,why:['Compare shaded parts of equal-sized bars.','সমান আকারের দণ্ডের রঙিন অংশ তুলনা করো।']};
 }
 if(id==='route-order'){
  // A non-self-intersecting contiguous route on a 3 × 3 grid.
  let path=[];while(path.length<4){path=[rand(0,8)];while(path.length<5){const k=path.at(-1),next=shuffle(Array.from({length:9},(_,i)=>i).filter(i=>!path.includes(i)&&Math.abs(i%3-k%3)+Math.abs(Math.floor(i/3)-Math.floor(k/3))===1));if(!next.length)break;path.push(next[0]);}if(new Set(routeSteps(path)).size<2)path=[];}
  const steps=routeSteps(path),order=shuffledOrder(steps);
  return {g:4,s:id,format:'order',kind:'route',q:['Follow the pictured route','ছবির পথটি অনুসরণ করো'],path,steps,order,why:['Start at the round marker and follow the line to the square.','গোল চিহ্ন থেকে রেখা ধরে চৌকো চিহ্নে পৌঁছাও।']};
 }

 if(id==='odd-picture'){
  const pools=[vocabularyPools['fruit-match'].items,vocabularyPools['animal-match'].items,vocabularyPools['object-match'].items],base=rand(0,2),other=shuffle([0,1,2].filter(v=>v!==base))[0],same=shuffle(pools[base]).slice(0,2),different=shuffle(pools[other])[0],choices=shuffle([...same,different]),names=[['fruits','ফল'],['animals','প্রাণী'],['everyday objects','দৈনন্দিন ব্যবহার্য বস্তু']];
  return {g:1,s:id,q:['Find the odd one out','অন্যরকম ছবিটি খুঁজে নাও'],opts:choices.map(v=>[v[1],v[2],'vocab-'+v[0]]),a:choices.indexOf(different),why:['The other two are '+names[base][0]+'.','অন্য দুটি '+names[base][1]+'।']};
 }
 if(id==='read-shape-sentence'){
  const shapes=['circle','square','triangle'],colors=['red','blue','green'],shape=shapes[rand(0,2)],color=colors[rand(0,2)],count=rand(1,3),changedShape=shuffle(shapes.filter(v=>v!==shape))[0],changedColor=shuffle(colors.filter(v=>v!==color))[0],changedCount=shuffle([1,2,3].filter(v=>v!==count))[0],target=[shape,color,count],distractors=shuffle([[changedShape,color,count],[shape,changedColor,count],[shape,color,changedCount]]).slice(0,2),choices=shuffle([target,...distractors]);
  const names={circle:['circle','বৃত্ত'],square:['square','বর্গ'],triangle:['triangle','ত্রিভুজ'],red:['red','লাল'],blue:['blue','নীল'],green:['green','সবুজ']},phrase=v=>[[ 'One','Two','Three'][v[2]-1]+' '+names[v[1]][0]+' '+names[v[0]][0]+(v[2]>1?'s':''),['একটি','দুটি','তিনটি'][v[2]-1]+' '+names[v[1]][1]+' '+names[v[0]][1]];
  return {g:2,s:id,q:phrase(target),opts:choices.map(v=>[...phrase(v),'read-shapes:'+v.join(',')]),a:choices.indexOf(target),why:['Match the number, colour and shape.','সংখ্যা, রং ও আকার মেলাও।']};
 }
 if(id==='compass-place'){
  const options=[['House','বাড়ি','map-house'],['Hill','পাহাড়','map-hill'],['Pond','পুকুর','pond'],['Tree','গাছ','map-tree']],landmarks=shuffle(options),direction=rand(0,3),dirs=[['north','উত্তরে'],['east','পূর্বে'],['south','দক্ষিণে'],['west','পশ্চিমে']],correct=landmarks[direction],choices=shuffle([correct,...shuffle(options.filter(v=>v!==correct)).slice(0,2)]);
  return {g:3,s:id,q:['What is '+dirs[direction][0]+' of the school?','বিদ্যালয়ের '+dirs[direction][1]+' কী আছে?'],scene:'map-compass:'+landmarks.map(v=>v[2]).join(','),sceneLabel:['School at centre; '+landmarks.map((v,i)=>dirs[i][0]+': '+v[0]).join(', '),'মাঝে বিদ্যালয়; '+landmarks.map((v,i)=>dirs[i][1]+': '+v[1]).join(', ')],opts:choices,a:choices.indexOf(correct),why:[correct[0]+' is to the '+dirs[direction][0]+'.',correct[1]+' বিদ্যালয়ের '+dirs[direction][1]+'।']};
 }
 if(id==='scale-distance'){
  const steps=rand(3,6),unit=[2,3,5,10][rand(0,3)],answer=steps*unit,vertical=rand(0,1)===1,choices=shuffle([answer,answer+unit,answer-unit]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:4,s:id,q:['Each block is '+unit+' m. A to B?','প্রতি ঘর '+bn(unit)+' মিটার। A থেকে B কত?'],scene:'scale-road:'+steps+','+(vertical?'v':'h')+','+unit,sceneLabel:[steps+' equal blocks, '+unit+' metres each, from A to B','A থেকে B '+bn(steps)+'টি সমান ঘর, প্রতিটি '+bn(unit)+' মিটার'],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(answer),why:[steps+' × '+unit+' = '+answer+' m.',bn(steps)+' × '+bn(unit)+' = '+bn(answer)+' মিটার।']};
 }

 if(id==='magnetic-sort'){
  const items=shuffle([0,1].flatMap(bin=>shuffle(magneticObjects.filter(v=>v[3]===bin)).slice(0,2)));
  return {g:3,s:id,format:'animal-sort',q:['Sort by magnet','চুম্বকের আকর্ষণ অনুযায়ী সাজাও'],bins:[['Attracted','আকর্ষিত হয়'],['Not noticeably attracted','স্পষ্ট আকর্ষণ হয় না']],items,why:['Iron and ordinary steel are strongly attracted. Wood, plastic, copper and aluminium are not noticeably attracted by a classroom magnet.','লোহা ও সাধারণ স্টিল প্রবলভাবে আকৃষ্ট হয়। কাঠ, প্লাস্টিক, তামা ও অ্যালুমিনিয়াম সাধারণ চুম্বকে স্পষ্টভাবে আকৃষ্ট হয় না।']};
 }
 if(id==='timeline-order'){
  const items=[...timelineEvents.slice(0,2),...shuffle(timelineEvents.slice(2)).slice(0,2)].map(v=>({...v,minutes:v.hour*60+rand(0,1)*30})).sort((a,b)=>a.minutes-b.minutes),order=shuffledOrder(items.map(v=>v.id));
  return {g:4,s:id,format:'order',kind:'timeline',q:['Same day: earliest to latest','একই দিন: আগে থেকে পরে সাজাও'],items,order,why:['Order the morning times before afternoon and evening times. 12 PM is noon.','সকালের সময়ের পরে দুপুর, বিকেল ও রাতের সময় সাজাও। 12 PM হল দুপুর।']};
 }

 if(id==='same-length'){
  const length=rand(3,7),layout=rand(0,1)===1?'left':'right',other=layout==='left'?'right':'left',choices=shuffle([length,...shuffle([2,3,4,5,6,7].filter(v=>v!==length)).slice(0,2)]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:1,s:id,q:['Same length?','সমান দৈর্ঘ্য?'],scene:'same-length-bar:'+length+','+layout,sceneLabel:['Bar of '+length+' equal units',bn(length)+' সমান এককের দণ্ড'],opts:choices.map(v=>[v+' units long',bn(v)+' একক লম্বা','same-length-bar:'+v+','+other]),a:choices.indexOf(length),why:['Moving a bar does not change its length.','দণ্ডটি সরালেও তার দৈর্ঘ্য বদলায় না।']};
 }
 if(id==='ruler-difference'){
  const start=rand(1,4),length=rand(2,10-start),end=start+length,choices=shuffle([length,end,...[length-1,length+1].filter(v=>v!==end).slice(0,1)]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:2,s:id,q:['Stick length (cm)?','কাঠির দৈর্ঘ্য (সেমি)?'],scene:'nz-ruler:'+start+','+length,sceneLabel:['Starts at '+start+' cm and ends at '+end+' cm','শুরু '+bn(start)+' সেমি, শেষ '+bn(end)+' সেমি'],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(length),why:[end+' − '+start+' = '+length+' cm.',bn(end)+' − '+bn(start)+' = '+bn(length)+' সেমি।']};
 }
 if(id==='irregular-area'){
  const rows=[rand(2,5),rand(2,5),rand(2,5)].sort((a,b)=>b-a);if(rows[0]===rows[2])rows[2]--;
  const area=rows.reduce((a,b)=>a+b,0),choices=shuffle([area,area-1,area+1]),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:4,s:id,q:['Area in unit squares?','ক্ষেত্রফল (একক বর্গ)?'],scene:'unit-area:'+rows.join(','),sceneLabel:['Three rows of unit squares: '+rows.join(', '),'একক বর্গের তিনটি সারি: '+rows.map(bn).join(', ')],opts:choices.map(v=>[String(v),bn(v),'number:'+v]),a:choices.indexOf(area),why:[rows.join(' + ')+' = '+area+' unit squares.',rows.map(bn).join(' + ')+' = '+bn(area)+' একক বর্গ।']};
 }

 if(id==='calendar-travel'){
  const year=rand(2025,2029),month=rand(0,11),days=new Date(Date.UTC(year,month+1,0)).getUTCDate(),first=new Date(Date.UTC(year,month,1)).getUTCDay(),delta=rand(2,6)*(rand(0,1)?1:-1);
  const start=rand(1+Math.max(0,-delta),days-Math.max(0,delta)),answer=start+delta,after=delta>0,steps=Math.abs(delta),bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v);
  return {g:3,s:id,format:'calendar',q:[steps+' days '+(after?'after':'before')+' the marked date?', 'চিহ্নিত দিনের '+bn(steps)+' দিন '+(after?'পরে':'আগে')+'?'],year,month,days,first,start,delta,answer,why:[start+(after?' + ':' − ')+steps+' = '+answer+'.',bn(start)+(after?' + ':' − ')+bn(steps)+' = '+bn(answer)+'।']};
 }
 if(id==='round-ten'){
  const low=10*rand(1,29),offset=rand(1,9),number=low+offset,high=low+10,answer=offset<5?low:high,bn=v=>new Intl.NumberFormat('bn-IN',{useGrouping:false}).format(v),why=offset===5?['Halfway between two tens; round up to '+high+'.','দুটি দশকের ঠিক মাঝে; বড় দশক '+bn(high)+' নাও।']:[number+' is closer to '+answer+'.',bn(number)+' সংখ্যাটি '+bn(answer)+'-এর কাছে।'];
  return {g:4,s:id,format:'round-ten',q:['Round to the nearest ten','নিকটতম দশক নাও'],low,high,offset,number,answer,why};
 }

 if(id==='water-cycle'){
  const pond=rand(0,1)===0,body=pond?['Pond','পুকুর']:['Lake','হ্রদ'],items=[
   {id:'water',name:body,art:pond?'pond':'vocab-lake'},
   {id:'evaporate',name:['Evaporation','বাষ্পীভবন'],art:'cycle-evaporate'},
   {id:'cloud',name:['Cloud forms','মেঘ তৈরি হয়'],art:'cycle-cloud'},
   {id:'rain',name:['Rain returns','বৃষ্টি ফিরে আসে'],art:'cycle-rain'}
  ],order=shuffledOrder(items.map(v=>v.id));
  return {g:3,s:id,format:'order',kind:'water-cycle',q:['Order: '+(pond?'pond':'lake')+' → back to '+(pond?'pond':'lake'),'সাজাও: '+body[1]+' → আবার '+body[1]],items,order,why:[body[0]+' water evaporates; vapour cools and forms cloud droplets. Rain can return water to the '+body[0].toLowerCase()+'.',(pond?'পুকুরের':'হ্রদের')+' জল বাষ্প হয়; বাষ্প ঠান্ডা হয়ে মেঘের জলকণা তৈরি করে। বৃষ্টি আবার সেখানে জল ফেরাতে পারে।']};
 }
 if(id==='series-switch'){
  const mode=rand(0,1)===0?'glow':'one-open',choices=mode==='glow'?[[false,false],[true,false],[false,true]]:[[true,true],[false,false]],switches=choices[rand(0,choices.length-1)];
  return {g:4,s:id,format:'series-switch',mode,switches,q:mode==='glow'?['Make the lamp glow','বাতিটি জ্বালাও']:['Open exactly one switch','ঠিক একটি সুইচ খোলো'],why:['The lamp glows only when both switches in the model are closed.','এই মডেলে দুটি সুইচই বন্ধ থাকলে বাতি জ্বলে।']};
 }
 throw Error('Unknown visual challenge');
}
function extraVisualEntries(grade){return ({1:['more-dots','same-count','outline-match','sense-match','fruit-match','animal-match','action-match','odd-picture','clothes-match','same-length','household-match','transport-match'],2:['plant-sequence','animal-home','tally-count','quarter-turn','flower-match','object-match','spelling-order','read-shape-sentence','body-match','ruler-difference','staple-food-match','weather-match'],3:['water-scale','food-chain','temperature','vegetable-match','bird-match','fraction-order','compass-place','magnetic-sort','landform-match','calendar-travel','water-cycle'],4:['histogram','fence-length','angle-kind','data-table','slide-puzzle','backbone-sort','route-order','scale-distance','timeline-order','irregular-area','round-ten','series-switch','equivalent-fraction']}[grade]||[]).map(id=>({type:'visual',id}));}
const skillNames={'equivalent-fraction':['Equivalent fractions','সমতুল ভগ্নাংশ'],'weather-match':['Weather words','আবহাওয়ার শব্দ'],'transport-match':['Transport words','যানবাহনের নাম'],'water-cycle':['Water cycle','জলচক্র'],'series-switch':['Closed electric loop','বদ্ধ বৈদ্যুতিক বর্তনী'],'calendar-travel':['Calendar dates','ক্যালেন্ডারের তারিখ'],'round-ten':['Nearest ten','নিকটতম দশক'],'household-match':['Household words','ঘরের জিনিসের নাম'],'staple-food-match':['Food words','খাবারের নাম'],'same-length':['Compare lengths','দৈর্ঘ্য তুলনা'],'ruler-difference':['Read a ruler','স্কেল দিয়ে মাপা'],'landform-match':['Landform words','ভূমিরূপের নাম'],'irregular-area':['Unit-square area','একক বর্গে ক্ষেত্রফল'],'clothes-match':['Clothes words','পোশাকের নাম'],'body-match':['Body words','শরীরের অঙ্গের নাম'],'magnetic-sort':['Magnetic materials','চুম্বকে আকৃষ্ট বস্তু'],'timeline-order':['Daily timeline','দিনের সময়ক্রম'],'odd-picture':['Picture groups','ছবির দল'],'read-shape-sentence':['Read a phrase','বাক্যাংশ পড়া'],'compass-place':['Compass directions','দিক নির্ণয়'],'scale-distance':['Map distance','মানচিত্রের দূরত্ব'],'action-match':['Action words','ক্রিয়ার নাম'],'spelling-order':['Picture word','ছবির নাম'],'fraction-order':['Order fractions','ভগ্নাংশ সাজানো'],'route-order':['Route directions','পথের দিক'],'animal-match':['Animal words','প্রাণীর নাম'],'object-match':['Object words','জিনিসের নাম'],'bird-match':['Bird words','পাখির নাম'],'backbone-sort':['Group animals','প্রাণীর শ্রেণিবিন্যাস'],'fruit-match':['Fruit words','ফলের নাম'],'flower-match':['Flower words','ফুলের নাম'],'vegetable-match':['Vegetable words','সবজির নাম'],'slide-puzzle':['Sliding puzzle','ঘর সরানোর ধাঁধা'],'sense-match':['Senses','ইন্দ্রিয়'],'quarter-turn':['Quarter turns','এক-চতুর্থাংশ ঘূর্ণন'],'temperature':['Temperature','তাপমাত্রা'],'data-table':['Read a table','সারণি পড়া'],'outline-match':['Matching outlines','আকার মেলানো'],'tally-count':['Tally marks','ট্যালি চিহ্ন'],'food-chain':['Food chain','খাদ্যশৃঙ্খল'],'angle-kind':['Angles','কোণ'],'same-count':['Same quantity','সমান সংখ্যা'],'animal-home':['Animal homes','প্রাণীর আশ্রয়'],'water-scale':['Measure water','জল মাপা'],'fence-length':['Perimeter','পরিসীমা'],'more-dots':['Compare quantities','সংখ্যা তুলনা'],'plant-sequence':['Plant growth','গাছের বৃদ্ধি'],histogram:['Histogram','হিস্টোগ্রাম'],count:['Counting','গোনা'],sort:['Shapes','আকার'],pattern:['Patterns','নকশা'],story:['Stories','গল্প'],place:['Place value','স্থানীয় মান'],memory:['Word pairs','শব্দজোড়া'],market:['Money','টাকা'],clock:['Clock','ঘড়ি'],array:['Rows','সারি'],fraction:['Fractions','ভগ্নাংশ'],symmetry:['Mirror','প্রতিবিম্ব'],map:['Routes','পথ'],letters:['Letters','বর্ণ'],length:['Length','দৈর্ঘ্য'],sentence:['Sentences','বাক্য'],waste:['Materials','উপকরণ'],balance:['Balance','ভারসাম্য'],shadow:['Shadows','ছায়া'],chart:['Bar chart','স্তম্ভচিত্র'],tiling:['Tiling','টালি'],numberbond:['Number bonds','সংখ্যার অংশ'],wordbuild:['Word building','শব্দ গঠন'],share:['Sharing','ভাগ'],pictureplan:['Position','অবস্থান'],absorb:['Absorption','শোষণ'],scalegraph:['Pictograph','চিত্রলিপি'],decimalgrid:['Decimals','দশমিক'],budget:['Budget','বাজেট'],'quick-language':['Reading','পাঠ'],'quick-mathematics':['Number practice','সংখ্যা অনুশীলন'],'quick-world':['Our world','আমাদের জগৎ'],'quick-creative':['Create','সৃষ্টি']};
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

// Only actual keyboard/assistive activation of Submit or Retry later requests
// a focus handoff. Pointer input and subsequent navigation cancel it.
root.addEventListener('click',e=>{
 const button=e.target instanceof Element?e.target.closest('button'):null;
 const submit=button&&(button===retryLater||quick.contains(button)&&button.classList.contains('kids-submit')||play.contains(button)&&['check','pair-check'].includes(button.dataset.control));
 if(!submit||state.adult||!state.grade)return;
 keyboardActivation=e.detail===0?button:null;
 setTimeout(()=>{if(keyboardActivation===button)keyboardActivation=null;},0);
},true);
document.addEventListener('pointerdown',()=>{pendingKeyboardFocus=null;},true);
document.addEventListener('keydown',()=>{pendingKeyboardFocus=null;},true);
document.addEventListener('focusin',e=>{
 if(pendingKeyboardFocus&&e.target!==pendingKeyboardFocus.trigger&&e.target!==document.body&&e.target!==document.documentElement)pendingKeyboardFocus=null;
},true);
function handoffAfterAdvance(d){
 let target=d.type==='quick'?quick.querySelector('.kids-question'):openedKey===d.key?play.querySelector('.play-instruction'):null;
 if(!target||!target.getClientRects().length)target=sessionSkill;
 if(target!==sessionSkill){target.setAttribute('role','heading');target.setAttribute('aria-level','3');}
 target.tabIndex=-1;target.focus({preventScroll:true});
}
function beginNext(handoff=false){

 const s=currentSession();if(!s)return;
 let d=null;
 const due=s.deferred.findIndex(x=>x.readyAt<=s.sequence&&x.challenge.skill!==s.last);
 if(due>=0)d=s.deferred.splice(due,1)[0].challenge;
 if(!d){if(!s.deck.length){s.deck=shuffle([...games.filter(x=>x.grade===state.grade).map(x=>({type:'game',id:x.id})),...extraGameEntries(state.grade),...extraVisualEntries(state.grade),...challenges.filter(x=>x.g===state.grade).map(x=>({type:'quick',id:x.s}))]);}
  let idx=s.deck.findIndex(x=>entrySkill(x)!==s.last);if(idx<0)idx=0;
  d=nextDescriptor(s.deck.splice(idx,1)[0],s);
 }
 s.sequence++;s.current={...d,key:'g'+state.grade+'-'+s.sequence};s.attempts=0;s.last=d.skill;locked=false;quick.inert=false;play.inert=false;resetQuick();sessionStatus.setAttribute('aria-live','polite');sessionStatus.textContent='';openedKey=null;persist();renderPractice();if(handoff)handoffAfterAdvance(s.current);
}
function progressView(){
 const records=saved.stats[state.grade]||{};progressRows.replaceChildren();
 const legend=n('div',null,'kids-progress-legend');legend.append(n('span',L('Skill','দক্ষতা')));for(const x of [L('Correct challenges','সঠিক চ্যালেঞ্জ'),L('Incorrect attempts','ভুল চেষ্টা'),L('Deferred','পরে')])legend.append(n('span',x));progressRows.append(legend);
 for(const [skill,counts] of Object.entries(records)){const r=n('div',null,'kids-progress-row');r.append(n('strong',txt(skillNames[skill]||[skill,skill])));for(const [key,label] of [['correct',L('Correct challenges','সঠিক চ্যালেঞ্জ')],['incorrect',L('Incorrect attempts','ভুল চেষ্টা')],['deferred',L('Deferred','পরে')]]){const c=n('span',num(counts[key]||0));c.dataset.count=key;c.setAttribute('aria-label',label+': '+num(counts[key]||0));c.title=label;r.append(c);}progressRows.append(r);}
 if(!Object.keys(records).length)progressRows.append(n('p',L('Play to begin.','খেলে শুরু করো।')));
}
function stopTimer(){for(const k of ['ruler','calendar','round'])quick.classList.remove('kids-scaffold-'+k);pendingKeyboardFocus=null;keyboardActivation=null;if(autoTimer)clearTimeout(autoTimer);autoTimer=null;locked=false;quick.inert=false;play.inert=false;sessionStatus.textContent='';openedKey=null;window.SmritiGameSession?.close();}
function recordResult(correct){
 const s=currentSession();if(!s?.current||state.adult||locked)return;
 const record=(saved.stats[state.grade]??={})[s.current.skill]??=((saved.stats[state.grade])[s.current.skill]={correct:0,incorrect:0,deferred:0});
 if(correct){record.correct++;pendingKeyboardFocus=keyboardActivation?{trigger:keyboardActivation,focusAtStart:document.activeElement,grade:state.grade,lang:root.dataset.educationLanguage}:null;locked=true;quick.inert=true;play.inert=true;const grade=state.grade;const key=s.current.key;s.current=null;s.attempts=0;persist();sessionStatus.setAttribute('aria-live','polite');sessionStatus.textContent=L('Great!','দারুণ!');retryLater.hidden=true;progressView();
  autoTimer=setTimeout(()=>{autoTimer=null;const p=pendingKeyboardFocus;pendingKeyboardFocus=null;const focus=document.activeElement,handoff=Boolean(p&&p.grade===grade&&p.lang===root.dataset.educationLanguage&&(focus===document.body||focus===document.documentElement||focus===p.trigger||focus===p.focusAtStart));if(!state.adult&&state.grade===grade){locked=false;beginNext(handoff);}},850);
 }else{record.incorrect++;s.attempts++;persist();retryLater.hidden=s.attempts<3;sessionStatus.setAttribute('aria-live',s.current.type==='game'?'off':'polite');sessionStatus.textContent=retryStatus(applyScaffold());progressView();}
}
retryLater.addEventListener('click',()=>{const s=currentSession();if(!s?.current||s.attempts<3||state.adult||locked)return;const record=saved.stats[state.grade][s.current.skill];record.deferred++;s.deferred.push({challenge:s.current,readyAt:s.sequence+3});s.current=null;s.attempts=0;persist();beginNext(keyboardActivation===retryLater);});
function renderPractice(){
 if(!state.grade){sessionBar.hidden=true;quick.hidden=true;play.hidden=true;window.SmritiGameSession?.close();return;}
 sessionBar.hidden=false;const s=currentSession();progressView();
 if(locked)return;
 if(!s.current){beginNext();return;}
 const d=s.current;retryLater.hidden=s.attempts<3;sessionSkill.textContent=txt(skillNames[d.skill]||[d.skill,d.skill]);sessionBar.dataset.challenge=d.key;sessionBar.dataset.skill=d.skill;
 if(d.type==='quick'){window.SmritiGameSession?.close();play.hidden=true;quick.hidden=false;state.subject=d.id;if(openedKey!==d.key){resetQuick();openedKey=d.key;}renderChallenge();const kind=applyScaffold();if(kind&&sessionStatus.textContent!==retryStatus(kind))sessionStatus.textContent=retryStatus(kind);}
 else{quick.hidden=true;applyScaffold();play.hidden=false;if(openedKey!==d.key&&window.SmritiGameSession?.open(d.id,d.round,d.key))openedKey=d.key;}
}
window.addEventListener('smriti-game-result',e=>{if(!state.adult&&currentSession()?.current?.key===e.detail.key)recordResult(e.detail.correct);});
window.addEventListener('smriti-games-ready',()=>{if(ready&&!state.adult&&currentSession()?.current?.type==='game')renderPractice();});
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
