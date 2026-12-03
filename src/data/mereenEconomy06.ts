import { MEREEN_LOCALITY_PROFILES } from './mereenCycle06';
import { type SystemTier } from './worldScale';
export type SettlementTier=SystemTier;
export const SETTLEMENT_TIERS=[
  {
    "tier": 1,
    "name": "Núcleo / aldeia",
    "min": 1,
    "max": 199,
    "infrastructure": "abastecimento básico, abrigo e trocas locais"
  },
  {
    "tier": 2,
    "name": "Povoado",
    "min": 200,
    "max": 999,
    "infrastructure": "mercado periódico, oficinas básicas e acesso regular"
  },
  {
    "tier": 3,
    "name": "Vila / pequena cidade",
    "min": 1000,
    "max": 4999,
    "infrastructure": "mercado regular, serviços especializados, infraestrutura comunal"
  },
  {
    "tier": 4,
    "name": "Cidade regional",
    "min": 5000,
    "max": 19999,
    "infrastructure": "mercado permanente, armazenagem, serviços administrativos e transporte organizado"
  },
  {
    "tier": 5,
    "name": "Grande centro",
    "min": 20000,
    "max": 74999,
    "infrastructure": "rede de abastecimento, instituições complexas, múltiplos serviços e logística regional"
  },
  {
    "tier": 6,
    "name": "Metrópole excepcional",
    "min": 75000,
    "max": 249999,
    "infrastructure": "distritos especializados, logística inter-regional, saneamento e instituições complexas de alta capacidade"
  },
  {
    "tier": 7,
    "name": "Centro quase mítico",
    "min": 250000,
    "max": null,
    "infrastructure": "infraestrutura excepcional de alcance continental, sistemas redundantes e obras extraordinárias; magia não presumida"
  }
];
export const ECONOMIC_AXES={production:'Produção',market:'Mercado',connectivity:'Conectividade',resilience:'Resiliência',capital:'Capital'} as const;
export const MEREEN_REGIONAL_ECONOMY=[
  {
    "id": "mereen-region-vermon",
    "production": 2,
    "market": 3,
    "connectivity": 2,
    "resilience": 3,
    "capital": 2,
    "exports": [
      "construção",
      "abastecimento de inverno"
    ],
    "imports": [
      "alimentos",
      "combustível"
    ],
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-region-montanha-vermelha",
    "production": 4,
    "market": 4,
    "connectivity": 4,
    "resilience": 4,
    "capital": 3,
    "exports": [
      "metalurgia",
      "manufaturas",
      "impressos"
    ],
    "imports": [
      "alimentos",
      "madeira"
    ],
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-region-delphi",
    "production": 3,
    "market": 3,
    "connectivity": 3,
    "resilience": 2,
    "capital": 2,
    "exports": [
      "cultura escrita",
      "serviços religiosos",
      "esoterismo"
    ],
    "imports": [
      "ferragens",
      "alimentos"
    ],
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-region-evora",
    "production": 3,
    "market": 3,
    "connectivity": 2,
    "resilience": 3,
    "capital": 2,
    "exports": [
      "madeira",
      "ervas",
      "manufaturas"
    ],
    "imports": [
      "metal",
      "sal"
    ],
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-region-moth",
    "production": 2,
    "market": 3,
    "connectivity": 3,
    "resilience": 2,
    "capital": 2,
    "exports": [
      "crédito",
      "minérios recuperados",
      "caravanas"
    ],
    "imports": [
      "água",
      "alimentos"
    ],
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-region-papatuk",
    "production": 3,
    "market": 2,
    "connectivity": 2,
    "resilience": 3,
    "capital": 2,
    "exports": [
      "produtos vegetais",
      "trocas comunitárias"
    ],
    "imports": [
      "ferramentas"
    ],
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-region-tres-marias",
    "production": 4,
    "market": 4,
    "connectivity": 5,
    "resilience": 4,
    "capital": 4,
    "exports": [
      "manufaturas",
      "negociação",
      "treinamento"
    ],
    "imports": [
      "matérias-primas",
      "provisões"
    ],
    "status": "proposta-editorial"
  }
];
const urban:Record<string,{populationTier:SettlementTier;infrastructureTier:SettlementTier;production:number;market:number;connectivity:number;resilience:number;capital:number}>={
  "mereen-vermon": {
    "populationTier": 4,
    "infrastructureTier": 4,
    "production": 3,
    "market": 3,
    "connectivity": 3,
    "resilience": 3,
    "capital": 3
  },
  "mereen-syndria": {
    "populationTier": 4,
    "infrastructureTier": 5,
    "production": 4,
    "market": 4,
    "connectivity": 4,
    "resilience": 4,
    "capital": 4
  },
  "kana": {
    "populationTier": 5,
    "infrastructureTier": 5,
    "production": 4,
    "market": 5,
    "connectivity": 4,
    "resilience": 4,
    "capital": 4
  },
  "mereen-lasos": {
    "populationTier": 4,
    "infrastructureTier": 4,
    "production": 3,
    "market": 4,
    "connectivity": 4,
    "resilience": 3,
    "capital": 3
  },
  "mereen-porti": {
    "populationTier": 3,
    "infrastructureTier": 4,
    "production": 3,
    "market": 3,
    "connectivity": 4,
    "resilience": 3,
    "capital": 3
  },
  "mereen-delphi": {
    "populationTier": 3,
    "infrastructureTier": 3,
    "production": 2,
    "market": 3,
    "connectivity": 3,
    "resilience": 3,
    "capital": 3
  },
  "mereen-as-mohan": {
    "populationTier": 2,
    "infrastructureTier": 4,
    "production": 2,
    "market": 3,
    "connectivity": 2,
    "resilience": 3,
    "capital": 2
  },
  "mereen-onteori": {
    "populationTier": 2,
    "infrastructureTier": 2,
    "production": 2,
    "market": 2,
    "connectivity": 3,
    "resilience": 2,
    "capital": 2
  },
  "mereen-bristol": {
    "populationTier": 4,
    "infrastructureTier": 4,
    "production": 4,
    "market": 4,
    "connectivity": 3,
    "resilience": 3,
    "capital": 3
  },
  "mereen-haran": {
    "populationTier": 2,
    "infrastructureTier": 2,
    "production": 2,
    "market": 2,
    "connectivity": 2,
    "resilience": 2,
    "capital": 2
  },
  "mereen-naseth": {
    "populationTier": 4,
    "infrastructureTier": 4,
    "production": 3,
    "market": 4,
    "connectivity": 4,
    "resilience": 3,
    "capital": 4
  },
  "mereen-elasim": {
    "populationTier": 2,
    "infrastructureTier": 2,
    "production": 2,
    "market": 2,
    "connectivity": 3,
    "resilience": 2,
    "capital": 2
  },
  "mereen-parsir": {
    "populationTier": 2,
    "infrastructureTier": 2,
    "production": 2,
    "market": 2,
    "connectivity": 3,
    "resilience": 2,
    "capital": 2
  },
  "mereen-papatuk": {
    "populationTier": 4,
    "infrastructureTier": 3,
    "production": 3,
    "market": 3,
    "connectivity": 2,
    "resilience": 3,
    "capital": 2
  },
  "mereen-kirin": {
    "populationTier": 4,
    "infrastructureTier": 5,
    "production": 4,
    "market": 4,
    "connectivity": 4,
    "resilience": 4,
    "capital": 4
  },
  "mereen-torin": {
    "populationTier": 3,
    "infrastructureTier": 4,
    "production": 3,
    "market": 4,
    "connectivity": 4,
    "resilience": 3,
    "capital": 4
  },
  "mereen-basin": {
    "populationTier": 3,
    "infrastructureTier": 4,
    "production": 3,
    "market": 3,
    "connectivity": 4,
    "resilience": 4,
    "capital": 3
  }
};
export const MEREEN_URBAN_ECONOMY=MEREEN_LOCALITY_PROFILES.map(p=>{
 const v=urban[p.id] as typeof urban[string]|undefined;
 return {id:p.id, populationTier:v?.populationTier??null, infrastructureTier:v?.infrastructureTier??null, populationBand:v?SETTLEMENT_TIERS.find(t=>t.tier===v.populationTier)??null:null, infrastructureBand:v?SETTLEMENT_TIERS.find(t=>t.tier===v.infrastructureTier)??null:null,
 production:v?.production??null,market:v?.market??null,connectivity:v?.connectivity??null,resilience:v?.resilience??null,capital:v?.capital??null,status:v?'proposta-editorial':'indefinido'};
});
export const mereenUrbanEconomyById=new Map(MEREEN_URBAN_ECONOMY.map(p=>[p.id,p]));
export const mereenRegionalEconomyById=new Map(MEREEN_REGIONAL_ECONOMY.map(p=>[p.id,p]));
// Scale scores represent capacity, never an automatic price multiplier or population count.
export function tierForPopulation(population:number):SettlementTier|null{
 if(!Number.isSafeInteger(population)||population<1)return null;
 return (SETTLEMENT_TIERS.find(t=>population>=t.min&&(t.max===null||population<=t.max))?.tier as SettlementTier|undefined)??null;
}
