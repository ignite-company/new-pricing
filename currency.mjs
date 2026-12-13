export function convert(value,from,to,rate){
 if(value==null||String(value).trim()===""||!Number.isFinite(Number(value)))return null;
 const n=Number(value),r=Number(rate);
 if(from===to)return n;
 if(!Number.isFinite(r)||r<=0||r>10)return null;
 return Math.round((from==="USD"?n*r:n/r)*100)/100;
}
