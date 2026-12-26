/* Private portfolio: report stories derive entirely from embedded reportFacts.
 * Nothing here queries external sources or changes the five original report calculations. */
(() => {
 'use strict';
 const el=(tag,cls='',text='')=>{const x=document.createElement(tag);x.className=cls;x.textContent=text;return x};
 const by=id=>document.getElementById(id);
 const mq=matchMedia('(prefers-reduced-motion: reduce)');
 const fmt=n=>Number.isInteger(n)?n.toLocaleString('en-US'):n.toLocaleString('en-US',{maximumFractionDigits:1});
 const sum=(rows,col)=>rows.reduce((a,r)=>a+Number(r[col]),0);
 const pt=(label,value,accent=false)=>({label,value,accent});
 const groupSum=(rows,group,col)=>[...new Set(rows.map(r=>r[group]))].map(n=>pt(n,sum(rows.filter(r=>r[group]===n),col)));
 const scene=(title,label,value,copy,points,unit='',max=null,extra={})=>({title,label,value,copy,points,unit,max,...extra});
 // Metric units are independent of bar units (e.g. a start count above percentages).
 const metricValue=s=>{
  const value=fmt(s.value),unit=s.metricUnit;
  if(unit==='percent')return value+' percent';
  if(unit==='percentage points')return value+(Math.abs(s.value)===1?' percentage point':' percentage points');
  if(unit==='intensity')return value+' on the 0–100 intensity scale';
  if(unit==='step')return 'step '+value;
  if(unit==='credits')return value+' fictional credits';
  if(unit==='credits per boarding')return value+' simulation credits per boarding';
  if(!unit)return value;
  return value+' '+(Math.abs(s.value)===1?unit:unit+'s');
 };
 function fromFacts(key,f,n){
  const r=f.rows;
  if(key==='mosaic'){
   const total=sum(r,1),aligned=sum(r,2),rate=100*aligned/total;
   const lo=r.reduce((a,b)=>a[4]<=b[4]?a:b),hi=r.reduce((a,b)=>a[4]>=b[4]?a:b);
   return [
    scene('Count the tiles','Generated tiles',total,'Across the current date and pattern selection, aligned and off-pattern counts partition the total.',[pt('Generated',total),pt('Aligned',aligned,true),pt('Off pattern',total-aligned)],'tiles',total,{metricUnit:'tile'}),
    scene('Compare the days','Weighted alignment rate (%)',rate,n.pattern,[pt('Lowest · '+lo[0],lo[4]),pt('Highest · '+hi[0],hi[4],true),pt('Fictional target',80)],'%',100,{metricUnit:'percent'}),
    scene('Check the target','Days meeting the target',r.filter(d=>d[4]>=80).length,n.meaning+' '+n.limits,[pt('Meet target',r.filter(d=>d[4]>=80).length,true),pt('Below target',r.filter(d=>d[4]<80).length)],'days',r.length,{metricUnit:'day'})
   ];
  }
  if(key==='puzzle'){
   const names=[...new Set(r.map(x=>x[0]))],g=names.map(n=>r.filter(x=>x[0]===n)),share=f.selection.includes('share of starts'),col=share?3:2,unit=share?'%':'attempts';
   const p=(stage)=>g.map((a,i)=>pt(a[0][0]+' · '+a[stage][1],a[stage][col],i===1));
   const max=share?100:Math.max(...r.map(x=>x[2]));
   return [
    scene('Count the starts','Total starts',g.reduce((a,b)=>a+b[0][2],0),'The two invented introductions have separate denominators. The selected plot unit is '+unit+'.',p(0),unit,max,{metricUnit:'attempt'}),
    scene('Follow the stages','Reached the third stage',g.reduce((a,b)=>a+b[2][2],0),n.meaning,[...p(1),...p(2)],unit,max,{metricUnit:'attempt'}),
    scene('Compare finishes','Finish-rate gap (pp)',g[1].at(-1)[3]-g[0].at(-1)[3],n.pattern+' '+n.limits,p(3),unit,max,{metricUnit:'percentage points'})
   ];
  }
  if(key==='queue'){
   const last=r.at(-1),peak=r.reduce((a,b)=>a[4]>=b[4]?a:b),basePeak=Math.max(...r.map(x=>x[5]));
   return [
    scene('Open the queue','Total new arrivals',sum(r,2),'The fictional opening balance carries into cycle one; new arrivals are added in each of eight cycles.',[pt('Initial queue',r[0][1]),pt('Arrivals',sum(r,2),true)],'frames',null,{metricUnit:'frame'}),
    scene('Track closing balances','Peak selected queue',peak[4],n.pattern,[pt('Baseline peak',basePeak),pt('Selected peak · cycle '+peak[0],peak[4],true)],'frames',null,{metricUnit:'frame'}),
    scene('Check the final queue','Frames still waiting',last[4],n.meaning+' '+n.limits,[pt('Baseline closing',last[5]),pt('Selected closing',last[4],true)],'frames',null,{metricUnit:'frame'})
   ];
  }
  if(key==='palette-study'){
   const ranges=[2,4].map(c=>Math.max(...r.map(x=>x[c]))-Math.min(...r.map(x=>x[c])));
   return [
    scene('Inspect sketch A','Swatches in sketch A',sum(r,1),'Every swatch belongs to one fictional category.',r.map(d=>pt(d[0],d[2])),'%',100,{metricUnit:'swatch'}),
    scene('Inspect sketch B','Swatches in sketch B',sum(r,3),'Compare shares on the same 0–100 scale.',r.map(d=>pt(d[0],d[4],true)),'%',100,{metricUnit:'swatch'}),
    scene('Compare the spread','Change in spread (pp)',ranges[0]-ranges[1],n.pattern+' '+n.limits,[pt('Sketch A spread',ranges[0]),pt('Sketch B spread',ranges[1],true)],'pp',100,{metricUnit:'percentage points'})
   ];
  }
  if(key==='shuttle'){
   const a=f.summary,peak=a.peak,top=a.mix.reduce((p,q)=>p.value>=q.value?p:q);
   const markMax=points=>points.map(p=>({...p,accent:p.value===Math.max(...points.map(x=>x.value))}));
   return [
    scene('Boardings over time','Total fictional boardings',a.boardings,'Compare the selected ordinal cycles. Their totals sum to the displayed boarding count; no dates or actual service schedule are represented.',markMax(a.cycles),'boardings',null,{metricUnit:'boarding',chart:'blocks'}),
    scene('Weekday and hour demand','Peak weekday/hour boardings',peak[2],peak[0]+' · '+peak[1]+' is the largest selected cell. Relative hour slots are invented categories, not clock times. The exact matrix is below the 3D bars.',[],'boardings',null,{three:a.matrix,highlight:peak,metricUnit:'boarding'}),
    scene('Service mix','Largest service share (%)',top.value,top.label+' has the largest share of the selected boardings. Shares use the current service and cycle filters, so one selected service has 100%.',markMax(a.mix),'%',100,{metricUnit:'percent',chart:'donut'}),
    scene('Seats filled','Weighted seat fill (%)',a.fill,fmt(a.boardings)+' boardings divided by '+fmt(a.seats)+' offered seat slots. Service fill rates use each service’s own summed seats. An unused slot is not a person.',a.fillByService,'%',100,{metricUnit:'percent',chart:'stack',parts:[pt('Filled seats',a.boardings),pt('Unused seats',a.seats-a.boardings)]}),
    scene('Cost per boarding','Simulation credits per boarding',a.costPerBoarding,fmt(a.cost)+' invented simulation credits divided by '+fmt(a.boardings)+' boardings. Credits are unitless fictional comparison tokens, not currency or real costs.',a.costByService,'credits/boarding',null,{metricUnit:'credits per boarding',chart:'lollipop'}),
    scene('On-time arrivals','Weighted on-time arrivals (%)',a.onTimeRate,fmt(a.onTime)+' of '+fmt(a.arrivals)+' invented arrival events are marked on time. Rates divide summed on-time events by summed arrivals, not an average of cell percentages. '+n.limits,a.onTimeByService,'%',100,{metricUnit:'percent',chart:'stack',parts:[pt('On time',a.onTime),pt('Not on time',a.arrivals-a.onTime)]})
   ];
  }
  if(key==='store'){
   const a=f.summary,top=a.byGroup[0],share=100*top.value/a.net;
   return [
    scene('What stayed after returns?','Net sales',a.net,'All selected gross credits less refunds. The cycles add to the net total.',a.byCycle,'credits',null,{metricUnit:'credits',chart:'blocks'}),
    scene('Which groups drive sales?','Largest group share (%)',share,top.label+' contributes '+fmt(top.value)+' of '+fmt(a.net)+' net credits. The ranked comparison adds groups cumulatively.',a.byGroup,'credits',null,{metricUnit:'percent',chart:'pareto'}),
    scene('What was refunded?','Refund share (%)',100*a.refunds/a.gross,'Refund credits divide by gross credits, not net sales. Compare the retained and refunded amounts.',[pt('Retained',a.net),pt('Refunded',a.refunds)],'credits',null,{metricUnit:'percent',chart:'donut'})
   ];
  }
  if(key==='district'){
   const a=f.summary,max=a.byZone.reduce((p,q)=>p.value>=q.value?p:q);
   return [
    scene('Where are requests concentrated?','Total fictional requests',a.requests,max.label+' has the largest selected total ('+fmt(max.value)+'). Each numbered zone represents only an invented area; darker fill shows more requests in the current selection.',a.byZone,'requests',null,{metricUnit:'request',chart:'map'}),
    scene('How many were fulfilled?','Weighted fulfillment rate (%)',a.rate,fmt(a.fulfilled)+' of '+fmt(a.requests)+' fictional requests were fulfilled.',[pt('Fulfilled',a.fulfilled),pt('Unfulfilled',a.unmet)],'requests',null,{metricUnit:'percent',chart:'donut'}),
    scene('Where is follow-up needed?','Unfulfilled requests',a.unmet,'Compare remaining requests by zone to see where follow-up could be useful in this fictional exercise. Counts do not identify causes.',a.byUnmet,'requests',null,{metricUnit:'request',chart:'lollipop'})
   ];
  }
  const hi=r.reduce((a,b)=>a[1]>=b[1]?a:b),lo=r.reduce((a,b)=>a[1]<=b[1]?a:b);
  return [
   scene('Find the signal','Sensors in the snapshot',r.length,'Every maximum is found in a 24-step, frame-0 simulated profile.',r.map(d=>pt(d[0],d[1],d[0]===hi[0])),'',100,{compact:true,metricUnit:'sensor'}),
   scene('Compare the peaks','Highest sensor peak (0–100)',hi[1],n.pattern,[pt(hi[0]+' · step '+hi[2],hi[1],true),pt(lo[0]+' · step '+lo[2],lo[1])],'',100,{metricUnit:'intensity'}),
   scene('Look around the peak','Peak time step',hi[2],n.meaning+' '+n.limits,[...Array.from({length:5},(_,i)=>hi[2]-2+i).filter(v=>v>=1&&v<=24).map(v=>pt('Step '+v,hi[v+2],v===hi[2]))],'',100,{metricUnit:'step'})
  ];
 }
 function barChart(container,points,unit,max,animated=true,compact=false){
  container.replaceChildren();container.className='story-bars'+(compact?' compact-bars':'');
  const highest=Math.max(1,max??Math.max(0,...points.map(p=>p.value)));
  for(const p of points){
   const row=el('div','story-bar-row'),track=el('span','story-bar-track'),fill=el('i','story-bar-fill'+(p.accent?' accent':''));
   fill.style.width=(Math.max(0,p.value)/highest*100)+'%';if(animated&&!mq.matches)fill.classList.add('grow');
   track.setAttribute('aria-hidden','true');track.append(fill);
   const value=fmt(p.value)+(unit==='%'?'%':unit?' '+unit:'');
   row.append(el('span','story-bar-name',p.label),track,el('b','story-bar-value',value));container.append(row);
  }
 }

 function portfolioChart(container,s,animated){
  const points=s.points,unit=s.unit||'',type=s.chart,colors=['#2665b1','#d76b28','#74879d','#6c91bc','#a4511d','#b4c0cd'];
  const fmtValue=v=>fmt(v)+(unit==='%'?'%':unit?' '+unit:'');
  const chart=el('div','portfolio-chart plot-'+type+(animated&&!mq.matches?' chart-enter':''));
  const legend=el('ul','chart-legend');
  const item=(p,i,suffix='')=>{const li=el('li'),dot=el('span','chart-dot');dot.style.background=colors[i%colors.length];dot.setAttribute('aria-hidden','true');li.append(dot,el('span','',p.label),el('strong','',fmtValue(p.value)+suffix));return li};
  const max=Math.max(1,s.max??Math.max(...points.map(p=>p.value)));
  if(type==='blocks'){
   const blocks=el('div','chart-blocks');
   for(const [i,p] of points.entries()){const col=el('div','chart-column'),bar=el('i','column-block');bar.style.setProperty('--height',Math.max(3,100*p.value/max)+'%');bar.style.setProperty('--color',p.accent?colors[1]:colors[0]);bar.setAttribute('aria-hidden','true');const stage=el('div','column-stage');stage.append(bar);const value=el('strong','',fmt(p.value));value.setAttribute('aria-label',fmtValue(p.value));col.append(value,stage,el('span','',p.label));blocks.append(col)}
   chart.append(el('p','plot-unit',unit==='boardings'?'Boardings by cycle':unit==='credits'?'Net sales · fictional credits':'Values · '+unit),blocks);
  }else if(type==='donut'||type==='stack'){
   const parts=type==='stack'?s.parts:points,total=parts.reduce((a,p)=>a+p.value,0);let cursor=0;
   const visual=el('div',type==='donut'?'chart-donut':'chart-stacked');visual.setAttribute('aria-hidden','true');
   const stops=[];
   for(const [i,p] of parts.entries()){const share=total?100*p.value/total:0;stops.push(colors[i%colors.length]+' '+cursor+'% '+(cursor+share)+'%');cursor+=share;const li=item(p,i,unit==='%'?'':' · '+fmt(share)+'%');if(type==='stack'){li.querySelector('strong').textContent=fmt(p.value)+' · '+fmt(share)+'%'}legend.append(li)}
   visual.style.background=(type==='donut'?'conic-gradient(':'linear-gradient(to right, ')+stops.join(',')+')';
   chart.append(visual,legend);
   if(type==='stack'){const service=el('ul','chart-legend service-values');for(const [i,p] of points.entries())service.append(item(p,i));chart.append(el('p','story-plot-note','Rates by selected service'),service)}
  }else if(type==='map'){
   const map=el('div','chart-map');map.setAttribute('role','group');map.setAttribute('aria-label','Fictional six-zone schematic, not a real geographic map');for(let z=1;z<=6;z++){const p=points.find(p=>p.label==='Zone '+z),cell=el('div','map-cell'+(!p?' excluded':''));cell.style.setProperty('--strength',p?(.12+.36*p.value/max):.06);const value=el('span','',p?fmt(p.value):'Not selected');if(p)value.setAttribute('aria-label',fmtValue(p.value));cell.append(el('b','','Zone '+z),value);map.append(cell)}chart.append(el('p','plot-unit','Requests by fictional zone'),el('div','map-scale','Lighter blue: fewer · darker blue: more'),map,el('p','story-plot-note','Fictional district schematic · darker blue indicates more requests within the current selection. Unselected zones are not included. Use the Zone filter to compare.'));
  }else{
   const list=el('div','chart-ranked');let cumulative=0,total=points.reduce((a,p)=>a+p.value,0);
   for(const p of points){const row=el('div','rank-row'),track=el('div','rank-track'),mark=el('i',type==='pareto'?'rank-bar':'rank-dot');mark.style.setProperty('--position',p.value/max*100+'%');track.setAttribute('aria-hidden','true');track.append(mark);cumulative+=p.value;row.append(el('span','',p.label),track,el('strong','',fmtValue(p.value)+(type==='pareto'?' · '+fmt(100*cumulative/total)+'% cumulative':'')));list.append(row)}
   chart.append(list);
  }
  if(type==='blocks'||type==='map'||type==='lollipop'||type==='pareto')chart.setAttribute('role','group');
  container.replaceChildren(chart);return ()=>chart.classList.remove('chart-enter');
 }
 window.renderPortfolioChart=portfolioChart;
 const running=new Set();
 function pauseOthers(own){for(const pause of [...running])if(pause!==own)pause()}
 
 // One 3D matrix painter is used for both the animated report and fixed gallery study.
 function paintDemand({g,w,h},rows,peak,progress=1){
  if(w<4||h<4)return;
  const days=[...new Set(rows.map(r=>r[0]))],hours=[...new Set(rows.map(r=>r[1]))];
  const max=Math.max(1,...rows.map(r=>r[2])),scale=Math.min(w/(days.length+hours.length+2)*.94,h*.155),zscale=h*.43/max;
  const P=(x,y,z=0)=>[w*.54+scale*(x-y+1)*.88,h*.64+scale*(x+y-(days.length+hours.length-2)/2)*.34-z*zscale];
  const poly=(p,col,stroke='#bdd0e34f')=>{g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.closePath();g.fillStyle=col;g.fill();if(stroke){g.strokeStyle=stroke;g.lineWidth=1;g.stroke()}};
  poly([P(-.55,-.55),P(hours.length-.45,-.55),P(hours.length-.45,days.length-.45),P(-.55,days.length-.45)],'#263f4b','#4c5e70');
  const text=(t,p,size,col='#e6ebf0')=>{g.fillStyle=col;g.font='600 '+size+'px system-ui';g.textAlign='center';g.fillText(t,...p)};
  const size=Math.max(9,Math.min(14,w*.023));
  const sorted=rows.map(r=>({r,x:hours.indexOf(r[1]),y:days.indexOf(r[0])})).sort((a,b)=>a.x+a.y-b.x-b.y);
  for(const {r,x,y} of sorted){
   const a=x-.35,b=x+.35,c=y-.35,e=y+.35,z=r[2]*progress;
   const warm=peak&&peak[0]===r[0]&&peak[1]===r[1],cap=warm?'#f3a45e':'#7ea3c9',left=warm?'#b6632c':'#325880',right=warm?'#895325':'#1b3a5b';
   poly([P(a,e),P(b,e),P(b,e,z),P(a,e,z)],left);
   poly([P(b,c),P(b,e),P(b,e,z),P(b,c,z)],right);
   poly([P(a,c,z),P(b,c,z),P(b,e,z),P(a,e,z)],cap);
   if(warm&&progress===1&&w>=260)text(fmt(r[2]),P(x,y,z).map((v,i)=>i?v-8:v),size+1,'#ffe5bd');
  }
  // Put both axis labels on the observer-facing base edges, after the blocks.
  for(let y=0;y<days.length;y++){
   const [x0,y0]=P(hours.length-.39,y);g.fillStyle='#e6ebf0';g.font='600 '+size+'px system-ui';g.textAlign='left';
   g.fillText(days[y].replace('Service ','Svc '),x0+7,y0+4);
  }
  for(let x=0;x<hours.length;x++){
   const [x0,y0]=P(x,days.length-.10);text(hours[x].replace('Hour ','H').replace('Cycle ','C'),[x0,y0+10],size);
  }
 }
 function shuttleVisual(container,rows,highlight,animate){
  const canvas=el('canvas','shuttle-canvas');canvas.setAttribute('role','img');canvas.setAttribute('aria-label','3D columns of synthetic boardings by generic weekday and relative hour slot. Exact counts are in the following table.');
  const days=[...new Set(rows.map(r=>r[0]))],hours=[...new Set(rows.map(r=>r[1]))],wrap=el('div','shuttle-matrix'),table=el('table'),thead=el('thead'),hr=el('tr'),tbody=el('tbody');
  const th=(text,scope)=>{const x=el('th','',text);x.scope=scope;return x};
  const matrixTitle='Exact synthetic boardings by weekday and relative hour';table.append(el('caption','matrix-sr-only',matrixTitle));
  hr.append(th('Weekday','col'),...hours.map(h=>th(h,'col')));thead.append(hr);table.append(thead);
  for(const day of days){const tr=el('tr');tr.append(th(day,'row'));for(const hour of hours){
   const r=rows.find(x=>x[0]===day&&x[1]===hour),peak=highlight&&highlight[0]===day&&highlight[1]===hour;
   const td=el('td',peak?'matrix-peak':'',fmt(r[2]));if(peak){td.append(el('span','matrix-peak-label','Peak'));}tr.append(td);
  }tbody.append(tr)}
  table.append(tbody);wrap.append(table);wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label','Exact fictional weekday and hour data. Swipe or use Left and Right arrow keys when focused to scroll.');
  wrap.addEventListener('keydown',e=>{if(e.target!==wrap||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();if(e.key==='Home')wrap.scrollLeft=0;else if(e.key==='End')wrap.scrollLeft=wrap.scrollWidth;else wrap.scrollLeft+=e.key==='ArrowRight'?84:-84;});
  container.replaceChildren(canvas,el('p','story-plot-note','Same height scale within this selection. H1–H3 are relative hour slots; orange marks the largest cell.'),el('p','matrix-title',matrixTitle),el('p','matrix-hint','↔ Scroll if needed: swipe, or focus the table and use ← / →. Weekdays stay visible.'),wrap);
  let raf=0,t0=null,p=animate&&!mq.matches?0:1;
  const draw=()=>{const rect=canvas.getBoundingClientRect(),w=rect.width,h=rect.height;if(w<4||h<4)return;const d=Math.min(2,devicePixelRatio||1);canvas.width=Math.round(w*d);canvas.height=Math.round(h*d);const g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);g.fillStyle='#182533';g.fillRect(0,0,w,h);paintDemand({g,w,h},rows,highlight,p)};
  const observer=new ResizeObserver(draw);observer.observe(canvas);draw();
  function frame(t){if(!canvas.isConnected||mq.matches){p=1;draw();observer.disconnect();return}if(t0===null)t0=t;p=Math.min(1,(t-t0)/850);draw();if(p<1)raf=requestAnimationFrame(frame)}
  if(p<1)raf=requestAnimationFrame(frame);
  return (dispose=false)=>{cancelAnimationFrame(raf);p=1;if(canvas.isConnected)draw();if(dispose)observer.disconnect()};
 }
 window.createReportStory=(key)=>{
  const details=el('details','story-player'),summary=el('summary','story-player-summary'),title=el('span','story-summary-title','Story play'),summaryCount=el('span','story-summary-count','Scenes');
  details.open=true;summary.append(title,summaryCount);
  const body=el('div','story-player-body'),eyebrow=el('p','story-player-eyebrow'),heading=el('h4','story-scene-title'),copy=el('p','story-scene-copy'),kpi=el('div','story-kpi'),num=el('strong','story-number'),label=el('span','story-number-label'),viz=el('div','story-viz'),status=el('p','story-player-status');
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');status.setAttribute('aria-atomic','true');
  kpi.append(num,label);
  const buttons=el('div','story-player-controls'),prev=el('button','story-nav-btn','← Previous'),play=el('button','story-play','Play story'),next=el('button','story-nav-btn','Next →');
  [prev,play,next].forEach(b=>b.type='button');play.setAttribute('aria-pressed','false');buttons.append(prev,play,next);
  const chips=el('div','story-chips');chips.setAttribute('role','group');chips.setAttribute('aria-label','Story scenes');
  body.append(eyebrow,heading,copy,kpi,viz,buttons,chips,status);details.append(summary,body);
  let scenes=[],idx=0,current=null,active=false,visible=false,autostarted=false,playing=false,complete=false,timer=0,stopVisual=()=>{},chipBtns=[];
  function syncStatus(){
   const s=scenes[idx];if(!s)return;
   const metricLabel=s.label.replace(/ \((?:%|pp|0–100)\)$/,'');
   const state=playing?'Playing.':complete?'Story complete. Replay or select a scene.':'Paused.';
   const message='Scene '+(idx+1)+' of '+scenes.length+': '+s.title+'. '+metricLabel+': '+metricValue(s)+'. '+state;
   // One atomic, polite update; avoid re-announcing identical text.
   if(status.textContent!==message)status.textContent=message;
  }
  const pause=(sync=true)=>{
   clearTimeout(timer);timer=0;playing=false;running.delete(pause);play.setAttribute('aria-pressed','false');play.textContent=idx===scenes.length-1?'Replay story':'Play story';stopVisual();num.classList.remove('figure-enter');if(sync)syncStatus();
  };
  function render(animate){
   const s=scenes[idx];if(!s)return;
   stopVisual(true);stopVisual=()=>{};summaryCount.textContent=(idx+1)+' / '+scenes.length+' scenes';eyebrow.textContent='Synthetic story · Scene '+(idx+1)+' of '+scenes.length;heading.textContent=s.title;copy.textContent=s.copy;
   num.textContent=fmt(s.value);label.textContent=s.label;num.classList.remove('figure-enter');if(animate&&!mq.matches){void num.offsetWidth;num.classList.add('figure-enter')}
   prev.disabled=idx===0;next.disabled=idx===scenes.length-1;
   chipBtns.forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===idx));if(i===idx)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current')});
   if(s.three)stopVisual=shuttleVisual(viz,s.three,s.highlight,animate);
   else if(s.chart)stopVisual=portfolioChart(viz,s,animate);
   else{const bars=el('div');viz.replaceChildren(bars);barChart(bars,s.points,s.unit,s.max,animate,s.compact);stopVisual=()=>bars.querySelectorAll('.grow').forEach(b=>b.classList.remove('grow'))}
   syncStatus();
  }
  function schedule(){
   clearTimeout(timer);
   if(!playing)return;
   timer=setTimeout(()=>{
    if(!playing||!active||!details.open||document.hidden||!viewVisible()){pause();return}
    if(idx<scenes.length-1){idx++;render(!mq.matches);schedule()}
    else{complete=true;pause()}
   },4300);
  }
  const viewVisible=()=>!details.closest('[data-page][hidden],[data-report-page][hidden]');
  function start(){
   if(!scenes.length||!active||!details.open||!viewVisible())return;
   pauseOthers(pause);autostarted=true;if(idx===scenes.length-1)idx=0;
   complete=false;playing=true;running.add(pause);play.setAttribute('aria-pressed','true');play.textContent='Pause story';render(!mq.matches);schedule();
  }
  const choose=i=>{autostarted=true;complete=false;pause(false);idx=Math.max(0,Math.min(scenes.length-1,i));render(!mq.matches);play.textContent=idx===scenes.length-1?'Replay story':'Play story'};
  function maybeAuto(){if(active&&visible&&viewVisible()&&details.open&&!mq.matches&&!autostarted&&scenes.length&&!document.hidden)start()}
  prev.onclick=()=>choose(idx-1);next.onclick=()=>choose(idx+1);play.onclick=()=>playing?pause():start();
  details.addEventListener('toggle',()=>{if(!details.open){autostarted=true;pause()}else maybeAuto()});
  // Don't animate when out of view or off a report's Story tab.
  if('IntersectionObserver'in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting&&entries[0].intersectionRatio>=.18;if(!visible&&playing)pause();else maybeAuto()},{threshold:.18}).observe(details);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
  mq.addEventListener('change',()=>pause());
  document.addEventListener('portfolio-view-change',()=>{if(!viewVisible()){visible=false;pause()}else maybeAuto()});
  return {element:details,active(flag){active=flag;if(!flag)pause();else maybeAuto()},update(f,n){
   if(current===f)return;current=f;const had=scenes.length;scenes=fromFacts(key,f,n);
   if(!had){chipBtns=scenes.map((s,i)=>{const b=el('button','story-chip',String(i+1)+' · '+s.title);b.type='button';b.onclick=()=>choose(i);chips.append(b);return b})}
   // A filter refresh replaces the entire current scene, preserving the scene index and playback state.
   idx=Math.min(idx,scenes.length-1);render(playing&&!mq.matches);if(playing)schedule();else{play.textContent=idx===scenes.length-1?'Replay story':'Play story';maybeAuto()}
  }};
 };
 // All rows below are independently invented by a deterministic toy model.
 // No dates, times of day, route geography, client data, currency or actual service schedule.
 // Grain: ordinal cycle × weekday category × relative hour slot × generic service.
 const weekdays=['Mon','Tue','Wed','Thu','Fri'],hours=['Hour 1','Hour 2','Hour 3'],services=['Service A','Service B','Service C'];
 const allRows=[];
 for(let c=0;c<4;c++)for(let d=0;d<weekdays.length;d++)for(let h=0;h<hours.length;h++)for(let s=0;s<services.length;s++){
  const arrivals=2+(c+2*d+h+s)%3;
  const seats=arrivals*(11+2*s);
  const fill=.31+.055*c+[.025,.075,.12,.08,0][d]+[.19,.015,.115][h]+.025*s+((c+3*d+2*h+s)%4)*.012;
  const boardings=Math.min(seats,Math.max(1,Math.round(seats*fill)));
  const credits=arrivals*(7+3*s)+Math.floor(seats/4)+((c+d+h+s)%4);
  const onTime=arrivals-((c+d+h+s)%5===0?1:0)-((c+2*d+3*h+s)%11===0?1:0);
  allRows.push(['Cycle '+(c+1),weekdays[d],hours[h],services[s],boardings,seats,credits,arrivals,onTime]);
 }
 const ratio=(n,d)=>d?n/d:0;
 function shuttleSummary(rows){
  const boardings=sum(rows,4),seats=sum(rows,5),cost=sum(rows,6),arrivals=sum(rows,7),onTime=sum(rows,8);
  const groups=[...new Set(rows.map(r=>r[3]))].map(name=>({name,rows:rows.filter(r=>r[3]===name)}));
  const matrix=weekdays.flatMap(d=>hours.map(h=>[d,h,sum(rows.filter(r=>r[1]===d&&r[2]===h),4)]));
  const peak=matrix.reduce((a,b)=>a[2]>=b[2]?a:b);
  return {boardings,seats,cost,arrivals,onTime,fill:ratio(boardings,seats)*100,costPerBoarding:ratio(cost,boardings),onTimeRate:ratio(onTime,arrivals)*100,
   cycles:groupSum(rows,0,4),matrix,peak,
   mix:groups.map(g=>pt(g.name,100*ratio(sum(g.rows,4),boardings))),
   fillByService:groups.map(g=>pt(g.name,100*ratio(sum(g.rows,4),sum(g.rows,5)))),
   costByService:groups.map(g=>pt(g.name,ratio(sum(g.rows,6),sum(g.rows,4)))),
   onTimeByService:groups.map(g=>pt(g.name,100*ratio(sum(g.rows,8),sum(g.rows,7))))
  };
 }
 const gallerySnapshot=shuttleSummary(allRows);
 const galleryCycleBlocks=services.flatMap(service=>[1,2,3,4].map(c=>[service,'Cycle '+c,sum(allRows.filter(r=>r[3]===service&&r[0]==='Cycle '+c),4)]));
 const galleryCyclePeak=galleryCycleBlocks.reduce((a,b)=>a[2]>=b[2]?a:b);
 let stopOverview=()=>{};
 function shuttle(){
  const selected=by('shuttle-route').value,cycle=by('shuttle-cycle').value;
  const rows=allRows.filter(r=>(selected==='all'||r[3]==='Service '+selected)&&(cycle==='all'||r[0]==='Cycle '+cycle));
  const a=shuttleSummary(rows),top=a.mix.reduce((p,q)=>p.value>=q.value?p:q);
  const metricRows=[
   ['Total boardings','Sum of boarding counts',fmt(a.boardings)+' boardings'],
   ['Peak weekday/hour demand','Maximum sum by weekday and relative hour',a.peak[0]+' · '+a.peak[1]+' · '+fmt(a.peak[2])+' boardings'],
   ['Largest service share','Max service boarding sum ÷ selected boardings × 100',top.label+' · '+fmt(top.value)+'%'],
   ['Seats filled','Sum boardings ÷ sum offered seat slots × 100',fmt(a.fill)+'%'],
   ['Cost per boarding','Sum simulation credits ÷ sum boardings',fmt(a.costPerBoarding)+' credits per boarding'],
   ['On-time arrivals','Sum on-time arrivals ÷ sum arrival events × 100',fmt(a.onTimeRate)+'%']
  ];
  window.reportFacts.shuttle={selection:(selected==='all'?'All fictional services':'Fictional Service '+selected)+' · '+(cycle==='all'?'All four ordinal cycles':'Ordinal cycle '+cycle)+' · all weekday/hour categories',
   source:rows.length+' generated synthetic aggregate rows',columns:['Ordinal cycle','Generic weekday','Relative hour','Fictional service','Boardings','Offered seat slots','Simulation credits (not currency)','Arrival events','On-time arrival events'],rows,summary:a,
   metrics:metricRows,steps:[['Generate fictional cells',allRows.length+' invented aggregate rows'],['Select scope',rows.length+' matching rows'],['Sum components',fmt(a.boardings)+' boardings · '+fmt(a.seats)+' slots · '+fmt(a.cost)+' credits · '+fmt(a.onTime)+' / '+fmt(a.arrivals)+' arrivals on time'],['Compare weighted measures',fmt(a.fill)+'% fill · '+fmt(a.costPerBoarding)+' credits/boarding · '+fmt(a.onTimeRate)+'% on time']]};
  stopOverview(true);const root=by('shuttle-overview'),kpis=el('div','shuttle-overview-kpis'),visual=el('div','shuttle-overview-chart');
  for(const [name,formula,result] of metricRows){const card=el('div');card.append(el('span','',name),el('strong','',result));kpis.append(card)}
  const head=el('div','shuttle-summary');head.append(el('h4','','Fictional weekday and hour demand'),el('p','','All measures use the same current selection. Simulation credits are invented units, not currency; relative hours are categories, not schedules.'));
  root.replaceChildren(kpis,head,visual);stopOverview=shuttleVisual(visual,a.matrix,a.peak,false);document.dispatchEvent(new Event('reportfacts'));
 }
 by('shuttle-route').onchange=by('shuttle-cycle').onchange=shuttle;
 by('shuttle-reset').onclick=()=>{by('shuttle-route').value='all';by('shuttle-cycle').value='all';shuttle()};
 shuttle();
 // Other studies follow current reportFacts; the two shuttle snapshots always show the full invented scope.
 window.paintReportGallery=(ctx,key)=>{
  const f=window.reportFacts[key==='shuttle-cycles'?'shuttle':key];if(!f||!['mosaic','queue','palette-study','shuttle','shuttle-cycles'].includes(key))return false;
  const {g,w,h}=ctx,r=f.rows;g.fillStyle='#162433';g.fillRect(0,0,w,h);
  if(key==='shuttle'){paintDemand(ctx,gallerySnapshot.matrix,gallerySnapshot.peak);return true}
  if(key==='shuttle-cycles'){paintDemand(ctx,galleryCycleBlocks,galleryCyclePeak);return true}
  function path(points,color,width=2){g.beginPath();points.forEach((p,i)=>i?g.lineTo(...p):g.moveTo(...p));g.lineWidth=width;g.strokeStyle=color;g.stroke()}
  for(let j=0;j<5;j++)path([[.08*w,.17*h+j*.17*h],[.94*w,.17*h+j*.17*h]],'#cad6e21c',1);
  if(key==='palette-study'){
   for(let k=0;k<r.length;k++){const x=w*(.15+.27*k),scale=h*.74/100;for(const [j,c] of [[0,2],[1,4]]){g.fillStyle=j?'#f4bd77':'#7fa4ca';g.fillRect(x+j*w*.07,h*.88-r[k][c]*scale,w*.06,r[k][c]*scale)}}
  }else{
   const max=key==='mosaic'?100:Math.max(1,...r.flatMap(d=>[d[4],d[5]])),p=(column)=>r.map((d,i)=>[w*(.08+.86*i/Math.max(1,r.length-1)),h*(.87-.72*d[column]/max)]);
   if(key==='mosaic'){path([[.08*w,h*(.87-.72*.8)],[.94*w,h*(.87-.72*.8)]],'#f4be77',1.5);path(p(4),'#87aed6',2.5)}
   else{path(p(5),'#f4be77',2);path(p(4),'#87aed6',2.7)}
  }
  return true;
 };
 document.querySelectorAll('#media canvas,#media-studies canvas').forEach(c=>{if(window.paintReportGallery&&(window.reportFacts[c.dataset.study]||c.dataset.study==='shuttle-cycles'))paint(c)});
})();
