// All values, names and dates in this module are fictional. No external dependencies.
(() => {
  'use strict';
  // Rows are consecutive November days in 2142. Each pair is [generated, aligned].
  // Column order matches the pattern picker in index.html.
  const samples = [
    [[87,72],[66,42],[54,43]], [[96,80],[83,62],[64,45]],
    [[75,53],[71,58],[52,34]], [[108,93],[94,65],[79,65]],
    [[122,107],[101,81],[82,64]], [[81,60],[88,66],[96,73]],
    [[98,81],[65,48],[65,58]], [[120,109],[77,62],[78,56]],
    [[114,92],[86,65],[101,85]], [[89,70],[63,57],[70,58]],
    [[80,69],[74,51],[55,42]], [[123,110],[106,87],[96,80]],
    [[134,112],[113,98],[114,94]], [[112,104],[96,72],[99,91]]
  ];
  const swatches = [
    {name:'Sketch A', counts:[47,32,21]},
    {name:'Sketch B', counts:[29,38,33]}
  ];
  const colours = ['Teal','Violet','Ember'];
  const target = .80;
  const fmt = n => n.toLocaleString('en-US');
  const pct = n => (100*n).toFixed(1)+'%';
  const date = n => String(n).padStart(2,'0')+' Nov';
  const id = key => document.getElementById('lab-'+key);
  const root = document.getElementById('mosaic');
  const text = (key,v) => { id(key).textContent = v };
  const make = (tag,txt='') => {const el=document.createElement(tag);el.textContent=txt;return el};
  function aggregate(pairs) {
    const [total,match] = pairs.reduce(([t,m],[a,b])=>[t+a,m+b],[0,0]);
    return {total,match,off:total-match,rate:match/total};
  }
  function series(shape,week){
    const rows=samples.map((pair,i)=>({day:i+3,...aggregate(shape==='all'?pair:[pair[+shape]])}));
    return week==='early'?rows.slice(0,7):week==='late'?rows.slice(7):rows;
  }
  const svg=(w,h,body)=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" viewBox="0 0 '+w+' '+h+'">'+body+'</svg>';
  const path=(points,col,weight=2,extra='')=>'<path d="M'+points.join(' L')+'" fill="none" stroke="'+col+'" stroke-width="'+weight+'" stroke-linejoin="round" '+extra+'/>';
  const area=(points,col,opacity)=>'<polygon points="'+points.join(' ')+'" fill="'+col+'" opacity="'+opacity+'"/>';
  const teal='var(--aqua)', iris='var(--neutral)', gold='var(--amber)';
  function spark(rows,key,colour){
    const max=Math.max(...rows.map(r=>r[key]),1);
    const coords=rows.map((r,i)=>[1+110*i/(rows.length-1),34-30*r[key]/max]);
    document.getElementById('spark-'+key).innerHTML=svg(112,36,area([[1,35],...coords,[111,35]],colour,.12)+path(coords,colour));
  }
  function gauge(rate){
    const dial='M12 107 A95 95 0 0 1 202 107';
    const tick=r=>[107-r*Math.cos(Math.PI*target),107-r*Math.sin(Math.PI*target)];
    const ring=(color,extra='')=>'<path d="'+dial+'" pathLength="100" fill="none" stroke="'+color+'" stroke-width="16" '+extra+'/>';
    id('arc').innerHTML=svg(214,110,ring('var(--border)')+ring(rate>=target?teal:gold,'stroke-dasharray="'+rate*100+' 100"')+path([tick(82),tick(106)],gold,4));
    text('percent',pct(rate));
    const delta=(rate-target)*100;
    id('delta').classList.toggle('caution',rate<target);
    text('delta',Math.abs(delta)<1e-9?'At the 80% target':Math.abs(delta).toFixed(1)+' percentage points '+(delta>0?'above':'below')+' 80%');
  }
  let rows=[], active=0, ratio=false, expanded=false, sort='day', direction=1;
  const heads=Array.from(root.querySelectorAll('[data-sort]'));
  function detail(){
    const sorted=rows.slice().sort((a,b)=>direction*(a[sort]-b[sort])||a.day-b.day);
    const shown=expanded?sorted:sorted.slice(0,5);
    heads.forEach(b=>{
      const th=b.parentElement;
      if(b.dataset.sort===sort)th.setAttribute('aria-sort',direction>0?'ascending':'descending');
      else th.removeAttribute('aria-sort');
    });
    id('body').replaceChildren(...shown.map(r=>{
      const tr=make('tr');tr.dataset.day=r.day;
      for(const n of [date(r.day),fmt(r.total),fmt(r.match),fmt(r.off),pct(r.rate)]) tr.append(make('td',n));
      return tr;
    }));
    highlight();
    text('table-count',shown.length+' of '+rows.length+' days');
    id('all').setAttribute('aria-expanded',String(expanded));
    text('all',expanded?'Show first 5 rows':'Show all '+rows.length+' days');
  }
  function highlight(){
    for(const tr of id('body').children)tr.classList.toggle('chosen',+tr.dataset.day===rows[active].day);
  }
  const plot=id('plot');
  const left=42,right=15;
  function chart(){
    const width=plot.clientWidth,height=plot.clientHeight;
    if(!width||!height)return;
    const xmax=width-right, bottom=height-30;
    const top=13, max=ratio?1:Math.ceil(Math.max(...rows.map(r=>r.total))/40)*40;
    const x=i=>left+(xmax-left)*i/(rows.length-1);
    const y=v=>bottom-(bottom-top)*v/max;
    const label=(a,b,txt,align)=>'<text x="'+a+'" y="'+b+'" text-anchor="'+align+'" fill="var(--muted)" font-family="system-ui,sans-serif" font-size="12">'+txt+'</text>';
    let body='';
    for(let i of [0,4]){
      const v=max*i/4;
      body+=(i===0?path([[left,y(v)],[xmax,y(v)]],'var(--border)',1):'')+label(left-7,y(v)+4,ratio?i*25+'%':v,'end');
    }
    const stride=width<370?Math.ceil((rows.length-1)/3):Math.ceil((rows.length-1)/6);
    rows.forEach((r,i)=>{
      if(i===rows.length-1||(i%stride===0&&i<rows.length-1.55))body+=label(x(i),height-8,r.day,'middle');
    });
    body+=label(3,height-8,'Nov','start');
    const coords=k=>rows.map((r,i)=>[x(i),y(r[k])]);
    const lower=coords(ratio?'rate':'match'),upper=coords('total');
    body+=area([[left,bottom],...lower,[xmax,bottom]],teal,.19);
    if(ratio)body+=path([[left,y(target)],[xmax,y(target)]],gold,2,'stroke-dasharray="6 5"');
    else body+=area([...upper,...lower.slice().reverse()],iris,.26)+path(upper,iris,2.2);
    body+=path(lower,teal,2.6);
    body+=path([[x(active),top],[x(active),bottom]],'var(--muted)',1,'stroke-dasharray="3 4"');
    function marker(p,col){return '<circle cx="'+p[0]+'" cy="'+p[1]+'" r="5" fill="'+col+'" stroke="var(--card)" stroke-width="2"/>'}
    body+=marker(lower[active],teal);if(!ratio)body+=marker(upper[active],iris);
    plot.innerHTML=svg(width,height,body);
  }
  function inspect(i){
    active=Math.max(0,Math.min(rows.length-1,i));
    const r=rows[active];
    const info=date(r.day)+' · '+r.match+' of '+r.total+' aligned · '+r.off+' off pattern · '+pct(r.rate);
    text('dayinfo',info);id('cursor').value=active;id('cursor').setAttribute('aria-valuetext',info);
    highlight();chart();
  }
  function view(rate){
    ratio=rate;
    id('count').setAttribute('aria-pressed',String(!ratio));
    id('rate').setAttribute('aria-pressed',String(ratio));
    id('legend').innerHTML=ratio?'<span><i></i>Alignment</span><span><i class="guide"></i>80% target</span>':'<span><i></i>Aligned</span><span><i class="total"></i>Generated</span>';
    plot.setAttribute('aria-label',ratio?'Daily alignment rate compared with 80%. The table below gives exact counts.':'Aligned tiles form the lower area. The upper band adds off-pattern tiles to reach the generated total. Daily values follow.');
    chart();
  }
  function refresh(){
    rows=series(id('shape').value,id('week').value);
    active=rows.length-1;id('cursor').max=active;
    const totals=aggregate(rows.map(r=>[r.total,r.match]));
    for(const [key,col] of [['total',iris],['match',teal],['off',gold]]){
      text(key,fmt(totals[key]));spark(rows,key,col);
    }
    gauge(totals.rate);
    const hits=rows.filter(r=>r.rate>=target).length;
    const peak=rows.reduce((a,b)=>a.rate>=b.rate?a:b);
    const winners=[0,1,2].filter(i=>{
      const subset=series(String(i),id('week').value);
      return aggregate(subset.map(r=>[r.total,r.match])).rate>=target;
    }).map(i=>id('shape').options[i+1].textContent);
    const summary=id('shape').value==='all'?(winners.length ? (winners.length===3?'All three patterns':winners.join(' and '))+' reached 80% or more for the window. ' : 'No pattern reached 80% for the window. '):'';
    text('finding',summary+hits+' of '+rows.length+' days met the target. The highest daily rate was '+pct(peak.rate)+' on '+date(peak.day)+' ('+peak.match+' of '+peak.total+' tiles).');
    const worst=rows.reduce((a,b)=>a.rate<=b.rate?a:b);
    const next=worst.rate<target
      ? 'Review '+date(worst.day)+' first. Its '+pct(worst.rate)+' alignment was the lowest in this window. Compare edge settings with the best day before changing the rule.'
      : 'Keep the current settings and check the next batch for drift.';
    id('finding').textContent+=' '+next;
    detail();view(ratio);inspect(active);
    const selection=id('shape').selectedOptions[0].textContent+' · '+id('week').selectedOptions[0].textContent;
    window.reportFacts.mosaic={selection,source:rows.length+' daily aggregates · November 2142',metrics:[
      ['Generated tiles','Sum of generated counts',fmt(totals.total)],
      ['Aligned tiles','Sum of aligned counts',fmt(totals.match)],
      ['Off-pattern tiles','Generated − aligned',fmt(totals.off)],
      ['Alignment rate','Aligned ÷ generated × 100',fmt(totals.match)+' ÷ '+fmt(totals.total)+' = '+pct(totals.rate)],
      ['Target gap','Alignment rate − 80% (percentage points)',((totals.rate-target)*100).toFixed(1)+' pp'],
      ['Days meeting target','Count of days with rate ≥ 80%',hits+' / '+rows.length],
      ['Peak daily rate','Maximum daily alignment rate; first day wins ties',date(peak.day)+': '+pct(peak.rate)]
    ],steps:[['Daily rows',rows.length+' days'],['Generated',fmt(totals.total)+' tiles'],['Aligned / off pattern',fmt(totals.match)+' / '+fmt(totals.off)],['Alignment',pct(totals.rate)]],
    columns:['Date (2142)','Generated','Aligned','Off pattern','Alignment (%)'],
    rows:rows.map(r=>[date(r.day),r.total,r.match,r.off,100*r.rate])};
    document.dispatchEvent(new Event('reportfacts'));
  }
  heads.forEach(b=>b.onclick=()=>{direction=sort===b.dataset.sort?-direction:1;sort=b.dataset.sort;detail()});
  id('cursor').oninput=e=>inspect(+e.target.value);
  function pick(e){
    const rect=plot.getBoundingClientRect();
    inspect(Math.round((e.clientX-rect.left-left)/(rect.width-left-right)*(rows.length-1)));
  }
  plot.onpointerdown=e=>{plot.setPointerCapture(e.pointerId);pick(e)};
  plot.onpointermove=e=>{if(e.buttons===1)pick(e)};
  id('all').onclick=()=>{expanded=!expanded;detail()};
  id('shape').onchange=id('week').onchange=refresh;
  id('light').onclick=()=>id('light').setAttribute('aria-pressed',String(root.classList.toggle('light')));
  id('rate').onclick=()=>view(true);id('count').onclick=()=>view(false);
  id('reset').onclick=()=>{
    id('shape').value=id('week').value='all';expanded=ratio=false;sort='day';direction=1;refresh();
  };
  refresh();new ResizeObserver(chart).observe(plot);

  // Separate short report. Every composition sums to 100 swatches.
  const [a,b]=swatches.map(s=>s.counts);
  const spread=values=>Math.max(...values)-Math.min(...values);
  const palette=document.getElementById('palette-bars');
  colours.forEach((colour,i)=>{
    const group=make('div'),heading=make('strong',colour),change=make('span',(b[i]-a[i]>0?'+':'')+(b[i]-a[i])+' pp');
    group.className='palette-pair';change.className='palette-change';heading.append(change);group.append(heading);
    swatches.forEach((sample,j)=>{
      const n=sample.counts[i],line=make('div'),track=make('span'),fill=make('i');
      line.className='palette-line';track.className='palette-track';track.setAttribute('aria-hidden','true');
      fill.className=j?'palette-b':'palette-a';fill.style.width=n+'%';track.append(fill);
      line.append(make('span',sample.name),track,make('b',n+'%'));group.append(line);
    });palette.append(group);
  });
  document.getElementById('palette-action').textContent='For a more even mix, test Sketch '+(spread(a)>spread(b)?'B':'A')+' first. The spread is '+spread(a)+' percentage points in A and '+spread(b)+' in B. Check contrast separately before choosing a palette.';
  document.getElementById('palette-text').textContent='Teal drops by '+(a[0]-b[0])+' percentage points. Ember gains '+(b[2]-a[2])+' points and violet gains '+(b[1]-a[1])+', making violet the largest group in Sketch B.';
  window.reportFacts['palette-study']={selection:'Both sketches · all three colors',source:'2 fictional sketches · 100 swatches each',metrics:[
    ...colours.map((c,i)=>[c+' share change','B share − A share (percentage points)',a[i]+'% → '+b[i]+'% ('+(b[i]-a[i]>0?'+':'')+(b[i]-a[i])+' pp)']),
    ['Spread, Sketch A','Largest share − smallest share',spread(a)+' pp'],
    ['Spread, Sketch B','Largest share − smallest share',spread(b)+' pp']
  ],steps:[['Sketch totals','100 + 100 swatches'],['Color counts',a.join(' / ')+' vs '+b.join(' / ')],['Color share','Each count ÷ 100'],['Compare spread',spread(a)+' vs '+spread(b)+' pp']],
  columns:['Color','Sketch A count','Sketch A share (%)','Sketch B count','Sketch B share (%)','Change (pp)'],
  rows:colours.map((c,i)=>[c,a[i],a[i],b[i],b[i],b[i]-a[i]])};

})();

