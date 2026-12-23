// Calendrical mean-motion model, not a measured ephemeris. Exact rational
// boundaries avoid accumulated rounding even over billions of solar years.
export const LIGHT_ARCS = [
 {name:'Esh',meaning:'Retorno'}, {name:'Aeth',meaning:'Abertura'},
 {name:'Zahir',meaning:'Expansão'}, {name:'Khem',meaning:'Ascensão'},
 {name:'Ezir',meaning:'Plenitude'}, {name:'Urem',meaning:'Declínio'},
 {name:'Nem',meaning:'Recolhimento'}, {name:'Thar',meaning:'Silêncio'},
] as const;
export const LIGHT_PHASES = [
 {name:'En',meaning:'Manifestação'}, {name:'Reth',meaning:'Maturação'}, {name:'Un',meaning:'Dissolução'},
] as const;
export const TEAR_MONTHS = ['Avirã','Teyrá','Umerã','Ymará','Anuiré','Toarã','Apué','Iramé','Ytorã','Mairu','Nairá','Orumã','Yanduré'] as const;
export const TEAR_MEANINGS = ['Silêncio','Despertar','Semeadura','Águas','Florescimento','Abundância','Fartura','Colheita','Travessia','Memória','Recolhimento','Despedida','Lua intercalar'] as const;
export const TEAR_PHASES = [
 {name:'Uyaré',meaning:'Sofrimento de Uyara',phase:'Lua nova'},
 {name:'Airã',meaning:'Primeiro Sorriso',phase:'Crescente inicial'},
 {name:'Tayé',meaning:'Segundo Sorriso',phase:'Quarto crescente'},
 {name:'Iverã',meaning:'Terceiro Sorriso',phase:'Gibosa crescente'},
 {name:'Yaciré',meaning:'Sorriso Pleno',phase:'Lua cheia'},
 {name:'Arumé',meaning:'Quinto Sorriso',phase:'Gibosa minguante'},
 {name:'Nuerã',meaning:'Sexto Sorriso',phase:'Quarto minguante'},
 {name:'Tumaré',meaning:'Último Sorriso',phase:'Minguante final'},
] as const;
export const TEAR_LEAP_POSITIONS = [3,6,8,11,14,17,19] as const;
export const TEAR_SUNSET_MINUTE = 18*60; // V3 working reference, not local astronomical sunset
export const DORAM_YEARS = 32;
export const YACY_DAYS = 13;
export const UYARA_DAYS = 21;
export const TEAR_ALIGNMENT_DAYS = YACY_DAYS*UYARA_DAYS/(YACY_DAYS+UYARA_DAYS);
export const TEAR_CONFIGURATION_DAYS = YACY_DAYS*UYARA_DAYS;
const SOLAR_NUM=1826211n, SOLAR_DEN=5000n; // 365.2422 d
const LUNAR_NUM=SOLAR_NUM*19n,LUNAR_DEN=SOLAR_DEN*235n;
export const MEAN_LUNATION=Number(LUNAR_NUM)/Number(LUNAR_DEN);
const ceilRatio=(n:bigint,d:bigint)=>Number((n+d-1n)/d);
export const tearCyclePosition=(year:number)=>year===0?19:(year-1)%19+1;
export const tearIntercalary=(year:number)=>TEAR_LEAP_POSITIONS.some(n=>n===tearCyclePosition(year));
// The compatibility year zero is the last position of the preceding cycle
// (13 moons); positive year 1 starts the 19-year table.
export function tearMonthsBeforeYear(year:number):number{
 if(year===0)return 0;
 const n=year-1, cycles=Math.floor(n/19), rem=n%19;
 return 13+cycles*235+rem*12+TEAR_LEAP_POSITIONS.filter(p=>p<=rem).length;
}
export const lightBoundary=(year:number,arc:number,phase=0)=>ceilRatio((BigInt(year)*24n+BigInt((arc-1)*3+phase))*SOLAR_NUM,SOLAR_DEN*24n);
export const tearBoundary=(year:number,month:number,phase=0)=>ceilRatio((BigInt(tearMonthsBeforeYear(year)+month-1)*8n+BigInt(phase))*LUNAR_NUM,LUNAR_DEN*8n);
export function phaseWindows(year:number,month:number,system:'light'|'tears'){
 const boundary=system==='light'?lightBoundary:tearBoundary;
 const count=system==='light'?3:8, start=boundary(year,month);
 return Array.from({length:count},(_,index)=>({index,first:boundary(year,month,index)-start+1,last:boundary(year,month,index+1)-start}));
}
export function celestialPhase(year:number,month:number,day:number,system:'light'|'tears'){
 return phaseWindows(year,month,system).find(w=>day>=w.first&&day<=w.last)?.index??0;
}
export function simulatedCrystalAngles(dayOrdinal:number,dayFraction=0){
 const yacy=((dayOrdinal%YACY_DAYS)+dayFraction)/YACY_DAYS*360;
 const uyara=-((dayOrdinal%UYARA_DAYS)+dayFraction)/UYARA_DAYS*360;
 return {yacy,uyara};
}
export const doramPosition=(year:number)=>year%DORAM_YEARS+1;

