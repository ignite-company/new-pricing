export function getContribution(mode,direct,job,input){
 const good=v=>v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v))&&Math.abs(Number(v))<=1e9;
 if(mode==="direct")return good(direct)?Number(direct):null;
 if(mode==="margin"){
   if(!good(job)||Number(job)<0||!good(input)||Number(input)>100)return null;
   const points=Math.round(Number(input)*100);
   if(points/100!==Number(input))return null;
   const revenueCents=Math.round(Number(job)*100);
   const profitCents=Math.round(revenueCents*points/10000);
   return Math.abs(profitCents)<=1e11?profitCents/100:null;
 }
 const cost=input;
 if(!good(job)||!good(cost)||Number(job)<0||Number(cost)<0)return null;
 return Math.round((Number(job)-Number(cost))*100)/100;
}
export function moveStage(current,direction){return Math.min(3,Math.max(0,current+direction))}

export function wholeJobs(count,winsOutOfTen){return Math.round(count*winsOutOfTen/10)}

export function opportunityTotals(wins,job,contribution){
 const validWins=Number.isInteger(wins)&&wins>=0&&wins<=10000;
 const known=v=>v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v))&&Math.abs(Number(v))<=1e9;
 if(!validWins)return {revenue:null,profit:null};
 return {revenue:known(job)&&Number(job)>=0?Math.round(Number(job)*100)*wins/100:null,profit:known(contribution)?Math.round(Number(contribution)*100)*wins/100:null};
}
