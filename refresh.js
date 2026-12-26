/* Scoped additions: click-to-explain flow, local scroll snapshots and journey. */
(() => {
 const by=id=>document.getElementById(id),texts={
 postgres:'Postgres is one example of a transactional source; this diagram is not an actual deployment.',
 sql:'Microsoft SQL Server is another example of a transactional source. The choice depends on the system.',
 ingest:'ClickPipes is an example of a managed way to ingest source data into ClickHouse. Transformations and validation remain separate concerns.',
 model:'ClickHouse and dbt can organize ingestion into reusable layers: staging, intermediate, marts and products.',
 tableau:'Tableau can present trusted modeled datasets as visual dashboards.',
 metabase:'Metabase can expose modeled data, reusable questions and reporting views.',
 claude:'Claude can communicate findings from trusted, reconciled analytical inputs. Review the report before sharing.'
 };
 const controls=[...document.querySelectorAll('[data-arch]')];
 controls.forEach(b=>b.addEventListener('click',()=>{controls.forEach(c=>c.setAttribute('aria-pressed',String(b===c)));by('arch-detail').textContent=texts[b.dataset.arch]}));
 const stop=by('arch-pause'),flow=by('arch-flow'),card=by('project-medallion');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const update=()=>{stop.disabled=reduced.matches;stop.textContent=reduced.matches?'Motion off':flow.classList.contains('flow-paused')?'Resume flow':'Pause flow';stop.setAttribute('aria-pressed',String(reduced.matches||flow.classList.contains('flow-paused')))};
 // Latch automatic pauses: CSS uses this same class for both the main arrows
 // and the three branches. Visibility alone must never resume the flow.
 const pauseFlow=()=>{flow.classList.add('flow-paused');update()};
 stop.onclick=()=>{flow.classList.toggle('flow-paused');update()};
 reduced.addEventListener('change',update);update();
 document.addEventListener('portfolio-view-change',e=>{
  if(e.detail.previous==='projects'&&e.detail.view!=='projects')pauseFlow();
 });
 // Attribute records also catch a close followed immediately by a reopen,
 // which a coalesced native toggle event could otherwise miss.
 new MutationObserver(records=>{
  const removed=records.some((record,i)=>record.oldValue!==null&&
   (i+1<records.length?records[i+1].oldValue===null:!card.open));
  if(removed)pauseFlow();
 }).observe(card,{attributes:true,attributeFilter:['open'],attributeOldValue:true});
 const side=[...document.querySelectorAll('.home-side a')],panels=[...document.querySelectorAll('.home-panel')];
 let pending=false;
 function scrollSpy(){pending=false;if(by('home-view').hidden)return;const line=innerHeight*.4;const active=panels.filter(p=>p.getBoundingClientRect().top<=line).at(-1);const visible=active||panels[0];by('home-view').dataset.homeTheme=active?active.id.replace('home-',''):'hero';side.forEach(a=>{if(a.hash==='#'+visible.id)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')})}
 const queue=()=>{if(!pending){pending=true;requestAnimationFrame(scrollSpy)}};
 window.addEventListener('scroll',queue,{passive:true});window.addEventListener('resize',queue,{passive:true});
 document.addEventListener('portfolio-view-change',e=>{queue();document.querySelector('.life-journey').classList.toggle('life-visible',e.detail.view==='about')});
 if(!by('about').hidden)document.querySelector('.life-journey').classList.add('life-visible');queue();
})();
