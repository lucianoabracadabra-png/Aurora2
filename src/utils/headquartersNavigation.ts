export type HqNavTab='overview'|'stats'|'facilities'|'inventory';
export const HQ_STOPS:Record<HqNavTab,readonly {id:string;label:string}[]>={
  overview:[{id:'hq-overview',label:'Casa'}],
  stats:[{id:'hq-fisico',label:'Físico'},{id:'hq-mental',label:'Mental'},{id:'hq-social',label:'Social'}],
  facilities:[{id:'hq-structure',label:'Estrutura'},{id:'hq-facilities',label:'Instalações'}],
  inventory:[{id:'hq-inventory',label:'Inventário'}]
};
