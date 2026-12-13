export function calculate({estimates,price,contribution,closeRate=30}) {
  const valid=(v)=>v!==null&&v!==undefined&&String(v).trim()!==""&&Number.isFinite(Number(v));
  if(![estimates,price,contribution,closeRate].every(valid))return {status:"incomplete"};
  const n=Number(estimates),p=Number(price),c=Number(contribution),r=Number(closeRate);
  if(!Number.isInteger(n)||n<1||n>10000||p<0||p>1e9||Math.abs(c)>1e9||r<0||r>100)return {status:"invalid"};
  const investment=Math.round(p*100),unit=Math.round(c*100);
  const net=w=>(w*unit-investment)/100;
  const needed=investment===0?0:unit>0?Math.ceil(investment/unit):null;
  const expectedWins=n*r/100;
  const scenarioWins=[...new Set([0,1,2,3,Math.floor(expectedWins),needed,n].filter(w=>w!==null&&w>=0&&w<=n))].sort((a,b)=>a-b);
  return {status:"ready",estimates:n,price:investment/100,contribution:unit/100,pricePerEstimate:investment/100/n,breakEvenJobs:needed,achievable:needed!==null&&needed<=n,breakEvenRate:needed===null?null:needed/n*100,expectedWins,expectedNet:expectedWins*unit/100-investment/100,expectedROI:investment>0?(expectedWins*unit-investment)/investment*100:null,scenarios:scenarioWins.map(w=>({wins:w,closeRate:w/n*100,net:net(w),contribution:w*unit/100,roi:investment>0?(w*unit-investment)/investment*100:null}))};
}
