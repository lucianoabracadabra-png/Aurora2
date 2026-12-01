// Recuperação documental. Não converter posições do mapa antigo em coordenadas atuais.
export const MEREEN_SOURCES = {
  "cities": "https://docs.google.com/spreadsheets/d/1e7jgXzQQsQr74-N0vlpxzKWZSONt2kuffG4YSIbwQO0/edit#gid=80605478",
  "sam": "https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit",
  "notion": "https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce",
  "atlas": "https://app.notion.com/p/81c50b750edd4824867c83c0af53c5b6",
  "points": "https://app.notion.com/p/3131c2f892f84665913392ed7c33b88d",
  "oldNotes": "https://drive.google.com/file/d/1R0vWDx0Pmxnf_FkxagpFfIbpC88UWdfT/view",
  "theodoro": "https://app.notion.com/p/425da6a3ee2b81a49c56db390a6809b8"
} as const;
export const MEREEN_HISTORICAL_MAP = {id:'mereen-antigo-anotado',width:1280,height:987,source:'Imagem anotada enviada pelo autor em 30/11/2026',status:'referencia-historica',assetStatus:'imagem original ainda não incorporada ao Git'} as const;
export interface HistoricalAnchor {x:number;y:number;anchor:string}
export interface HistoricalCityRecord {id:string;name:string;historicalName:string;aliases:string[];kind:'cidade'|'localidade'|'posto';row:number;metrics:{wealth:string|null;variety:string|null;size:string|null;alignment:string|null};services:Record<string,string|null>;politicalGroup:string|null;geography:string|null;extra:string|null;historicalAnchor:HistoricalAnchor|null;notes:string|null;sourceEraCityState:boolean;currentStatus:string;currentRegionId:string|null}
export const MEREEN_HISTORICAL_CITIES:HistoricalCityRecord[] = [
  {
    "id": "mereen-keipu",
    "name": "Keipu",
    "historicalName": "Keipu",
    "aliases": [],
    "kind": "localidade",
    "row": 2,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "1",
      "alignment": "N/C"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "-",
      "Boticário": "5",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "4",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "4",
      "Igreja": "4"
    },
    "politicalGroup": "-",
    "geography": "Pântano gelado",
    "extra": null,
    "historicalAnchor": {
      "x": 1181,
      "y": 120,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-as-mohan",
    "name": "As'Mohan",
    "historicalName": "AS'MOHAN",
    "aliases": [],
    "kind": "localidade",
    "row": 3,
    "metrics": {
      "wealth": "5",
      "variety": "3",
      "size": "1",
      "alignment": "N/O"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "1",
      "Boticário": "5",
      "Joalheria": "5",
      "Bugigangas": "-",
      "Artefatos": "5",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "5",
      "Igreja": "5"
    },
    "politicalGroup": "Belmont",
    "geography": "Ilha rochosa alta",
    "extra": "Torre dos magos",
    "historicalAnchor": {
      "x": 1084,
      "y": 442,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. registra tecnologia mágica, torre de estudos e biblioteca em cavernas.",
    "sourceEraCityState": false,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-baogum",
    "name": "Baogum",
    "historicalName": "Baogum",
    "aliases": [],
    "kind": "localidade",
    "row": 4,
    "metrics": {
      "wealth": "1",
      "variety": "3",
      "size": "1",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "2",
      "Ferraria": "1",
      "Boticário": "2",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "1",
      "Igreja": "-"
    },
    "politicalGroup": "Duvivier",
    "geography": "Estepes",
    "extra": null,
    "historicalAnchor": {
      "x": 1008,
      "y": 315,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-azimar",
    "name": "Azimar",
    "historicalName": "Azimar",
    "aliases": [],
    "kind": "localidade",
    "row": 5,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "1",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "1",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "1",
      "Estábulo": "1",
      "Escriba": "2",
      "Igreja": "-"
    },
    "politicalGroup": "Laplace",
    "geography": "Caatinga",
    "extra": null,
    "historicalAnchor": {
      "x": 680,
      "y": 811,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-bilierge",
    "name": "Belierge",
    "historicalName": "Bilierge",
    "aliases": [
      "Bilierge"
    ],
    "kind": "localidade",
    "row": 6,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "1",
      "alignment": "N/N"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "3",
      "Boticário": "-",
      "Joalheria": "2",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Lestrange",
    "geography": "Campo aberto",
    "extra": "Mina de jóias",
    "historicalAnchor": {
      "x": 849,
      "y": 550,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-grestin",
    "name": "Gresta",
    "historicalName": "Grestin",
    "aliases": [
      "Grestin"
    ],
    "kind": "localidade",
    "row": 7,
    "metrics": {
      "wealth": "2",
      "variety": "1",
      "size": "1",
      "alignment": "N/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "1",
      "Boticário": "1",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "3",
      "Coliseu": "1",
      "Estábulo": "2",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Lestrange",
    "geography": "Campo aberto",
    "extra": null,
    "historicalAnchor": {
      "x": 924,
      "y": 475,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-onteori",
    "name": "Onteori",
    "historicalName": "Onteori",
    "aliases": [],
    "kind": "localidade",
    "row": 8,
    "metrics": {
      "wealth": "2",
      "variety": "2",
      "size": "1",
      "alignment": "N/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "-",
      "Boticário": "-",
      "Joalheria": "3",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Lestrange",
    "geography": "Floresta temperada",
    "extra": "Madereira",
    "historicalAnchor": {
      "x": 1050,
      "y": 517,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. descreve as Ruínas de Onteori como posto mercantil com castelo e conexão marítima com As'Mohan. Não está estabelecido se o relato pertence ao mesmo período do mapa atual.",
    "sourceEraCityState": false,
    "currentStatus": "reocupada",
    "currentRegionId": null
  },
  {
    "id": "mereen-ziore",
    "name": "Ziore",
    "historicalName": "Ziore",
    "aliases": [],
    "kind": "localidade",
    "row": 9,
    "metrics": {
      "wealth": "3",
      "variety": "3",
      "size": "1",
      "alignment": "N/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "3",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "2",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Lestrange",
    "geography": "Campo aberto",
    "extra": null,
    "historicalAnchor": {
      "x": 954,
      "y": 655,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-tokau",
    "name": "Tokau",
    "historicalName": "Tokau",
    "aliases": [],
    "kind": "localidade",
    "row": 10,
    "metrics": {
      "wealth": "2",
      "variety": "2",
      "size": "1",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "-",
      "Boticário": "3",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "1",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "2",
      "Igreja": "2"
    },
    "politicalGroup": "Rudá",
    "geography": "Floresta tropical",
    "extra": null,
    "historicalAnchor": {
      "x": 883,
      "y": 855,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-eudora",
    "name": "Eudora",
    "historicalName": "Eudora",
    "aliases": [],
    "kind": "localidade",
    "row": 11,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "1",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "1",
      "Boticário": "1",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "1",
      "Coliseu": "-",
      "Estábulo": "3",
      "Escriba": "2",
      "Igreja": "-"
    },
    "politicalGroup": "Sayer",
    "geography": "Tundra",
    "extra": "Estábulo de animais do gelo",
    "historicalAnchor": {
      "x": 1033,
      "y": 87,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-marrakati",
    "name": "Marrakati",
    "historicalName": "Marrakati",
    "aliases": [],
    "kind": "localidade",
    "row": 12,
    "metrics": {
      "wealth": "3",
      "variety": "1",
      "size": "1",
      "alignment": "O/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "4",
      "Boticário": "-",
      "Joalheria": "2",
      "Bugigangas": "-",
      "Artefatos": "1",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Trevisan",
    "geography": "Árido",
    "extra": "Mina",
    "historicalAnchor": {
      "x": 389,
      "y": 754,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-lamorra",
    "name": "Lamorra",
    "historicalName": "Lamorra",
    "aliases": [],
    "kind": "localidade",
    "row": 13,
    "metrics": {
      "wealth": "3",
      "variety": "2",
      "size": "1",
      "alignment": "O/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "4",
      "Boticário": "1",
      "Joalheria": "1",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Valieri",
    "geography": "Árido",
    "extra": "Mina",
    "historicalAnchor": {
      "x": 494,
      "y": 779,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-porti",
    "name": "Portel",
    "historicalName": "PORTI",
    "aliases": [
      "Porti",
      "PORTI"
    ],
    "kind": "localidade",
    "row": 14,
    "metrics": {
      "wealth": "3",
      "variety": "2",
      "size": "2",
      "alignment": "N/C"
    },
    "services": {
      "Porto": "4",
      "Ferraria": "2",
      "Boticário": "1",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "-",
      "Igreja": "1"
    },
    "politicalGroup": "Duvivier",
    "geography": "Estepes",
    "extra": null,
    "historicalAnchor": {
      "x": 880,
      "y": 418,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. associa Porti ao cinturão industrial de Syndria, Kanta e Lasos.",
    "sourceEraCityState": false,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-aramoor",
    "name": "Aramoor",
    "historicalName": "Aramoor",
    "aliases": [],
    "kind": "localidade",
    "row": 15,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "2",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "2",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "1",
      "Estábulo": "2",
      "Escriba": "1",
      "Igreja": "-"
    },
    "politicalGroup": "Laplace",
    "geography": "Caatinga",
    "extra": "Coiotes",
    "historicalAnchor": {
      "x": 650,
      "y": 736,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-bristol",
    "name": "Bristol",
    "historicalName": "BRISTOL",
    "aliases": [],
    "kind": "localidade",
    "row": 16,
    "metrics": {
      "wealth": "3",
      "variety": "5",
      "size": "2",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "2",
      "Boticário": "2",
      "Joalheria": "-",
      "Bugigangas": "1",
      "Artefatos": "4",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "-",
      "Igreja": "3"
    },
    "politicalGroup": "Laplace",
    "geography": "Cidade aberta floresta tropical contato",
    "extra": null,
    "historicalAnchor": {
      "x": 730,
      "y": 749,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. lista Bristol entre as sete cidades-estado.",
    "sourceEraCityState": true,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-haran",
    "name": "Haran",
    "historicalName": "Haran",
    "aliases": [],
    "kind": "localidade",
    "row": 17,
    "metrics": {
      "wealth": "2",
      "variety": "4",
      "size": "2",
      "alignment": "N/C"
    },
    "services": {
      "Porto": "2",
      "Ferraria": "-",
      "Boticário": "3",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "3",
      "Coliseu": "-",
      "Estábulo": "2",
      "Escriba": "2",
      "Igreja": "1"
    },
    "politicalGroup": "Laplace",
    "geography": "Floresta tropical",
    "extra": null,
    "historicalAnchor": {
      "x": 670,
      "y": 647,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "reocupada",
    "currentRegionId": null
  },
  {
    "id": "mereen-delphi",
    "name": "Delphi",
    "historicalName": "DELPHI",
    "aliases": [],
    "kind": "localidade",
    "row": 18,
    "metrics": {
      "wealth": "3",
      "variety": "3",
      "size": "2",
      "alignment": "O/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "3",
      "Boticário": "4",
      "Joalheria": "-",
      "Bugigangas": "2",
      "Artefatos": "2",
      "Coliseu": "-",
      "Estábulo": "2",
      "Escriba": "3",
      "Igreja": "5"
    },
    "politicalGroup": "Lestrange",
    "geography": "Aglomerado de vilas em Campo aberto",
    "extra": "Catedral universal",
    "historicalAnchor": {
      "x": 949,
      "y": 532,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. registra a Catedral Universal esculpida na montanha, acervo de culturas e Cidade Povo; notas antigas registram comércio e ofícios detalhados.",
    "sourceEraCityState": true,
    "currentStatus": "reocupada",
    "currentRegionId": null
  },
  {
    "id": "mereen-tuscam",
    "name": "Tuscam",
    "historicalName": "Tuscam",
    "aliases": [],
    "kind": "localidade",
    "row": 19,
    "metrics": {
      "wealth": "2",
      "variety": "2",
      "size": "2",
      "alignment": "M/O"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "2",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "2",
      "Igreja": "2"
    },
    "politicalGroup": "Rudá",
    "geography": "Árido rochoso",
    "extra": "Pilar místico",
    "historicalAnchor": {
      "x": 286,
      "y": 662,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-iakare",
    "name": "Iakaré",
    "historicalName": "IAKARÉ",
    "aliases": [],
    "kind": "localidade",
    "row": 20,
    "metrics": {
      "wealth": "1",
      "variety": "2",
      "size": "2",
      "alignment": "B/O"
    },
    "services": {
      "Porto": "*",
      "Ferraria": "1",
      "Boticário": "5",
      "Joalheria": "5",
      "Bugigangas": "-",
      "Artefatos": "3",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "5",
      "Igreja": "5"
    },
    "politicalGroup": "Rudá",
    "geography": "Tropical",
    "extra": "Atlantis",
    "historicalAnchor": {
      "x": 531,
      "y": 394,
      "anchor": "rotulo-marinho"
    },
    "notes": "S.A.M. menciona civilização ancestral em bolha mágica no oceano; não confundir automaticamente com o povo Iakaré ou a ilha Ari-Ka-Uè.",
    "sourceEraCityState": false,
    "currentStatus": "indefinido",
    "currentRegionId": null
  },
  {
    "id": "mereen-elami",
    "name": "Elami",
    "historicalName": "Elami",
    "aliases": [],
    "kind": "localidade",
    "row": 21,
    "metrics": {
      "wealth": "2",
      "variety": "2",
      "size": "2",
      "alignment": "N/C"
    },
    "services": {
      "Porto": "2",
      "Ferraria": "2",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "1",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "2",
      "Igreja": "1"
    },
    "politicalGroup": "Sayer",
    "geography": "Tundra",
    "extra": null,
    "historicalAnchor": {
      "x": 873,
      "y": 157,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-torin",
    "name": "Torin",
    "historicalName": "TORIN",
    "aliases": [],
    "kind": "localidade",
    "row": 22,
    "metrics": {
      "wealth": "5",
      "variety": "5",
      "size": "2",
      "alignment": "N/O"
    },
    "services": {
      "Porto": "4",
      "Ferraria": "-",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "5",
      "Igreja": "5"
    },
    "politicalGroup": "Três estrelas",
    "geography": "Ilha rodeada por rochas",
    "extra": "Todos os envolvimentos sociais",
    "historicalAnchor": {
      "x": 204,
      "y": 267,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. inclui Torin nas três ilhas mercantes politicamente neutras. Confederação das Três Estrelas confirmada pelo autor; Três Marias é denominação histórica.",
    "sourceEraCityState": false,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-basin",
    "name": "Basin",
    "historicalName": "BASIN",
    "aliases": [],
    "kind": "localidade",
    "row": 23,
    "metrics": {
      "wealth": "5",
      "variety": "5",
      "size": "2",
      "alignment": "N/O"
    },
    "services": {
      "Porto": "3",
      "Ferraria": "-",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "5",
      "Estábulo": "5",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Três estrelas",
    "geography": "Ilha rodeada por rochas",
    "extra": "Todos os treinamentos",
    "historicalAnchor": {
      "x": 529,
      "y": 182,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. inclui Basin nas três ilhas mercantes politicamente neutras. Confederação das Três Estrelas confirmada pelo autor; Três Marias é denominação histórica.",
    "sourceEraCityState": false,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-borsat",
    "name": "Borsat",
    "historicalName": "Borsat",
    "aliases": [],
    "kind": "localidade",
    "row": 24,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "2",
      "alignment": "M/O"
    },
    "services": {
      "Porto": "2",
      "Ferraria": "2",
      "Boticário": "-",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "5",
      "Escriba": "1",
      "Igreja": "-"
    },
    "politicalGroup": "Trevisan",
    "geography": "Savana",
    "extra": "Criadagem",
    "historicalAnchor": {
      "x": 346,
      "y": 904,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-panshaw",
    "name": "Pansar",
    "historicalName": "Panshaw",
    "aliases": [
      "Panshaw"
    ],
    "kind": "localidade",
    "row": 25,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "3",
      "alignment": "B/O"
    },
    "services": {
      "Porto": "1",
      "Ferraria": "1",
      "Boticário": "1",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "1",
      "Coliseu": "-",
      "Estábulo": "1",
      "Escriba": "1",
      "Igreja": "1"
    },
    "politicalGroup": "Belmont",
    "geography": "Estepes",
    "extra": "Anexo a Verona",
    "historicalAnchor": {
      "x": 1101,
      "y": 392,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-kotor",
    "name": "Kotor",
    "historicalName": "Kotor",
    "aliases": [],
    "kind": "localidade",
    "row": 26,
    "metrics": {
      "wealth": "2",
      "variety": "2",
      "size": "3",
      "alignment": "O/N"
    },
    "services": {
      "Porto": "3",
      "Ferraria": "2",
      "Boticário": "2",
      "Joalheria": "2",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "1",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Deville",
    "geography": "Árido rochoso",
    "extra": "Mina subterrânea",
    "historicalAnchor": {
      "x": 443,
      "y": 677,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-taipo",
    "name": "Taipó",
    "historicalName": "Taipó",
    "aliases": [],
    "kind": "localidade",
    "row": 27,
    "metrics": {
      "wealth": "1",
      "variety": "3",
      "size": "3",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "*",
      "Ferraria": "3",
      "Boticário": "4",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "2",
      "Coliseu": "-",
      "Estábulo": "2",
      "Escriba": "3",
      "Igreja": "2"
    },
    "politicalGroup": "Rudá",
    "geography": "Campos",
    "extra": null,
    "historicalAnchor": {
      "x": 277,
      "y": 444,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-semona",
    "name": "Semona",
    "historicalName": "Semona",
    "aliases": [],
    "kind": "localidade",
    "row": 28,
    "metrics": {
      "wealth": "1",
      "variety": "1",
      "size": "3",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "-",
      "Boticário": "2",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "3",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "2",
      "Igreja": "1"
    },
    "politicalGroup": "Sayer",
    "geography": "Everglades",
    "extra": null,
    "historicalAnchor": {
      "x": 1158,
      "y": 226,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "abandonada",
    "currentRegionId": null
  },
  {
    "id": "mereen-vermon",
    "name": "Vermon",
    "historicalName": "VERMON",
    "aliases": [],
    "kind": "localidade",
    "row": 29,
    "metrics": {
      "wealth": "4",
      "variety": "3",
      "size": "3",
      "alignment": "N/O"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "2",
      "Boticário": "4",
      "Joalheria": "3",
      "Bugigangas": "-",
      "Artefatos": "3",
      "Coliseu": "-",
      "Estábulo": "1",
      "Escriba": "5",
      "Igreja": "3"
    },
    "politicalGroup": "Sayer",
    "geography": "Planalto tundra ponta de penhasco",
    "extra": "Museu de estranhices",
    "historicalAnchor": {
      "x": 793,
      "y": 81,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. menciona centros de estudos secretos e lista Vermon entre as sete cidades-estado.",
    "sourceEraCityState": true,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-syndria",
    "name": "Syndria",
    "historicalName": "SYNDRIA",
    "aliases": [],
    "kind": "localidade",
    "row": 30,
    "metrics": {
      "wealth": "5",
      "variety": "3",
      "size": "3",
      "alignment": "N/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "5",
      "Boticário": "5",
      "Joalheria": "3",
      "Bugigangas": "5",
      "Artefatos": "3",
      "Coliseu": "-",
      "Estábulo": "3",
      "Escriba": "3",
      "Igreja": "3"
    },
    "politicalGroup": "Sinbad",
    "geography": "Estepes gelados",
    "extra": "Banco",
    "historicalAnchor": {
      "x": 990,
      "y": 192,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. descreve o polo industrial, inovação dos brica-braques, Sinbad Syndriani (mesma pessoa que Sinbad Saibó, por decisão autoral) e participação no cinturão da Montanha Vermelha.",
    "sourceEraCityState": true,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-kirin",
    "name": "Kirin",
    "historicalName": "KIRIN",
    "aliases": [],
    "kind": "localidade",
    "row": 31,
    "metrics": {
      "wealth": "5",
      "variety": "5",
      "size": "3",
      "alignment": "N/O"
    },
    "services": {
      "Porto": "5",
      "Ferraria": "5",
      "Boticário": "5",
      "Joalheria": "5",
      "Bugigangas": "3",
      "Artefatos": "3",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "-",
      "Igreja": "-"
    },
    "politicalGroup": "Três estrelas",
    "geography": "Ilha rodeada por rochas",
    "extra": "Todas as manufaturas",
    "historicalAnchor": {
      "x": 314,
      "y": 122,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. inclui Kirin nas três ilhas mercantes politicamente neutras. Confederação das Três Estrelas confirmada pelo autor; Três Marias é denominação histórica.",
    "sourceEraCityState": false,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-elasim",
    "name": "Elasim",
    "historicalName": "ELASIM",
    "aliases": [],
    "kind": "localidade",
    "row": 32,
    "metrics": {
      "wealth": "4",
      "variety": "3",
      "size": "3",
      "alignment": "O/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "4",
      "Boticário": "2",
      "Joalheria": "5",
      "Bugigangas": "-",
      "Artefatos": "-",
      "Coliseu": "-",
      "Estábulo": "4",
      "Escriba": "3",
      "Igreja": "1"
    },
    "politicalGroup": "Trevisan",
    "geography": "Savana",
    "extra": null,
    "historicalAnchor": {
      "x": 424,
      "y": 870,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "reocupada",
    "currentRegionId": null
  },
  {
    "id": "mereen-parsir",
    "name": "Parsir",
    "historicalName": "PARSIR",
    "aliases": [],
    "kind": "localidade",
    "row": 33,
    "metrics": {
      "wealth": "4",
      "variety": "3",
      "size": "3",
      "alignment": "O/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "2",
      "Boticário": "-",
      "Joalheria": "2",
      "Bugigangas": "-",
      "Artefatos": "3",
      "Coliseu": "-",
      "Estábulo": "-",
      "Escriba": "4",
      "Igreja": "3"
    },
    "politicalGroup": "Trevisan",
    "geography": "Árido rochoso",
    "extra": null,
    "historicalAnchor": {
      "x": 292,
      "y": 740,
      "anchor": "aproximacao-visual"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "reocupada",
    "currentRegionId": null
  },
  {
    "id": "mereen-naseth",
    "name": "Naseth",
    "historicalName": "NASETH",
    "aliases": [],
    "kind": "localidade",
    "row": 34,
    "metrics": {
      "wealth": "5",
      "variety": "5",
      "size": "4",
      "alignment": "O/N"
    },
    "services": {
      "Porto": "-",
      "Ferraria": "5",
      "Boticário": "4",
      "Joalheria": "4",
      "Bugigangas": "2",
      "Artefatos": "1",
      "Coliseu": "4",
      "Estábulo": "4",
      "Escriba": "4",
      "Igreja": "4"
    },
    "politicalGroup": "Valieri",
    "geography": "Savana",
    "extra": "Banco",
    "historicalAnchor": {
      "x": 560,
      "y": 778,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. registra Exército do Deserto Vermelho, descontentamento com governo e centro financeiro.",
    "sourceEraCityState": true,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "kana",
    "name": "Kana",
    "historicalName": "KANTA",
    "aliases": [
      "Kanta"
    ],
    "kind": "cidade",
    "row": 35,
    "metrics": {
      "wealth": "4",
      "variety": "5",
      "size": "5",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "2",
      "Ferraria": "3",
      "Boticário": "5",
      "Joalheria": "2",
      "Bugigangas": "3",
      "Artefatos": "2",
      "Coliseu": "-",
      "Estábulo": "4",
      "Escriba": "5",
      "Igreja": "5"
    },
    "politicalGroup": "Duvivier",
    "geography": "Estepes rochosos",
    "extra": null,
    "historicalAnchor": {
      "x": 1121,
      "y": 326,
      "anchor": "aproximacao-visual"
    },
    "notes": "No atlas recente, Kana é polo de imprensa, comunicação e comércio. A fonte S.A.M. associa Kanta à Escola de Verona e ao cinturão industrial de Syndria, Porti e Lasos; o autor confirmou a renomeação vinculada ao assassinato de Theodoro, o filho, conforme decisão autoral de 01/12/2026. Identidade com Theodoro Magistrus confirmada em ciclo 03; data e pai em aberto.",
    "sourceEraCityState": false,
    "currentStatus": "ativa",
    "currentRegionId": "3.3"
  },
  {
    "id": "mereen-lasos",
    "name": "Lasos",
    "historicalName": "LASOS",
    "aliases": [],
    "kind": "localidade",
    "row": 36,
    "metrics": {
      "wealth": "5",
      "variety": "5",
      "size": "5",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "5",
      "Ferraria": "4",
      "Boticário": "2",
      "Joalheria": "-",
      "Bugigangas": "1",
      "Artefatos": "-",
      "Coliseu": "5",
      "Estábulo": "-",
      "Escriba": "2",
      "Igreja": "3"
    },
    "politicalGroup": "Duvivier",
    "geography": "Estepes",
    "extra": "Farol",
    "historicalAnchor": {
      "x": 911,
      "y": 261,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. registra atividade pirata, disputas entre gangues e integração ao cinturão industrial.",
    "sourceEraCityState": true,
    "currentStatus": "reocupada",
    "currentRegionId": null
  },
  {
    "id": "mereen-papatuk",
    "name": "Papatuk",
    "historicalName": "PAPATUK",
    "aliases": [],
    "kind": "localidade",
    "row": 37,
    "metrics": {
      "wealth": "4",
      "variety": "5",
      "size": "5",
      "alignment": "B/C"
    },
    "services": {
      "Porto": "*",
      "Ferraria": "2",
      "Boticário": "4",
      "Joalheria": "-",
      "Bugigangas": "-",
      "Artefatos": "5",
      "Coliseu": "-",
      "Estábulo": "1",
      "Escriba": "3",
      "Igreja": "4"
    },
    "politicalGroup": "Rudá",
    "geography": "Amazônica",
    "extra": "Grande árvore totem",
    "historicalAnchor": {
      "x": 192,
      "y": 489,
      "anchor": "aproximacao-visual"
    },
    "notes": "S.A.M. registra incursões de Mereen contra os Papatuks. O autor confirmou que Papatuk é sociedade descendente dos Iakaré em Mereen. Povo e assentamento não são a mesma entidade.",
    "sourceEraCityState": false,
    "currentStatus": "ativa",
    "currentRegionId": null
  },
  {
    "id": "mereen-pa-cima",
    "name": "Vigia Alta",
    "historicalName": "PA CIMA",
    "aliases": [
      "Pa Cima",
      "PA CIMA"
    ],
    "kind": "posto",
    "row": 38,
    "metrics": {
      "wealth": null,
      "variety": null,
      "size": null,
      "alignment": null
    },
    "services": {
      "Porto": null,
      "Ferraria": null,
      "Boticário": null,
      "Joalheria": null,
      "Bugigangas": null,
      "Artefatos": null,
      "Coliseu": null,
      "Estábulo": null,
      "Escriba": null,
      "Igreja": null
    },
    "politicalGroup": "Duvivier",
    "geography": null,
    "extra": null,
    "historicalAnchor": {
      "x": 998,
      "y": 348,
      "anchor": "associacao-a-confirmar"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  },
  {
    "id": "mereen-pa-baixo",
    "name": "Porta Baixa",
    "historicalName": "PA BAIXO",
    "aliases": [
      "Pa Baixo",
      "PA BAIXO"
    ],
    "kind": "posto",
    "row": 39,
    "metrics": {
      "wealth": null,
      "variety": null,
      "size": null,
      "alignment": null
    },
    "services": {
      "Porto": null,
      "Ferraria": null,
      "Boticário": null,
      "Joalheria": null,
      "Bugigangas": null,
      "Artefatos": null,
      "Coliseu": null,
      "Estábulo": null,
      "Escriba": null,
      "Igreja": null
    },
    "politicalGroup": "Duvivier",
    "geography": null,
    "extra": null,
    "historicalAnchor": {
      "x": 957,
      "y": 438,
      "anchor": "associacao-a-confirmar"
    },
    "notes": null,
    "sourceEraCityState": false,
    "currentStatus": "ruina",
    "currentRegionId": null
  }
];
export interface AdditionalHistoricalPlace {id:string;name:string;kind:'cidade'|'localidade'|'formacao';notes:string;source:'sam'|'points'|'map';historicalAnchor?:HistoricalAnchor;aliases?:string[]}
export const MEREEN_ADDITIONAL_PLACES:AdditionalHistoricalPlace[] = [
  {
    "id": "mereen-khal-doren",
    "name": "Khal Doren",
    "kind": "cidade",
    "notes": "S.A.M. lista Khal Doren entre sete cidades-estado do Corpus pré-Tormenta, conforme decisão autoral. Localização e continuidade atual indefinidas.",
    "source": "sam"
  },
  {
    "id": "mereen-marfel",
    "name": "Marfél",
    "kind": "localidade",
    "notes": "S.A.M. descreve economia de artefatos e mundo místico; posição não definida.",
    "source": "sam"
  },
  {
    "id": "mereen-moth",
    "name": "Vulcão de Moth",
    "kind": "formacao",
    "notes": "Vulcão no sudoeste do mapa antigo e listado em Pontos de interesse.",
    "source": "points",
    "historicalAnchor": {
      "x": 433,
      "y": 770,
      "anchor": "aproximacao-visual"
    }
  },
  {
    "id": "mereen-floresta-de-pedra",
    "name": "Floresta de Pedra",
    "kind": "formacao",
    "notes": "Notion lista como ponto de interesse; relação com Tuscam aparece em O Gênesi. Limites não estabelecidos.",
    "source": "points"
  },
  {
    "id": "mereen-grande-rachadura",
    "name": "Grande Rachadura",
    "kind": "formacao",
    "notes": "Listada em Pontos de interesse; não confundir automaticamente com a ruptura cosmológica.",
    "source": "points"
  },
  {
    "id": "mereen-montanha-kanta",
    "name": "Montanha de Kanta",
    "kind": "formacao",
    "notes": "Listada em Pontos de interesse. Relação com a Montanha Vermelha a confirmar.",
    "source": "points"
  },
  {
    "id": "mereen-cidade-das-tribos",
    "name": "Confluência de Évora",
    "kind": "localidade",
    "notes": "Rótulo no mapa anotado, estatuto e continuidade indefinidos.",
    "source": "map",
    "historicalAnchor": {
      "x": 800,
      "y": 696,
      "anchor": "aproximacao-visual"
    },
    "aliases": [
      "Cidade das Tribos"
    ]
  },
  {
    "id": "mereen-travessa",
    "name": "Travessa",
    "kind": "localidade",
    "notes": "Rótulo no mapa anotado, função e estatuto indefinidos.",
    "source": "map",
    "historicalAnchor": {
      "x": 913,
      "y": 608,
      "anchor": "aproximacao-visual"
    }
  },
  {
    "id": "mereen-casa-velha-druida",
    "name": "Ermida das Raízes",
    "kind": "localidade",
    "notes": "Rótulo no mapa anotado, ponto de interesse; não é cidade presumida.",
    "source": "map",
    "historicalAnchor": {
      "x": 910,
      "y": 778,
      "anchor": "aproximacao-visual"
    },
    "aliases": [
      "Casa da velha druida"
    ]
  },
  {
    "id": "mereen-evora",
    "name": "Évora",
    "kind": "formacao",
    "notes": "Rótulo de área arborizada no mapa antigo; natureza territorial exata em aberto.",
    "source": "map",
    "historicalAnchor": {
      "x": 707,
      "y": 699,
      "anchor": "aproximacao-visual"
    }
  },
  {
    "id": "mereen-comonare",
    "name": "Comonare",
    "kind": "formacao",
    "notes": "Rótulo de área arborizada no mapa antigo; grafia e natureza territorial a confirmar.",
    "source": "map",
    "historicalAnchor": {
      "x": 1030,
      "y": 638,
      "anchor": "aproximacao-visual"
    }
  },
  {
    "id": "mereen-jardins-aran",
    "name": "Jardins de Aran",
    "kind": "localidade",
    "notes": "S.A.M. descreve ruínas de vila ou templo de um avatar da água em caverna cristalizada nos trópicos bem ao sul de Parsir, distante do continente, no mar profundo. Não habitada por humanos no relato; plano, data, ocupação atual e coordenadas exatas em aberto.",
    "source": "sam"
  }
];
export const mereenHistoryById=new Map(MEREEN_HISTORICAL_CITIES.map(r=>[r.id,r]));
export const mereenAdditionalById=new Map(MEREEN_ADDITIONAL_PLACES.map(r=>[r.id,r]));
