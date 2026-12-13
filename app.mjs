import {calculate} from './calculator.mjs';
import {packages} from './packages.mjs';
import {convert} from './currency.mjs';
import {getContribution,moveStage,wholeJobs,opportunityTotals} from './presentation.mjs';
const $=id=>document.getElementById(id), val=id=>$(id).value;
const text=(id,value)=>{$(id).textContent=value};
const format=(v,c)=>new Intl.NumberFormat('en-US',{style:'currency',currency:c,currencyDisplay:'code',maximumFractionDigits:2}).format(v);
const money=v=>{const usd=format(v,'USD'),cad=convert(v,'USD','CAD',val('fx')),other=cad===null?'CAD: enter rate':format(cad,'CAD');return val('currency')==='CAD'?other+'\n'+usd:usd+'\n'+other};
const pairIds=['job','cost','contribution','price'];
const prices=Object.fromEntries(packages.map(p=>[p.id,p.usd]));
const owners={job:'USD',cost:'USD',contribution:'USD',price:'USD'};
function sync(id,from='USD'){const source=from==='CAD'?id+'Cad':id,target=from==='CAD'?id:id+'Cad';const result=convert(val(source),from,from==='CAD'?'USD':'CAD',val('fx'));$(target).value=result===null?'':String(result)}
function syncAll(){for(const id of pairIds)sync(id,id==='price'?'USD':owners[id])}
const num=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
const pct=v=>num(v)+'%';
let stage=0,selected='standard',packageWinsOverride=null;
const contribution=()=>getContribution(val('mode'),val('contribution'),val('job'),val('cost'));
function showStage(next,focus=true){stage=next;document.querySelectorAll('[data-stage]').forEach(e=>e.hidden=Number(e.dataset.stage)!==stage);document.querySelectorAll('[data-step]').forEach(e=>e.setAttribute('aria-current',Number(e.dataset.step)===stage?'step':'false'));text('stepLabel','Step '+(stage+1)+' of 4');$('back').disabled=stage===0;$('next').hidden=stage===3;text('next',stage===2?'See your return':'Next');render();if(focus){$('step'+stage).focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'})}}
function packagePrice(){const p=packages.find(p=>p.id===selected);if(p){$('count').value=p.count;$('price').value=prices[p.id]??'';owners.price='USD';sync('price')}}
function selectPackage(id){selected=id;packageWinsOverride=null;if(id==='custom'){$('count').value='';$('price').value='';$('priceCad').value=''}else packagePrice();render()}
function render(){
 const c=contribution(),direct=val('mode')==='direct',wins10=Number(val('rate')),currency=val('currency');
 $('costWrap').hidden=direct;$('directWrap').hidden=!direct;
 document.querySelectorAll('[data-currency]').forEach(e=>e.textContent=currency);
 text('jobContribution',c===null?'Enter your numbers':money(c));text('rateLabel',wins10+' '+(wins10===1?'job':'jobs')+' ('+pct(wins10*10)+')');text('potentialWins',String(wins10));const opportunity=opportunityTotals(wins10,val('job'),c);text('potentialRevenue',opportunity.revenue===null?'Enter project revenue':money(opportunity.revenue));text('potentialContribution',opportunity.profit===null?'Enter job economics':money(opportunity.profit));$('potentialContribution').className=opportunity.profit===null?'':opportunity.profit<0?'negative':'positive';
 const potential=$('potentialRows');potential.replaceChildren();
 for(const wins of [...new Set([1,2,3,4,wins10])].sort((x,y)=>x-y)){const row=document.createElement('tr');if(wins===wins10)row.className='selected-scenario';const totals=opportunityTotals(wins,val('job'),c);[wins,totals.revenue===null?'Not entered':money(totals.revenue),totals.profit===null?'Not entered':money(totals.profit)].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===2&&totals.profit!==null)td.className=totals.profit<0?'negative':'positive';row.append(td)});potential.append(row)}

 for(const p of packages){const total=prices[p.id];document.querySelector('[data-total="'+p.id+'"]').textContent=total===null?'Enter price':money(total);document.querySelector('[data-unit="'+p.id+'"]').textContent=total===null?'':money(total/p.count)+' per estimate'}
 const savings=prices.standard===null||prices.growth===null?null:2*prices.standard-prices.growth;text('savings',savings===null||savings<=0?'20-estimate package':'Save '+money(savings)+' vs. standard rate');
 document.querySelectorAll('[data-package]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.package===selected)));
 text('quoteNote',selected==='override'?'Manual quote. Select a package to restore its price.':selected==='custom'?'Custom quote. Enter quantity and investment.':selected[0].toUpperCase()+selected.slice(1)+' package selected. Quote may be edited.');
 const n=Number(val('count')),validCount=Number.isInteger(n)&&n>=1&&n<=10000;
 const wins=validCount?(packageWinsOverride===null?wholeJobs(n,wins10):Math.max(0,Math.min(n,packageWinsOverride))):0;
 $('winsWrap').hidden=!validCount;$('packageWins').max=String(validCount?n:0);$('packageWins').value=String(wins);text('packageWinsLabel',wins+' '+(wins===1?'job':'jobs')+(validCount?' ('+pct(wins/n*100)+')':''));
 const r=calculate({estimates:val('count'),price:val('price'),contribution:c,closeRate:validCount?wins/n*100:0});
 $('ready').hidden=r.status!=='ready';$('message').hidden=r.status==='ready';
 text('selectionSummary',val('count')&&val('price')?val('count')+' estimates · '+money(Number(val('price'))) + ' investment':'Select a package or enter a custom quote.');
 if(r.status!=='ready'){text('message',c===null?'Enter valid job economics in step 1 to calculate the return.':'Enter a valid package quantity and investment in step 3.');return}
 text('breakEven',r.achievable?num(r.breakEvenJobs):'Not achievable');text('breakRate',r.achievable?'Break-even close rate: '+pct(r.breakEvenRate):'Cannot recover the investment within this package.');const net=Math.round(wins*r.contribution*100-r.price*100)/100;text('expectedNet',money(net));text('roi',r.price===0?'ROI not applicable':'Illustrative ROI: '+pct(net/r.price*100));text('investment',money(r.price));text('unit',money(r.pricePerEstimate));text('kept',money(r.contribution));text('expectedWins',String(wins));
 const packageTotals=opportunityTotals(wins,val('job'),c);$('grossBlock').hidden=packageTotals.revenue===null;if(packageTotals.revenue!==null)text('grossRevenue',money(packageTotals.revenue));$('costBlock').hidden=direct;if(!direct)text('directCosts',money(wins*Number(val('cost'))));
 $('scenarios').replaceChildren(...r.scenarios.map(s=>{const tr=document.createElement('tr');[s.wins,pct(s.closeRate),money(s.net)].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===2)td.className=s.net>=0?'positive':'negative';tr.append(td)});return tr}));
}
$('inputs').addEventListener('submit',e=>e.preventDefault());
function handleInput(e){const id=e.target.id,base=id.endsWith('Cad')?id.slice(0,-3):id;
 if(pairIds.includes(base)){const from=id.endsWith('Cad')?'CAD':'USD';owners[base]=from;sync(base,from);if(base==='price'&&packages.some(p=>p.id===selected))prices[selected]=val('price')===''?null:Number(val('price'))}
 if(id==='count'){selected='override';packageWinsOverride=null}if(id==='rate')packageWinsOverride=null;if(id==='packageWins')packageWinsOverride=Number(val('packageWins'));if(id==='fx')syncAll();render();
}
$('inputs').addEventListener('input',handleInput);
$('fx').addEventListener('input',handleInput);
$('currency').addEventListener('change',render);
$('inputs').addEventListener('change',render);
document.querySelectorAll('[data-step]').forEach(e=>e.addEventListener('click',()=>showStage(Number(e.dataset.step))));
document.querySelectorAll('[data-package]').forEach(e=>e.addEventListener('click',()=>selectPackage(e.dataset.package)));
$('back').addEventListener('click',()=>showStage(moveStage(stage,-1)));$('next').addEventListener('click',()=>showStage(moveStage(stage,1)));
$('quickPrice').addEventListener('click',()=>showStage(2));$('compare').addEventListener('click',()=>showStage(2));
$('example').addEventListener('click',()=>{$('mode').value='calculate';$('job').value='12000';$('cost').value='8000';owners.job='USD';owners.cost='USD';sync('job');sync('cost');render()});
$('reset').addEventListener('click',()=>{if(!confirm('Start a new call and clear the current numbers?'))return;$('inputs').reset();selected='standard';packageWinsOverride=null;for(const p of packages)prices[p.id]=p.usd;for(const id of pairIds)owners[id]='USD';packagePrice();syncAll();showStage(0)});
$('fullScreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{alert('Full screen is unavailable in this browser.')}});if(!document.documentElement.requestFullscreen)$('fullScreen').hidden=true;
document.addEventListener('fullscreenchange',()=>text('fullScreen',document.fullscreenElement?'Exit full screen':'Full screen'));
syncAll();showStage(0,false);