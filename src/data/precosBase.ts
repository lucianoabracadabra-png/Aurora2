// Preços-base em pratas (P). O mestre edita esta lista; o app nunca inventa preço.
// Valores de partida: hipóteses de ensaio da bíblia do QG (docs/qg/biblia.md, "Economia de mesa").
export type BasePrice={name:string;unit:string;silver:number;aliases?:string[]};
export const DAILY_WAGE=[20,40,60,100,160,260,420] as const;
export const BASE_PRICES:BasePrice[]=[
 {name:'Madeira',unit:'lote',silver:100,aliases:['tábua','lenha','viga']},
 {name:'Cesta de alimentos',unit:'dia',silver:15,aliases:['comida','mantimento','ração']},
 ...DAILY_WAGE.map((silver,i)=>({name:'Trabalho contratado, qualificação '+(i+1),unit:'jornada',silver,aliases:['mão de obra','diária','serviço','salário']})),
];
