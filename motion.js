/* Chronological life-story player. Source of truth: the verified milestone list in index.html.
   The 3D path uses equal-height nodes and ordinal positions, not inferred numerical values. */
(() => {
 'use strict';
 const by=id=>document.getElementById(id),about=by('about'),track=by('life-track'),graph=by('life-graph'),viewport=by('life-graph-viewport');
 const cards=[...track.querySelectorAll('li[data-milestone]')],motion=matchMedia('(prefers-reduced-motion: reduce)');
 const prev=by('life-prev'),next=by('life-next'),play=by('life-play'),restart=by('life-restart'),status=by('life-status'),fill=by('life-progress-fill');
 const points=cards.map((card,i)=>({date:card.querySelector('time').textContent,name:card.querySelector('b').textContent,detail:card.querySelector('small').textContent,
  kind:card.dataset.kind,x:6+88*i/(cards.length-1),y:i%2===0?45:60}));
 const buttons=cards.map((card,i)=>{
  const button=document.createElement('button');button.type='button';button.className='life-card-button';
  while(card.firstChild)button.append(card.firstChild);
  button.addEventListener('click',()=>{pause(false);select(i,true);});card.append(button);return button;
 });
 // A local SVG path is purely geometric, with equal-height CSS prisms marking ordinal chronology.
 const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 1000 300');svg.setAttribute('preserveAspectRatio','none');svg.classList.add('life-path-svg');
 const line=document.createElementNS(ns,'polyline'),ahead=document.createElementNS(ns,'polyline');
 const coords=points.map(p=>[p.x*10,p.y*3]);line.setAttribute('points',coords.map(p=>p.join(',')).join(' '));line.setAttribute('class','life-path-base');ahead.setAttribute('class','life-path-active');svg.append(line,ahead);graph.append(svg);
 const nodes=points.map(p=>{
  const node=document.createElement('div');node.className='life-node kind-'+p.kind;node.style.left=p.x+'%';node.style.top=p.y+'%';
  const prism=document.createElement('span');prism.className='life-prism';const cap=document.createElement('span');cap.className='life-prism-cap';prism.append(cap);
  const label=document.createElement('span');label.className='life-node-label';label.textContent=p.date;
  node.append(prism,label);graph.append(node);return node;
 });
 const traveler=document.createElement('i');traveler.className='life-traveler';graph.append(traveler);
 let index=0,playing=false,timer=0,autostarted=false;
 const visible=()=>!about.hidden&&!document.hidden;
 function syncStatus(){
  const p=points[index],state=playing?'Playing.':index===points.length-1?'Journey complete. Replay or choose a milestone.':'Paused.';
  status.textContent='Milestone '+(index+1)+' of '+points.length+' · '+p.date+' · '+p.name+' · '+p.detail+'. '+state;
  play.textContent=playing?'Pause journey':index===points.length-1?'Replay journey':'Play journey';play.setAttribute('aria-pressed',String(playing));
 }
 function scrollHoriz(container,child,animate){
  if(!visible())return;
  const cr=container.getBoundingClientRect(),r=child.getBoundingClientRect(),delta=r.left+r.width/2-cr.left-cr.width/2;
  if(typeof container.scrollTo==='function')container.scrollTo({left:Math.max(0,container.scrollLeft+delta),behavior:animate&&!motion.matches?'smooth':'auto'});
  else container.scrollLeft=Math.max(0,container.scrollLeft+delta);
 }
 function render(animate){
  const p=points[index];
  cards.forEach((el,i)=>{el.classList.toggle('milestone-current',i===index);el.classList.toggle('milestone-past',i<index);if(i===index)buttons[i].setAttribute('aria-current','step');else buttons[i].removeAttribute('aria-current')});
  nodes.forEach((el,i)=>{el.classList.toggle('node-current',i===index);el.classList.toggle('node-past',i<index)});
  ahead.setAttribute('points',coords.slice(0,index+1).map(p=>p.join(',')).join(' '));
  traveler.style.left=p.x+'%';traveler.style.top=p.y+'%';fill.style.width=(100*index/(points.length-1))+'%';
  graph.classList.toggle('life-animate',animate&&!motion.matches);track.classList.toggle('life-animate',animate&&!motion.matches);
  by('life-active-date').textContent=p.date;by('life-active-name').textContent=p.name;by('life-active-detail').textContent=p.detail;
  prev.disabled=index===0;next.disabled=index===points.length-1;
  scrollHoriz(track,cards[index],animate);scrollHoriz(viewport,nodes[index],animate);
  syncStatus();
 }
 function pause(update=true){clearTimeout(timer);timer=0;playing=false;graph.classList.remove('life-animate');track.classList.remove('life-animate');for(const scroller of [track,viewport])if(typeof scroller.scrollTo==='function')scroller.scrollTo({left:scroller.scrollLeft,behavior:'auto'});if(update)syncStatus()}
 function schedule(){clearTimeout(timer);if(!playing)return;timer=setTimeout(()=>{
  if(!visible()||!playing){pause();return}
  if(index>=points.length-1){pause();return}
  index++;if(index===points.length-1)playing=false;render(true);if(playing)schedule();
 },2600)}
 function start(){if(!visible())return;autostarted=true;if(index===points.length-1)index=0;playing=true;render(true);schedule()}
 function select(value,animate){autostarted=true;index=Math.max(0,Math.min(points.length-1,value));render(animate)}
 prev.onclick=()=>{pause(false);select(index-1,true)};next.onclick=()=>{pause(false);select(index+1,true)};
 play.onclick=()=>playing?pause():start();restart.onclick=()=>{pause(false);select(0,false)};
 function keyboard(e,cardFocus){if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();pause(false);select(e.key==='Home'?0:e.key==='End'?points.length-1:index+(e.key==='ArrowLeft'?-1:1),true);if(cardFocus&&e.target.closest('.life-card-button'))buttons[index].focus({preventScroll:true});
 }
 track.addEventListener('keydown',e=>keyboard(e,true));viewport.addEventListener('keydown',e=>keyboard(e,false));
 function activate(){if(!visible()){pause();return}render(false);if(!autostarted&&!motion.matches){start()}}
 document.addEventListener('portfolio-view-change',activate);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
 motion.addEventListener('change',()=>{pause();render(false)});
 // First visit auto-plays once for normal motion only. A direct fragment load also works.
 render(false);if(!about.hidden)activate();
})();
