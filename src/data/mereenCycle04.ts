// Ciclo 04 — 01/12/2026.
export const MEREEN_CYCLE04_DECISIONS=[
  "Distribuição de sobreviventes do ciclo 03 aprovada como base.",
  "Destruição combina catástrofes físicas/mágicas e abandono socioeconômico, variando por região.",
  "Ruínas combinam exploração de RPG com coerência histórica.",
  "Modelos de poder das doze casas aprovados como base; domínios exatos continuam em revisão.",
  "Reduzir a periodização a três grandes eras.",
  "Desenvolver mapas temático vetorial e artístico com funções diferentes.",
  "Oito alterações toponímicas aprovadas; IDs e aliases preservados, sem inventar eventos de renomeação."
] as const;
export const MEREEN_ERAS=[
  {
    "id": "pre-tormenta",
    "name": "Era do Corpus anterior à Tormenta",
    "description": "Ancestralidade Iakaré, formação de comunidades, ascensão das casas, sete cidades-estado e redes mercantis. As subfases anteriores permanecem como divisões de estudo."
  },
  {
    "id": "tormenta",
    "name": "Era da Tormenta",
    "description": "Ruptura cosmológica, deslocamentos entre planos, destruição física e mágica e quebra de abastecimento. Duração e sequência regional não fixadas."
  },
  {
    "id": "pos-tormenta",
    "name": "Reorganização (fase regional da Era da Tormenta)",
    "description": "Corpus fragmentado sob a Era da Tormenta ainda vigente, guerras, pragas, aparições do Vazio, abandono, escambo, sobrevivência e reocupação; instituições e rotas reconstruídas. Não confundir Corpus pós-evento com o plano Spiritus."
  }
];
export const MEREEN_APPROVED_RENAMES=[
  {
    "id": "mereen-porti",
    "oldName": "Porti",
    "newName": "Portel"
  },
  {
    "id": "mereen-pa-cima",
    "oldName": "Pa Cima",
    "newName": "Vigia Alta"
  },
  {
    "id": "mereen-pa-baixo",
    "oldName": "Pa Baixo",
    "newName": "Porta Baixa"
  },
  {
    "id": "mereen-panshaw",
    "oldName": "Panshaw",
    "newName": "Pansar"
  },
  {
    "id": "mereen-grestin",
    "oldName": "Grestin",
    "newName": "Gresta"
  },
  {
    "id": "mereen-bilierge",
    "oldName": "Bilierge",
    "newName": "Belierge"
  },
  {
    "id": "mereen-cidade-das-tribos",
    "oldName": "Cidade das Tribos",
    "newName": "Confluência de Évora"
  },
  {
    "id": "mereen-casa-velha-druida",
    "oldName": "Casa da velha druida",
    "newName": "Ermida das Raízes"
  }
];
export const MEREEN_REGIONAL_COLLAPSE=[
  {
    "regionId": "mereen-region-vermon",
    "cause": "Frio e colapso de abastecimento",
    "history": "Vermon mantém capacidade de abrigo e acervo; povoados periféricos perdem manutenção e abastecimento.",
    "exploration": "Eudora e Keipu: estábulos, depósitos e boticas; Elami e Semona: aldeias esvaziadas e antigas obras de drenagem.",
    "status": "desenvolvimento-editorial"
  },
  {
    "regionId": "mereen-region-montanha-vermelha",
    "cause": "Ruptura industrial e logística",
    "history": "Desabamentos e instabilidade mágica em áreas de extração; perda de postos e transporte. Syndria, Kana e Portel mantêm circulação; Lasos reocupada.",
    "exploration": "Baogum: oficinas; Vigia Alta e Porta Baixa: postos de inspeção e registros de cargas.",
    "status": "desenvolvimento-editorial"
  },
  {
    "regionId": "mereen-region-delphi",
    "cause": "Ruptura de passagens e dispersão institucional",
    "history": "Passagens tornam-se inseguras; instituições conservam acervos e atraem reocupação. Delphi e Onteori reocupadas, As'Mohan ativa.",
    "exploration": "Gresta: propriedades rurais; Belierge: mina de joias; Ziore: antigas áreas de extração; Pansar: anexo de Verona abandonado, sem inferir encerramento da Escola.",
    "status": "desenvolvimento-editorial"
  },
  {
    "regionId": "mereen-region-evora",
    "cause": "Fragmentação florestal e retração dos mercados",
    "history": "Pressão de criaturas, interrupção de manufaturas e retorno da vegetação; Bristol e Haran sustentam redes locais.",
    "exploration": "Aramoor, Azimar e Tokau: ferramentas e caminhos antigos. Confluência de Évora e Ermida das Raízes continuam referências, sem ocupação confirmada.",
    "status": "desenvolvimento-editorial"
  },
  {
    "regionId": "mereen-region-moth",
    "cause": "Mineração interrompida, escassez e abandono",
    "history": "Risco geológico e mágico somado à falta de crédito, água e transporte; Naseth ativa, Elasim e Parsir reocupadas. Não afirmar erupção de Moth sem evidência.",
    "exploration": "Marrakati, Lamorra e Kotor: minas; Tuscam: pilar místico; Borsat: estruturas de criação.",
    "status": "desenvolvimento-editorial"
  },
  {
    "regionId": "mereen-region-papatuk",
    "cause": "Deslocamento e perda de autonomia local",
    "history": "Papatuk ativa, Taipó abandonada. S.A.M. registra incursões contra os Papatuks, sem provar que toda perda decorreu delas.",
    "exploration": "Taipó: vestígios de ocupação; respeitar comunidades descendentes dos Iakaré.",
    "status": "desenvolvimento-editorial"
  },
  {
    "regionId": "mereen-region-tres-marias",
    "cause": "Continuidade insular e ruptura de mercados",
    "history": "Kirin, Torin e Basin ativas; especializações e atividades financeiras favorecem resiliência, sem imunidade.",
    "exploration": "Armazéns e registros de navegação; disputas por dívidas, abastecimento e acesso.",
    "status": "desenvolvimento-editorial"
  }
];
export const MEREEN_RUIN_PROFILES=[
  {
    "id": "mereen-eudora",
    "remains": "estábulos e depósitos de forragem",
    "cause": "colapso de abastecimento e exposição ao frio",
    "interest": "registros de criação",
    "risk": "frio e estrutura instável",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-keipu",
    "remains": "boticas, depósitos e passagens alagadas",
    "cause": "catástrofe ambiental e abandono",
    "interest": "frascos e inventários",
    "risk": "alagamento e gelo",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-elami",
    "remains": "moradias e abrigos de inverno",
    "cause": "isolamento",
    "interest": "inventário de migração",
    "risk": "frio e acesso sazonal",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-semona",
    "remains": "palafitas e drenagem",
    "cause": "perda de manutenção hidráulica",
    "interest": "documentação de obras",
    "risk": "inundação",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-baogum",
    "remains": "alojamentos e oficinas",
    "cause": "ruptura logística e instabilidade",
    "interest": "ferramentas e selos",
    "risk": "estruturas frágeis",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-pa-cima",
    "remains": "posto de vigia",
    "cause": "perda de suprimento",
    "interest": "registros de vigilância",
    "risk": "queda de estruturas",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-pa-baixo",
    "remains": "posto de passagem",
    "cause": "interrupção de rotas",
    "interest": "registros de carga",
    "risk": "acesso bloqueado",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-grestin",
    "remains": "fazendas e depósitos",
    "cause": "abandono e danos físicos",
    "interest": "ferramentas rurais",
    "risk": "edificações frágeis",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-bilierge",
    "remains": "mina de joias e oficinas",
    "cause": "desabamento e perda de mercado",
    "interest": "documentação mineral",
    "risk": "galerias instáveis",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-ziore",
    "remains": "povoado e áreas de extração",
    "cause": "perda de circulação",
    "interest": "vestígios de ofícios",
    "risk": "isolamento",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-panshaw",
    "remains": "dependências acadêmicas",
    "cause": "dispersão institucional",
    "interest": "anotações e inventários",
    "risk": "deterioração",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-aramoor",
    "remains": "moradias e depósitos rurais",
    "cause": "retração comercial",
    "interest": "registros de ocupação",
    "risk": "fauna e isolamento",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-azimar",
    "remains": "casas e reservatórios",
    "cause": "escassez",
    "interest": "vestígios de abastecimento",
    "risk": "calor e falta de água",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-tokau",
    "remains": "assentamento florestal",
    "cause": "perda de circulação",
    "interest": "ferramentas e caminhos",
    "risk": "vegetação e umidade",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-marrakati",
    "remains": "mina e instalações de apoio",
    "cause": "instabilidade de extração",
    "interest": "registros mineiros",
    "risk": "desabamento",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-lamorra",
    "remains": "mina e alojamentos",
    "cause": "ruptura financeira e física",
    "interest": "contratos e ferramentas",
    "risk": "galerias instáveis",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-kotor",
    "remains": "mina subterrânea",
    "cause": "desabamento e abandono",
    "interest": "vestígios de extração",
    "risk": "escuridão e instabilidade",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-tuscam",
    "remains": "povoado e pilar místico",
    "cause": "ruptura de circulação e fenômenos não esclarecidos",
    "interest": "vestígios do pilar",
    "risk": "fenômeno mágico a definir",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-borsat",
    "remains": "currais e estruturas de criação",
    "cause": "perda de rebanhos e abastecimento",
    "interest": "registros de produção",
    "risk": "escassez de água",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  },
  {
    "id": "mereen-taipo",
    "remains": "campos e assentamento",
    "cause": "deslocamento populacional",
    "interest": "vestígios de habitação",
    "risk": "respeito às comunidades Papatuk",
    "status": "desenvolvimento-editorial",
    "access": "Não presumir ocupantes, espólios ou criaturas específicos."
  }
];
export const mereenRuinById=new Map(MEREEN_RUIN_PROFILES.map(r=>[r.id,r]));
export const mereenRenameById=new Map(MEREEN_APPROVED_RENAMES.map(r=>[r.id,r]));
export const mereenCollapseByRegion=new Map(MEREEN_REGIONAL_COLLAPSE.map(r=>[r.regionId,r]));
