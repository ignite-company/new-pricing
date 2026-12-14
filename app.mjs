import {calculate} from './calculator.mjs';
import {packages} from './catalog.mjs';
import {getContribution,moveStage,wholeJobs,opportunityTotals} from './presentation.mjs';
import {icon,ribbon} from './visuals.mjs';
const $=id=>document.getElementById(id), val=id=>$(id).value;
const all=selector=>document.querySelectorAll(selector);
const text=(id,value)=>$(id).textContent=value;
const num=v=>Number(v).toLocaleString('en-US',{maximumFractionDigits:2});
const pct=v=>num(v)+'%';
const jobs=n=>num(n)+(n===1?' job':' jobs');
const dollars=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',minimumFractionDigits:0,maximumFractionDigits:2});
const cents=new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const formatMoney=value=>(Math.round(value*100)%100?cents:dollars).format(value||0);
const prices={};
let stage,selected,packageWinsOverride,mode,custom;
for(const field of all('[data-money]')){
  const id=field.dataset.money;
  field.insertAdjacentHTML('beforeend',`<label>USD<input id="${id}" type="number" inputmode="decimal" ${id==='contribution'?'':'min="0"'} step=".01" placeholder="0"></label>`);
}
all('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
all('.hero').forEach(el=>el.insertAdjacentHTML('afterbegin',ribbon()));
$('ticks').innerHTML=Array.from({length:11},(_,i)=>`<span>${i}</span>`).join('');

function money(v){
  if(v==null)return '<span class="empty">Unavailable</span>';
  return `<span>${formatMoney(v)} <sup>USD</sup></span>`;
}

function amount(id,value){
  const el=$(id);
  const html=value===null&&id!=='jobContribution'?'<span>Unavailable</span>':money(value);
  el.classList.toggle('blank',value===null);
  el.classList.toggle('negative',value<0);
  if(el.dataset.last===html)return;
  el.dataset.last=html;
  el.innerHTML=html;
  el.style.setProperty('--digits',Math.max(8,value===null?11:el.firstChild.textContent.length-4));
  el.getAnimations().forEach(animation=>animation.cancel());
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
    el.animate([{opacity:.55,transform:'translateY(5px)'},{opacity:1,transform:'none'}],{duration:230});
}

function showStage(next,focus=true){
  stage=next;
  all('[data-stage]').forEach(e=>e.hidden=Number(e.dataset.stage)!==stage);
  all('[data-step]').forEach(e=>{
    const i=Number(e.dataset.step);
    e.setAttribute('aria-current',i===stage?'step':'false');
    e.classList.toggle('done',i<stage);
    e.firstChild.innerHTML=i<stage?icon('check'):i+1;
  });
  $('back').disabled=stage===0;
  $('next').firstChild.textContent=['Next','Next','See your return','Compare packages'][stage];
  render();
  if(focus){
    $('step'+stage).focus({preventScroll:true});
    window.scrollTo(0,0);
  }
}

function selectPackage(id){
  selected=id;
  packageWinsOverride=null;
  const p=packages.find(p=>p.id===id);
  $('count').value=p?p.count:custom.count;
  $('price').value=p?prices[id]??'':custom.value;
  render();
}

function slider(id,wins,n){
  $(id).max=n;
  $(id).value=wins;
  $(id).style.setProperty('--fill',wins/n*100+'%');
  $(id+'Label').innerHTML=`<b>${wins}</b> of ${num(n)} jobs won <strong>${pct(wins/n*100)} close rate</strong>`;
}

function scenarios(id,n,wins,c,fee){
  const final=id==='scenarios';
  const start=Math.max(0,Math.min(n-3,wins-2));
  const nearby=Array.from({length:Math.min(4,n+1)},(_,i)=>start+i);
  const rows=nearby.map(w=>{
    const {revenue,profit}=opportunityTotals(w,val('job'),c);
    return {w,revenue,total:profit===null?null:Math.round((profit-fee)*100)/100};
  });
  const scale=Math.max(1,...rows.map(row=>Math.abs(row.total)));
  const head=final?'Close rate':'Revenue';
  const label=final?'Net after fee':'Project profit';
  $(id).innerHTML='<div>Jobs won<span>'+head+'</span><span>'+label+'</span></div>'+rows.map(({w,revenue,total})=>{
    const middle=final?pct(w/n*100):money(revenue);
    const width=100*Math.abs(total)/scale;
    return `<div class="${w===wins?'active':''}" style="--bar:${width}%">
      <b>${jobs(w)}</b><span class="pair">${middle}</span>
      <span class="pair ${total<0?'negative':''}">${money(total)}</span></div>`;
  }).join('');
}

function renderPackages(valid){
  for(const button of all('[data-package]')){
    const id=button.dataset.package;
    const p=packages.find(item=>item.id===id);
    const price=p?prices[id]:custom.value===''?null:Number(custom.value);
    const count=p?p.count:Number(custom.count);
    if(!p)button.querySelector('span').textContent=Number.isInteger(count)&&count>0&&count<=10000?num(count)+' qualified estimates':'Flexible quantity';
    button.setAttribute('aria-pressed',id===selected);
    button.querySelector('.details')?.remove();
    const savings=prices.standard==null||prices.growth==null?0:2*prices.standard-prices.growth;
    const quoted=price!==null&&price>=0&&Number.isInteger(count)&&count>0&&count<=10000;
    const body=quoted?`<b>${money(price)}</b><span class="pair">${money(price/count)}</span> per estimate`:
      '<b>Set your quote</b>Enter quantity and price below';
    button.insertAdjacentHTML('beforeend',`<span class="details">${body}${id==='growth'&&savings>0?'<small class="pair">Save '+money(savings)+'</small>':''}</span>`);
  }
  $('count').setCustomValidity(valid?'':'Enter 1 to 10,000 whole estimates');
}

function render(){
  all('[data-mode]').forEach(e=>e.setAttribute('aria-pressed',e.dataset.mode===mode));
  const c=getContribution(mode,val('contribution'),val('job'),val('profitMargin'));
  const wins10=Number(val('rate'));
  const n=Number(val('count')),valid=Number.isInteger(n)&&n>=1&&n<=10000;
  if(stage===0){
    $('marginWrap').hidden=mode==='direct';
    $('directWrap').hidden=mode!=='direct';
    amount('jobContribution',c);
    const invalid=mode==='margin'&&!$('profitMargin').validity.valid;
    const hint=invalid?'Use a margin up to 100% with at most two decimal places.':'Enter your numbers to see profit';
    const margin=mode==='margin'?val('profitMargin'):c/val('job')*100;
    text('margin',c===null?hint:val('job')>0?pct(margin)+' profit margin':'After direct costs');
    return;
  }
  if(stage===1){
    slider('rate',wins10,10);
    const totals=opportunityTotals(wins10,val('job'),c);
    amount('potentialRevenue',totals.revenue);
    amount('potentialContribution',totals.profit);
    scenarios('potentialRows',10,wins10,c,0);
    return;
  }
  if(stage===2)return renderPackages(valid);
  const wins=valid?Math.min(n,packageWinsOverride??wholeJobs(n,wins10)):0;
  const r=calculate({estimates:val('count'),price:val('price'),contribution:c,closeRate:valid?wins/n*100:0});
  $('ready').hidden=r.status!=='ready';
  $('message').hidden=r.status==='ready';
  text('selectionSummary',valid?(selected==='starter'?'Ignite Starter':selected[0].toUpperCase()+selected.slice(1))+' · '+num(n)+' qualified estimates':'Custom quote');
  if(r.status!=='ready'){
    text('message',c===null?'Enter revenue and margin or profit per job in Economics to see your return.':'Enter a valid quantity and price in Investment.');
    return;
  }
  slider('packageWins',wins,n);
  $('breakEven').innerHTML=r.achievable?`<b>${jobs(r.breakEvenJobs)}</b> ${pct(r.breakEvenRate)} close rate`:r.breakEvenJobs===null?'No break-even at this profit':jobs(r.breakEvenJobs)+' needed, above package size';
  const totals=opportunityTotals(wins,val('job'),r.contribution);
  const net=Math.round((totals.profit-r.price)*100)/100;
  text('netLabel',net<0?'Shortfall after Ignite’s fee':'What you keep after Ignite’s fee');
  amount('expectedNet',net);
  text('roi',r.price===0?'ROI not applicable':pct(net/r.price*100)+' illustrative ROI');
  $('grossRevenue').innerHTML=money(totals.revenue);
  $('directCosts').innerHTML=money(totals.revenue===null?null:totals.revenue-totals.profit);
  $('profit').innerHTML=money(totals.profit);
  $('investment').innerHTML=money(r.price);
  scenarios('scenarios',n,wins,r.contribution,r.price);
}

function reset(focus){
  $('inputs').reset();
  mode='margin';
  custom={count:'',value:''};
  for(const p of packages)prices[p.id]=p.usd;
  stage=0;
  selectPackage('standard');
  showStage(0,focus);
}
$('inputs').addEventListener('submit',e=>e.preventDefault());
$('inputs').addEventListener('input',e=>{
  const id=e.target.id;
  if(id==='price'&&selected!=='custom')prices[selected]=val('price')===''?null:Number(val('price'));
  if(id==='count'){
    selected='custom';
    packageWinsOverride=null;
  }
  if(selected==='custom'&&(id==='count'||id==='price'))
    custom={count:val('count'),value:val('price')};
  if(id==='rate')packageWinsOverride=null;
  if(id==='packageWins')packageWinsOverride=Number(val(id));
  render();
});
all('[data-mode]').forEach(e=>e.onclick=()=>{mode=e.dataset.mode;render()});
all('[data-step]').forEach(e=>e.onclick=()=>showStage(Number(e.dataset.step)));
all('[data-package]').forEach(e=>e.onclick=()=>selectPackage(e.dataset.package));
$('back').onclick=()=>showStage(moveStage(stage,-1));
$('next').onclick=()=>showStage(stage===3?2:moveStage(stage,1));
$('quickPrice').onclick=()=>showStage(2);
$('example').onclick=()=>{
  mode='margin';
  $('job').value=12000;
  $('profitMargin').value=30;
  render();
};
const dialog=document.querySelector('dialog');
$('reset').onclick=()=>dialog.showModal();
$('cancel').onclick=()=>dialog.close();
$('clear').onclick=()=>{dialog.close();reset(true)};
// Some embedded browsers deny native fullscreen. Offer a reversible
// in-tab presentation view without losing the current quote.

function updateScreenControl(){
  const presenting=document.fullscreenElement||document.body.classList.contains('presenting');
  $('fullScreen').ariaLabel=$('fullScreen').title=presenting?'Exit full screen':'Full screen';
  $('fullScreen').innerHTML=icon(presenting?'collapse':'expand');
}

function presentationView(enabled){
  document.body.classList.toggle('presenting',enabled);
  updateScreenControl();
}
$('fullScreen').onclick=async()=>{
  if(document.body.classList.contains('presenting'))return presentationView(false);
  if(document.fullscreenElement)return document.exitFullscreen();
  try{
    await document.documentElement.requestFullscreen();
  }catch{
    presentationView(true);
  }
};
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!dialog.open&&document.body.classList.contains('presenting'))presentationView(false);
});
document.onfullscreenchange=updateScreenControl;
reset(false);
