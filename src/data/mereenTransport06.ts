import {mapKmPerUnit} from './atlasScale';
import geography from './mereenTopography06.json';
export const MEREEN_TOPOGRAPHY=geography;
export const MEREEN_TRANSPORT_SEGMENTS=geography.segments;
export const MEREEN_PORT_CANDIDATES=geography.ports;
export const mereenTransportFor=(id:string)=>MEREEN_TRANSPORT_SEGMENTS.filter(s=>s.from===id||s.to===id);
export const MEREEN_TRAVEL_ASSUMPTIONS={kmPerPixel:mapKmPerUnit('mereen_arikaue')!,landKmPerDay:[20,35],secondaryKmPerDay:[12,22],seaKmPerDay:[60,120],portWaitDays:[0.5,1.5]} as const;
export function estimateTravel(segment:typeof MEREEN_TRANSPORT_SEGMENTS[number],kmPerPixel:number=MEREEN_TRAVEL_ASSUMPTIONS.kmPerPixel){
 if(!Number.isFinite(kmPerPixel)||kmPerPixel<=0||!segment.legs.length)return null;
 let km=0,min=0,max=0;
 for(const leg of segment.legs){const distance=leg.pixels*kmPerPixel;km+=distance;
  if(leg.mode==='travessia-portuaria'){min+=MEREEN_TRAVEL_ASSUMPTIONS.portWaitDays[0];max+=MEREEN_TRAVEL_ASSUMPTIONS.portWaitDays[1];continue}
  const speeds=leg.mode==='maritimo'?MEREEN_TRAVEL_ASSUMPTIONS.seaKmPerDay:leg.mode==='caminho-secundario'?MEREEN_TRAVEL_ASSUMPTIONS.secondaryKmPerDay:MEREEN_TRAVEL_ASSUMPTIONS.landKmPerDay;
  min+=distance/speeds[1];max+=distance/speeds[0];
 }
 if(![km,min,max].every(Number.isFinite))return null;
 return {km:Math.round(km),minDays:Math.ceil(min*2)/2,maxDays:Math.ceil(max*2)/2};
}
