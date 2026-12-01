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
    "status": "base-aprovada",
    "parentId": "3",
    "boundaryStatus": "limites-indicativos"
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
    "status": "base-aprovada",
    "parentId": "3",
    "boundaryStatus": "limites-indicativos"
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
    "status": "base-aprovada",
    "parentId": "3",
    "boundaryStatus": "limites-indicativos"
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
    "status": "base-aprovada",
    "parentId": "3",
    "boundaryStatus": "limites-indicativos"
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
    "status": "base-aprovada",
    "parentId": "3",
    "boundaryStatus": "limites-indicativos"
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
    "status": "base-aprovada",
    "parentId": "3",
    "boundaryStatus": "limites-indicativos"
  },
  {
    "id": "mereen-region-tres-marias",
    "name": "Três Estrelas",
    "geography": "Três ilhas mercantes no arco marítimo setentrional.",
    "society": "Confederação das Três Estrelas, nome oficial confirmado. Três Marias é denominação histórica do arquipélago. Kirin: manufaturas e Palácio Resplandecente; Torin: sociabilidade e negociação; Basin: formação e treinamento. Neutralidade e arbitragem são propostas de competências.",
    "placeIds": [
      "mereen-kirin",
      "mereen-torin",
      "mereen-basin"
    ],
    "status": "base-aprovada",
    "parentId": "3",
    "boundaryStatus": "limites-indicativos"
  }
];
export const MEREEN_HOUSES = [
  {
    "name": "Duvivier",
    "documentedSpecialty": "Cavalos e montarias",
    "historicalLinks": "Kana, Lasos, Porti, Baogum, PA Cima/Baixo",
    "proposal": "Logística, correios e transporte de carga; negociar acesso aos portos.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "misto",
    "politicalProposal": "Senhorios de estrada e montarias no cinturão; negociar portos, não controlar toda a faixa."
  },
  {
    "name": "Trevisan",
    "documentedSpecialty": "Comunicação",
    "historicalLinks": "Elasim, Parsir, Marrakati, Borsat",
    "proposal": "Rede de mensageiros e contratos; concorrer com impressos de Kana sem controlar toda comunicação.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "misto",
    "politicalProposal": "Senhorios ocidentais em Elasim/Parsir e rede de correios; manter contratos independentes."
  },
  {
    "name": "Sayer",
    "documentedSpecialty": "Construção",
    "historicalLinks": "Vermon, Eudora, Elami, Semona",
    "proposal": "Infraestrutura de inverno, pontes, obras costeiras.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "territorial",
    "politicalProposal": "Candidata a casa governante de feudos das Terras de Vermon, sem presumir governo da cidade-estado histórica."
  },
  {
    "name": "Valieri",
    "documentedSpecialty": "Esoterismo",
    "historicalLinks": "Naseth, Lamorra",
    "proposal": "Crédito e financiamento de oficinas esotéricas; distinguir banco da casa.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "economico",
    "politicalProposal": "Financiamento e oficinas esotéricas; influência em Naseth sem assumir domínio do banco."
  },
  {
    "name": "Griffin",
    "documentedSpecialty": "Militar",
    "historicalLinks": "Sem sede confirmada",
    "proposal": "Contratos de guarda e instrução; não fixar território.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "economico-militar",
    "politicalProposal": "Contratos de guarda e instrução, sem sede territorial confirmada."
  },
  {
    "name": "Onteori",
    "documentedSpecialty": "Plantio e extração florestal",
    "historicalLinks": "Sede indefinida; localidade homônima aparece sob Lestrange",
    "proposal": "Concessões florestais e conflitos de uso; não presumir propriedade da cidade.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "economico",
    "politicalProposal": "Direitos de exploração e concessões florestais; não identificar a casa com o povoado homônimo."
  },
  {
    "name": "Mariann",
    "documentedSpecialty": "Militar",
    "historicalLinks": "Sem sede confirmada",
    "proposal": "Redes militares e patrulhas, distintas de Griffin.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "economico-militar",
    "politicalProposal": "Redes de patrulha e mercenários; Morfadim Mariann aparece no S.A.M. ligado ao Deserto Vermelho, mas não prova domínio."
  },
  {
    "name": "De Ville",
    "documentedSpecialty": "Esoterismo, joalheria e luxo",
    "historicalLinks": "Kotor (Deville na planilha)",
    "proposal": "Lapidação, bens raros e encomendas de prestígio.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "economico",
    "politicalProposal": "Luxo, lapidação e esoterismo; Kotor como relação histórica."
  },
  {
    "name": "Belmont",
    "documentedSpecialty": "Militar",
    "historicalLinks": "As'Mohan, Panshaw",
    "proposal": "Proteção de instituições de ensino e passagens, não necessariamente governo.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "territorial",
    "politicalProposal": "Candidata a senhorios de passagens próximos a Panshaw/As'Mohan, sem submeter a biblioteca ou a Escola."
  },
  {
    "name": "Lestrange",
    "documentedSpecialty": "Construção, mineração, ouro e joias",
    "historicalLinks": "Delphi, Bilierge, Grestin, Onteori, Ziore",
    "proposal": "Concessões minerais, pedra e madeira; dependência de transporte.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "misto",
    "politicalProposal": "Senhorios mineiros e concessões de pedra/metal; Delphi pode conservar autonomia religiosa."
  },
  {
    "name": "Laplace",
    "documentedSpecialty": "Manufatura de armas e equipamentos",
    "historicalLinks": "Bristol, Haran, Aramoor, Azimar",
    "proposal": "Oficinas e fornecimento de equipamento; acordos com comunidades florestais.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "misto",
    "politicalProposal": "Senhorios florestais e manufatura; Bristol como cidade autônoma possível."
  },
  {
    "name": "Vondor",
    "documentedSpecialty": "Tecnologia e artefatos",
    "historicalLinks": "Sem sede confirmada",
    "proposal": "Licenciamento de invenções e redes de oficinas; relação com Syndria a investigar.",
    "status": "modelo-de-poder-aprovado",
    "powerModel": "economico",
    "politicalProposal": "Oficinas e propriedade intelectual artesanal; conexões com Syndria a desenvolver."
  }
];
export const MEREEN_INSTITUTIONS = [
  {
    "name": "Confederação das Três Estrelas",
    "status": "confirmado-pelo-autor",
    "description": "Kirin, Torin e Basin. Nome e confederação formal confirmados. Três Marias: nome histórico. Neutralidade, arbitragem e segurança marítima são propostas.",
    "source": "https://docs.google.com/document/d/1gaLDMrKPD1uZVwVyzzkDbR_fTTGjiuSzBlGPOrFJmPE/edit"
  },
  {
    "name": "Concílio da Lua / Conselho da Estrela",
    "status": "confirmado-pelo-autor",
    "description": "Uma instituição em versões históricas distintas. Aliases: Concílio da Estrela, Concílio das Estrelas (registro). S.A.M. documenta regulação do ingresso nas ilhas, regulação monetária continental, escritório no Palácio Resplandecente em Kirin. Cronologia precisa em aberto.",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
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
    "description": "Sinbad Saibó = Sinbad Syndriani, identidade confirmada; Lista de Personagens vincula-o à Mão de Midas e Syndria; S.A.M. o descreve como economista e membro do Concílio.",
    "source": "https://app.notion.com/p/425da6a3ee2b818d8a41de073ed1d2b6"
  },
  {
    "name": "Palácio Resplandecente",
    "status": "documentado",
    "description": "Em Kirin, banco controlador, escritório central do Conselho da Estrela, cunhagem de moedas e auditorias especiais de empresas e governos. Época de funcionamento conforme relatos mistos do S.A.M.; estado atual em revisão.",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  },
  {
    "name": "Meister",
    "status": "documentado",
    "description": "O S.A.M. atribui aos Meister materiais de ensino; o Conselho da Estrela considera seu plano escolar a educação formal de Mereen. Não presumir sede ou vigência atual.",
    "source": "https://app.notion.com/p/243da6a3ee2b8026821cd413e0a5a2c3"
  }
];
export const mereenProposedRegionFor=(id:string)=>MEREEN_PROPOSED_REGIONS.find(r=>r.placeIds.includes(id));

