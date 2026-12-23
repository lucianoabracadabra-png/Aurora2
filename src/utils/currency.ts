import type {CurrencyTransaction} from '../types';
export const COINS=[
 {key:'gold',label:'Ouro',factor:10000,text:'text-amber-300',dot:'bg-amber-400',border:'border-amber-500/30'},
 {key:'silver',label:'Prata',factor:100,text:'text-slate-200',dot:'bg-slate-300',border:'border-slate-300/30'},
 {key:'copper',label:'Cobre',factor:1,text:'text-orange-300',dot:'bg-orange-400',border:'border-orange-500/30'},
] as const;
export type CoinKey=typeof COINS[number]['key'];
export type CurrencyParts=Record<CoinKey,number>;
export const copperValue=(parts:CurrencyParts)=>parts.gold*10000+parts.silver*100+parts.copper;
export const splitCopper=(total:number):CurrencyParts=>({gold:Math.floor(total/10000),silver:Math.floor(total%10000/100),copper:total%100});
export const validCopper=(n:number)=>Number.isSafeInteger(n)&&n>=0;
export function transactionCopper(tx:CurrencyTransaction){return tx.actualCopper??tx.amount*(COINS.find(c=>c.key===tx.coin)?.factor??1)}
