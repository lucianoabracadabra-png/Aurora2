// Ciclo 02 — decisões autorais 01/12/2026 e propostas editoriais rastreáveis.
export const MEREEN_DECISIONS = [
  "Todas as localidades antigas existiram na história de Mereen; continuidade individual atual não confirmada.",
  "As sete cidades-estado do S.A.M. pertencem ao Corpus pré-Tormenta.",
  "Reconstruir as relações políticas das doze casas individualmente.",
  "Redefinir as subdivisões internas por geografia histórica, economia e circulação.",
  "Reposicionamento permitido com coerência geográfica e histórica; separar mapas de origem.",
  "Kirin, Torin e Basin formam confederação mercantil formal.",
  "Theodoro era o filho assassinado; Kanta tornou-se Kana em consequência do assassinato.",
  "Papatuk é sociedade descendente dos Iakaré, situada em Mereen.",
  "Expansão criativa livre autorizada, preservando pilares e identificando propostas."
] as const;
export const MEREEN_PRE_TORMENT_CITY_STATES = ['mereen-vermon','mereen-syndria','mereen-lasos','mereen-delphi','mereen-khal-doren','mereen-bristol','mereen-naseth'] as const;
export const MEREEN_REVIEW_SOURCES = {
  "sam": "https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit",
  "notes": "https://drive.google.com/file/d/1R0vWDx0Pmxnf_FkxagpFfIbpC88UWdfT/view",
  "notion": "https://app.notion.com/p/428da6a3ee2b815d96fbcb89e10f11ce",
  "papatuk": "https://app.notion.com/p/425da6a3ee2b8172b3dcc58544bd1ae9",
  "ruda": "https://app.notion.com/p/c87e92da9f8c4bb6806aa54af13d31c0",
  "sinbad": "https://app.notion.com/p/425da6a3ee2b818d8a41de073ed1d2b6",
  "stars": "https://app.notion.com/p/36011b751d6e42c5a3e393e5a146441e",
  "theodoro": "https://app.notion.com/p/425da6a3ee2b81a49c56db390a6809b8"
} as const;
export const MEREEN_PROPOSED_REGIONS = [
  {
    "id": "mereen-region-vermon",
    "name": "Terras de Vermon",
    "geography": "Tundras, penhascos, áreas alagadas e estuários; centros de construção e criação adaptada ao frio.",
    "society": "Vermon articula acervos, infraestrutura e comércio de inverno; Eudora abastece montarias e Keipu concentra saberes boticários. A influência Sayer é histórica, não soberania presente.",
    "placeIds": [
      "mereen-vermon",
      "mereen-eudora",
      "mereen-elami",
      "mereen-semona",
      "mereen-keipu"
    ],
    "status": "proposta-editorial",
    "parentId": "3",
    "boundaryStatus": "pendente"
  },
  {
    "id": "mereen-region-montanha-vermelha",
    "name": "Cinturão da Montanha Vermelha",
    "geography": "Estepes rochosas, montanha mineral e portos conectados.",
    "society": "Syndria desenvolve engenharia e manufaturas; Kana circula impressos, crédito e formação; Lasos e Porti ligam a produção aos mercados marítimos. Duvivier pode articular logística e montarias, sem monopólio obrigatório.",
    "placeIds": [
      "mereen-syndria",
      "kana",
      "mereen-lasos",
      "mereen-porti",
      "mereen-baogum",
      "mereen-pa-cima",
      "mereen-pa-baixo"
    ],
    "status": "proposta-editorial",
    "parentId": "3",
    "boundaryStatus": "pendente"
  },
  {
    "id": "mereen-region-delphi",
    "name": "Corredor de Delphi",
    "geography": "Campos, passagens montanhosas, florestas e ilhas orientais.",
    "society": "Delphi preserva patrimônio religioso e cultura escrita; As'Mohan é polo esotérico, Panshaw liga-se a Verona; Bilierge e Onteori fornecem materiais. Proposta de rede de peregrinação, ensino e ofícios, não governo único.",
    "placeIds": [
      "mereen-delphi",
      "mereen-as-mohan",
      "mereen-panshaw",
      "mereen-grestin",
      "mereen-onteori",
      "mereen-bilierge",
      "mereen-ziore",
      "mereen-travessa"
    ],
    "status": "proposta-editorial",
    "parentId": "3",
    "boundaryStatus": "pendente"
  },
  {
    "id": "mereen-region-evora",
    "name": "Terras de Évora",
    "geography": "Florestas meridionais, vales, savanas de transição e litoral.",
    "society": "Bristol e Haran articulam manufaturas e produtos florestais; comunidades locais têm autonomia. O S.A.M. documenta uma tribo de Évora ligada ao aprendizado de capacidades animais; não atribuir esse traço a todos os moradores.",
    "placeIds": [
      "mereen-bristol",
      "mereen-haran",
      "mereen-aramoor",
      "mereen-azimar",
      "mereen-tokau",
      "mereen-cidade-das-tribos",
      "mereen-casa-velha-druida",
      "mereen-evora",
      "mereen-comonare"
    ],
    "status": "proposta-editorial",
    "parentId": "3",
    "boundaryStatus": "pendente"
  },
  {
    "id": "mereen-region-moth",
    "name": "Bacia de Moth",
    "geography": "Savana, terrenos áridos, vulcão e transições rochosas.",
    "society": "Naseth concentra crédito e mercados; Elasim e Parsir articulam circulação ocidental; minas de Marrakati, Lamorra e Kotor e criação de Borsat sustentam intercâmbio. Tuscam é zona de passagem e contato Papatuk.",
    "placeIds": [
      "mereen-naseth",
      "mereen-elasim",
      "mereen-parsir",
      "mereen-marrakati",
      "mereen-lamorra",
      "mereen-borsat",
      "mereen-kotor",
      "mereen-tuscam",
      "mereen-moth"
    ],
    "status": "proposta-editorial",
    "parentId": "3",
    "boundaryStatus": "pendente"
  },
  {
    "id": "mereen-region-papatuk",
    "name": "Territórios Papatuk",
    "geography": "Ilha e campos do setor ocidental, com floresta e árvore totêmica documentadas.",
    "society": "Sociedade descendente dos Iakaré, com instituições próprias. Não reduzir Papatuk a um grupo político ou supor que todos os povos locais tenham a mesma organização.",
    "placeIds": [
      "mereen-papatuk",
      "mereen-taipo"
    ],
    "status": "proposta-editorial",
    "parentId": "3",
    "boundaryStatus": "pendente"
  },
  {
    "id": "mereen-region-tres-marias",
    "name": "Três Marias",
    "geography": "Três ilhas mercantes no arco marítimo setentrional.",
    "society": "Confederação formal autorizada; nome oficial e desenho institucional propostos. Kirin: manufaturas; Torin: sociabilidade e negociação; Basin: formação e treinamento. Neutralidade e arbitragem são bases propostas.",
    "placeIds": [
      "mereen-kirin",
      "mereen-torin",
      "mereen-basin"
    ],
    "status": "proposta-editorial",
    "parentId": "3",
    "boundaryStatus": "pendente"
  }
];
export const MEREEN_HOUSES = [
  {
    "name": "Duvivier",
    "documentedSpecialty": "Cavalos e montarias",
    "historicalLinks": "Kana, Lasos, Porti, Baogum, PA Cima/Baixo",
    "proposal": "Logística, correios e transporte de carga; negociar acesso aos portos.",
    "status": "proposta-editorial"
  },
  {
    "name": "Trevisan",
    "documentedSpecialty": "Comunicação",
    "historicalLinks": "Elasim, Parsir, Marrakati, Borsat",
    "proposal": "Rede de mensageiros e contratos; concorrer com impressos de Kana sem controlar toda comunicação.",
    "status": "proposta-editorial"
  },
  {
    "name": "Sayer",
    "documentedSpecialty": "Construção",
    "historicalLinks": "Vermon, Eudora, Elami, Semona",
    "proposal": "Infraestrutura de inverno, pontes, obras costeiras.",
    "status": "proposta-editorial"
  },
  {
    "name": "Valieri",
    "documentedSpecialty": "Esoterismo",
    "historicalLinks": "Naseth, Lamorra",
    "proposal": "Crédito e financiamento de oficinas esotéricas; distinguir banco da casa.",
    "status": "proposta-editorial"
  },
  {
    "name": "Griffin",
    "documentedSpecialty": "Militar",
    "historicalLinks": "Sem sede confirmada",
    "proposal": "Contratos de guarda e instrução; não fixar território.",
    "status": "proposta-editorial"
  },
  {
    "name": "Onteori",
    "documentedSpecialty": "Plantio e extração florestal",
    "historicalLinks": "Sede indefinida; localidade homônima aparece sob Lestrange",
    "proposal": "Concessões florestais e conflitos de uso; não presumir propriedade da cidade.",
    "status": "proposta-editorial"
  },
  {
    "name": "Mariann",
    "documentedSpecialty": "Militar",
    "historicalLinks": "Sem sede confirmada",
    "proposal": "Redes militares e patrulhas, distintas de Griffin.",
    "status": "proposta-editorial"
  },
  {
    "name": "De Ville",
    "documentedSpecialty": "Esoterismo, joalheria e luxo",
    "historicalLinks": "Kotor (Deville na planilha)",
    "proposal": "Lapidação, bens raros e encomendas de prestígio.",
    "status": "proposta-editorial"
  },
  {
    "name": "Belmont",
    "documentedSpecialty": "Militar",
    "historicalLinks": "As'Mohan, Panshaw",
    "proposal": "Proteção de instituições de ensino e passagens, não necessariamente governo.",
    "status": "proposta-editorial"
  },
  {
    "name": "Lestrange",
    "documentedSpecialty": "Construção, mineração, ouro e joias",
    "historicalLinks": "Delphi, Bilierge, Grestin, Onteori, Ziore",
    "proposal": "Concessões minerais, pedra e madeira; dependência de transporte.",
    "status": "proposta-editorial"
  },
  {
    "name": "Laplace",
    "documentedSpecialty": "Manufatura de armas e equipamentos",
    "historicalLinks": "Bristol, Haran, Aramoor, Azimar",
    "proposal": "Oficinas e fornecimento de equipamento; acordos com comunidades florestais.",
    "status": "proposta-editorial"
  },
  {
    "name": "Vondor",
    "documentedSpecialty": "Tecnologia e artefatos",
    "historicalLinks": "Sem sede confirmada",
    "proposal": "Licenciamento de invenções e redes de oficinas; relação com Syndria a investigar.",
    "status": "proposta-editorial"
  }
];
export const MEREEN_INSTITUTIONS = [
  {
    "name": "Confederação mercantil de Kirin, Torin e Basin",
    "status": "confirmado-pelo-autor",
    "description": "Confederação formal. Proposta de nome Três Marias e competências comuns: neutralidade, arbitragem, segurança marítima. As ilhas conservam vocações próprias.",
    "source": "https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit"
  },
  {
    "name": "Concílio da Lua",
    "status": "documentado",
    "description": "S.A.M. descreve reguladores do ingresso nas Três Marias. Proposta: órgão confederal; ainda não decidido.",
    "source": "https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit"
  },
  {
    "name": "Conselho da Estrela",
    "status": "documentado",
    "description": "Regulação econômica continental no S.A.M.; possível variante Concílio das Estrelas no Grupos DB, não fundir automaticamente.",
    "source": "https://app.notion.com/p/36011b751d6e42c5a3e393e5a146441e"
  },
  {
    "name": "S.E.T.R.A.",
    "status": "documentado",
    "description": "Serviço de Envio e Transportes Raros e Anormais; mensagens e transportes incomuns.",
    "source": "https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit"
  },
  {
    "name": "Os Papatuk",
    "status": "confirmado-pelo-autor",
    "description": "Sociedade descendente dos Iakaré em Mereen. Grupos DB associa Ayô Arizandar; Rudá consta como Kabaka Jabuti da Grande Tribo, falecido. Não presumir equivalência institucional.",
    "source": "https://app.notion.com/p/425da6a3ee2b8172b3dcc58544bd1ae9"
  },
  {
    "name": "Mão de Midas",
    "status": "documentado",
    "description": "Sinbad Saibó está vinculado à Mão de Midas e Syndria; relação com Sinbad Syndriani do S.A.M. a confirmar.",
    "source": "https://app.notion.com/p/425da6a3ee2b818d8a41de073ed1d2b6"
  }
];
export const mereenProposedRegionFor=(id:string)=>MEREEN_PROPOSED_REGIONS.find(r=>r.placeIds.includes(id));
