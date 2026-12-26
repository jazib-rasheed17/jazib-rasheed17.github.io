'use strict';
window.reportFacts={};
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const make=(tag,cls='',text='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=text;return n};
function group(key,fn){const btns=all('[data-'+key+']');btns.forEach(b=>b.onclick=()=>{btns.forEach(el=>el.setAttribute('aria-pressed',String(el===b)));fn(b.getAttribute('data-'+key))})}
group('layer',i=>$('#layer').textContent=['Standardize source fields and data types. Keep the source identifiers so a record can be traced back.','Join related records and define reusable rules once. Test the expected grain before aggregating.','Shape a model around a reporting question and reconcile its totals with the upstream data.','Expose useful datasets or metrics to downstream products, such as a report, dashboard or analysis.'][i]);
group('role',r=>{
 const records=all('[data-demo-scope]');
 records.forEach(row=>{row.hidden=row.dataset.demoScope!==r});
 $('#role').textContent=({A:'Asterquill Works',B:'Braventhorn Systems'}[r])+' · '+records.filter(row=>!row.hidden).length+' of '+records.length+' fictional rows visible.';
});
group('stack',i=>$('#stack-result').textContent=['ClickHouse provides the analytical database where modeled data can be queried.','dbt organizes SQL transformations into models and makes dependencies explicit.','Downstream reporting can use modeled data to answer defined analytical questions.'][i]);
group('report-flow',i=>$('#report-flow').textContent=['Start with a question and define what the report is meant to explain.','Use Claude to shape an outline and a first explanation from approved inputs.','Check each calculation, reconcile the figures and separate observations from interpretations.','Write a clear story and review it against the verified results before sharing.'][i]);
const menu=$('#menu'),nav=$('nav');
function menuOpen(v){nav.classList.toggle('open',v);menu.setAttribute('aria-expanded',String(v));menu.textContent=v?'Close':'Menu'}
menu.onclick=()=>menuOpen(!nav.classList.contains('open'));nav.onclick=()=>menuOpen(false);
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menuOpen(false);menu.focus()}});
const TAU=Math.PI*2, {sin,cos,exp,round}=Math;
function value(x,y,frame){
 const t=frame*TAU/300, u=x/23,v=y/12;
 const peak=(a,b,w,d)=>exp(-(((u-a)/w)**2+((v-b)/d)**2));
 return Math.min(100,round(5+4*(1+sin(u*12+v*8+t))+
  70*peak(.59+.085*sin(t)+.07*sin(5*v-2),.59+.12*sin(t),.145,.34)+
  39*peak(.22+.045*cos(t),.38+.18*sin(t),.135,.27)+
  35*peak(.81,.2+.09*cos(t),.125,.26)+
  17*peak(.28,.91,.16,.16)));
}
const sensorName=i=>'S'+String(i+1).padStart(2,'0');
function setup(c){
 const rect=c.getBoundingClientRect(),w=rect.width,h=rect.height,d=Math.min(2,window.devicePixelRatio||1);
 if(w<1||h<1)return null;
 if(c.width!==round(w*d)||c.height!==round(h*d)){c.width=round(w*d);c.height=round(h*d)}
 const g=c.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);g.lineCap='round';g.lineJoin='round';return {g,w,h};
}
function line(g,pts,stroke,width=1,fill){
 g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));if(fill){g.fillStyle=fill;g.fill()}if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke()}
}
function dot(g,[x,y],r,color){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill()}
function label(g,text,[x,y],align='left',size=11,color='#495562'){g.fillStyle=color;g.textAlign=align;g.font=size+'px ui-monospace,monospace';g.fillText(text,x,y)}
let frame=0, angle=34, sensor=7, step=14, mode='3d', playing=false, raf=0,last=0;
const c=$('#surface'), point=$('#point'),time=$('#time'),play=$('#play'),reduce=matchMedia('(prefers-reduced-motion: reduce)');
function profile(s,f){return Array.from({length:24},(_,x)=>value(x,s,f))}
function smooth(arr,x){
 let i=Math.floor(x),a=x-i;const p=j=>arr[Math.min(23,Math.max(0,i+j))];
 return p(0)+.5*a*(p(1)-p(-1)+a*(2*p(-1)-5*p(0)+4*p(1)-p(2)+a*(3*p(0)-p(-1)-3*p(1)+p(2))));
}
function landscape(ctx,f,deg,hero){
 const {g,w,h}=ctx,theta=deg*Math.PI/180;
 const ww=hero?Math.min(w*.87,w-68):w*.94, L=ww/(cos(theta)+.69*sin(theta)),depth=L*.69;
 const tilt=h*.37/(L*sin(theta)+depth*cos(theta)),zscale=h*(hero ? .46 : .49)/100;
 const P=(x,y,z=0)=>[w*.5+L*(x/23-.5)*cos(theta)+depth*(y/12-.5)*sin(theta),h*.682+tilt*(L*(x/23-.5)*sin(theta)-depth*(y/12-.5)*cos(theta))-z*zscale];
 const fine=w<475?11:12;
 if(hero){
 for(let i=0;i<=24;i+=3)line(g,[P(i,-1.2),P(i,13.5)],'#c2cad3',.8);
 for(let i=0;i<=12;i+=2)line(g,[P(-1,i),P(24,i)],'#c2cad3',.8);
 for(let i=0;i<=12;i+=3){const [a,b]=P(23,i);label(g,sensorName(i),[a+8,b+6],'left',fine)}
 for(const x of [0,5,11,17,23]){let [a,b]=P(x,0);label(g,String(x+1),[a-6,b+19],'center',fine)}
 const [ax,ay]=P(0,0);g.setLineDash([3,4]);
 for(const v of [0,25,50,75,100]){const p=P(0,0,v);line(g,[p,P(0,12,v)],'#bcc6d1',.85);label(g,v,[ax-9,p[1]+4],'right',fine)}
 line(g,[P(0,0),P(0,0,100)],'#8d99a6');g.setLineDash([]);
 }
 const rows=Array.from({length:13},(_,s)=>profile(s,f));
 let prev;
 for(let j=36;j>=0;j--){
  const y=j/3,k=Math.floor(y),a=y-k,pts=[];
  for(let i=0;i<=138;i++){let x=i/6;const z=smooth(rows[k],x)*(1-a)+smooth(rows[Math.min(12,k+1)],x)*a;pts.push(P(x,y,z))}
  const grad=g.createLinearGradient(0,h*.18,0,h*.88);
  grad.addColorStop(0,'#95bce5');grad.addColorStop(.28,'#4d80b6');grad.addColorStop(.61,'#14477d');grad.addColorStop(1,'#07213d');
  const path=[...pts,P(23,y),P(0,y)];
  line(g,path,null,0,grad);
  if(prev){g.beginPath();for(let i=0;i<=138;i+=3){g.moveTo(...prev[i]);g.lineTo(...pts[i])}g.strokeStyle='#bcd6f266';g.lineWidth=.7;g.stroke()}
  line(g,pts,j%3===0?'#c7def5':'#92b7deaa',j%3===0?1.25:.72);
  line(g,[pts.at(-1),P(23,y)],'#102f5066',.7);
  prev=pts;
 }
 if(hero){const row=rows[sensor],selected=Array.from({length:139},(_,i)=>P(i/6,sensor,smooth(row,i/6)));
 line(g,selected,'#071e3566',3);line(g,selected,'#ecffac',1.8);return P(step,sensor,row[step])}
}
function flat({g,w,h},s,f){
 const pos=(x,z)=>[w*.09+x/23*w*.83,h*.84-z/100*h*.62];
 for(let v=0;v<=100;v+=25){line(g,[pos(0,v),pos(23,v)],'#bac6d2');label(g,v,[w*.07,pos(0,v)[1]+3],'right')}
 const p=profile(s,f).map((v,i)=>pos(i,v));line(g,[pos(0,0),...p,pos(23,0)],null,0,'#6c96c133');line(g,p,'#0d3865',2.5);
 p.forEach((q,i)=>{dot(g,q,2.5,'#0d3865');if(i%4===0||i===23)label(g,i+1,[q[0],h*.91],'center')});return p[step]
}
function draw(){
 const ctx=setup(c);if(!ctx)return;const {g,w,h}=ctx;
 const p=mode==='3d'?landscape(ctx,frame,angle,true):flat(ctx,sensor,frame),v=value(step,sensor,frame);
 dot(g,p,8,'#162636');dot(g,p,5.5,'#fff');dot(g,p,4,'#f29b32');
 point.innerHTML=sensorName(sensor)+' · T'+(step+1)+' <b>'+v+'</b>';const lim=point.offsetWidth/2+1;
 const px=Math.min(w-lim,Math.max(lim,p[0]));point.style.left=px+'px';point.style.top=Math.max(w<480?60:82,p[1])+'px';
 point.style.setProperty('--offset',(p[0]-px)+'px');
 time.value=frame;time.setAttribute('aria-valuetext','Frame '+frame+' of 299');
 $('#readout').textContent='Frame '+frame+' · '+sensorName(sensor)+' · Step '+(step+1)+' · Intensity '+v+' / 100';
 if($('#values').open){$('#numbers').replaceChildren(...profile(sensor,frame).map((v,i)=>make('span','', 'T'+(i+1)+' = '+v)))}
}
function tick(t){if(!playing)return;if(t-last>=39){last=t;frame=(frame+1)%300;draw()}raf=requestAnimationFrame(tick)}
function run(flag){playing=flag;cancelAnimationFrame(raf);if(flag){$('#values').open=false;raf=requestAnimationFrame(tick)}
 play.firstElementChild.className=flag?'pause':'play';play.title=flag?'Pause motion':'Play motion';play.setAttribute('aria-label',play.title)}
