export type HqNavTab='overview'|'stats'|'facilities'|'stations';
export const HQ_STOPS:Record<HqNavTab,readonly {id:string;label:string}[]>={
  overview:[{id:'hq-overview',label:'Casa'},{id:'hq-traits',label:'Características'}],
  stats:[{id:'hq-fisico',label:'Físico'},{id:'hq-mental',label:'Mental'},{id:'hq-social',label:'Social'}],
  facilities:[{id:'hq-facilities',label:'Estrutura'},{id:'hq-inventory',label:'Inventário'}],
  stations:[{id:'hq-stations',label:'Estações'}]
};