export const MEREEN_CYCLE03_DECISIONS = [
  "Sete subdivisões aprovadas como base territorial para aprofundamento.",
  "Confederação das Três Estrelas é o nome oficial de Kirin, Torin e Basin; Três Marias é denominação histórica documentada.",
  "Concílio da Lua e Concílio/Conselho da Estrela são versões históricas da mesma instituição; ordem e competências por época ainda abertas.",
  "Algumas casas nobres governam territórios, outras controlam atividades econômicas.",
  "Theodoro Magistrus é o filho assassinado que motivou Kanta → Kana.",
  "Sinbad Saibó e Sinbad Syndriani são a mesma pessoa.",
  "Muitas cidades foram destruídas ou abandonadas após a Tormenta; atribuições individuais são propostas.",
  "Criar novo mapa regional detalhado preservando contorno atual.",
  "Revisar nomes menos interessantes, preservando IDs e nomes históricos."
] as const;
export const MEREEN_IDENTITY_ALIASES = [{id:'theodoro-magistrus',name:'Theodoro Magistrus',aliases:['Theodoro','Teodoro'],event:'Assassinato que motivou Kanta → Kana',source:MEREEN_REVIEW_SOURCES.theodoro},{id:'sinbad-saibo',name:'Sinbad Saibó',aliases:['Sinbad Syndriani'],source:MEREEN_REVIEW_SOURCES.sinbad}] as const;
