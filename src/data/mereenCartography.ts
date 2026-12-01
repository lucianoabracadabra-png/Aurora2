// Cartografia de revisão V1. Coordenadas no mapa atual mereen_arikaue (1448×1086).
// Zonas indicativas de proximidade, recortadas pelos contornos legados; não são fronteiras soberanas.
// Posições e estados urbanos são propostas editoriais, nunca transcrição automática do mapa histórico.
export const MEREEN_MAP_ID='mereen-regional-revision-v1' as const;
export type MereenOccupation='ativa'|'reocupada'|'ruina'|'abandonada'|'referencia';
export interface MereenMapAnchor {id:string;regionId:string;x:number;y:number;name:string;proposedName:string|null;status:MereenOccupation;reason:string;featured:boolean}
export const MEREEN_MAP_AREAS = [
  {
    "id": "mereen-region-vermon",
    "name": "Terras de Vermon",
    "color": "#8ca3b5",
    "paths": [
      "M912.2,0.0 L1169.3,0.0 L1108.5,229.8 L873.7,279.2 Z",
      "M1169.3,0.0 L1448.0,0.0 L1448.0,289.4 L1188.2,301.2 L1108.5,229.8 Z"
    ]
  },
  {
    "id": "mereen-region-montanha-vermelha",
    "name": "Cinturão da Montanha Vermelha",
    "color": "#ba7657",
    "paths": [
      "M873.7,279.2 L1108.5,229.8 L1188.2,301.2 L1116.1,435.9 L782.4,410.2 Z",
      "M1448.0,289.4 L1448.0,619.3 L1192.1,534.0 L1116.1,435.9 L1188.2,301.2 Z"
    ]
  },
  {
    "id": "mereen-region-delphi",
    "name": "Corredor de Delphi",
    "color": "#a797be",
    "paths": [
      "M782.4,410.2 L1116.1,435.9 L1192.1,534.0 L997.2,655.8 L778.7,413.0 Z",
      "M1448.0,619.3 L1448.0,1086.0 L1245.6,1086.0 L1008.2,706.1 L997.2,655.8 L1192.1,534.0 Z"
    ]
  },
  {
    "id": "mereen-region-evora",
    "name": "Terras de Évora",
    "color": "#84a36c",
    "paths": [
      "M778.7,413.0 L997.2,655.8 L1008.2,706.1 L743.8,808.9 L661.3,484.8 L709.2,426.2 Z",
      "M1245.6,1086.0 L725.9,1086.0 L743.8,808.9 L1008.2,706.1 Z"
    ]
  },
  {
    "id": "mereen-region-moth",
    "name": "Bacia de Moth",
    "color": "#c5a25e",
    "paths": [
      "M490.7,556.8 L478.6,645.1 L242.4,1086.0 L0.0,1086.0 L0.0,887.3 L422.9,546.2 Z",
      "M632.0,1086.0 L242.4,1086.0 L478.6,645.1 Z",
      "M661.3,484.8 L743.8,808.9 L725.9,1086.0 L632.0,1086.0 L478.6,645.1 L490.7,556.8 Z"
    ]
  },
  {
    "id": "mereen-region-papatuk",
    "name": "Territórios Papatuk",
    "color": "#5b9b8b",
    "paths": [
      "M391.1,522.9 L0.0,564.1 L0.0,380.4 L337.8,458.3 Z",
      "M422.9,546.2 L0.0,887.3 L0.0,564.1 L391.1,522.9 Z"
    ]
  },
  {
    "id": "mereen-region-tres-marias",
    "name": "Três Estrelas",
    "color": "#75a7ba",
    "paths": [
      "M0.0,0.0 L348.3,0.0 L480.1,227.0 L302.0,284.3 L0.0,68.6 Z",
      "M337.8,458.3 L0.0,380.4 L0.0,68.6 L302.0,284.3 Z",
      "M709.2,426.2 L661.3,484.8 L490.7,556.8 L422.9,546.2 L391.1,522.9 L337.8,458.3 L302.0,284.3 L480.1,227.0 L626.0,296.8 Z",
      "M348.3,0.0 L632.1,0.0 L626.0,296.8 L480.1,227.0 Z",
      "M632.1,0.0 L912.2,0.0 L873.7,279.2 L782.4,410.2 L778.7,413.0 L709.2,426.2 L626.0,296.8 Z"
    ]
  }
];
export const MEREEN_MAP_ANCHORS:MereenMapAnchor[] = [
  {
    "id": "mereen-vermon",
    "regionId": "mereen-region-vermon",
    "x": 946,
    "y": 106,
    "name": "Vermon",
    "proposedName": null,
    "status": "ativa",
    "reason": "Polo regional com capacidade plausível de continuidade.",
    "featured": true
  },
  {
    "id": "mereen-eudora",
    "regionId": "mereen-region-vermon",
    "x": 1098,
    "y": 130,
    "name": "Eudora",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-elami",
    "regionId": "mereen-region-vermon",
    "x": 1002,
    "y": 202,
    "name": "Elami",
    "proposedName": null,
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-semona",
    "regionId": "mereen-region-vermon",
    "x": 1218,
    "y": 242,
    "name": "Semona",
    "proposedName": null,
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-keipu",
    "regionId": "mereen-region-vermon",
    "x": 1258,
    "y": 130,
    "name": "Keipu",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-syndria",
    "regionId": "mereen-region-montanha-vermelha",
    "x": 1122,
    "y": 330,
    "name": "Syndria",
    "proposedName": null,
    "status": "ativa",
    "reason": "Polo regional com capacidade plausível de continuidade.",
    "featured": true
  },
  {
    "id": "kana",
    "regionId": "mereen-region-montanha-vermelha",
    "x": 1250,
    "y": 402,
    "name": "Kana",
    "proposedName": null,
    "status": "ativa",
    "reason": "A renomeação é canônica; sobrevivência posterior é proposta.",
    "featured": true
  },
  {
    "id": "mereen-lasos",
    "regionId": "mereen-region-montanha-vermelha",
    "x": 1026,
    "y": 306,
    "name": "Lasos",
    "proposedName": null,
    "status": "reocupada",
    "reason": "Recuperação parcial de infraestrutura e atividades históricas.",
    "featured": true
  },
  {
    "id": "mereen-porti",
    "regionId": "mereen-region-montanha-vermelha",
    "x": 994,
    "y": 426,
    "name": "Porti",
    "proposedName": "Portel",
    "status": "ativa",
    "reason": "Polo regional com capacidade plausível de continuidade.",
    "featured": false
  },
  {
    "id": "mereen-baogum",
    "regionId": "mereen-region-montanha-vermelha",
    "x": 1106,
    "y": 402,
    "name": "Baogum",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-pa-cima",
    "regionId": "mereen-region-montanha-vermelha",
    "x": 1138,
    "y": 458,
    "name": "Pa Cima",
    "proposedName": "Vigia Alta",
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-pa-baixo",
    "regionId": "mereen-region-montanha-vermelha",
    "x": 1058,
    "y": 426,
    "name": "Pa Baixo",
    "proposedName": "Porta Baixa",
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-delphi",
    "regionId": "mereen-region-delphi",
    "x": 1066,
    "y": 546,
    "name": "Delphi",
    "proposedName": null,
    "status": "reocupada",
    "reason": "Catedral e Cidade Povo são possíveis polos de reocupação.",
    "featured": true
  },
  {
    "id": "mereen-as-mohan",
    "regionId": "mereen-region-delphi",
    "x": 1250,
    "y": 554,
    "name": "As'Mohan",
    "proposedName": null,
    "status": "ativa",
    "reason": "Polo regional com capacidade plausível de continuidade.",
    "featured": false
  },
  {
    "id": "mereen-panshaw",
    "regionId": "mereen-region-delphi",
    "x": 1170,
    "y": 506,
    "name": "Panshaw",
    "proposedName": "Pansar",
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-grestin",
    "regionId": "mereen-region-delphi",
    "x": 1010,
    "y": 506,
    "name": "Grestin",
    "proposedName": "Gresta",
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-onteori",
    "regionId": "mereen-region-delphi",
    "x": 1186,
    "y": 618,
    "name": "Onteori",
    "proposedName": null,
    "status": "reocupada",
    "reason": "O S.A.M. descreve ruínas reaproveitadas como posto mercantil; continuidade cronológica em revisão.",
    "featured": false
  },
  {
    "id": "mereen-bilierge",
    "regionId": "mereen-region-delphi",
    "x": 1042,
    "y": 602,
    "name": "Bilierge",
    "proposedName": "Belierge",
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-ziore",
    "regionId": "mereen-region-delphi",
    "x": 1098,
    "y": 690,
    "name": "Ziore",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-travessa",
    "regionId": "mereen-region-delphi",
    "x": 1050,
    "y": 658,
    "name": "Travessa",
    "proposedName": null,
    "status": "referencia",
    "reason": "Ponto de interesse ou formação, não inferir ocupação urbana.",
    "featured": false
  },
  {
    "id": "mereen-bristol",
    "regionId": "mereen-region-evora",
    "x": 818,
    "y": 722,
    "name": "Bristol",
    "proposedName": null,
    "status": "ativa",
    "reason": "Polo regional com capacidade plausível de continuidade.",
    "featured": true
  },
  {
    "id": "mereen-haran",
    "regionId": "mereen-region-evora",
    "x": 778,
    "y": 650,
    "name": "Haran",
    "proposedName": null,
    "status": "reocupada",
    "reason": "Recuperação parcial de infraestrutura e atividades históricas.",
    "featured": false
  },
  {
    "id": "mereen-aramoor",
    "regionId": "mereen-region-evora",
    "x": 730,
    "y": 746,
    "name": "Aramoor",
    "proposedName": null,
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-azimar",
    "regionId": "mereen-region-evora",
    "x": 746,
    "y": 842,
    "name": "Azimar",
    "proposedName": null,
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-tokau",
    "regionId": "mereen-region-evora",
    "x": 914,
    "y": 834,
    "name": "Tokau",
    "proposedName": null,
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-cidade-das-tribos",
    "regionId": "mereen-region-evora",
    "x": 874,
    "y": 666,
    "name": "Cidade das Tribos",
    "proposedName": "Confluência de Évora",
    "status": "referencia",
    "reason": "Ponto de interesse ou formação, não inferir ocupação urbana.",
    "featured": false
  },
  {
    "id": "mereen-casa-velha-druida",
    "regionId": "mereen-region-evora",
    "x": 954,
    "y": 786,
    "name": "Casa da velha druida",
    "proposedName": "Ermida das Raízes",
    "status": "referencia",
    "reason": "Ponto de interesse ou formação, não inferir ocupação urbana.",
    "featured": false
  },
  {
    "id": "mereen-evora",
    "regionId": "mereen-region-evora",
    "x": 802,
    "y": 682,
    "name": "Évora",
    "proposedName": null,
    "status": "referencia",
    "reason": "Ponto de interesse ou formação, não inferir ocupação urbana.",
    "featured": false
  },
  {
    "id": "mereen-comonare",
    "regionId": "mereen-region-evora",
    "x": 1002,
    "y": 738,
    "name": "Comonare",
    "proposedName": null,
    "status": "referencia",
    "reason": "Ponto de interesse ou formação, não inferir ocupação urbana.",
    "featured": false
  },
  {
    "id": "mereen-naseth",
    "regionId": "mereen-region-moth",
    "x": 570,
    "y": 802,
    "name": "Naseth",
    "proposedName": null,
    "status": "ativa",
    "reason": "Banco e rede financeira favorecem retomada; governo atual não estabelecido.",
    "featured": true
  },
  {
    "id": "mereen-elasim",
    "regionId": "mereen-region-moth",
    "x": 442,
    "y": 874,
    "name": "Elasim",
    "proposedName": null,
    "status": "reocupada",
    "reason": "Recuperação parcial de infraestrutura e atividades históricas.",
    "featured": false
  },
  {
    "id": "mereen-parsir",
    "regionId": "mereen-region-moth",
    "x": 314,
    "y": 762,
    "name": "Parsir",
    "proposedName": null,
    "status": "reocupada",
    "reason": "Recuperação parcial de infraestrutura e atividades históricas.",
    "featured": false
  },
  {
    "id": "mereen-marrakati",
    "regionId": "mereen-region-moth",
    "x": 402,
    "y": 770,
    "name": "Marrakati",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-lamorra",
    "regionId": "mereen-region-moth",
    "x": 482,
    "y": 786,
    "name": "Lamorra",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-borsat",
    "regionId": "mereen-region-moth",
    "x": 362,
    "y": 882,
    "name": "Borsat",
    "proposedName": null,
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-kotor",
    "regionId": "mereen-region-moth",
    "x": 458,
    "y": 706,
    "name": "Kotor",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-tuscam",
    "regionId": "mereen-region-moth",
    "x": 298,
    "y": 658,
    "name": "Tuscam",
    "proposedName": null,
    "status": "ruina",
    "reason": "Proposta de perda da ocupação durante ou depois da Tormenta.",
    "featured": false
  },
  {
    "id": "mereen-moth",
    "regionId": "mereen-region-moth",
    "x": 426,
    "y": 818,
    "name": "Vulcão de Moth",
    "proposedName": null,
    "status": "referencia",
    "reason": "Ponto de interesse ou formação, não inferir ocupação urbana.",
    "featured": false
  },
  {
    "id": "mereen-papatuk",
    "regionId": "mereen-region-papatuk",
    "x": 170,
    "y": 514,
    "name": "Papatuk",
    "proposedName": null,
    "status": "ativa",
    "reason": "Continuidade da sociedade descendente dos Iakaré não exige continuidade de cada assentamento.",
    "featured": true
  },
  {
    "id": "mereen-taipo",
    "regionId": "mereen-region-papatuk",
    "x": 258,
    "y": 562,
    "name": "Taipó",
    "proposedName": null,
    "status": "abandonada",
    "reason": "Proposta de abandono por ruptura de circulação e abastecimento.",
    "featured": false
  },
  {
    "id": "mereen-kirin",
    "regionId": "mereen-region-tres-marias",
    "x": 354,
    "y": 186,
    "name": "Kirin",
    "proposedName": null,
    "status": "ativa",
    "reason": "Palácio Resplandecente e papel financeiro documentados; continuidade proposta.",
    "featured": true
  },
  {
    "id": "mereen-torin",
    "regionId": "mereen-region-tres-marias",
    "x": 226,
    "y": 362,
    "name": "Torin",
    "proposedName": null,
    "status": "ativa",
    "reason": "Polo regional com capacidade plausível de continuidade.",
    "featured": true
  },
  {
    "id": "mereen-basin",
    "regionId": "mereen-region-tres-marias",
    "x": 402,
    "y": 330,
    "name": "Basin",
    "proposedName": null,
    "status": "ativa",
    "reason": "Polo regional com capacidade plausível de continuidade.",
    "featured": true
  }
];
export const MEREEN_MAP_BY_PLACE=new Map(MEREEN_MAP_ANCHORS.map(p=>[p.id,p]));
export const MEREEN_OCCUPATION_LABEL:Record<MereenOccupation,string>={ativa:'Ativa',reocupada:'Reocupada',ruina:'Ruína',abandonada:'Abandonada',referencia:'Ponto de interesse'};
export const MEREEN_UNPLACED=[
  "mereen-iakare",
  "mereen-khal-doren",
  "mereen-marfel",
  "mereen-floresta-de-pedra",
  "mereen-grande-rachadura",
  "mereen-montanha-kanta"
] as const;