// Independent fictional exercises. Counts are generated examples, not observations.
(() => {
  'use strict';
  const byId = id => document.getElementById(id);
  const write = (id,text) => { byId(id).textContent=text };
  const element=(name,cls='',text='')=>{
    const node=document.createElement(name);
    node.className=cls;
    node.textContent=text;
    return node;
  };
  const tableRow=values=>{
    const tr=element('tr');
    values.forEach((value,i)=>{
      const cell=element(i===0?'th':'td','',String(value));
      if(i===0)cell.setAttribute('scope','row');
      tr.append(cell);
    });
    return tr;
  };
  // Each entry is a cumulative count reaching that stage, in the order below.
  const stages=['Start','Arrange pieces','Lock pattern','Finish'];
  const cohorts=[
    {name:'Solo',reached:[240,204,132,108]},
    {name:'Guided',reached:[200,184,151,126]}
  ];
  const percent=fraction=>(100*fraction).toFixed(1)+'%';
  function puzzle(){
    const shares=byId('funnel-unit').value==='share';
    const maximum=Math.max(...cohorts.map(c=>c.reached[0]));
    const chart=byId('funnel-chart'),table=byId('funnel-table');
    chart.replaceChildren();table.replaceChildren();
    const rates=cohorts.map(c=>c.reached.at(-1)/c.reached[0]);
    const gap=100*(rates[1]-rates[0]);
    write('funnel-gap',(gap>0?'+':'')+gap.toFixed(1)+' pp');
    write('funnel-reading','Guided attempts finished at '+percent(rates[1])+' versus '+percent(rates[0])+' for solo attempts. The gap is measured in percentage points.');
    const lower=cohorts[rates[0]<=rates[1]?0:1];
    const losses=lower.reached.slice(1).map((n,i)=>lower.reached[i]-n);
    const k=losses.indexOf(Math.max(...losses));
    write('funnel-decision','Test an optional hint between “'+stages[k]+'” and “'+stages[k+1]+'”. This step lost '+losses[k]+' of '+lower.reached[k]+' '+lower.name.toLowerCase()+' attempts, the largest drop in that group. Randomize the hint and compare finish rates.');
    write('funnel-label',shares?'Share of starts reaching each stage':'Attempts reaching each stage');
    write('funnel-scale',shares?'Each group starts at 100%. The groups have different starting counts.':'Both groups use a scale of 0 to '+maximum+' attempts.');
    stages.forEach((title,i)=>{
      const group=element('div','funnel-stage');
      group.append(element('strong','',title));
      cohorts.forEach((c,j)=>{
        const n=c.reached[i], fraction=n/c.reached[0];
        const row=element('div','funnel-line');
        const track=element('div','funnel-track');track.setAttribute('aria-hidden','true');
        const fill=element('div',j?'guided':'solo');
        fill.style.width=(100*(shares?fraction:n/maximum))+'%';
        track.append(fill);
        row.append(element('span','',c.name),track,element('b','',shares?percent(fraction):String(n)));
        group.append(row);
      });
      chart.append(group);
    });
    cohorts.forEach(c=>c.reached.forEach((n,i)=>{
      table.append(tableRow([c.name,stages[i],n,percent(n/c.reached[0]),i+1<stages.length?n-c.reached[i+1]:'—']));
    }));
    window.reportFacts.puzzle={selection:'Both introductions · '+(shares?'share of starts':'attempt count'),source:'2 groups · 4 ordered stages',metrics:[
      ...cohorts.map((c,i)=>[c.name+' finish rate','Finished ÷ starts × 100',c.reached.at(-1)+' ÷ '+c.reached[0]+' = '+percent(rates[i])]),
      ['Finish rate gap','Guided rate − solo rate',gap.toFixed(1)+' pp'],
      ['Largest loss in lower-finishing group','Current stage count − next stage count',losses[k]+' attempts']
    ],steps:[['Starts',cohorts.map(c=>c.reached[0]).join(' / ')+' attempts'],['Stage reached',cohorts.map(c=>c.reached[2]).join(' / ')+' at lock pattern'],['Finished',cohorts.map(c=>c.reached.at(-1)).join(' / ')+' attempts'],['Compare rates',percent(rates[0])+' vs '+percent(rates[1])]],
    columns:['Introduction','Stage','Reached','Share of starts (%)','Lost to next stage'],
    rows:cohorts.flatMap(c=>c.reached.map((n,i)=>[c.name,stages[i],n,100*n/c.reached[0],i+1<stages.length?n-c.reached[i+1]:'']))};
    document.dispatchEvent(new Event('reportfacts'));
  }
  byId('funnel-unit').onchange=puzzle;
  puzzle();

  // Fixed arrivals at the start of each cycle, with no carry-over of unused capacity.
  const arrivals=[19,31,44,17,35,27,20,30];
  const initial=12,base=24;
  function simulate(extra){
    let open=initial;
    return arrivals.map((incoming,i)=>{
      const rendered=Math.min(base+extra,open+incoming);
      const end=open+incoming-rendered;
      const row={cycle:i+1,open,incoming,rendered,end};
      open=end;
      return row;
    });
  }
  const baseline=simulate(0);
  let minimum=0;
  while(simulate(minimum).at(-1).end>0)minimum++;
  const plot=byId('queue-chart'),cursor=byId('queue-cursor');
  function inspectQueue(current,extra){
    const i=+cursor.value-1,r=current[i];
    const info='Cycle '+r.cycle+' · Selected '+r.end+' waiting · Baseline '+baseline[i].end+' waiting';
    write('queue-inspection',info);cursor.setAttribute('aria-valuetext',info);
  }
  function renderChart(){
    const extra=Number(byId('queue-extra').value);
    const current=simulate(extra);
    const w=plot.clientWidth,h=plot.clientHeight;
    if(!w||!h)return;
    inspectQueue(current,extra);
    const high=Math.max(10,Math.ceil(Math.max(...baseline.map(r=>r.end))/10)*10);
    const x=i=>32+(w-49)*i/(arrivals.length-1);
    const y=n=>h-29-(h-48)*n/high;
    const label=(xx,yy,str,anchor='middle')=>'<text x="'+xx+'" y="'+yy+'" text-anchor="'+anchor+'" font-family="system-ui,sans-serif" font-size="12" fill="currentColor">'+str+'</text>';
    let markup='';
    for(let n of [0,high]){
      markup+=(n===0?'<path d="M32 '+y(n)+'H'+(w-17)+'" stroke="#d4e1e3"/>':'')+label(24,y(n)+4,n,'end');
    }
    current.forEach((r,i)=>{markup+=label(x(i),h-7,r.cycle)});
    function draw(rows,secondary){
      const colour=secondary?'#64748b':'#00695e';
      const path=rows.map((r,i)=>x(i)+','+y(r.end)).join(' ');
      markup+='<polyline points="'+path+'" stroke="'+colour+'" stroke-width="2.7" fill="none" stroke-linejoin="round" '+(secondary?'stroke-dasharray="6 4"':'')+'/>';
      rows.forEach((r,i)=>{
        markup+=secondary?'<rect x="'+(x(i)-3.5)+'" y="'+(y(r.end)-3.5)+'" width="7" height="7" fill="'+colour+'"/>':'<circle cx="'+x(i)+'" cy="'+y(r.end)+'" r="4" fill="'+colour+'" stroke="white" stroke-width="1.5"/>';
      });
    }
    if(extra)draw(baseline,true);
    draw(current,false);
    const selected=+cursor.value-1;
    markup+='<path d="M'+x(selected)+' 15 V'+y(0)+'" stroke="#64748b" stroke-dasharray="3 4" fill="none"/>'
      +'<circle cx="'+x(selected)+'" cy="'+y(current[selected].end)+'" r="6" fill="#00695e" stroke="white" stroke-width="2"/>';
    plot.innerHTML='<svg aria-hidden="true" viewBox="0 0 '+w+' '+h+'" width="100%" height="100%">'+markup+'</svg>';
  }
  function queue(){
    const extra=Number(byId('queue-extra').value),current=simulate(extra);
    const final=current.at(-1).end,start=baseline.at(-1).end;
    const max=current.reduce((p,r)=>r.end>p.end?r:p);
    const diff=start-final;
    const peak=max.end?'The largest closing queue was '+max.end+' frames in cycle '+max.cycle+'.':'Every cycle ended with an empty queue.';
    write('queue-end',String(final));
    write('queue-reading','At '+(base+extra)+' frames per cycle, '+(extra?'the final queue falls by '+diff+' frames from the baseline.':'the baseline ends with '+start+' waiting.')+' '+peak);
    write('queue-decision','Use at least '+(base+minimum)+' frames per cycle, an increase of '+minimum+'. '+(minimum?'One fewer per cycle leaves '+simulate(minimum-1).at(-1).end+' frames waiting. ':'')+(extra<minimum?'Increase capacity before the run.':extra>minimum?'Test the lower setting if only the final deadline matters.':'Confirm the arrival schedule before committing.'));
    const caption=extra?'Cycle 8 ends with '+start+' frames at baseline and '+final+' at the selected capacity.':'Both series coincide at the baseline. One line shows both.';
    write('queue-caption',caption);
    write('queue-table-label','Selected capacity '+(base+extra)+' frames per cycle. Baseline '+base+'.');
    byId('queue-legend').firstElementChild.hidden=!extra;
    byId('queue-legend').lastElementChild.textContent=extra?'Selected · '+(base+extra)+'/cycle':'Baseline and selected · '+base+'/cycle';
    byId('queue-legend').firstElementChild.textContent='Baseline · '+base+'/cycle';
    plot.setAttribute('aria-label','Closing frames by cycle. '+caption+' Exact counts are in the calculation table.');
    byId('queue-table').replaceChildren(...current.map((r,i)=>tableRow([r.cycle,r.open,r.incoming,r.rendered,r.end,baseline[i].end])));
    renderChart();
    window.reportFacts.queue={selection:'All eight cycles · '+(base+extra)+' frames/cycle selected · '+base+' baseline',source:'8 invented arrival batches',metrics:[
      ['Selected capacity','24 + selected increase',String(base+extra)+' frames/cycle'],
      ['Final waiting frames','Opening + arrivals − rendered at cycle 8',String(final)+' frames'],
      ['Baseline final waiting frames','Same recurrence at 24 frames/cycle',String(start)+' frames'],
      ['Final queue reduction','Baseline closing − selected closing',String(diff)+' frames'],
      ['Peak closing queue','Maximum selected closing count; earliest tie',max.end+' frames · cycle '+max.cycle],
      ['Minimum clearing capacity','First whole capacity yielding zero at cycle 8',(base+minimum)+' frames/cycle']
    ],steps:[['Opening queue',initial+' frames'],['New arrivals',arrivals.reduce((a,b)=>a+b,0)+' frames'],['Rendered',current.reduce((sum,r)=>sum+r.rendered,0)+' frames'],['Final queue',final+' frames']],
    columns:['Cycle','Opening','Arrivals','Rendered','Closing','Baseline closing'],
    rows:current.map((r,i)=>[r.cycle,r.open,r.incoming,r.rendered,r.end,baseline[i].end])};
    document.dispatchEvent(new Event('reportfacts'));
  }
  byId('queue-extra').onchange=queue;cursor.oninput=renderChart;
  plot.onpointerdown=e=>{const r=plot.getBoundingClientRect();cursor.value=Math.max(1,Math.min(8,1+Math.round(7*(e.clientX-r.left-32)/(r.width-49))));renderChart()};
  queue();
  new ResizeObserver(renderChart).observe(plot);
})();
