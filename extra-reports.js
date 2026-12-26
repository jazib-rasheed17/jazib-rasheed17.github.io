/* Independent fictional datasets; no actual transactions, geography or identities. */
(() => {
 'use strict';
 const by=id=>document.getElementById(id),fmt=v=>v.toLocaleString('en-US',{maximumFractionDigits:1}),sum=(r,c)=>r.reduce((a,b)=>a+b[c],0);
 const groups=(rows,c,metric)=>[...new Set(rows.map(r=>r[c]))].map(label=>({label,value:metric(rows.filter(r=>r[c]===label))}));
 const stores=[],districts=[];
 for(let c=1;c<=4;c++)for(let s=0;s<3;s++)for(let g=0;g<4;g++){
  const units=(g===0?41:g===1?29:g===2?19:11)+c*4+s*7+((c+g+s)%3)*3;
  const gross=units*(4+g*3),refund=(1+(c+2*s+g)%5)*(4+g*3);
  stores.push(['Cycle '+c,'Store '+'ABC'[s],['Paper','Tools','Lighting','Textiles'][g],units,gross,refund,gross-refund]);
 }
 for(let c=1;c<=4;c++)for(let z=1;z<=6;z++){
  const requests=29+z*9+c*5+(c*z%5)*7,fulfilled=Math.floor(requests*(.56+((z+2*c)%6)*.065));
  districts.push(['Cycle '+c,'Zone '+z,requests,fulfilled,requests-fulfilled]);
 }
 function selection(id,filter,kind,invented,filterName){
  const sel=by(filter).value,cycle=by(id+'-cycle').value;
  return {rows:invented.filter(r=>(cycle==='all'||r[0]==='Cycle '+cycle)&&(sel==='all'||r[1]===kind+' '+sel)),label:(sel==='all'?'All fictional '+filterName:kind+' '+sel)+' · '+(cycle==='all'?'All four ordinal cycles':'Cycle '+cycle)};
 }
 function overview(id,metrics,charts){
  const root=by(id+'-overview');root.replaceChildren();
  const cards=document.createElement('div');cards.className='shuttle-overview-kpis';
  metrics.forEach(([label,,value])=>{const card=document.createElement('div'),l=document.createElement('span'),b=document.createElement('strong');l.textContent=label;b.textContent=value;card.append(l,b);cards.append(card)});
  root.append(cards);
  for(const [label,scene] of charts){const h=document.createElement('h4'),plot=document.createElement('div');h.textContent=label;plot.className='study-overview';root.append(h,plot);window.renderPortfolioChart(plot,scene,false)}
 }
 function store(){
  const {rows,label}=selection('store','store-filter','Store',stores,'stores'),gross=sum(rows,4),refunds=sum(rows,5),net=sum(rows,6),units=sum(rows,3),byGroup=groups(rows,2,r=>sum(r,6)).sort((a,b)=>b.value-a.value),byCycle=groups(rows,0,r=>sum(r,6)),byStore=groups(rows,1,r=>sum(r,6));
  const metrics=[['Net sales credits','Σ gross − Σ refunds',fmt(net)+' credits'],['Units sold','Σ units',fmt(units)],['Refund share','Σ refunds ÷ Σ gross × 100',fmt(100*refunds/gross)+'%']];
  window.reportFacts.store={selection:label,source:rows.length+' invented aggregate rows',columns:['Ordinal cycle','Fictional store','Generic product group','Units','Gross credits','Refund credits','Net credits'],rows,summary:{gross,refunds,net,units,byGroup,byCycle,byStore},metrics,steps:[['Generate fictional aggregates',stores.length+' rows'],['Apply store and cycle filters',rows.length+' rows'],['Sum components',fmt(gross)+' gross − '+fmt(refunds)+' refunded credits'],['Compare net',fmt(net)+' net credits']]};
  overview('store',metrics,[['Net sales by cycle',{chart:'blocks',points:byCycle,unit:'credits'}],['Net sales concentration',{chart:'pareto',points:byGroup,unit:'credits'}]]);
  document.dispatchEvent(new Event('reportfacts'));
 }
 function district(){
  const {rows,label}=selection('district','district-zone','Zone',districts,'zones'),requests=sum(rows,2),fulfilled=sum(rows,3),unmet=sum(rows,4),rate=100*fulfilled/requests,byZone=groups(rows,1,r=>sum(r,2)),byUnmet=groups(rows,1,r=>sum(r,4));
  const metrics=[['Requests','Σ requests',fmt(requests)],['Fulfilled','Σ fulfilled',fmt(fulfilled)],['Fulfillment rate','Σ fulfilled ÷ Σ requests × 100',fmt(rate)+'%']];
  window.reportFacts.district={selection:label,source:rows.length+' invented aggregate rows',columns:['Ordinal cycle','Fictional zone','Requests','Fulfilled','Unfulfilled'],rows,summary:{requests,fulfilled,unmet,rate,byZone,byUnmet},metrics,steps:[['Generate fictional aggregates',districts.length+' rows'],['Apply zone and cycle filters',rows.length+' rows'],['Count outcomes',fmt(fulfilled)+' fulfilled + '+fmt(unmet)+' unfulfilled'],['Weighted fulfillment',fmt(rate)+'%']]};
  overview('district',metrics,[['Requests by fictional district zone',{chart:'map',points:byZone,unit:'requests'}],['Requests fulfilled',{chart:'donut',points:[{label:'Fulfilled',value:fulfilled},{label:'Unfulfilled',value:unmet}],unit:'requests'}]]);
  document.dispatchEvent(new Event('reportfacts'));
 }
 for(const [id,filter,fn] of [['store','store-filter',store],['district','district-zone',district]]){
  by(filter).onchange=by(id+'-cycle').onchange=fn;by(id+'-reset').onclick=()=>{by(filter).value=by(id+'-cycle').value='all';fn()};fn();
 }
})();
