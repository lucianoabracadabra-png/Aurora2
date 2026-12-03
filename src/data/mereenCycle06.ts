import { MEREEN_MAP_ANCHORS } from './mereenCartography';
import { MEREEN_HISTORICAL_CITIES, MEREEN_ADDITIONAL_PLACES } from './mereenHistoricalData';
import { MEREEN_SETTLEMENT_TYPES } from './mereenCycle05';

export const MEREEN_CYCLE06_DECISIONS = [
  "1537 é o ano civil do final do Terceiro Templo, independentemente da campanha.",
  "Reconstruir a escala universal a partir dos eventos cosmológicos; não ratificar as escalas antigas de 13 ou 23 bilhões.",
  "Separar tamanho, função, ocupação e categoria administrativa das localidades.",
  "Reconstruir criativamente as redes comerciais de Mereen.",
  "Propor posições fundamentadas das sete lacunas para aprovação, sem homologá-las.",
  "Implementar linha do tempo interativa com filtros, eras e conversão de calendários.",
"07 B — Evolução científica como referência, com intervalos próprios para o Bruxo.",
"08 A — Templos normalmente são intervalos entre filtros; T3 é exceção por ruptura, conforme decisão 13.",
"09 B — Tamanho urbano em escala 1–5 vinculada a população e infraestrutura.",
"10 B — Estradas, portos, caminhos secundários, riscos e tempos de viagem.",
"11 B — Preparar atributos econômicos regionais e urbanos, sem calculadora nesta fase.",
"12 B — Mapa topográfico com relevo, hidrografia, vegetação e circulação.",
"13 C — O mistério é cosmológico: o filtro não terminou; a limitação imposta por Babsin persiste. O Terceiro Templo foi rompido em civil 1537; nova Era da Tormenta no Corpus, com guerras, pragas e aparições de criaturas do Vazio. O calendário civil continua e o da Tormenta é distinto.",
"14 A — Escala cartográfica global fixa em quilômetros; cada imagem requer registro espacial próprio.",
"15 B — Tiers de população e infraestrutura independentes, ambos 1–7. Atributos e perícias mensuráveis de 1–7: 5 grande, 6 excepcional, 7 quase místico.",
"16 B — Modificadores simples e cumulativos de região, cidade e estrutura.",
"17 B — Relevo físico, bacias hidrográficas e biomas mais detalhados.",
"18 D — Priorizar estabilização técnica e revisão estética global após Mereen."
] as const;
export const MEREEN_TRADE_ROUTES = [
  {
    "id": "northern-supply",
    "name": "Abastecimento do Norte",
    "mode": "misto",
    "placeIds": [
      "mereen-vermon",
      "mereen-lasos"
    ],
    "goods": [
      "ferragens",
      "madeira",
      "alimentos conservados"
    ],
    "rationale": "Infraestrutura de inverno e intercâmbio com o porto industrial.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "industrial-belt",
    "name": "Cinturão industrial",
    "mode": "terrestre",
    "placeIds": [
      "mereen-lasos",
      "mereen-syndria",
      "kana",
      "mereen-porti"
    ],
    "goods": [
      "manufaturas",
      "impressos",
      "crédito"
    ],
    "rationale": "Reconstituição comercial do cinturão documentado, sem presumir estrada existente.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "pilgrims",
    "name": "Caminho das Letras e dos Santuários",
    "mode": "terrestre",
    "placeIds": [
      "kana",
      "mereen-delphi",
      "mereen-onteori"
    ],
    "goods": [
      "livros",
      "materiais litúrgicos",
      "madeira"
    ],
    "rationale": "Conecta cultura escrita, peregrinação e recursos florestais.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "esoteric",
    "name": "Travessia dos Arcanos",
    "mode": "marítimo",
    "placeIds": [
      "mereen-onteori",
      "mereen-as-mohan"
    ],
    "goods": [
      "artefatos",
      "insumos esotéricos"
    ],
    "rationale": "Proposta de retomada da passagem mercantil histórica.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "forest",
    "name": "Circuito de Évora",
    "mode": "terrestre",
    "placeIds": [
      "mereen-delphi",
      "mereen-bristol",
      "mereen-haran"
    ],
    "goods": [
      "madeira",
      "ervas",
      "manufaturas"
    ],
    "rationale": "Trocas entre campos e comunidades florestais; negociar acesso local.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "moth",
    "name": "Caravanas de Moth",
    "mode": "terrestre",
    "placeIds": [
      "mereen-bristol",
      "mereen-naseth",
      "mereen-elasim",
      "mereen-parsir"
    ],
    "goods": [
      "alimentos",
      "sal",
      "crédito",
      "minérios recuperados"
    ],
    "rationale": "Distribuição por centros ativos e reocupados, evitando minas em ruínas como polos regulares.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "papatuk",
    "name": "Fronteira do Totem",
    "mode": "misto",
    "placeIds": [
      "mereen-parsir",
      "mereen-papatuk"
    ],
    "goods": [
      "trocas locais",
      "insumos vegetais"
    ],
    "rationale": "Corredor negociado com autonomia Papatuk; comércio não implica livre trânsito.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "stars",
    "name": "Circuito das Três Estrelas",
    "mode": "marítimo",
    "placeIds": [
      "mereen-kirin",
      "mereen-torin",
      "mereen-basin",
      "mereen-kirin"
    ],
    "goods": [
      "manufaturas",
      "serviços",
      "treinamento"
    ],
    "rationale": "Cabotagem confederal proposta.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "star-east",
    "name": "Linha do Farol",
    "mode": "marítimo",
    "placeIds": [
      "mereen-basin",
      "mereen-lasos"
    ],
    "goods": [
      "manufaturas",
      "carga de redistribuição"
    ],
    "rationale": "Conexão da confederação ao cinturão industrial.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "star-west",
    "name": "Linha das Marés Ocidentais",
    "mode": "marítimo",
    "placeIds": [
      "mereen-torin",
      "mereen-papatuk"
    ],
    "goods": [
      "bens de troca",
      "provisões"
    ],
    "rationale": "Ligação costeira proposta, sujeita à autorização Papatuk.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "south-port",
    "name": "Redistribuição Meridional",
    "mode": "misto",
    "placeIds": [
      "mereen-porti",
      "mereen-bristol"
    ],
    "goods": [
      "ferramentas",
      "madeira",
      "alimentos"
    ],
    "rationale": "Alternativa de intercâmbio sul-leste, trecho terrestre ou costeiro a confirmar.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  },
  {
    "id": "moth-credit",
    "name": "Eixo do Crédito",
    "mode": "misto",
    "placeIds": [
      "mereen-naseth",
      "mereen-onteori"
    ],
    "goods": [
      "contratos",
      "insumos",
      "carga de alto valor"
    ],
    "rationale": "Articulação econômica entre polo de crédito e entreposto.",
    "status": "proposta-criativa",
    "era": "pos-tormenta",
    "geometryStatus": "conexoes-esquematicas-nao-trajetos"
  }
];
export const MEREEN_POSITION_PROPOSALS = [
  {
    "id": "mereen-iakare",
    "x": 550,
    "y": 480,
    "medium": "water",
    "rationale": "Mar interior entre o arco insular e o continente; referência histórica de cidade submersa. Não confundir com Ari-Ka-Uè.",
    "confidence": "média",
    "status": "proposta-para-aprovacao",
    "mapId": "mereen_arikaue",
    "zone": "mar"
  },
  {
    "id": "mereen-khal-doren",
    "x": 850,
    "y": 610,
    "medium": "land",
    "rationale": "Candidato de cidade-estado histórica entre corredores de Évora e Delphi; posição criativa sem âncora histórica direta.",
    "confidence": "baixa",
    "status": "proposta-para-aprovacao",
    "mapId": "mereen_arikaue",
    "zone": "3.3"
  },
  {
    "id": "mereen-marfel",
    "x": 1190,
    "y": 570,
    "medium": "land",
    "rationale": "Próximo do corredor esotérico de As'Mohan e Onteori, para economia de artefatos; afinidade funcional, não prova histórica.",
    "confidence": "baixa",
    "status": "proposta-para-aprovacao",
    "mapId": "mereen_arikaue",
    "zone": "3.4"
  },
  {
    "id": "mereen-floresta-de-pedra",
    "x": 280,
    "y": 600,
    "medium": "land",
    "rationale": "Setor entre Tuscam e Papatuk, ao norte de Moth; centro indicativo de uma área, não limite.",
    "confidence": "média",
    "status": "proposta-para-aprovacao",
    "mapId": "mereen_arikaue",
    "zone": "3.1"
  },
  {
    "id": "mereen-grande-rachadura",
    "x": 1080,
    "y": 465,
    "medium": "land",
    "rationale": "Candidato em faixa rochosa do cinturão; não identificado com a ruptura solar nem com Menaj.",
    "confidence": "baixa",
    "status": "proposta-para-aprovacao",
    "mapId": "mereen_arikaue",
    "zone": "3.4"
  },
  {
    "id": "mereen-montanha-kanta",
    "x": 1200,
    "y": 380,
    "medium": "land",
    "rationale": "Entorno de Kana, no cinturão da Montanha Vermelha; relação entre montanhas continua em aberto.",
    "confidence": "baixa",
    "status": "proposta-para-aprovacao",
    "mapId": "mereen_arikaue",
    "zone": "3.4"
  },
  {
    "id": "mereen-jardins-aran",
    "x": 300,
    "y": 1010,
    "medium": "water",
    "rationale": "Mar profundo ao sul de Parsir; marcador de hipótese para o Corpus, plano ainda indefinido.",
    "confidence": "média",
    "status": "proposta-para-aprovacao",
    "mapId": "mereen_arikaue",
    "zone": "mar"
  }
];
const functionsById: Record<string,string[]> = {
  "mereen-vermon": [
    "polo de infraestrutura",
    "acervos",
    "comércio de inverno"
  ],
  "mereen-syndria": [
    "engenharia",
    "manufaturas",
    "crédito"
  ],
  "kana": [
    "impressos",
    "formação",
    "crédito"
  ],
  "mereen-lasos": [
    "porto",
    "redistribuição"
  ],
  "mereen-porti": [
    "porto",
    "logística"
  ],
  "mereen-delphi": [
    "religião",
    "cultura escrita"
  ],
  "mereen-as-mohan": [
    "esoterismo",
    "ensino mágico"
  ],
  "mereen-onteori": [
    "entreposto",
    "extração florestal"
  ],
  "mereen-bristol": [
    "manufaturas",
    "intercâmbio florestal"
  ],
  "mereen-haran": [
    "produtos florestais"
  ],
  "mereen-naseth": [
    "crédito",
    "mercado"
  ],
  "mereen-elasim": [
    "circulação regional"
  ],
  "mereen-parsir": [
    "circulação regional"
  ],
  "mereen-papatuk": [
    "assentamento ancestral",
    "trocas comunitárias"
  ],
  "mereen-kirin": [
    "manufaturas"
  ],
  "mereen-torin": [
    "negociação",
    "sociabilidade"
  ],
  "mereen-basin": [
    "formação",
    "treinamento"
  ]
};
export const mereenPositionProposalById = new Map(MEREEN_POSITION_PROPOSALS.map(p=>[p.id,p]));
const anchorById = new Map(MEREEN_MAP_ANCHORS.map(p=>[p.id,p]));
const typeById = new Map(MEREEN_SETTLEMENT_TYPES.map(p=>[p.id,p.type]));
// Historical size codes are retained as codes; no population or present-day size is inferred.
export const MEREEN_LOCALITY_PROFILES = [...MEREEN_HISTORICAL_CITIES, ...MEREEN_ADDITIONAL_PLACES].map(p=>{
  const anchor=anchorById.get(p.id);
  const historical='metrics' in p?p:undefined;
  const priorType=typeById.get(p.id);
  const adminProposal=p.id==='mereen-papatuk'?'comunidade ancestral autônoma (proposta)': ['mereen-kirin','mereen-torin','mereen-basin'].includes(p.id)?'membro da Confederação das Três Estrelas':'não definida';
  return {id:p.id, name:anchor?.name??p.name, historicalSizeCode:historical?.metrics.size??null,
    currentSize:null as number|null, functions:functionsById[p.id]??[], occupation:anchor?.status??'indefinida',
    administrativeCategory:adminProposal, historicalAdministration:historical?.sourceEraCityState||p.id==='mereen-khal-doren'?'cidade-estado pré-Tormenta':null,
    morphology:priorType?.includes('povoado')?'povoado':priorType?.includes('cidade')?'cidade':priorType?.includes('assentamento')?'assentamento':'indefinida',
    functionStatus:'proposta-editorial', occupationStatus:anchor?'base-aprovada':'indefinida'};
});
export const mereenProfileById = new Map(MEREEN_LOCALITY_PROFILES.map(p=>[p.id,p]));
export const mereenTradeRoutesFor=(id:string)=>MEREEN_TRADE_ROUTES.filter(route=>route.placeIds.includes(id));
