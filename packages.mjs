export const packages=[{"id":"trial","count":5,"usd":1500},{"id":"standard","count":10,"usd":2500},{"id":"growth","count":20,"usd":4500}];
export function quote(usd,currency,rate){if(currency==="USD")return usd;if(currency!=="CAD"||rate===""||!Number.isFinite(Number(rate))||Number(rate)<=0||Number(rate)>10)return null;return Math.round(usd*Number(rate)*100)/100}
