import {calculate} from './calculator.mjs';
const $=id=>document.getElementById(id);
const val=id=>$(id).value;
const money=(v)=>new Intl.NumberFormat('en-US',{style:'currency',currency:val('currency'),currencyDisplay:'code',maximumFractionDigits:2}).format(v);
const percent=v=>v.toLocaleString('en-US',{maximumFractionDigits:1})+'%';
const text=(id,v)=>{$(id).textContent=v};
function render(){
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
$('inputs').addEventListener('input',render);$('inputs').addEventListener('change',render);
$('reset').addEventListener('click',()=>{$('inputs').reset();render()});
$('example').addEventListener('click',()=>{$('count').value='10';$('mode').value='direct';$('price').value=val('currency')==='CAD'?'3600':'2500';$('contribution').value=val('currency')==='CAD'?'5000':'3500';$('rate').value='30';render()});
render();