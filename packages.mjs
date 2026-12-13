export {packages} from './catalog.mjs';
export function quote(usd,currency,rate){if(currency==="USD")return usd;if(currency!=="CAD"||rate===""||!Number.isFinite(Number(rate))||Number(rate)<=0||Number(rate)>10)return null;return Math.round(usd*Number(rate)*100)/100}
