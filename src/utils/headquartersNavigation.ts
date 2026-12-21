export type HqNavTab='overview'|'stats'|'facilities'|'growth';
export const HQ_STOPS:Record<HqNavTab,readonly {id:string;label:string}[]>={
  overview:[{id:'hq-overview',label:'Casa'},{id:'hq-integrity',label:'Integridade'},{id:'hq-traits',label:'Características'}],
  stats:[{id:'hq-fisico',label:'Físico'},{id:'hq-mental',label:'Mental'},{id:'hq-social',label:'Social'}],
  facilities:[{id:'hq-facilities',label:'Instalações'}],
  growth:[{id:'hq-growth',label:'Evolução'}]
};