play.onclick=()=>run(!playing);
time.oninput=()=>{run(false);frame=+time.value;draw()};
$('#more').onclick=()=>{const d=$('#details');d.hidden=!d.hidden;$('#more').setAttribute('aria-expanded',String(!d.hidden));$('#more').title=d.hidden?'Expand chart controls and data':'Collapse chart controls and data';$('#more').setAttribute('aria-label',$('#more').title);if(!d.hidden)run(false);draw()};
for(let i=0;i<13;i++)$('#sensor').add(new Option(sensorName(i),i,false,i===sensor));
$('#angle').oninput=e=>{angle=+e.target.value;run(false);draw()};
$('#step').oninput=e=>{step=+e.target.value-1;run(false);draw()};
$('#sensor').onchange=e=>{sensor=+e.target.value;run(false);draw()};
$('#values').ontoggle=()=>{if($('#values').open){run(false);draw()}};
group('mode',v=>{mode=v;run(false);$('#angle').disabled=v==='2d';c.setAttribute('aria-label',v==='2d'?'2D line of synthetic signal intensity for the selected sensor.':'3D surface of synthetic signal intensity. Drag to rotate or use the rotation slider.');draw()});
let drag=null;c.onpointerdown=e=>{if(mode==='3d'){run(false);drag=[e.clientX,angle];c.setPointerCapture(e.pointerId)}};
c.onpointermove=e=>{if(drag){angle=Math.max(10,Math.min(78,round(drag[1]+(e.clientX-drag[0])*.24)));$('#angle').value=angle;draw()}};
c.onlostpointercapture=c.onpointercancel=c.onpointerup=()=>drag=null;
document.addEventListener('visibilitychange',()=>{if(document.hidden)run(false)});
document.addEventListener('portfolio-view-change',e=>{if(e.detail.view!=='reports'||e.detail.report!=='signal')run(false);if(e.detail.report==='signal')draw()});
reduce.addEventListener('change',e=>{if(e.matches){run(false);stopMedia()}});
const resize=new ResizeObserver(entries=>{for(const {target} of entries)if(target===c)draw();else paint(target)});
resize.observe(c);draw();run(false);
if('IntersectionObserver' in window)new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)run(false)}).observe(c);
function paint(canvas){
 const ctx=setup(canvas);if(!ctx)return;
 const {g,w,h}=ctx,kind=canvas.dataset.study;
 if(kind==='ridge'){g.fillStyle='#dce6f0';g.fillRect(0,0,w,h);landscape(ctx,0,40,false);return}
 if(kind==='engagement'){
 for(let i=0;i<14;i++)line(g,[[i*w/13,0],[i*w/13,h]],'#ffffff18');
 for(let i=0;i<7;i++)line(g,[[0,i*h/6],[w,i*h/6]],'#ffffff18');
 for(let j=0;j<23;j++){
 const points=Array.from({length:180},(_,i)=>{const x=i/179;return [w*x,h*(.89-.77*x*x+.10*sin(13*x+j*.065)+.028*sin(27*x)+j*.012)]});
 line(g,points,j===0?'#e0edfb':'#77cffe88',j===0?2.5:1);if(!j)for(const i of [78,105,135,161]){dot(g,points[i],5,'#fff');dot(g,points[i],3,'#2076da')}
 }return}
 // An original, deliberately non-geographic NYC cityscape. Landmarks evoke the city;
 // gold sound waves are illustrative marks, not measured complaints or locations.
 if(kind==='brooklyn'){
  g.save();g.scale(w/1000,h/500);
  const box=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  const poly=(points,fill,stroke=null,width=1)=>line(g,[...points,points[0]],stroke,width,fill);
  const sky=g.createLinearGradient(0,0,0,500);sky.addColorStop(0,'#102d41');sky.addColorStop(.65,'#3e556c');sky.addColorStop(1,'#df9a71');
  box(0,0,1000,500,sky);
  const glow=g.createRadialGradient(785,112,5,785,112,175);glow.addColorStop(0,'#f7c99055');glow.addColorStop(1,'#f7c99000');box(510,0,490,325,glow);
  // A distant layered skyline. Building shapes and illuminated windows are invented design elements.
  const buildings=[[0,216,50,112],[44,186,55,142],[102,237,38,91],[132,157,63,171],[197,195,31,133],[225,125,53,203],[278,211,43,117],[316,171,58,157],[376,222,37,106],[413,181,41,147],[452,230,45,98],[499,142,63,186],[563,194,43,134],[609,227,40,101],[648,162,42,166],[694,198,58,130],[752,218,42,110],[793,172,72,156],[861,231,50,97],[907,187,45,141],[953,212,47,116]];
  for(const [x,y,a,b] of buildings){box(x,y,a,b,'#254555');box(x+2,y+2,a-4,2,'#416170')}
  const facade=(x,y,a,b,col='#1b2e41')=>{
   box(x,y,a,b,col);box(x+a-5,y,5,b,'#102e3c');
   for(let yy=y+13;yy<y+b-9;yy+=19)for(let xx=x+9;xx<x+a-8;xx+=13){const q=(Math.floor(xx/13)*11+Math.floor(yy/19)*7)%7;box(xx,yy,4,7,q<3?'#dca873aa':'#72869b66')}
  };
  // Iconic Empire State Building, stepped Art Deco crown and antenna.
  facade(353,145,86,183);facade(365,113,62,42);facade(375,89,42,30);box(387,63,18,28,'#1a2e42');box(394,35,4,38,'#d4d5d7');
  // Chrysler-inspired tiered stainless-steel crown.
  facade(478,185,62,143,'#293e54');
  poly([[478,185],[484,158],[492,145],[501,133],[509,107],[517,133],[526,145],[534,158],[540,185]],'#a9b2bb');
  for(const yy of [151,165,179])line(g,[[484+(179-yy)*.4,yy],[509,yy-12],[534-(179-yy)*.4,yy]],'#325667',2);
  box(508,88,2.5,22,'#e6e1c8');
  // One World Trade Center-inspired faceted tower and long spire.
  poly([[600,328],[614,102],[663,91],[685,328]],'#173e50');
  poly([[614,102],[643,130],[641,328],[600,328]],'#374e65');poly([[643,130],[663,91],[685,328],[641,328]],'#183848');
  for(let y=138;y<320;y+=16)line(g,[[618-(y-138)*.045,y],[657+(y-138)*.09,y]],'#718aa370',1.4);
  box(641,55,3,56,'#e6e0c8');dot(g,[642.5,54],2.2,'#f8c187');
  // Water beneath the bridge, with restrained horizontal reflections (no geography).
  const river=g.createLinearGradient(0,318,0,500);river.addColorStop(0,'#24394f');river.addColorStop(1,'#0e2937');box(0,325,1000,175,river);
  for(let i=0;i<21;i++){const x=(i*157)%960,y=341+(i*29)%132;line(g,[[x,y],[Math.min(1000,x+23+(i*11)%66),y]],i%4===0?'#e9b18045':'#89a1ba35',1.7)}
  // Brooklyn Bridge: two distinctive Gothic masonry towers, suspension cables and roadway.
  const towerXs=[190,813],deck=350,top=145;
  for(const x of towerXs){
   const lx=x-42,rx=x+42;
   poly([[lx-10,deck+44],[lx-4,top+18],[lx-4,top+4],[lx+9,top+4],[lx+9,top-7],[lx+22,top-7],[lx+22,top+4],[rx-22,top+4],[rx-22,top-7],[rx-9,top-7],[rx-9,top+4],[rx+4,top+4],[rx+4,top+18],[rx+10,deck+44]],'#bd9375','#efc6a1',2);
   // Pointed arch cutouts mark the paired portals; dark inner edges suggest depth.
   for(const dx of [-20,20]){
    const cx=x+dx;g.beginPath();g.moveTo(cx-14,deck+9);g.lineTo(cx-14,top+67);g.quadraticCurveTo(cx-12,top+46,cx,top+29);g.quadraticCurveTo(cx+12,top+46,cx+14,top+67);g.lineTo(cx+14,deck+9);g.closePath();g.fillStyle='#1e3144';g.fill();g.strokeStyle='#e3b795';g.lineWidth=2;g.stroke();
   }
   box(lx-9,top+12,102,6,'#edbe98');box(lx-8,deck+14,100,7,'#8c6b58');
  }
  const cableY=(x)=>{
   if(x<towerXs[0])return top+25+160*(1-x/towerXs[0])**2;
   if(x>towerXs[1])return top+25+160*((x-towerXs[1])/(1000-towerXs[1]))**2;
   const t=(x-towerXs[0])/(towerXs[1]-towerXs[0]);return top+25+146*4*t*(1-t);
  };
  for(let x=12;x<1000;x+=22)line(g,[[x,cableY(x)],[x,deck]],'#f5d4b185',1.4);
  const cable=Array.from({length:101},(_,i)=>[i*10,cableY(i*10)]);line(g,cable,'#f6d5b4',3.8);
  box(0,deck-3,1000,14,'#0e2b38');box(0,deck-3,1000,3,'#e0b28e');box(0,deck+11,1000,2,'#ca9b7c');
  // Symbolic sound wave, not an actual time series; no data markers, axes or numerical values.
  const waveform=Array.from({length:240},(_,i)=>{const x=i/239,t=x*1000;const envelope=3+17*exp(-(((x-.26)/.13)**2))+26*exp(-(((x-.56)/.12)**2))+13*exp(-(((x-.78)/.09)**2));return [t,425+envelope*(sin(x*173)+.42*sin(x*311))]});
  g.shadowColor='#ffc783';g.shadowBlur=10;line(g,waveform,'#ffd49e',3.6);g.shadowBlur=0;
  // A restrained place caption, not a map or operational dashboard.
  g.font='600 34px system-ui, sans-serif';g.fillStyle='#f4f5f7';g.textAlign='left';g.fillText('NEW YORK CITY',32,62);
  g.font='500 18px system-ui, sans-serif';g.fillStyle='#d7dde4';g.fillText('An illustrative urban soundscape',34,90);
  g.restore();return;
 }
 if(window.paintReportGallery&&window.paintReportGallery(ctx,kind))return;
 if(kind==='wave'){
 const dark=true;if(dark){g.fillStyle='#182533';g.fillRect(0,0,w,h)}
 else{g.save();g.translate(w*.55,h*.55);g.rotate(-.32);for(let i=-35;i<35;i++){line(g,[[-w,i*h*.074],[w,i*h*.074]],'#fff6',i%6===0?2:1);line(g,[[i*w*.094,-h],[i*w*.094,h]],'#fff7',1)}g.restore()}
 for(let i=0;i<127;i++){const x=i/126,a=.018+(.64+.36*sin(74*x)**2)*(.13*exp(-(((x-.19)/.06)**2))+.37*exp(-(((x-.42)/.095)**2))+.27*exp(-(((x-.62)/.065)**2))+.17*exp(-(((x-.8)/.06)**2)));
 line(g,[[w*x,h*(.5-a)],[w*x,h*(.5+a)]],dark?'#ffb899':(i%8===0?'#c25036':'#773426'),Math.max(1.4,w/220))}
 return}
 g.fillStyle='#e1e7f5';g.fillRect(0,0,w,h);
 for(let i=0;i<6;i++){
 let x=w*(.085+(i%2)*.46),y=h*(.29+Math.floor(i/2)*.27);
 let pts=profile(i*2,0).map((v,j)=>[x+w*.37*j/23,y-h*.225*v/100]);
 line(g,[[x,y],...pts,[x+w*.37,y]],null,0,'#456ec140');line(g,pts,'#254e98',2);line(g,[[x,y],[x+w*.37,y]],'#5078bb');label(g,sensorName(i*2),[x,y-h*.135],'left',Math.min(14,w*.029),'#284c85')
 }
}
for(const id of ['engagement','brooklyn']){const canvas=$('#'+id);canvas.dataset.study=id;resize.observe(canvas)}
function makeReport(r,index){
 const box=make('article','report'),copy=make('div'),action=make(r.sample?'button':'a','textlink',r.sample?'Show findings':'Open report');
 copy.append(make('div','badge',r.label),make('h3','',r.title),make('p','',r.description),action);box.append(copy);
 if(!r.sample){action.href=r.href;action.setAttribute('aria-label','Open report — '+r.title);if(r.image){const img=make('img');img.alt=r.alt||'';img.src=r.image;img.style.width='100%';box.append(img)}}
 else{
 const data=Array.from({length:13},(_,i)=>{const arr=profile(i,0),v=Math.max(...arr);return {name:sensorName(i),peak:v,when:arr.indexOf(v)+1}});
 const sort=data.slice().sort((a,b)=>b.peak-a.peak),best=sort[0],low=sort.at(-1);
 window.reportFacts.reportList={selection:'Frame 0 · all 13 sensors · all 24 steps',source:'13 synthetic sensor profiles × 24 steps',metrics:[
 ['Highest sensor peak','Maximum across individual sensor peaks',best.name+' · '+best.peak+' / 100'],
 ['Peak step','First time step at the sensor maximum','Step '+best.when],
 ['Lowest sensor peak','Minimum across individual sensor peaks',low.name+' · '+low.peak+' / 100'],
 ['Peak spread','Highest sensor peak − lowest sensor peak',(best.peak-low.peak)+' points']
 ],steps:[['Simulation grid','13 × 24 readings'],['Fixed snapshot','Frame 0'],['Per-sensor maxima',data.length+' peaks'],['Compare peaks',best.peak+' − '+low.peak+' = '+(best.peak-low.peak)]],
 columns:['Sensor','Peak intensity (0–100)','First peak step',...Array.from({length:24},(_,i)=>'Step '+(i+1))],
 rows:data.map((item,i)=>[item.name,item.peak,item.when,...profile(i,0)])};
 const paper=make('div','paper'),title=make('h4','','Peak intensity by sensor · 0–100');paper.append(title);
 for(const item of sort){const row=make('div','bar'+(item.peak===best.peak?' best':'')),track=make('span'),bar=make('i');bar.style.width=item.peak+'%';track.append(bar);row.append(make('span','sensorName',item.name),track,make('b','',item.peak));paper.append(row)}
 const body=make('div','reportBody');body.hidden=true;body.id='report-'+index;
 body.append(make('h3','','Peak intensity reaches '+best.peak+' at '+best.name),make('h4','','What stands out'),make('p','',best.name+' reaches its highest reading at step '+best.when+'. The lowest sensor peak is '+low.peak+' at '+low.name+', a spread of '+(best.peak-low.peak)+' points. These peak values can occur at different time steps.'),make('h4','','How to read the chart'),make('p','','Each bar shows the maximum of 24 readings for one simulated sensor. The scale runs from 0 to 100. A single high reading can drive a peak, so comparing full profiles helps distinguish a brief spike from a sustained signal.'),make('h4','','What to check next'),make('p','','Inspect '+best.name+' at step '+best.when+' and compare the neighbouring readings before treating the peak as a sustained signal.'));
 const inspect=make('button','textlink','Inspect the peak in 2D');inspect.onclick=()=>{run(false);frame=0;sensor=+best.name.slice(1)-1;step=best.when-1;$('#sensor').value=sensor;$('#step').value=step+1;if($('#details').hidden)$('#more').click();$('[data-mode="2d"]').click();$('#lab').scrollIntoView({block:'center'});$('#more').focus({preventScroll:true})};body.append(inspect);
 action.setAttribute('aria-expanded','false');action.setAttribute('aria-controls',body.id);action.onclick=()=>{body.hidden=!body.hidden;action.setAttribute('aria-expanded',String(!body.hidden));action.textContent=body.hidden?'Show findings':'Hide findings'};box.append(paper,body)
 }
 $('#reportList').append(box)
}
reports.forEach(makeReport);
const modal=$('#viewer'),stage=$('#stage');let activeMedia=null;
function stopMedia(){if(activeMedia)activeMedia()}
function study(item){const cv=make('canvas');cv.dataset.study=item.study;cv.setAttribute('role','img');cv.setAttribute('aria-label',item.alt);resize.observe(cv);return cv}
function image(src,alt,width,height){const img=make('img');if(width&&height){img.width=width;img.height=height}img.src=src;img.alt=alt;img.loading='lazy';return img}
function openItem(item){
 run(false);$('#mediaTitle').textContent=item.title;$('#mCaption').textContent=item.label+' · '+item.alt;stage.replaceChildren();
 if(item.study)stage.append(study(item));
 else if(item.type==='video'){
 const v=make('video');v.controls=true;v.playsInline=true;v.preload='metadata';v.src=item.src;v.setAttribute('aria-label',item.alt);if(item.poster)v.poster=item.poster;
 if(item.captions){const track=make('track');track.kind='captions';track.srclang=item.language||'en';track.label=item.captionLabel||'English';track.default=true;track.src=item.captions;v.append(track)}
 v.onerror=()=>stage.append(make('p','','Video unavailable. Check the media file or browser format support.'));stage.append(v);activeMedia=()=>v.pause()
 }else if(item.type==='animated'){
 const holder=make('div'),toggle=make('button','textlink');stage.append(holder,toggle);let moving=false;
 const update=flag=>{moving=flag;holder.replaceChildren(flag?image(item.src,item.alt,item.width,item.height):item.poster?image(item.poster,item.alt,item.posterWidth||item.width,item.posterHeight||item.height):make('p','',item.alt));toggle.textContent=flag?'Stop animation':'Play animation'};
 update(false);toggle.onclick=()=>update(!moving);activeMedia=()=>update(false)
 }else stage.append(image(item.src,item.alt,item.width,item.height));
 modal.showModal()
}
$('#close').onclick=()=>modal.close();
document.addEventListener('portfolio-view-change',()=>{if(modal.open)modal.close()});
modal.onclose=()=>{stopMedia();activeMedia=null;stage.querySelectorAll('canvas').forEach(el=>resize.unobserve(el));stage.replaceChildren()};
document.addEventListener('reportfacts',()=>document.querySelectorAll('#media canvas,#media-studies canvas,#stage canvas').forEach(paint));
gallery.forEach(item=>{
 const tile=make('button','tile'),preview=make('span','thumb');
 const type=item.type==='video'?'Video':item.type==='animated'?'Animation':'Image';
 if(item.study)preview.append(study(item));
 else if(item.type==='animated'||item.type==='video'){if(item.poster)preview.append(image(item.poster,'',item.posterWidth||item.width,item.posterHeight||item.height));preview.append(make('span','button','View '+type.toLowerCase()))}
 else preview.append(image(item.src,item.alt,item.width,item.height));
 tile.append(preview,make('strong','',item.title),make('span','label',item.label));tile.onclick=()=>openItem(item);$('#media').append(tile)
});
