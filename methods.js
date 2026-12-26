// Portable, fictional report documentation. No network calls or private sources.
// The report renderers populate reportFacts from the same data used by their charts.
(() => {
  'use strict';
  const node=(tag, cls='', text='')=>{const el=document.createElement(tag);el.className=cls;el.textContent=text;return el};
  const docs={
    mosaic:{
      grain:'One invented count pair per day and pattern, 42 pairs before filtering.',
      includes:'The selected days and patterns; each generated tile counts once.',
      excludes:'Dates outside the selection, other patterns and any real tiles.',
      steps:[
        ['Choose the scope','Select a pattern and a date window. Daily pairs are added across patterns when All patterns is selected.','Daily counts'],
        ['Count tiles','Add the generated counts across the selected daily rows. The total is the denominator for the alignment rate.','Generated = sum of daily generated'],
        ['Separate outcomes','Add aligned counts. Subtract them from generated counts to obtain the remaining tiles.','Off pattern = generated − aligned'],
        ['Calculate rates','Divide the aligned sum by the generated sum. Compare the result with the fictional 80% target.','Rate = aligned ÷ generated × 100']
      ],
      flow:['Embedded count pairs','Filter days and patterns','Sum counts; divide','KPI, trend and daily table'],
      limits:['The 80% threshold is invented, not a benchmark.','The gauge is weighted by tiles, not an average of daily percentages.','Target attainment uses unrounded rates. Displayed percentages are rounded to one decimal.','The small tile trends have independent zero-based scales; counts do not explain why alignment failed.']
    },
    puzzle:{
      grain:'One cumulative count per introduction and stage. No individual attempt records.',
      includes:'All starts in both invented groups, each counted once at every stage reached.',
      excludes:'Repeated or out-of-order stages. No real participants or individual records.',
      steps:[
        ['Count starts','The two groups have different starting totals; retain each denominator.','Starts = first stage count'],
        ['Follow progress','Read cumulative counts in the same ordered stages. Subtract the next count to estimate step loss.','Loss = current reached − next reached'],
        ['Count finishes','Take the last count for each group. Finishes cannot exceed starts.','Finished = final stage count'],
        ['Compare rates','Divide each finish count by its own starts, then subtract solo from guided.','Gap = guided rate − solo rate']
      ],
      flow:['Embedded stage counts','Validate cumulative order','Calculate loss and share','Paired bars and table'],
      limits:['Switching plot measure changes the bars only; both groups remain included.','Unpaired groups do not establish causation.','The next-step suggestion is based on absolute loss in the lower-finishing group, not a statistical test.','The final stage has no subsequent loss.']
    },
    queue:{
      grain:'One invented arrival count per cycle, with the same sequence used in both scenarios.',
      includes:'All eight cycles, the opening queue, all arrivals, and the selected capacity.',
      excludes:'Intracycle timing, variable rendering cost and real workload records.',
      steps:[
        ['Start the simulation','Begin with 12 frames waiting. Each later cycle starts with the previous closing balance.','Opening = prior closing (first = 12)'],
        ['Add arrivals','Each fictional batch arrives at the start of its cycle.','Available = opening + arrivals'],
        ['Apply capacity','Render at most the selected capacity, or all available frames if fewer remain.','Rendered = min(capacity, available)'],
        ['Carry the balance','Subtract rendered frames. Repeat across all cycles; compare the final balance with baseline.','Closing = available − rendered']
      ],
      flow:['Embedded batch counts','Simulate both capacities','Compare closing balances','Trend and cycle table'],
      limits:['All frames take equal effort; unused capacity does not carry over.','The 24-frame baseline and selected increases are invented.','The minimum clearing capacity is the first whole-number setting that ends at zero; it can fall between picker options.','The model does not predict an actual deadline or timing inside a cycle.']
    },
    'palette-study':{
      grain:'One count per fictional sketch and color category.',
      includes:'Both sketches in full, with three mutually exclusive color categories.',
      excludes:'Color contrast, personal preferences, and any actual design inventory.',
      steps:[
        ['Count swatches','Both sketches contain an equal number of invented swatches.','Denominator = sum of all color counts'],
        ['Group colors','Each swatch belongs to a single category. Compare counts within the same color.','Count = swatches in category'],
        ['Normalize shares','Divide each category count by its sketch total to compare compositions.','Share = count ÷ sketch total × 100'],
        ['Compare the balance','Subtract each A share from B; compare the range within each sketch.','Spread = largest share − smallest share']
      ],
      flow:['Embedded category counts','Check sketch totals','Compute share and spread','Paired comparisons'],
      limits:['No filters; both sketches are always shown.','A smaller share spread is one definition of evenness.','The label colors do not measure visual contrast.','The example does not indicate which palette is preferable.']
    },
    shuttle:{
      grain:'One deterministic synthetic aggregate row per ordinal cycle, weekday category, relative hour slot and generic service.',
      includes:'Four invented cycles, five generic weekday labels, three relative hour categories and three fictional services. All scenes use the service and cycle filters.',
      excludes:'Actual passengers, clients, route names, dates, clock times, locations, schedules, monetary costs or real performance.',
      steps:[
        ['Generate fictional cells','Combine ordinal cycles, weekday labels, relative hours and generic services. Invent arrivals, seat slots, boardings, credit tokens and on-time events; boardings ≤ seats and on-time ≤ arrivals.','4 × 5 × 3 × 3 = 180 aggregate rows'],
        ['Select scope','Keep matching service and cycle rows; retain all weekday and relative hour categories.','Matching rows = intersection of both filters'],
        ['Sum components','Sum boardings, offered seat slots, simulation credits, arrival events and on-time arrival events. Counts are not unique people.','B = Σ boardings; S = Σ slots; C = Σ credits; A = Σ arrivals; O = Σ on-time'],
        ['Compare weighted measures','Group boardings by cycle, weekday/hour and service; use each measure’s own denominator. Ratios are computed from summed components before rounding.','Fill = B/S×100; credits/boarding = C/B; on-time = O/A×100; service share = service B/B×100']
      ],
      flow:['Independent toy-model inputs','Service + cycle selection','Group counts and weighted ratios','Six scenes, overview and exact CSV'],
      limits:['Entirely invented, not transformed from any real client or operational data.','Ordinal cycles and relative hours have no corresponding dates, clock times or schedules.','Boardings are not distinct riders. Offered seat slots are fictional across arrival events.','Simulation credits are comparison tokens, not money. On-time is a generated binary label, not a real-world service target.','No real costs, forecasts, capacity or performance conclusions can be inferred.']
    },
    store:{
      grain:'One invented aggregate per ordinal cycle, store and product group; 48 rows before filtering.',
      includes:'Selected ordinal cycles and stores, all four product groups.',
      excludes:'Real stores, customers, transactions, money, locations and dates.',
      steps:[['Generate','Create 48 deterministic toy rows.','4 × 3 × 4 = 48'],['Select','Intersect store and cycle filters.','Matching rows'],['Reconcile','Gross and refund credits are invented and additive.','Net = gross − refunds'],['Compare','Rank net credits; compute weighted refund share and cumulative group shares.','Refund share = Σ refunds ÷ Σ gross × 100; group share = group net ÷ total net × 100']],
      flow:['Toy aggregates','Select stores and cycles','Reconcile credits','Story, overview and exact CSV'],
      limits:['Credits are fictional units, not money.','No transaction-level observations or real store performance.','Cumulative shares use unrounded values; displayed figures are rounded.']
    },
    district:{
      grain:'One invented aggregate per ordinal cycle and numbered schematic zone; 24 rows before filtering.',
      includes:'Selected cycle and zone; all categories of requests.',
      excludes:'Actual geographic boundaries, locations, people, clients or services.',
      steps:[['Generate','Create 24 deterministic toy rows.','4 × 6 = 24'],['Select','Intersect zone and cycle filters.','Matching rows'],['Count outcomes','Each request is fulfilled or unfulfilled.','Unfulfilled = requests − fulfilled'],['Compare','Sum counts across selection; compute weighted rate.','Rate = Σ fulfilled ÷ Σ requests × 100']],
      flow:['Toy zone aggregates','Select zones and cycles','Sum and divide','Schematic, charts and CSV'],
      limits:['The map is a schematic six-cell grid, not geography.','No real service outcomes or causal evidence.','Rate uses summed counts, not an average of zone rates.']
    },
    reportList:{
      grain:'One simulated unitless intensity per sensor and time step in a fixed animation frame.',
      includes:'All 13 synthetic sensors and 24 time steps at frame 0.',
      excludes:'Other animation frames, real sensors, or duration measurements.',
      steps:[
        ['Generate the field','The fictional wave model combines a sine wave with four smooth peaks.','Intensity = rounded model value, capped at 100'],
        ['Freeze the snapshot','Use frame 0 for the static comparison; playback and rotation affect the explorer only.','Frame = 0'],
        ['Find sensor maxima','For each sensor, take the highest of 24 readings. The first step wins ties.','Peak = max of readings 1–24'],
        ['Compare the extremes','Rank sensor peaks and subtract the lowest peak from the highest.','Spread = highest peak − lowest peak']
      ],
      flow:['Deterministic wave model','Freeze frame 0','Compute per-sensor peaks','Ranked bars and data'],
      limits:['Peak intensity is unitless, on a 0–100 scale.','Peaks at distinct sensors may occur at different steps.','A high peak does not imply a sustained signal.','The explorer is independently interactive; its current frame does not filter this snapshot.']
    }
  };
  // The story uses exactly the current reportFacts selection and its underlying rows.
  // Only the questions, analytical interpretation and limits are editorial.
  const count=n=>n.toLocaleString('en-US');
  const percent=n=>n.toFixed(1)+'%';
  const pp=n=>Math.abs(n).toFixed(1)+' pp';
  const metric=(facts,name)=>facts.metrics.find(m=>m[0]===name)?.[2];
  function narrative(key,f){
    const r=f.rows;
    if(key==='mosaic'){
      const total=r.reduce((a,b)=>a+b[1],0),aligned=r.reduce((a,b)=>a+b[2],0),rate=100*(aligned/total);
      const hits=r.filter(d=>d[4]>=80).length,high=r.reduce((a,b)=>a[4]>=b[4]?a:b),low=r.reduce((a,b)=>a[4]<=b[4]?a:b);
      const state=rate>=80?(rate===80?'meets':'is above'):'is below';
      return {
        question:'Does the selected pattern meet the alignment target, and when does it struggle?',
        figure:percent(rate),figureLabel:'Weighted alignment rate',
        pattern:count(aligned)+' of '+count(total)+' tiles align. The selection '+state+' the invented 80% target; '+hits+' of '+r.length+' days meet it. The highest day is '+high[0]+' ('+percent(high[4])+').',
        meaning:low[4]<80?'Start with '+low[0]+', the lowest day ('+percent(low[4])+'), and compare its edge settings with the best day before changing the rule.':'Every day meets the target. Keep checking future batches for drift, especially against '+low[0]+' ('+percent(low[4])+').',
        limits:'The target and counts are fictional. Rates are weighted by tiles; the chart cannot identify the cause of a mismatch.'
      };
    }
    if(key==='puzzle'){
      const groups=[...new Set(r.map(d=>d[0]))].map(n=>({name:n,rows:r.filter(d=>d[0]===n)}));
      const [solo,guided]=groups, a=solo.rows.at(-1), b=guided.rows.at(-1),gap=b[3]-a[3];
      const lower=a[3]<=b[3]?solo:guided, worst=lower.rows.slice(0,-1).reduce((a,b)=>Number(a[4])>=Number(b[4])?a:b);
      const index=lower.rows.indexOf(worst),next=lower.rows[index+1];
      return {
        question:'Where do attempts drop off, and does the introduction change the finish rate?',
        figure:pp(gap),figureLabel:'Finish-rate gap',
        pattern:guided.name+' finishes '+percent(b[3])+' ('+b[2]+' of '+guided.rows[0][2]+'); '+solo.name.toLowerCase()+' finishes '+percent(a[3])+' ('+a[2]+' of '+solo.rows[0][2]+').',
        meaning:'The biggest count loss in the lower-finishing group is '+worst[4]+' between '+worst[1]+' and '+next[1]+'. Test an optional hint at that transition, then compare finish rates.',
        limits:'These synthetic groups are unpaired and have different start totals. The comparison does not establish why attempts finished.'
      };
    }
    if(key==='queue'){
      const last=r.at(-1),peak=r.reduce((a,b)=>a[4]>=b[4]?a:b),diff=last[5]-last[4];
      const capacity=metric(f,'Selected capacity'),minimum=metric(f,'Minimum clearing capacity');
      return {
        question:'How much capacity is enough to clear all eight batches?',
        figure:count(last[4]),figureLabel:'Frames still waiting after cycle eight',
        pattern:'At '+capacity+', '+(last[4]===0?'the selected queue clears':last[4]+' frames remain')+'. Baseline ends with '+last[5]+'. '+(diff>0?'That is '+diff+' fewer waiting frames.':'The settings match.')+' The selected queue peaks at '+peak[4]+' in cycle '+peak[0]+'.',
        meaning:'The smallest whole-number capacity that clears this sequence is '+minimum+'. Compare the settings to see when another increase stops changing the final queue.',
        limits:'Arrivals, capacity and effort are invented; frames take equal effort and unused capacity expires. This does not predict a real render deadline.'
      };
    }
    if(key==='palette-study'){
      const A=r.map(d=>d[2]),B=r.map(d=>d[4]),spread=v=>Math.max(...v)-Math.min(...v),sa=spread(A),sb=spread(B);
      const max=r.reduce((a,b)=>Math.abs(a[5])>=Math.abs(b[5])?a:b),delta=sa-sb;
      return {
        question:'Which sketch distributes its swatches more evenly?',
        figure:pp(delta),figureLabel:delta>=0?'Narrower spread in sketch B':'Narrower spread in sketch A',
        pattern:'The largest-to-smallest share gap is '+pp(sa)+' in A and '+pp(sb)+' in B. '+max[0]+' changes the most, from '+percent(max[2])+' to '+percent(max[4])+'.',
        meaning:'A smaller range suggests a more even distribution under this definition. Inspect the individual color changes before making a choice.',
        limits:'The swatches are invented. A more even mix does not establish contrast, legibility or creative preference.'
      };
    }
    if(key==='shuttle'){
      const a=f.summary;
      return {question:'How can six related measures tell a coherent fictional shuttle story?',figure:count(a.boardings),figureLabel:'Fictional boardings in selection',pattern:a.peak[0]+' · '+a.peak[1]+' is the largest invented weekday/hour total ('+count(a.peak[2])+' boardings).',meaning:'Use the same service and cycle filters to inspect boardings, demand, service share, weighted seat fill, credits per boarding and on-time arrivals. Methodology and Data show the denominators and underlying generated aggregates.',limits:'All scenarios, labels and numbers are invented. Credits are not money, ordinal slots are not real schedules, and no real client, passenger, costs or performance is represented.'};
    }
    if(key==='store'){const a=f.summary;return {question:'Which fictional product groups contribute most after returns?',figure:count(a.net)+' credits',figureLabel:'Net sales credits',pattern:a.byGroup[0].label+' leads the selection with '+count(a.byGroup[0].value)+' net credits.',meaning:'Compare the cumulative group shares and refund share before deciding what to inspect next.',limits:'All shops, categories and figures are invented; credits are not currency.'}}
    if(key==='district'){const a=f.summary;return {question:'Where are fictional requests concentrated, and how many were fulfilled?',figure:percent(a.rate),figureLabel:'Weighted fulfillment rate',pattern:count(a.fulfilled)+' of '+count(a.requests)+' fictional requests were fulfilled.',meaning:'Compare unfulfilled totals by abstract zone; investigate causes separately.',limits:'No real geography, operations or outcomes; illustrative data only.'}}
    const high=r.reduce((a,b)=>a[1]>=b[1]?a:b),low=r.reduce((a,b)=>a[1]<=b[1]?a:b);
    return {
      question:'Which simulated sensor has the highest peak, and what does the peak leave out?',
      figure:count(high[1])+' / 100',figureLabel:'Highest peak · '+high[0],
      pattern:high[0]+' reaches '+high[1]+' at step '+high[2]+'. '+low[0]+' has the lowest sensor peak ('+low[1]+'), a '+(high[1]-low[1])+'-point spread.',
      meaning:'Inspect '+high[0]+' around step '+high[2]+' in the 2D profile. Compare neighboring readings to see whether the maximum is a brief spike or part of a broader rise.',
      limits:'All readings are synthetic. This is a frame-0 snapshot; rotating or playing the separate 3D explorer does not change the report.'
    };
  }

  const views=[];
  function table(cols,records,caption){
    const wrap=node('div','method-overflow');wrap.tabIndex=0;wrap.setAttribute('role','region');wrap.setAttribute('aria-label',caption);
    const t=node('table','method-table');t.append(node('caption','',caption));
    const h=node('thead'),hr=node('tr');cols.forEach(label=>{const th=node('th','',label);th.scope='col';hr.append(th)});h.append(hr);t.append(h);
    const b=node('tbody');records.forEach(row=>{const tr=node('tr');row.forEach((x,i)=>{
      const label=typeof x==='number'?x.toLocaleString('en-US',{maximumFractionDigits:4}):String(x);
      const cell=node(i?'td':'th',typeof x==='number'?'numeric':'',label);
      if(!i)cell.scope='row';
      tr.append(cell);
    });b.append(tr)});t.append(b);wrap.append(t);return wrap;
  }
  function makeSection(title){const sec=node('section','method-section');sec.append(node('h4','',title));return sec}
  function csv(key){
    const fact=window.reportFacts[key];
    const quote=v=>'"'+String(v).replace(/"/g,'""')+'"';
    const rows=[['Illustrative report · Synthetic scenario and data'],['Selection',fact.selection],fact.columns,...fact.rows];
    const body='\uFEFF'+rows.map(row=>row.map(quote).join(',')).join('\r\n');
    const url=URL.createObjectURL(new Blob([body],{type:'text/csv;charset=utf-8'}));
    const a=node('a');a.href=url;a.download=key+'-synthetic-data.csv';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
  }
  function init(key,doc){
    const host=document.getElementById(key),signal=key==='reportList';
    const root=signal?host.querySelector('article'):host;
    const over=node('div','report-panel report-overview');
    const oldMethod=[...root.querySelectorAll(':scope > details.case-detail')].find(d=>d.querySelector('summary').textContent==='Methodology and limits');if(oldMethod)oldMethod.remove();
    let header;
    if(signal){
      root.classList.add('signal-report');header=root.firstElementChild;
      const action=header.querySelector('button');
      const paper=root.querySelector('.paper'),body=root.querySelector('.reportBody');
      over.append(paper,action,body);
    }else if(key==='palette-study'){
      header=root.firstElementChild;
      const copy=node('div','palette-copy');['palette-text','palette-action'].forEach(id=>copy.append(document.getElementById(id)));
      over.append(root.querySelector('figure'),copy);
    }else{
      header=key==='mosaic'?root.querySelector('.lab-filters'):root.querySelector('.case-head');
      let next=header.nextElementSibling;
      while(next){const after=next.nextElementSibling;over.append(next);next=after}
    }
    const nav=node('div','report-nav');nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Views for '+(root.querySelector('h3').textContent));
    const scope=node('p','report-scope');scope.setAttribute('aria-live','polite');scope.setAttribute('aria-atomic','true');
    const method=node('div','report-panel method-panel'),data=node('div','report-panel data-panel');
    const summaryPanel=node('div','report-panel narrative-panel');
    const panels=[summaryPanel,over,method,data],labels=['Story','Overview','Methodology','Data'],suffixes=['story','0','1','2'];
    let active=0,step=0;const player=window.createReportStory(key);
    const tabs=labels.map((label,i)=>{
      const t=node('button','report-tab',label);t.type='button';t.id=key+'-tab-'+suffixes[i];
      t.setAttribute('role','tab');t.setAttribute('aria-controls',key+'-panel-'+suffixes[i]);
      const p=panels[i];p.id=key+'-panel-'+suffixes[i];p.setAttribute('role','tabpanel');p.setAttribute('aria-labelledby',t.id);p.tabIndex=0;
      t.onclick=()=>select(i);
      t.onkeydown=e=>{
        const n=tabs.length;
        const next=e.key==='ArrowRight'?(i+1)%n:e.key==='ArrowLeft'?(i+n-1)%n:e.key==='Home'?0:e.key==='End'?n-1:-1;
        if(next>=0){e.preventDefault();select(next);tabs[next].focus()}
      };
      nav.append(t);return t;
    });
    function select(i){active=i;tabs.forEach((t,j)=>{t.setAttribute('aria-selected',String(i===j));t.tabIndex=i===j?0:-1;panels[j].hidden=i!==j});player.active(i===0);update()}
    root.append(nav,scope,...panels);
    const question=node('h4','narrative-question');
    const highlight=node('div','narrative-highlight'),numberBox=node('div','narrative-number-box');
    const number=node('strong','narrative-number'),numberLabel=node('span','narrative-number-label');
    numberBox.setAttribute('role','status');numberBox.setAttribute('aria-live','polite');numberBox.setAttribute('aria-atomic','true');numberBox.append(number,numberLabel);
    const pattern=node('p','narrative-pattern');highlight.append(numberBox,pattern);
    const explanation=node('div','narrative-explanation'),meaningBox=node('div'),limitsBox=node('div');
    const meaning=node('p'),limit=node('p');
    meaningBox.append(node('h5','','What it suggests'),meaning);
    limitsBox.append(node('h5','','What it cannot tell us'),limit);
    explanation.append(meaningBox,limitsBox);
    const action=node('button','narrative-next','Explore the charts →');action.type='button';
    action.onclick=()=>{select(1);tabs[1].focus()};
    summaryPanel.append(player.element,question,highlight,explanation,action);
    function updateNarrative(f){
      const result=narrative(key,f);player.update(f,result);
      for(const [el,value] of [[question,result.question],[number,result.figure],[numberLabel,result.figureLabel],[pattern,result.pattern],[meaning,result.meaning],[limit,result.limits]])if(el.textContent!==value)el.textContent=value;
    }
    const hero=node('div','method-hero');
    const intro=node('div');intro.append(node('h4','','How the numbers are made'),node('p','',doc.grain));
    const facts=node('dl','method-facts');
    const factsMap=[['Input',''],['Selection',''],['Source type','Embedded fictional values'],['Refresh','Static demonstration']];
    const factValues=factsMap.map(([k,v])=>{const item=node('div');const dd=node('dd','',v);item.append(node('dt','',k),dd);facts.append(item);return dd});
    hero.append(intro,facts);method.append(hero);
    const scopeSec=makeSection('What is counted');
    const inclusions=node('div','method-inclusions');
    for(const [k,v] of [['Includes',doc.includes],['Excludes',doc.excludes]]){const box=node('div');box.append(node('strong','',k),node('p','',v));inclusions.append(box)}
    scopeSec.append(inclusions);method.append(scopeSec);
    const story=makeSection('From input to insight');
    const board=node('div','method-story'),chapters=node('div','method-chapters'),visual=node('div','method-visual');
    const label=node('p','method-step-kicker'),title=node('h5'),value=node('strong','method-value'),rule=node('p','method-rule');
    const trail=node('ol','method-trail');
    visual.append(label,title,value,rule,trail);
    const buttons=doc.steps.map(([name,body,formula],i)=>{
      const b=node('button','method-step');b.type='button';b.setAttribute('aria-pressed','false');
      b.append(node('span','method-step-num',String(i+1)),node('span','method-step-name',name),node('span','method-step-copy',body),node('span','method-step-preview'));
      b.onclick=()=>setStep(i);b.onfocus=()=>setStep(i);chapters.append(b);return b;
    });
    function setStep(i){step=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));drawStory()}
    function drawStory(){
      const f=window.reportFacts[key],s=f.steps[step];
      buttons.forEach((b,i)=>b.querySelector('.method-step-preview').textContent=f.steps[i][1]+' · '+doc.steps[i][2]);
      label.textContent='Step '+(step+1)+' of '+doc.steps.length;
      title.textContent=s[0];value.textContent=s[1];rule.textContent=doc.steps[step][2];
      trail.replaceChildren(...f.steps.map(([name,x],i)=>{const li=node('li',i===step?'current':'');if(i===step)li.setAttribute('aria-current','step');li.append(node('span','',name),node('b','',x));return li}));
    }
    board.append(chapters,visual);story.append(board);method.append(story);
    const metricSec=makeSection('Metric definitions and worked values'),metricContent=node('div');metricSec.append(metricContent);method.append(metricSec);
    const lineage=makeSection('Data path'),flow=node('ol','method-flow');
    doc.flow.forEach(v=>flow.append(node('li','',v)));lineage.append(flow);method.append(lineage);
    const limits=makeSection('Assumptions and limits'),list=node('ul','method-limits');
    doc.limits.forEach(v=>list.append(node('li','',v)));limits.append(list);method.append(limits);
    method.append(node('p','method-version','Portfolio methodology · Synthetic demonstration'));
    const top=node('div','method-data-top');top.append(node('h4','','Data behind this view'));
    const dl=node('button','method-download','Download synthetic CSV');dl.type='button';dl.onclick=()=>csv(key);top.append(dl);data.append(top);
    const datap=node('p','method-data-note','The full selection is shown here, including the precision needed to check the calculations. The CSV contains the same underlying values before display rounding.');
    const records=node('div');data.append(datap,records);
    function update(){
      const f=window.reportFacts[key];
      const selected='Current view: '+f.selection;if(scope.textContent!==selected)scope.textContent=selected;
      factValues[0].textContent=f.source;factValues[1].textContent=f.selection;
      // Keep the hidden Story in sync too, so returning to it never starts on stale facts.
      updateNarrative(f);
      if(active===2){drawStory();metricContent.replaceChildren(table(['Metric','Calculation','Current result'],f.metrics,'Metric definitions for the current selection'))}
      if(active===3)records.replaceChildren(table(f.columns,f.rows,'Synthetic data · '+f.rows.length+' rows'));
    }
    // When reading the desktop story, let the visible chapter drive the companion.
    // Direct selection is always available and mobile shows its result inline.
    let scrollQueued=false;
    window.addEventListener('scroll',()=>{
      if(active!==2||innerWidth<=800||scrollQueued)return;
      scrollQueued=true;requestAnimationFrame(()=>{
        scrollQueued=false;
        if(active!==2)return;
        const box=board.getBoundingClientRect(),line=innerHeight*.43;
        if(box.top>line||box.bottom<line)return;
        let i=0;buttons.forEach((b,j)=>{if(b.getBoundingClientRect().top<=line)i=j});
        if(i!==step)setStep(i);
      });
    },{passive:true});
    views.push(update);
    select(0);setStep(0);update();
  }
  for(const [key,doc] of Object.entries(docs))init(key,doc);
  document.addEventListener('reportfacts',()=>views.forEach(update=>update()));
})();
