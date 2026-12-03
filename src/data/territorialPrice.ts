import {isSystemTier,type SystemTier} from './worldScale';
// Price pressure, not productive capacity. Four is neutral, one cheap, seven expensive.
// Independent additive contributions avoid multiplying regional pressure twice.
export type PricePressure={region:SystemTier;city:SystemTier;structure:SystemTier};
export const PRICE_STEP_PERCENT=10;
export function priceQuote(base:number,pressure:PricePressure){
 if(!Number.isFinite(base)||base<0||![pressure.region,pressure.city,pressure.structure].every(isSystemTier))return null;
 const regionPercent=(pressure.region-4)*PRICE_STEP_PERCENT;
 const cityPercent=(pressure.city-4)*PRICE_STEP_PERCENT;
 const structurePercent=(pressure.structure-4)*PRICE_STEP_PERCENT;
 const totalPercent=regionPercent+cityPercent+structurePercent;
 const raw=base*(100+totalPercent)/100;
 if(!Number.isFinite(raw)||raw>Number.MAX_SAFE_INTEGER/100)return null;
 return {regionPercent,cityPercent,structurePercent,totalPercent,multiplier:(100+totalPercent)/100,price:Math.round((raw+Number.EPSILON)*100)/100};
}