// Positions in the decorative dial, not predicted celestial coordinates.
// The solar marker stays inside its actual Arc even in 45/46-day years;
// the Doram track has a separate 32-year scale, anchored only by year.
export function solarDialAngles(arc:number,day:number,arcLength:number,cyclePosition:number,cycleYearFraction:number){
 return {
  babsin:((arc-1)+(day-.5)/arcLength)*45-22.5,
  second:((cyclePosition-1)+cycleYearFraction)*360/DORAM_YEARS,
 };
}
// Continuous illustration inside the calendrical phase window. The phase
// classification remains the exact rational calendar's classification.
export function moonDialPhase(year:number,month:number,day:number){
 const window=phaseWindows(year,month,'tears').find(w=>day>=w.first&&day<=w.last);
 return window?window.index+(day-window.first)/(window.last-window.first+1):0;
}
export function dialOrbitPoint(degrees:number,rx:number,ry=rx){
 const radians=degrees*Math.PI/180;
 return {left:50+rx*Math.sin(radians),top:50-ry*Math.cos(radians)};
}
export function shortestOrbitDelta(from:number,to:number){
 return ((to-from+180)%360+360)%360-180;
}

// Nodal precession of the two tilted crystalline moons: a full 32 solar
// years, with equal inclinations at the two crossings, 16 years apart.
// The initial epoch is an illustrative reference (Esh of the Light year
// associated with 1537 E.A.), NOT an observed eclipse or ritual date.
export const MEAN_SOLAR_YEAR=Number(SOLAR_NUM)/Number(SOLAR_DEN);
export const LUNAR_PRECESSION_YEARS=32;
export const LUNAR_ALIGNMENT_YEARS=16;
export const LUNAR_PRECESSION_REFERENCE_LIGHT_YEAR=4_603_218_472;
export function lunarPrecession(elapsedDays:number){
 const cycleDays=LUNAR_PRECESSION_YEARS*MEAN_SOLAR_YEAR;
 const cycle=Math.floor(elapsedDays/cycleDays);
 const within=elapsedDays-cycle*cycleDays;
 const years=Math.max(0,Math.min(LUNAR_PRECESSION_YEARS-1e-9,within/MEAN_SOLAR_YEAR));
 const radians=years*2*Math.PI/LUNAR_PRECESSION_YEARS;
 const shared=-2+3*Math.cos(radians);
 const spread=14*Math.sin(radians);
 const yacy=shared-spread,uyara=shared+spread;
 const separation=Math.abs(yacy-uyara);
 const position=Math.min(LUNAR_PRECESSION_YEARS,Math.floor(years+1e-9)+1);
 return {cycle,position,yacy,uyara,separation,aligned:separation<.1,yearsUntilAlignment:(LUNAR_ALIGNMENT_YEARS-years%LUNAR_ALIGNMENT_YEARS)%LUNAR_ALIGNMENT_YEARS};
}
