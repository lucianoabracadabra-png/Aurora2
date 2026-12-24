// Babsin abre o ano (5 dias; 6 nos anos de 366) e seguem 72 regências de 5 dias.
export const REGENCY_DAYS=5, REGENCY_COUNT=72;
export function regencyOfDay(dayInYear:number,yearLength:number){
 const babsin=yearLength-REGENCY_COUNT*REGENCY_DAYS;
 if(dayInYear<=babsin)return null;
 return Math.floor((dayInYear-babsin-1)/REGENCY_DAYS);
}
