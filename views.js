/* Static, fragment-based navigation. Relative paths and native hash history work offline. */
(() => {
 'use strict';
 const pages=[...document.querySelectorAll('[data-page]')],reports=[...document.querySelectorAll('[data-report-page]')];
 const main=document.getElementById('main'),nav=document.getElementById('navigation'),menu=document.getElementById('menu'),skip=document.querySelector('.skip');
 const links=[...nav.querySelectorAll('a[href^="#"]')],reportLinks=[...document.querySelectorAll('.report-index a[href^="#"]')];
 const currentId=()=>{try{return decodeURIComponent(location.hash.slice(1))||'main'}catch{return 'main'}};
 const viewOf=target=>target?.closest('[data-page]')?.dataset.page||'main';
 const reportOf=target=>target?.closest('[data-report-page]')?.dataset.reportPage||'shuttle';
 const pageFor=id=>pages.find(p=>p.dataset.page===id);
 let lastHash=null,currentView='main',currentReport='shuttle';
 function closeMenu(){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.textContent='Menu'}
 function showAncestors(target){
  if(!target)return;
  // Deep links to a report tab or its contents select the existing native tab.
  const panel=target.closest('[role="tabpanel"]');
  const tab=target.matches('[role="tab"]')?target:panel?document.getElementById(panel.getAttribute('aria-labelledby')):null;
  if(tab&&tab.getAttribute('aria-selected')!=='true')tab.click();
  if(target.closest('#details')&&document.getElementById('details').hidden)document.getElementById('more').click();
  for(let el=target;el&&el!==main;el=el.parentElement){
   if(el.tagName==='DETAILS')el.open=true;
   if(el.hidden&&el.id&&!el.matches('[data-page],[data-report-page],[role=tabpanel]')){
    const opener=[...document.querySelectorAll('[aria-controls][aria-expanded="false"]')].find(b=>b.getAttribute('aria-controls')===el.id);
    if(opener)opener.click();
   }
  }
 }
 function heading(target,page){
  if(!target||target===main||target===page){return page.querySelector('h1,h2')||page}
  if(target.id==='work')return page.querySelector('h2')||page;
  if(target.matches('button,input,select,a,summary,[role="tab"],[role="tabpanel"],h1,h2,h3,h4,h5'))return target;
  if(target.matches('details'))return target.querySelector('summary')||target;
  if(target.matches('article,section,div'))return target.querySelector('h1,h2,h3,h4')||target;
  return target;
 }
 function move(target,focus){
  if(!target)return;
  if(focus){if(!target.matches('a,button,input,select,textarea,summary,[tabindex]'))target.setAttribute('tabindex','-1');target.focus({preventScroll:true})}
  target.scrollIntoView({block:'start',behavior:'instant'});
 }
 function route({force=false,focus=true}={}){
  const id=currentId(),hash=location.hash;
  if(!force&&hash===lastHash)return;
  lastHash=hash;
  const target=document.getElementById(id)||(['gallery-studies','media-studies'].includes(id)?document.getElementById('gallery'):null);
  const view=viewOf(target),report=view==='reports'?reportOf(target):null,previous=currentView;
  currentView=view;currentReport=report;
  for(const page of pages){const hidden=page.dataset.page!==view;page.hidden=hidden;page.inert=hidden}
  for(const group of reports){const hidden=view==='reports'&&group.dataset.reportPage!==report;group.hidden=hidden;group.inert=hidden}
  for(const a of links){if(a.hash==='#'+view)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')}
  for(const a of reportLinks){const linked=document.getElementById(a.hash.slice(1));if(view==='reports'&&reportOf(linked)===report){a.setAttribute('aria-current','page');const archive=a.closest('details');if(archive)archive.open=true}else a.removeAttribute('aria-current')}
  skip.href='#'+view;
  const top=document.querySelector('footer a[href^="#"]');if(top){top.href='#'+view;top.textContent='Back to top'}
  // Pauses playback synchronously when changing views/reports; observers handle in-view motion.
  document.dispatchEvent(new CustomEvent('portfolio-view-change',{detail:{view,report,previous}}));
  const page=pageFor(view);showAncestors(target);
  closeMenu();
  // On direct loads and history traversal, focus the target without creating history.
  if(target&&target!==main&&target!==page)move(heading(target,page),focus);
  else if(view==='main'){if(focus)move(heading(main,page),true);else window.scrollTo(0,0)}
  else move(heading(page,page),focus);
 }
 // Native fragment assignment adds a same-document history entry even for file://.
 // Explicitly route immediately, before the browser tries to scroll a previously hidden target.
 document.addEventListener('click',e=>{
  const a=e.target.closest('a[href^="#"]');
  if(!a||e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey||a.hasAttribute('download')||a.target==='_blank')return;
  const hash=a.getAttribute('href');if(!hash||hash==='#')return;
  e.preventDefault();
  const isSkip=a===skip;
  if(isSkip){const page=pageFor(currentView);closeMenu();move(heading(page,page),true);return}
  if(a.closest('footer')){closeMenu();move(heading(pageFor(currentView),pageFor(currentView)),true);return}
  if(location.hash!==hash)location.hash=hash;
  route({force:true,focus:true});
 });
 window.addEventListener('hashchange',()=>route());
 window.addEventListener('popstate',()=>route());
 window.addEventListener('pageshow',()=>route());
 // Escape restores focus to the mobile menu toggle if the menu was open.
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus()}},true);
 route({force:true,focus:!!location.hash&&location.hash!=='#main'});
})();
