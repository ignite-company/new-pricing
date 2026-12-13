import {calculate} from './calculator.mjs';
import {packages,quote} from './packages.mjs';
const $=id=>document.getElementById(id);
const val=id=>$(id).value;
const money=(v)=>new Intl.NumberFormat('en-US',{style:'currency',currency:val('currency'),currencyDisplay:'code',maximumFractionDigits:2}).format(v);
const percent=v=>v.toLocaleString('en-US',{maximumFractionDigits:1})+'%';
const text=(id,v)=>{$(id).textContent=v};
let selected='standard';
let lastCurrency=val('currency');
function renderPackages(){
 const cur=val('currency'),fx=val('fx');
 $('fxWrap').hidden=cur!=='CAD';
 for(const p of packages){const total=quote(p.usd,cur,fx);document.querySelector('[data-total="'+p.id+'"]').textContent=total===null?'Enter rate':money(total);document.querySelector('[data-unit="'+p.id+'"]').textContent=total===null?'':money(total/p.count)+' per estimate';}
 const savings=quote(500,cur,fx);text('savings',savings===null?'10% volume savings':'Save '+money(savings)+' vs. standard rate');
 document.querySelectorAll('[data-package]').forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.package===selected)));
}
function selectPackage(id){
 selected=id;const p=packages.find(x=>x.id===id);
 if(p){$('count').value=String(p.count);$('price').value=quote(p.usd,val('currency'),val('fx'))??'';text('quoteNote',p.id[0].toUpperCase()+p.id.slice(1)+' package selected. You may override the quote.');}
 else if(id==='custom'){$('count').value='custom';$('price').value='';text('quoteNote','Custom package: enter agreed quantity and price.');}
 render();
}
function render(){renderPackages();
 const custom=val('count')==='custom',direct=val('mode')==='direct';
 $('customWrap').hidden=!custom;$('directWrap').hidden=!direct;$('costWrap').hidden=direct;
 document.querySelectorAll('[data-currency]').forEach(el=>el.textContent=val('currency'));
 text('rateLabel',val('rate')+'%');
 let contribution=val('contribution');
 if(!direct){contribution=val('job')===''||val('cost')===''?'':Number(val('job'))-Number(val('cost'));if(Number(val('job'))<0||Number(val('cost'))<0)contribution=NaN;}
 const r=calculate({estimates:custom?val('custom'):val('count'),price:val('price'),contribution,closeRate:val('rate')});
 $('ready').hidden=r.status!=='ready';$('message').hidden=r.status==='ready';
 if(r.status!=='ready'){text('message',r.status==='incomplete'?'Enter all required amounts to calculate your return.':'Check your inputs: use a whole estimate count and valid amounts.');return}
 text('breakEven',r.breakEvenJobs===null?'Not achievable':r.breakEvenJobs);
 text('breakRate',r.achievable?'Break-even close rate: '+percent(r.breakEvenRate):'Cannot recover this investment within the selected estimates.');
 text('unit',money(r.pricePerEstimate));text('kept',money(r.contribution));text('expectedWins',r.expectedWins.toLocaleString('en-US',{maximumFractionDigits:2}));text('expectedNet',money(r.expectedNet));text('roi',r.expectedROI===null?'N/A':percent(r.expectedROI));
 const rows=r.scenarios.map(s=>{const tr=document.createElement('tr');[s.wins,percent(s.closeRate),money(s.net)].forEach((v,i)=>{const td=document.createElement('td');td.textContent=v;if(i===2)td.className=s.net>=0?'positive':'negative';tr.append(td)});return tr});$('scenarios').replaceChildren(...rows);
}
$('inputs').addEventListener('submit',e=>e.preventDefault());
document.querySelectorAll('[data-package]').forEach(el=>el.addEventListener('click',()=>selectPackage(el.dataset.package)));
$('inputs').addEventListener('input',e=>{if(e.target.id==='count'||e.target.id==='custom'||e.target.id==='price'){selected='override';text('quoteNote','Manual quote. Select a package to restore its price.');}render()});
$('currency').addEventListener('change',()=>{if(lastCurrency!==val('currency')){lastCurrency=val('currency');for(const id of ['contribution','job','cost'])$(id).value='';const p=packages.find(x=>x.id===selected);$('price').value=p?(quote(p.usd,val('currency'),val('fx'))??''):'';if(!p)text('quoteNote','Currency changed. Re-enter custom price and job amounts.');}render()});
$('fx').addEventListener('input',()=>{const p=packages.find(x=>x.id===selected);if(p)$('price').value=quote(p.usd,val('currency'),val('fx'))??'';render()});
$('inputs').addEventListener('change',render);
$('reset').addEventListener('click',()=>{$('inputs').reset();lastCurrency=val('currency');selectPackage('standard')});
$('example').addEventListener('click',()=>{selectPackage('standard');$('mode').value='direct';$('contribution').value=val('currency')==='CAD'?'5000':'3500';$('rate').value='30';render()});
render();