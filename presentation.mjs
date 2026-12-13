export function getContribution(mode,direct,job,cost){
 const good=v=>v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v))&&Math.abs(Number(v))<=1e9;
 if(mode==="direct")return good(direct)?Number(direct):null;
 if(!good(job)||!good(cost)||Number(job)<0||Number(cost)<0)return null;
 return Math.round((Number(job)-Number(cost))*100)/100;
}
export function moveStage(current,direction){return Math.min(3,Math.max(0,current+direction))}

export function wholeJobs(count,winsOutOfTen){return Math.round(count*winsOutOfTen/10)}
