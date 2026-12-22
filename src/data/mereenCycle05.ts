// Mereen ciclo 05: fechamento de base, não homologação de propostas.
import { TORMENTA_CHRONOLOGY, THIRD_TEMPLE_END_CIVIL_YEAR } from './worldChronology';

export const MEREEN_CLOSURE_CHRONOLOGY = {
  currentYear: TORMENTA_CHRONOLOGY.currentYear,
  // Historical compatibility: the last documented year also equals the current year.
  lastDocumentedYear: TORMENTA_CHRONOLOGY.currentYear,
  calendar: 'Calendário do Acordo',
  status: 'confirmado',
  description: `Ano atual do Acordo: ${TORMENTA_CHRONOLOGY.currentYear}. Os jogadores estão na Tormenta há ${TORMENTA_CHRONOLOGY.playerElapsedYears} anos (chegada aproximada: ${TORMENTA_CHRONOLOGY.playerArrivalYearApprox}, se anos completos). A contagem administrativa do Acordo tem numeração preservada; sua relação com a primeira documentação externa da Tormenta permanece aberta. Não representa a origem do fenômeno. O Terceiro Templo foi rompido no ano civil ${THIRD_TEMPLE_END_CIVIL_YEAR}, sem término do filtro III; inicia-se a Era da Tormenta no Corpus, com guerras, pragas e criaturas do Vazio. O calendário civil continua; sua relação com o presente da campanha e a data do ritual de Mogammet permanecem abertas. O tempo passa igualmente entre planos.`,
  source: TORMENTA_CHRONOLOGY.source,
};
export const MEREEN_SETTLEMENT_TYPES=[
  {
    "id": "mereen-vermon",
    "name": "Vermon",
    "type": "cidade",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-syndria",
    "name": "Syndria",
    "type": "cidade",
    "status": "proposta-editorial"
  },
  {
    "id": "kana",
    "name": "Kana",
    "type": "cidade",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-lasos",
    "name": "Lasos",
    "type": "porto reocupado",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-porti",
    "name": "Portel",
    "type": "porto",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-delphi",
    "name": "Delphi",
    "type": "cidade reocupada",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-as-mohan",
    "name": "As'Mohan",
    "type": "centro esotérico",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-onteori",
    "name": "Onteori",
    "type": "entreposto",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-bristol",
    "name": "Bristol",
    "type": "cidade",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-haran",
    "name": "Haran",
    "type": "povoado",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-naseth",
    "name": "Naseth",
    "type": "cidade",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-elasim",
    "name": "Elasim",
    "type": "povoado",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-parsir",
    "name": "Parsir",
    "type": "povoado",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-papatuk",
    "name": "Papatuk",
    "type": "assentamento ancestral",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-kirin",
    "name": "Kirin",
    "type": "cidade insular",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-torin",
    "name": "Torin",
    "type": "cidade insular",
    "status": "proposta-editorial"
  },
  {
    "id": "mereen-basin",
    "name": "Basin",
    "type": "cidade insular",
    "status": "proposta-editorial"
  }
];
export const MEREEN_LOCATION_GAPS=[
  {
    "id": "mereen-iakare",
    "name": "Iakaré",
    "relation": "Cidade perdida dita submersa no oceano de Mereen; distinguir da ilha Ari-Ka-Uè e do povo Iakaré.",
    "status": "documentado-com-divergencia",
    "source": "https://docs.google.com/document/d/1c9CWRTX28gNMqVxAFxUut6k5WdYilJNv00ioN6eLYgQ/edit"
  },
  {
    "id": "mereen-khal-doren",
    "name": "Khal Doren",
    "relation": "Uma das sete cidades-estado pré-Tormenta; localização e ocupação atual abertas.",
    "status": "indefinido",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  },
  {
    "id": "mereen-marfel",
    "name": "Marfél",
    "relation": "Economia de artefatos e mundo místico; posição e estatuto urbano abertos.",
    "status": "indefinido",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  },
  {
    "id": "mereen-floresta-de-pedra",
    "name": "Floresta de Pedra",
    "relation": "Vinculada a Tuscam, ao norte do deserto do vulcão Moth, próxima aos Papatuk; encontro e conflitos com povos do continente aberto. Extensão e posição precisa abertas.",
    "status": "referencia-relativa",
    "source": "https://docs.google.com/document/d/1c9CWRTX28gNMqVxAFxUut6k5WdYilJNv00ioN6eLYgQ/edit"
  },
  {
    "id": "mereen-grande-rachadura",
    "name": "Grande Rachadura",
    "relation": "Ponto de interesse registrado; não igualar automaticamente à ruptura cosmológica do Sol.",
    "status": "indefinido",
    "source": "https://app.notion.com/p/3131c2f892f84665913392ed7c33b88d"
  },
  {
    "id": "mereen-montanha-kanta",
    "name": "Montanha de Kanta",
    "relation": "Nome histórico registrado; relação com Montanha Vermelha e posição precisa em aberto.",
    "status": "indefinido",
    "source": "https://app.notion.com/p/3131c2f892f84665913392ed7c33b88d"
  },
  {
    "id": "mereen-jardins-aran",
    "name": "Jardins de Aran",
    "relation": "Caverna cristalizada em mar profundo, bem ao sul de Parsir; antigo templo ou vila de avatar da água. Plano e coordenada exatos em aberto.",
    "status": "referencia-relativa",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  }
];
export const MEREEN_CONTACT_NETWORK=[
  {
    "id": "onteori-as-mohan",
    "title": "Onteori ↔ As'Mohan",
    "placeIds": [
      "mereen-onteori",
      "mereen-as-mohan"
    ],
    "type": "conexão marítima",
    "status": "documentado",
    "description": "S.A.M. descreve posto mercante nas ruínas de Onteori e passagem marítima mais breve até As'Mohan. Vigência atual não comprovada; nenhuma linha cartográfica traçada.",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  },
  {
    "id": "tuscam-papatuk",
    "title": "Tuscam / Floresta de Pedra ↔ Papatuk",
    "placeIds": [
      "mereen-tuscam",
      "mereen-floresta-de-pedra",
      "mereen-papatuk"
    ],
    "type": "zona de contato",
    "status": "documentado",
    "description": "O Gênesi situa a floresta ao norte do deserto de Moth, quase em conexão com Papatuk, palco de embates. Não é estrada medida.",
    "source": "https://docs.google.com/document/d/1c9CWRTX28gNMqVxAFxUut6k5WdYilJNv00ioN6eLYgQ/edit"
  },
  {
    "id": "aran-parsir",
    "title": "Parsir ↔ Jardins de Aran",
    "placeIds": [
      "mereen-parsir",
      "mereen-jardins-aran"
    ],
    "type": "referência geográfica",
    "status": "documentado",
    "description": "Jardins situados muito ao sul de Parsir, afastados do continente, no mar profundo. Não comprova rota navegável.",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  },
  {
    "id": "stars",
    "title": "Kirin ↔ Torin ↔ Basin",
    "placeIds": [
      "mereen-kirin",
      "mereen-torin",
      "mereen-basin"
    ],
    "type": "rede confederal",
    "status": "base-aprovada",
    "description": "Confederação formal aprovada pelo autor; rotas marítimas e portos específicos ainda sem traçado.",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  },
  {
    "id": "industry",
    "title": "Syndria ↔ Kana ↔ Lasos ↔ Portel",
    "placeIds": [
      "mereen-syndria",
      "kana",
      "mereen-lasos",
      "mereen-porti"
    ],
    "type": "rede econômica",
    "status": "documentado",
    "description": "Cinturão industrial citado no S.A.M.; continuidade e estradas específicas em aberto.",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  }
];
export const mereenSettlementById=new Map(MEREEN_SETTLEMENT_TYPES.map(s=>[s.id,s]));
export const mereenLocationGapById=new Map(MEREEN_LOCATION_GAPS.map(s=>[s.id,s]));
export const mereenContactsFor=(id:string)=>MEREEN_CONTACT_NETWORK.filter(r=>r.placeIds.includes(id));
