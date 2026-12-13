import {calculate} from './calculator.mjs';
import {packages,quote} from './packages.mjs';
import {getContribution,moveStage} from './presentation.mjs';
const $=id=>document.getElementById(id), val=id=>$(id).value;
const text=(id,value)=>{$(id).textContent=value};
const money=v=>new Intl.NumberFormat('en-US',{style:'currency',currency:val('currency'),currencyDisplay:'code',maximumFractionDigits:2}).format(v);
const num=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
const pct=v=>num(v)+'%';
let stage=0,selected='standard',trial=false,lastCurrency=val('currency');
const contribution=()=>getContribution(val('mode'),val('contribution'),val('job'),val('cost'));
function showStage(next,focus=true){stage=next;document.querySelectorAll('[data-stage]').forEach(e=>e.hidden=Number(e.dataset.stage)!==stage);document.querySelectorAll('[data-step]').forEach(e=>e.setAttribute('aria-current',Number(e.dataset.step)===stage?'step':'false'));text('stepLabel','Step '+(stage+1)+' of 5');$('back').disabled=stage===0;$('next').hidden=stage===4;text('next',stage===3?'See your return':'Next');render();if(focus){$('step'+stage).focus({preventScroll:true});window.scrollTo({top:0,behavior:'auto'})}}
function packagePrice(){const p=packages.find(p=>p.id===selected);if(p){$('count').value=p.count;$('price').value=quote(p.usd,val('currency'),val('fx'))??''}}
function selectPackage(id){selected=id;if(id==='custom'){$('count').value='';$('price').value=''}else packagePrice();render()}
function render(){
 const c=contribution(),direct=val('mode')==='direct',rate=Number(val('rate')),currency=val('currency');
 $('costWrap').hidden=direct;$('directWrap').hidden=!direct;
 document.querySelectorAll('[data-currency]').forEach(e=>e.textContent=currency);
 text('jobContribution',c===null?'Enter your numbers':money(c));text('rateLabel',pct(rate));text('potentialWins',num(10*rate/100));text('potentialContribution',c===null?'Enter job economics':money(10*rate/100*c));
 const potential=$('potentialRows');potential.replaceChildren();
 if(c===null){const p=document.createElement('p');p.textContent='Enter your job economics in step 1 to see potential contribution.';potential.append(p)}else{for(const wins of [1,2,3,4]){const row=document.createElement('div');row.className='scenario';const label=document.createElement('span');label.textContent=wins+' '+(wins===1?'job':'jobs');const bar=document.createElement('div');bar.className='bar';const fill=document.createElement('i');fill.style.width=(c===0?0:wins*25)+'%';if(c<0)fill.className='negative';bar.append(fill);const value=document.createElement('strong');value.textContent=money(wins*c);row.append(label,bar,value);potential.append(row)}}
 $('fxWrap').hidden=currency!=='CAD';$('trialCard').hidden=!trial;text('revealTrial',trial?'Hide starter option':'Show starter option');
 for(const p of packages){const total=quote(p.usd,currency,val('fx'));document.querySelector('[data-total="'+p.id+'"]').textContent=total===null?'Enter rate':money(total);document.querySelector('[data-unit="'+p.id+'"]').textContent=total===null?'':money(total/p.count)+' per estimate'}
 const savings=quote(500,currency,val('fx'));text('savings',savings===null?'10% volume savings':'Save '+money(savings)+' vs. standard rate');
 document.querySelectorAll('[data-package]').forEach(e=>e.setAttribute('aria-pressed',String(e.dataset.package===selected)));
 text('quoteNote',selected==='override'?'Manual quote. Select a package to restore its price.':selected==='custom'?'Custom quote. Enter quantity and investment.':selected[0].toUpperCase()+selected.slice(1)+' package selected. Quote may be edited.');
 const r=calculate({estimates:val('count'),price:val('price'),contribution:c,closeRate:rate});
 $('ready').hidden=r.status!=='ready';$('message').hidden=r.status==='ready';
 text('selectionSummary',val('count')&&val('price')?val('count')+' estimates · '+money(Number(val('price'))) + ' investment':'Select a package or enter a custom quote.');
 if(r.status!=='ready'){text('message',c===null?'Enter valid job economics in step 1 to calculate the return.':'Enter a valid package quantity and investment in step 4.');return}
 text('breakEven',r.achievable?num(r.breakEvenJobs):'Not achievable');text('breakRate',r.achievable?'Break-even close rate: '+pct(r.breakEvenRate):'Cannot recover the investment within this package.');text('expectedNet',money(r.expectedNet));text('roi',r.expectedROI===null?'ROI not applicable':'Illustrative ROI: '+pct(r.expectedROI));text('investment',money(r.price));text('unit',money(r.pricePerEstimate));text('kept',money(r.contribution));text('expectedWins',num(r.expectedWins));
 $('grossBlock').hidden=direct;$('costBlock').hidden=direct;if(!direct){text('grossRevenue',money(r.expectedWins*Number(val('job'))));text('directCosts',money(r.expectedWins*Number(val('cost'))))}
 $('scenarios').replaceChildren(...r.scenarios.map(s=>{const tr=document.createElement('tr');[s.wins,pct(s.closeRate),money(s.net)].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===2)td.className=s.net>=0?'positive':'negative';tr.append(td)});return tr}));
}
$('inputs').addEventListener('submit',e=>e.preventDefault());
$('inputs').addEventListener('input',e=>{const id=e.target.id;if(id==='count'||id==='price')selected='override';if(id==='fx')packagePrice();if(id==='currency'&&val('currency')!==lastCurrency){lastCurrency=val('currency');['job','cost','contribution'].forEach(k=>$(k).value='');if(packages.some(p=>p.id===selected))packagePrice();else $('price').value=''}render()});
$('inputs').addEventListener('change',render);
document.querySelectorAll('[data-step]').forEach(e=>e.addEventListener('click',()=>showStage(Number(e.dataset.step))));
document.querySelectorAll('[data-package]').forEach(e=>e.addEventListener('click',()=>selectPackage(e.dataset.package)));
$('revealTrial').addEventListener('click',()=>{trial=!trial;if(!trial&&selected==='trial')selectPackage('standard');else render()});
$('back').addEventListener('click',()=>showStage(moveStage(stage,-1)));$('next').addEventListener('click',()=>showStage(moveStage(stage,1)));
$('quickPrice').addEventListener('click',()=>showStage(3));$('compare').addEventListener('click',()=>showStage(3));
$('example').addEventListener('click',()=>{$('mode').value='calculate';$('job').value=val('currency')==='CAD'?'17000':'12000';$('cost').value=val('currency')==='CAD'?'11200':'8000';render()});
$('reset').addEventListener('click',()=>{if(!confirm('Start a new call and clear the current numbers?'))return;$('inputs').reset();selected='standard';trial=false;lastCurrency=val('currency');packagePrice();showStage(0)});
$('fullScreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{alert('Full screen is unavailable in this browser.')}});if(!document.documentElement.requestFullscreen)$('fullScreen').hidden=true;
document.addEventListener('fullscreenchange',()=>text('fullScreen',document.fullscreenElement?'Exit full screen':'Full screen'));
showStage(0,false);