export interface AtlasMapZone {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  macrorregionId: string;
  macrorregionTitle: string;
  kind: 'macrorregiao' | 'dialeto' | 'especial';
  languageRoot: string | null;
  dialects: string[];
  circuitLabel: string;
  color: string;
  glow: string;
  culturalParallels: string;
  territorio: string;
  organizacaoSocial: string;
  vidaCotidiana: string;
  saberes: string[];
  lugaresContatos: string;
  notaDelimitacao: string;
  polygon: string;
  pin: { x: number; y: number };
  isMacrorregionBadge?: boolean;
}

export interface LanguageTooltipInfo {
  name: string;
  kind: 'tronco' | 'dialeto';
  root: string;
  code: string;
  regionName: string;
  wherePresent: string;
  usability: string;
  trades: string;
  parallels: string;
  caveat: string;
  mapZoneId: string;
  accentColor: string;
}

export const ATLAS_MAP_WIDTH = 1672;
export const ATLAS_MAP_HEIGHT = 941;
export const ATLAS_MAP_IMAGE_URL =
  '/assets/aistudio/a_detailed_vintage_fantasy_atlas_map_illustration_b071a7df.png';

export const ATLAS_LANGUAGE_FAMILIES: { root: string; code: string; dialects: string[] }[] = [
  { root: 'Tantumá', code: '6', dialects: ['Aztanak', 'Tupaguá', 'Mayantun', 'Anaské'] },
  { root: 'Uhzdin', code: '2', dialects: ['Voslank', 'Manzhufã', 'Han Gul', 'Ylavik'] },
  { root: 'Eilen', code: '3', dialects: ['Piogriessini', 'Battan', 'Semoari', 'Valius'] },
  { root: "Ma'isha", code: '7', dialects: ['Meemiri', 'Ofoês', 'Igbalim', 'Bagi'] },
  { root: 'Kamarin', code: '5', dialects: ['Rakai', 'Mairake', 'Huo-ni'] },
  { root: 'Botokata', code: '8', dialects: ['Tokamey', 'Bomatan', 'Akobo'] },
  { root: 'Dongalin', code: '9', dialects: ['Kahakaka', 'Ogoron'] },
];

export const ATLAS_CIRCUIT_NOTES = [
  {
    name: 'Circuito Dourado (Oeste & Sul Austral)',
    color: '#fbbf24',
    scope: 'Tantumá (6), Tobokata (8) e borda austral de Zimun (10)',
  },
  {
    name: 'Circuito Salmão / Vermelho',
    color: '#fb7185',
    scope: "Mereen (3), Ari-Ka-Uè (4), Ma'isha (7) e borda de Abudonga (9)",
  },
  {
    name: 'Circuito Verde',
    color: '#34d399',
    scope: "Ailaor (1), Kuzde (2) e Ra'Kama / Mei-Huon (5)",
  },
  {
    name: 'Nota Cartográfica',
    color: '#94a3b8',
    scope: 'As quatro cores do mapa indicam circuitos geoculturais e comerciais de contato — não soberanias nem alianças políticas obrigatórias.',
  },
];

export const ATLAS_ZONES: AtlasMapZone[] = [
  // =========================================================================
  // 1 — AILAOR (Situação Linguística Especial)
  // =========================================================================
  {
    id: '1',
    code: '1',
    name: 'Ailaor',
    subtitle: 'Terras de Laores · Extremo Norte Ártico',
    macrorregionId: '1',
    macrorregionTitle: 'Ailaor · Terras de Laores',
    kind: 'especial',
    languageRoot: 'Uhzdin',
    dialects: ['Ylavik'],
    circuitLabel: 'Circuito Ártico · Contato Sazonal com Orieth (2.1)',
    color: '#38bdf8',
    glow: 'rgba(56,189,248,0.55)',
    culturalParallels: 'Comunidades árticas e subárticas de tundra, fiordes e costas frias.',
    territorio:
      'Faixa setentrional extrema de tundras geladas, fiordes e costas frias ao norte de Kuzde e Mereen.',
    organizacaoSocial:
      'Redes familiares, grupos de deslocamento sazonal e assentamentos costeiros adaptados ao frio extremo.',
    vidaCotidiana:
      'Deslocamento sazonal, caça e pesca marítima, trabalho com peles e materiais térmicos e trocas esporádicas no verão boreal com povos de Orieth.',
    saberes: ['Pesca marítima ártica', 'Materiais térmicos', 'Navegação em gelo e fiordes', 'Caça sazonal'],
    lugaresContatos: '1 · Ailaor; contato sazonal com comunidades Ylavik do norte de Orieth (2.1).',
    notaDelimitacao:
      'Os Falares dos Laores permanecem caso linguístico especial fora dos 24 dialetos oficiais: compartilham raiz afim a Ylavik de Kuzde, não são um quinto dialeto Uhzdin cadastrado.',
    polygon: '345,0 1125,0 1090,60 950,75 825,100 680,102 555,82 405,65',
    pin: { x: 728, y: 52 },
    isMacrorregionBadge: true,
  },

  // =========================================================================
  // 2 — KUZDE (Tronco Uhzdin)
  // =========================================================================
  {
    id: '2',
    code: '2',
    name: 'Kuzde',
    subtitle: 'Orieth, Iseon e Choson · Tronco Uhzdin',
    macrorregionId: '2',
    macrorregionTitle: 'Kuzde · Orieth, Iseon e Choson',
    kind: 'macrorregiao',
    languageRoot: 'Uhzdin',
    dialects: ['Voslank', 'Manzhufã', 'Han Gul', 'Ylavik'],
    circuitLabel: 'Circuito Verde · Contato com Ailaor (1), Mereen (3) e Mei-Huon (5.2)',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.55)',
    culturalParallels: 'Matrizes germânicas, eslavas, báltico-escandinavas, mongólicas, túrquicas e coreanas.',
    territorio:
      'Grande massa continental setentrional reunindo taigas, lagos, grandes rios, cidades alpinas e principados agrícolas em Orieth (2.1), as estepes caravaneiras de Iseon (2.2) e a península de Choson (2.3). Os Montes Kuzdine separam ambientes sem interromper as rotas.',
    organizacaoSocial:
      'Principados urbanos, confederações de estepe, cidades fortificadas e instituições peninsulares preservam autonomias próprias sem um governo único.',
    vidaCotidiana:
      'Agricultura fluvial, ferraria, carpintaria de fortalezas, criação de montarias nas estepes, logística de caravanas e comércio costeiro oriental.',
    saberes: ['Metalurgia e ferraria', 'Logística de caravanas', 'Carpintaria de fortalezas', 'Navegação de águas frias'],
    lugaresContatos: '2.1 Orieth · 2.2 Iseon · 2.3 Choson; rotas para Ailaor (1), Mereen (3) e Mei-Huon (5.2).',
    notaDelimitacao:
      'Os quatro dialetos de Uhzdin (Voslank, Manzhufã, Han Gul e Ylavik) indicam circuitos linguísticos de familiaridade e não correspondem a um império único.',
    polygon: '790,95 1105,68 1285,80 1445,178 1420,255 1265,305 1065,302 820,220',
    pin: { x: 1212, y: 112 },
    isMacrorregionBadge: true,
  },
  {
    id: '2.1',
    code: '2.1',
    name: 'Orieth',
    subtitle: 'Oeste e Centro Continental de Kuzde · Ylavik & Voslank',
    macrorregionId: '2',
    macrorregionTitle: 'Kuzde · Orieth, Iseon e Choson',
    kind: 'dialeto',
    languageRoot: 'Uhzdin',
    dialects: ['Ylavik', 'Voslank'],
    circuitLabel: 'Circuito Verde · Rio Volga-Kuz & Ost-Orien',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.55)',
    culturalParallels: 'Ylavik (germânicas/alpinas, bálticas, finlandesas, escandinavas) e Voslank (eslavas russas, polonesas, ucranianas e bielorrussas).',
    territorio:
      'A metade oeste e centro-leste de Orieth combina zonas germânico-alpinas de lagos e costas frias ao norte (Ylavik) com bacias fluviais, campos agrícolas e fortalezas continentais ao centro-leste (Voslank).',
    organizacaoSocial:
      'Principados urbanos, comunidades lacustres, feudos agrários e cidades fortificadas convivem sem autoridade central única para Orieth.',
    vidaCotidiana:
      'Metalurgia de precisão, mercados urbanos, plantio e transporte pelos rios, carpintaria de fortalezas e tecnologias adaptadas ao frio.',
    saberes: ['Metalurgia de precisão', 'Agricultura fluvial', 'Fortificações e madeira', 'Ferramentas de inverno'],
    lugaresContatos: '2.1 · Orieth; Rio Volga-Kuz; Ost-Orien; contato com Ailaor (1) e norte de Mereen (3).',
    notaDelimitacao:
      'Voslank e Ylavik não são nacionalidades únicas; pessoas de vários reinos, feudos e principados podem falá-los.',
    polygon: '792,150 935,95 1105,70 1192,102 1152,248 1062,300 928,282 815,212',
    pin: { x: 1048, y: 202 },
  },
  {
    id: '2.2',
    code: '2.2',
    name: 'Iseon',
    subtitle: 'Estepes Orientais de Kuzde · Manzhufã',
    macrorregionId: '2',
    macrorregionTitle: 'Kuzde · Orieth, Iseon e Choson',
    kind: 'dialeto',
    languageRoot: 'Uhzdin',
    dialects: ['Manzhufã'],
    circuitLabel: 'Circuito Verde · Karak-Iseon & Corredor Verde',
    color: '#c084fc',
    glow: 'rgba(192,132,252,0.55)',
    culturalParallels: 'Matrizes mongólicas, túrquicas, cazaques, siberianas, manchus e tungúsicas.',
    territorio:
      'A leste dos Montes Kuzdine, vastas estepes, pastagens e planaltos são cortados por itinerários caravaneiros ligando Kuzde às terras orientais.',
    organizacaoSocial:
      'Confederações das estepes, comunidades pastoris e cidades de entreposto articuladas por rotas comerciais, sem pressupor império único.',
    vidaCotidiana:
      'Manejo de montarias e rebanhos, selaria e trabalho em couro, orientação nas estepes e grandes feiras em centros de passagem.',
    saberes: ['Criação de montarias', 'Selaria e couro', 'Logística de caravanas', 'Comércio de lã'],
    lugaresContatos: '2.2 · Iseon; Karak-Iseon; Corredor Verde; proximidade com Choson (2.3) e Ra’Kama (5.1).',
    notaDelimitacao:
      'A predominância das rotas móveis caravaneiras não elimina cidades de entreposto e sociedades sedentárias.',
    polygon: '1192,102 1285,84 1365,138 1362,202 1262,245 1160,248',
    pin: { x: 1268, y: 168 },
  },
  {
    id: '2.3',
    code: '2.3',
    name: 'Choson',
    subtitle: 'Península da Borda Oriental · Han Gul',
    macrorregionId: '2',
    macrorregionTitle: 'Kuzde · Orieth, Iseon e Choson',
    kind: 'dialeto',
    languageRoot: 'Uhzdin',
    dialects: ['Han Gul'],
    circuitLabel: 'Circuito Verde · Fronteira Cultural com Mei-Huon (5.2)',
    color: '#818cf8',
    glow: 'rgba(129,140,248,0.55)',
    culturalParallels: 'Matriz coreana.',
    territorio:
      'Península oriental de Iseon situada entre a costa de Kuzde e o norte de Mei-Huon, reunindo influências de estepes, portos e vales orientais.',
    organizacaoSocial:
      'Comunidades peninsulares, centros comerciais e instituições locais numa fronteira cultural de soberania não fixada.',
    vidaCotidiana:
      'Comércio costeiro, intercâmbio de técnicas de oficina, estudos intelectuais e negociações frequentes entre portos vizinhos.',
    saberes: ['Comércio costeiro', 'Intercâmbio intelectual', 'Diplomacia portuária', 'Técnicas de oficina'],
    lugaresContatos: '2.3 · Choson; contato intenso com Huo-ni em Mei-Huon (5.2) e Manzhufã (2.2).',
    notaDelimitacao:
      'Han Gul pertence ao tronco linguístico Uhzdin, mesmo estando na borda cultural de Kamarin (Mei-Huon).',
    polygon: '1262,245 1362,175 1448,185 1435,248 1368,288 1272,302',
    pin: { x: 1345, y: 218 },
  },

  // =========================================================================
  // 3 — MEREEN (Tronco Eilen)
  // =========================================================================
  {
    id: '3',
    code: '3',
    name: 'Mereen',
    subtitle: 'Os Miríados · Mar Interior & Tronco Eilen',
    macrorregionId: '3',
    macrorregionTitle: 'Mereen · Os Miríados',
    kind: 'macrorregiao',
    languageRoot: 'Eilen',
    dialects: ['Piogriessini', 'Battan', 'Semoari', 'Valius'],
    circuitLabel: 'Circuito Salmão · Portos do Mar Interior & Imprensa de Kana',
    color: '#fb7185',
    glow: 'rgba(251,113,133,0.55)',
    culturalParallels: 'Matrizes ibéricas, lusófonas, itálicas, atlânticas, célticas, helênicas, balcânicas, amazigh e púnico-mediterrâneas.',
    territorio:
      'Costas e arquipélagos em anel ao redor do Mar Interior, reunindo os portos ocidentais (3.1), o norte atlântico (3.2), o centro itálico (3.3), o oriente helênico (3.4) e a costa sul (3.5).',
    organizacaoSocial:
      'Mosaico de poderes autônomos: portos, feudos, reinos e repúblicas mercantis. Kana destaca-se como polo de imprensa e comércio, não como capital universal.',
    vidaCotidiana:
      'Navegação mercantil, cartografia, imprensa e papelaria, construção naval, escolas filosóficas, direito, vidro, tinturas e circulação entre portos.',
    saberes: ['Cartografia e pilotagem', 'Imprensa e papelaria', 'Direito e filosofia', 'Construção naval e têxteis'],
    lugaresContatos: '3.1 a 3.5 · Kana; circulação por todo o Mar Interior e contatos com Ma’isha (7) e Kuzde (2).',
    notaDelimitacao:
      'O movimento do mar e dos impressos cria familiaridade em Mereen sem uniformizar culturas nem impor uma língua materna única.',
    polygon: '332,315 410,185 575,165 735,178 810,278 785,445 675,535 505,548 375,470',
    pin: { x: 715, y: 276 },
    isMacrorregionBadge: true,
  },
  {
    id: '3.1',
    code: '3.1',
    name: 'Ocidente Ibérico e Lusófono',
    subtitle: 'Portos Ocidentais de Mereen · Piogriessini',
    macrorregionId: '3',
    macrorregionTitle: 'Mereen · Os Miríados',
    kind: 'dialeto',
    languageRoot: 'Eilen',
    dialects: ['Piogriessini'],
    circuitLabel: 'Circuito Salmão · Portos Atlânticos & Kana',
    color: '#fb7185',
    glow: 'rgba(251,113,133,0.55)',
    culturalParallels: 'Portugueses, espanhóis e repertórios cotidianos lusófonos brasileiros (além do eixo romano-itálico com 3.3).',
    territorio:
      'Portos e promontórios ocidentais do arco de Mereen voltados tanto ao Mar Interior quanto ao oceano em direção a Tantumá.',
    organizacaoSocial:
      'Reinos marítimos e cidades portuárias autônomas integradas ao comércio do Mar Interior.',
    vidaCotidiana:
      'Navegação de mar alto e cabotagem, cartografia, pilotagem, conservas portuárias e intensa correspondência mercantil.',
    saberes: ['Construção naval', 'Pilotagem oceânica', 'Cartografia', 'Culinária portuária e conservas'],
    lugaresContatos: '3.1 · Ocidente Ibérico-Lusófono; eixo com 3.3 Centro Itálico e Kana.',
    notaDelimitacao:
      'Embora Piogriessini circule amplamente no comércio e nos impressos, não é língua materna obrigatória de todo Mereen.',
    polygon: '328,312 422,315 445,428 388,442 325,382',
    pin: { x: 376, y: 372 },
  },
  {
    id: '3.2',
    code: '3.2',
    name: 'Norte Atlântico e Celta',
    subtitle: 'Costa e Arquipélagos Atlânticos · Battan',
    macrorregionId: '3',
    macrorregionTitle: 'Mereen · Os Miríados',
    kind: 'dialeto',
    languageRoot: 'Eilen',
    dialects: ['Battan'],
    circuitLabel: 'Circuito Salmão · Arquipélagos do Noroeste',
    color: '#60a5fa',
    glow: 'rgba(96,165,250,0.55)',
    culturalParallels: 'Matrizes inglesa, irlandesa, escocesa, francesa e britônica.',
    territorio:
      'Costas e arquipélagos do norte de Mereen combinando ilhas recortadas, estuários, colinas verdes e portos pesqueiros e mercantis.',
    organizacaoSocial:
      'Reinos costeiros, comunidades insulares, famílias rurais e centros portuários, sem monarquia comum para toda a região.',
    vidaCotidiana:
      'Navegação de mar aberto, reparo e carpintaria de embarcações, produção têxtil, tradição oral e centros de escribas que ligam ilhas ao litoral.',
    saberes: ['Carpintaria naval', 'Têxteis', 'Navegação atlântica', 'Formação de escribas e tradição oral'],
    lugaresContatos: '3.2 · Norte Atlântico e Celta; contatos com Piogriessini e com Orieth (2.1).',
    notaDelimitacao:
      'A diversidade dos arquipélagos de Battan não se reduz a uma única cultura céltica.',
    polygon: '345,295 385,205 545,165 715,175 685,248 565,258 445,302',
    pin: { x: 478, y: 242 },
  },
  {
    id: '3.3',
    code: '3.3',
    name: 'Centro Itálico',
    subtitle: 'Repúblicas e Cidades Mercantis · Piogriessini & Kana',
    macrorregionId: '3',
    macrorregionTitle: 'Mereen · Os Miríados',
    kind: 'dialeto',
    languageRoot: 'Eilen',
    dialects: ['Piogriessini'],
    circuitLabel: 'Circuito Salmão · Polo de Imprensa & Finanças (Kana)',
    color: '#f472b6',
    glow: 'rgba(244,114,182,0.55)',
    culturalParallels: 'Matrizes romanas e italianas em articulação mercantil com o eixo ibérico-lusófono (3.1).',
    territorio:
      'Cidades monumentais, repúblicas mercantis e oficinas especializadas na margem central do Mar Interior.',
    organizacaoSocial:
      'Repúblicas mercantis e famílias comerciais autônomas; Kana destaca-se como polo de imprensa e comunicação, não soberano de Mereen.',
    vidaCotidiana:
      'Ofícios especializados, contabilidade, finanças, arquitetura urbana, papelaria, joalheria e oficinas tipográficas.',
    saberes: ['Finanças e contabilidade', 'Imprensa e papelaria', 'Arquitetura', 'Joalheria e ofícios'],
    lugaresContatos: '3.3 · Centro Itálico; Kana; conexão direta com 3.1 e norte de Kuzde (2).',
    notaDelimitacao:
      'Kana é polo de comunicação e comércio, sem exercer soberania política sobre todo Mereen.',
    polygon: '568,355 688,268 712,368 682,452 572,458',
    pin: { x: 642, y: 392 },
  },
  {
    id: '3.4',
    code: '3.4',
    name: 'Oriente Helênico e Balcânico',
    subtitle: 'Mar Interior Oriental · Valius',
    macrorregionId: '3',
    macrorregionTitle: 'Mereen · Os Miríados',
    kind: 'dialeto',
    languageRoot: 'Eilen',
    dialects: ['Valius'],
    circuitLabel: 'Circuito Salmão · Escolas, Tratados & Portos Orientais',
    color: '#38bdf8',
    glow: 'rgba(56,189,248,0.55)',
    culturalParallels: 'Matrizes grega, egeia e balcânica.',
    territorio:
      'Enseadas, penínsulas e passagens insulares no leste de Mereen, próximas às portas das rotas continentais e a Bag’Batè.',
    organizacaoSocial:
      'Cidades marítimas, centros de ensino e comunidades mercantis com variadas formas de governo, não uma única república erudita.',
    vidaCotidiana:
      'Comércio entre ilhas, formação filosófica e jurídica, mediação diplomática, projeto de infraestrutura portuária e escritórios de tratados.',
    saberes: ['Direito e tratados', 'Ensino filosófico', 'Alquimia escrita e diplomacia', 'Infraestrutura portuária'],
    lugaresContatos: '3.4 · Oriente Helênico e Balcânico; registro escrito de prestígio em tratados e escolas.',
    notaDelimitacao:
      'Seu prestígio escrito não significa que todos os estudiosos ou todos os livros do mundo usem Valius.',
    polygon: '695,280 798,245 815,372 775,458 688,448',
    pin: { x: 744, y: 376 },
  },
  {
    id: '3.5',
    code: '3.5',
    name: 'Bacia Mediterrânea Sul',
    subtitle: 'Costa Meridional do Mar Interior · Semoari',
    macrorregionId: '3',
    macrorregionTitle: 'Mereen · Os Miríados',
    kind: 'dialeto',
    languageRoot: 'Eilen',
    dialects: ['Semoari'],
    circuitLabel: 'Circuito Salmão · Cabotagem com Ma’isha (7.1 / 7.2)',
    color: '#fb923c',
    glow: 'rgba(251,146,60,0.55)',
    culturalParallels: 'Povos amazigh/berberes, fenícios, cartagineses e egípcios litorâneos.',
    territorio:
      'Costa meridional do Mar Interior reunindo cidades de enseada e comunidades de regiões secas próximas às rotas norte de Ma’isha.',
    organizacaoSocial:
      'Cidades portuárias, comunidades costeiras e poderes locais voltados à cabotagem e aos mercados de travessia.',
    vidaCotidiana:
      'Transporte entre portos, tingimento e produção de tecidos, cerâmica, vidro e cultivo e conservação adaptados ao clima seco.',
    saberes: ['Cabotagem', 'Tinturas e tecidos', 'Vidro e cerâmica', 'Conservação em clima seco'],
    lugaresContatos: '3.5 · Bacia Mediterrânea Sul; contatos frequentes com Ofoês (7.1) e Bagi (7.2).',
    notaDelimitacao:
      'A referência ao Egito litorâneo não estabelece um rio contínuo cruzando o mar até Bag’Batè.',
    polygon: '385,438 518,438 665,455 678,535 515,552 402,495',
    pin: { x: 575, y: 486 },
  },

  // =========================================================================
  // 4 — ARI-KA-UÈ (Situação Linguística Especial)
  // =========================================================================
  {
    id: '4',
    code: '4',
    name: 'Ari-Ka-Uè',
    subtitle: 'Ilha Primordial · Povo Iakaré (Isolado)',
    macrorregionId: '4',
    macrorregionTitle: 'Ari-Ka-Uè · Ilha Primordial',
    kind: 'especial',
    languageRoot: null,
    dialects: [],
    circuitLabel: 'Isolamento Autônomo no Centro do Mar Interior',
    color: '#10b981',
    glow: 'rgba(16,185,129,0.6)',
    culturalParallels: 'Comunidade isolada de selva antiga (proximidade espiritual/cultural com matrizes Tupaguá, sem identidade linguística).',
    territorio:
      'Ilha central protegida no interior do mar de Mereen, coberta por selva antiga, ruínas ancestrais e alta concentração de Ânima.',
    organizacaoSocial:
      'O povo Iakaré vive em isolamento e autonomia próprios, sem integrar o comércio comum nem as soberanias do Mar Interior.',
    vidaCotidiana:
      'Manejo vegetal e ecológico profundo, transmissão oral de narrativas e práticas de memória junto às ruínas antigas da ilha.',
    saberes: ['Manejo vegetal ancestral', 'Ecologia da Ânima', 'Preservação de memória e ruínas'],
    lugaresContatos: '4 · Ilha Primordial; vínculo cultural distante com Tupaguá (6.4), mas sem contato livre.',
    notaDelimitacao:
      'A Língua Originária da humanidade perdeu-se há milênios e não é falada pelos Iakaré. Sua Língua Contemporânea Iakaré evoluiu de forma independente (fora dos 24 dialetos).',
    polygon: '468,340 518,278 588,285 596,385 535,415 468,392',
    pin: { x: 535, y: 344 },
    isMacrorregionBadge: true,
  },

  // =========================================================================
  // 5 — RA'KAMA E MEI-HUON (Tronco Kamarin)
  // =========================================================================
  {
    id: '5',
    code: '5',
    name: "Ra'Kama e Mei-Huon",
    subtitle: 'Oriente Continental e Marítimo · Tronco Kamarin',
    macrorregionId: '5',
    macrorregionTitle: "Ra'Kama e Mei-Huon",
    kind: 'macrorregiao',
    languageRoot: 'Kamarin',
    dialects: ['Rakai', 'Mairake', 'Huo-ni'],
    circuitLabel: 'Circuito Verde · Cordilheira de Kama, Vales de Monção e Arco Insular',
    color: '#2dd4bf',
    glow: 'rgba(45,212,191,0.55)',
    culturalParallels: 'Matrizes indianas, dravídicas, himalaias, do Sudeste Asiático, sínicas e japonesas.',
    territorio:
      'Grande conjunto oriental abaixo dos Montes Kuzdine conectando os vales irrigados e montanhas de Ra’Kama (5.1) ao litoral, estuários e arquipélagos de Mei-Huon (5.2).',
    organizacaoSocial:
      'Reinos agrícolas e urbanos, comunidades montanhesas, sociedades portuárias insulares e grandes centros manufatureiros sem autoridade única.',
    vidaCotidiana:
      'Irrigação, arrozais, rotas de especiarias, medicina tradicional, papel e escrita, cerâmica fina, obras hidráulicas e construção naval.',
    saberes: ['Obras hidráulicas e irrigação', 'Papel e escrita', 'Medicina e especiarias', 'Cerâmica e construção naval'],
    lugaresContatos: '5.1 Ra’Kama · 5.2 Mei-Huon · Cordilheira de Kama · Corredor Verde; contatos com Choson (2.3) e Tobokata (8).',
    notaDelimitacao:
      'Os três dialetos de Kamarin (Rakai, Mairake e Huo-ni) cobrem ambientes muito distintos sem unificar culturas locais.',
    polygon: '930,308 1150,295 1300,308 1458,242 1468,378 1435,468 1285,405 1135,405 948,390',
    pin: { x: 1328, y: 346 },
    isMacrorregionBadge: true,
  },
  {
    id: '5.1',
    code: '5.1',
    name: "Ra'Kama",
    subtitle: 'Península Continental, Cordilheira e Monções · Rakai & Mairake',
    macrorregionId: '5',
    macrorregionTitle: "Ra'Kama e Mei-Huon",
    kind: 'dialeto',
    languageRoot: 'Kamarin',
    dialects: ['Rakai', 'Mairake'],
    circuitLabel: 'Circuito Verde · Cordilheira de Kama, Kama-Puri & Corredor Verde',
    color: '#2dd4bf',
    glow: 'rgba(45,212,191,0.55)',
    culturalParallels: 'Norte da Índia, Bangladesh, Nepal, Tibete/himalaias, matrizes dravídicas (Rakai); Myanmar, Tailândia, Laos, Camboja e Vietnã nos vales de monção (Mairake).',
    territorio:
      'Planícies fluviais férteis, vales da Cordilheira de Kama, planaltos meridionais e deltas dos Vales das Monções.',
    organizacaoSocial:
      'Reinos agrícolas e urbanos, comunidades dos vales de montanha e centros mercantis meridionais com autoridades autônomas.',
    vidaCotidiana:
      'Irrigação, cultivo de arroz nos deltas, medicina tradicional, tecelagem, lapidação, arquitetura contra cheias e comércio de especiarias.',
    saberes: ['Irrigação e arroz de várzea', 'Medicina tradicional', 'Lapidação e pedra', 'Especiarias e têxteis'],
    lugaresContatos: '5.1 · Ra’Kama; Cordilheira de Kama; Kama-Puri; Corredor Verde; Mairake liga a 5.2 e Tobokata (8).',
    notaDelimitacao:
      'O norte indo-gangético e o sul dravídico continuam distintos dentro de Rakai; Mairake é dialeto de transição, não cultura única.',
    polygon: '930,312 1150,302 1295,312 1295,405 1135,405 955,390',
    pin: { x: 1162, y: 356 },
  },
  {
    id: '5.2',
    code: '5.2',
    name: 'Mei-Huon',
    subtitle: 'Litoral Oriental e Arquipélagos · Huo-ni & Mairake',
    macrorregionId: '5',
    macrorregionTitle: "Ra'Kama e Mei-Huon",
    kind: 'dialeto',
    languageRoot: 'Kamarin',
    dialects: ['Huo-ni', 'Mairake'],
    circuitLabel: 'Circuito Verde · Porto Mei-Huon & Navegação Insular',
    color: '#14b8a6',
    glow: 'rgba(20,184,166,0.55)',
    culturalParallels: 'Tradições chinesas regionais, japonesas e taiwanesas (Huo-ni); Filipinas, Malásia e Indonésia nos arquipélagos meridionais (Mairake).',
    territorio:
      'Dos grandes vales agrícolas do litoral continental aos arcos insulares orientais e meridionais de Mei-Huon.',
    organizacaoSocial:
      'Sociedades agrícolas de vales, centros artesanais portuários e comunidades insulares com graus variados de abertura comercial.',
    vidaCotidiana:
      'Papel, escrita, cerâmica fina, canais e barragens nos vales; madeira refinada, ferragens, embarcações, fibras e especiarias nos arquipélagos.',
    saberes: ['Papel e escrita', 'Cerâmica fina e manufaturas', 'Obras hidráulicas', 'Construção naval e ferragens'],
    lugaresContatos: '5.2 · Mei-Huon; Porto Mei-Huon; fronteira com Choson (2.3) e rotas para Tobokata (8).',
    notaDelimitacao:
      'O circuito Huo-ni não exige que culturas sínicas e japonesas compartilhem a mesma história ou gramática.',
    polygon: '1295,312 1395,260 1458,242 1465,378 1438,468 1345,442 1300,385',
    pin: { x: 1400, y: 368 },
  },

  // =========================================================================
  // 6 — TANTUMÁ (Tronco Tantumá · Quatro Ilhas Elementais)
  // =========================================================================
  {
    id: '6',
    code: '6',
    name: 'Tantumá',
    subtitle: 'Quatro Ilhas Elementais · Confederação Marítima Ocidental',
    macrorregionId: '6',
    macrorregionTitle: 'Tantumá · Quatro Ilhas Elementais',
    kind: 'macrorregiao',
    languageRoot: 'Tantumá',
    dialects: ['Mayantun', 'Anaské', 'Aztanak', 'Tupaguá'],
    circuitLabel: 'Circuito Dourado · Confederação Marítima Ocidental',
    color: '#34d399',
    glow: 'rgba(52,211,153,0.55)',
    culturalParallels: 'Matrizes indígenas das Américas (mesoamericanas, andinas, amazônicas e norte-ameríndias).',
    territorio:
      'Arquipélago ocidental composto por quatro ilhas independentes: montanhas agrícolas ao norte (6.1), planícies ventosas a leste (6.2), planaltos vulcânicos ao sul (6.3) e rios florestais a oeste (6.4).',
    organizacaoSocial:
      'Confederação marítima que articula as quatro soberanias sem convertê-las numa nação uniforme.',
    vidaCotidiana:
      'Travessias entre as ilhas fazem circular técnicas de engenharia em pedra, navegação fluvial, mensageria de pradaria, cerâmica e metalurgia.',
    saberes: ['Terraços e engenharia em pedra', 'Botânica e navegação fluvial', 'Obsidiana e pigmentos', 'Orientação e mensageria'],
    lugaresContatos: '6.1 Mayantun · 6.2 Anaské · 6.3 Aztanak · 6.4 Tupaguá.',
    notaDelimitacao:
      'As associações elementais (Terra, Ar, Fogo, Água) exprimem relação histórica com a paisagem e ofícios, não determinação psicológica nem religião obrigatória.',
    polygon: '42,415 152,320 278,348 332,462 278,585 205,642 85,555 44,475',
    pin: { x: 201, y: 452 },
    isMacrorregionBadge: true,
  },
  {
    id: '6.1',
    code: '6.1',
    name: 'Mayantun',
    subtitle: 'Ilha Norte · Terra · Cordilheiras e Terraços',
    macrorregionId: '6',
    macrorregionTitle: 'Tantumá · Quatro Ilhas Elementais',
    kind: 'dialeto',
    languageRoot: 'Tantumá',
    dialects: ['Mayantun'],
    circuitLabel: 'Circuito Dourado · Confederação de Tantumá',
    color: '#a3e635',
    glow: 'rgba(163,230,53,0.55)',
    culturalParallels: 'Povos maias, quéchuas, aimarás, mapuches e tradições Pueblo.',
    territorio:
      'Na ilha norte de Tantumá, altitudes, vales, florestas montanas e cordilheiras sustentam núcleos agrícolas e construtivos diversos.',
    organizacaoSocial:
      'Comunidades de vales, terras altas e centros agrícolas monumentalizados com relações locais próprias.',
    vidaCotidiana:
      'Construção de terraços, irrigação, pontes e estradas de encosta guiadas por ciclos de plantio e calendários de estações.',
    saberes: ['Engenharia de pedra', 'Terraços e irrigação', 'Pontes e estradas', 'Calendários agrícolas'],
    lugaresContatos: '6.1 · Ilha da Terra; navegação regular entre as ilhas de Tantumá.',
    notaDelimitacao:
      'A associação à Terra indica permanência e manejo territorial, não crença ou modo de vida idêntico para todos.',
    polygon: '115,348 205,316 278,348 258,425 152,422',
    pin: { x: 208, y: 372 },
  },
  {
    id: '6.2',
    code: '6.2',
    name: 'Anaské',
    subtitle: 'Ilha Leste · Ar · Pradarias e Cânions',
    macrorregionId: '6',
    macrorregionTitle: 'Tantumá · Quatro Ilhas Elementais',
    kind: 'dialeto',
    languageRoot: 'Tantumá',
    dialects: ['Anaské'],
    circuitLabel: 'Circuito Dourado · Confederação de Tantumá',
    color: '#38bdf8',
    glow: 'rgba(56,189,248,0.55)',
    culturalParallels: 'Lakota, Cheyenne, Diné/Navajo, comunidades algonquinas e Haudenosaunee/Iroquesas.',
    territorio:
      'A ilha oriental abre-se em pradarias, cânions, planaltos ventosos e florestas temperadas ligadas por extensos caminhos terrestres.',
    organizacaoSocial:
      'Sociedades sedentárias e comunidades com mobilidade sazonal mantêm encontros e pactos entre grupos.',
    vidaCotidiana:
      'Orientação terrestre, transmissão de notícias, observação do tempo e preparo de equipamentos de viagem.',
    saberes: ['Orientação e mensageria', 'Observação meteorológica', 'Diplomacia entre grupos', 'Equipamentos de viagem'],
    lugaresContatos: '6.2 · Ilha do Ar; rotas marítimas para as demais ilhas de Tantumá.',
    notaDelimitacao:
      'O Ar simboliza circulação de pessoas e conhecimentos, não nomadismo universal.',
    polygon: '242,412 305,392 332,462 315,530 242,505',
    pin: { x: 301, y: 456 },
  },
  {
    id: '6.3',
    code: '6.3',
    name: 'Aztanak',
    subtitle: 'Ilha Sul · Fogo · Planaltos Vulcânicos',
    macrorregionId: '6',
    macrorregionTitle: 'Tantumá · Quatro Ilhas Elementais',
    kind: 'dialeto',
    languageRoot: 'Tantumá',
    dialects: ['Aztanak'],
    circuitLabel: 'Circuito Dourado · Confederação de Tantumá',
    color: '#f97316',
    glow: 'rgba(249,115,22,0.55)',
    culturalParallels: 'Povos nahuas/mexicas, mixtecas, zapotecas e culturas mesoamericanas dos planaltos.',
    territorio:
      'Na ilha vulcânica do sul, centros de povoamento ocupam planaltos férteis, caldeiras e vales cultiváveis onde cidades de pedra convivem com extração mineral.',
    organizacaoSocial:
      'Cidades monumentais e comunidades agrícolas autônomas dentro da confederação de Tantumá.',
    vidaCotidiana:
      'Cultivo, oficinas de cerâmica fina, trabalho especializado em obsidiana, metalurgia e produção de pigmentos minerais.',
    saberes: ['Trabalho em obsidiana', 'Cerâmica e metalurgia', 'Pigmentos minerais', 'Arquitetura monumental'],
    lugaresContatos: '6.3 · Ilha do Fogo; travessias e trocas entre as demais ilhas de Tantumá.',
    notaDelimitacao:
      'A associação ao Fogo expressa paisagem vulcânica e tradição técnica, não temperamento guerreiro.',
    polygon: '95,512 255,505 282,585 205,642 125,605 85,555',
    pin: { x: 201, y: 548 },
  },
  {
    id: '6.4',
    code: '6.4',
    name: 'Tupaguá',
    subtitle: 'Ilha Oeste · Água · Rios e Florestas',
    macrorregionId: '6',
    macrorregionTitle: 'Tantumá · Quatro Ilhas Elementais',
    kind: 'dialeto',
    languageRoot: 'Tantumá',
    dialects: ['Tupaguá'],
    circuitLabel: 'Circuito Dourado · Vinculação Cultural Ancestral com Ari-Ka-Uè (4)',
    color: '#22d3ee',
    glow: 'rgba(34,211,238,0.55)',
    culturalParallels: 'Povos tupi-guarani, arawak, macro-jê e sociedades indígenas amazônicas e litorâneas.',
    territorio:
      'Grandes rios, florestas tropicais, várzeas, manguezais e litorais úmidos articulados por canais e cursos d’água.',
    organizacaoSocial:
      'Conjunto diverso de comunidades fluviais e costeiras, sem pressupor chefia única para toda a ilha.',
    vidaCotidiana:
      'Pesca, deslocamento por canoas, agricultura de várzea, coleta e manejo florestal com profundo domínio de plantas e fibras.',
    saberes: ['Navegação fluvial em canoas', 'Botânica e manejo florestal', 'Pesca e várzea', 'Artefatos vegetais'],
    lugaresContatos: '6.4 · Ilha da Água; proximidade cultural ancestral com Ari-Ka-Uè (4), mas sem contato livre.',
    notaDelimitacao:
      'O vínculo com Ânima e os Iakaré é cultural e espiritual; não implica identidade de idioma nem maior ancestralidade biológica.',
    polygon: '44,418 152,418 165,495 102,518 45,475',
    pin: { x: 108, y: 452 },
  },

  // =========================================================================
  // 7 — MA'ISHA (Tronco Ma'isha + Iluilu 7.5)
  // =========================================================================
  {
    id: '7',
    code: '7',
    name: "Ma'isha",
    subtitle: "Grande Conjunto Austral · Tronco Ma'isha",
    macrorregionId: '7',
    macrorregionTitle: "Ma'isha · Grande Conjunto Austral",
    kind: 'macrorregiao',
    languageRoot: "Ma'isha",
    dialects: ['Ofoês', 'Bagi', 'Igbalim', 'Meemiri'],
    circuitLabel: 'Circuito Salmão · Federação Austral (Circuitos de Cooperação)',
    color: '#fbbf24',
    glow: 'rgba(251,191,36,0.55)',
    culturalParallels: 'Matrizes sahelianas, centro e oeste-africanas, orientais e nordeste africano, levantinas e mesopotâmicas.',
    territorio:
      'Extenso continente austral abrangendo o noroeste saheliano de Ofoá (7.1), os vales e desertos de Bag’Batè (7.2), as florestas e rios de Igbô (7.3), os planaltos e costas de Nairóbi (7.4) e a ilha de mediação Iluilu (7.5).',
    organizacaoSocial:
      'Federação Austral designa circuitos e instituições de cooperação entre reinos diversos, sem constituir um Estado único.',
    vidaCotidiana:
      'Rotas de caravanas, irrigação e canais, metalurgia e artes de percussão, navegação fluvial e intenso comércio marítimo oriental via Iluilu.',
    saberes: ['Caravanas e selaria', 'Irrigação e astronomia', 'Metalurgia e agrofloresta', 'Comércio marítimo'],
    lugaresContatos: '7.1 Ofoá · 7.2 Bag’Batè · 7.3 Igbô · 7.4 Nairóbi · 7.5 Iluilu; conexões com Mereen (3.5), Tobokata (8) e Zimun (10).',
    notaDelimitacao:
      'Ma’isha reúne exatamente 4 dialetos (Meemiri, Ofoês, Igbalim, Bagi). Iluilu (7.5) é ilha multilingue e não cria um quinto dialeto.',
    polygon: '775,455 875,365 985,405 1152,425 1135,545 1030,638 825,625 720,602',
    pin: { x: 936, y: 503 },
    isMacrorregionBadge: true,
  },
  {
    id: '7.1',
    code: '7.1',
    name: 'Ofoá',
    subtitle: "Noroeste Saheliano de Ma'isha · Ofoês",
    macrorregionId: '7',
    macrorregionTitle: "Ma'isha · Grande Conjunto Austral",
    kind: 'dialeto',
    languageRoot: "Ma'isha",
    dialects: ['Ofoês'],
    circuitLabel: 'Circuito Salmão · Ligação Saheliana com Bacia Sul de Mereen (3.5)',
    color: '#fbbf24',
    glow: 'rgba(251,191,36,0.55)',
    culturalParallels: 'Mauritânia, Mali, Níger, Chade e Sudão como matrizes de comunidades sahelianas.',
    territorio:
      'Faixas de deserto, oásis, savanas e rios do Sahel atravessados por caminhos de longa distância entre o sul de Mereen e o interior de Ma’isha.',
    organizacaoSocial:
      'Reinos pastoris e agrícolas ao lado de cidades caravaneiras articuladas por parentesco e mercados de travessia.',
    vidaCotidiana:
      'Viagens terrestres de longa distância, criação de rebanhos, trabalho em couro e selaria e conservação de alimentos secos.',
    saberes: ['Navegação caravaneira', 'Couro e selaria', 'Negociação mercantil', 'Rebanhos e alimentos secos'],
    lugaresContatos: '7.1 · Ofoá; vias entre costa sul de Mereen (3.5), Bag’Batè (7.2) e centros de Ma’isha.',
    notaDelimitacao:
      'Ofoá não é um deserto uniforme: savanas, rios e cidades formam parte essencial da região.',
    polygon: '785,432 875,365 928,405 925,525 795,525 775,475',
    pin: { x: 848, y: 480 },
  },
  {
    id: '7.2',
    code: '7.2',
    name: "Bag'Batè",
    subtitle: 'Nordeste dos Vales, Desertos & Planaltos de Amuth · Bagi',
    macrorregionId: '7',
    macrorregionTitle: "Ma'isha · Grande Conjunto Austral",
    kind: 'dialeto',
    languageRoot: "Ma'isha",
    dialects: ['Bagi'],
    circuitLabel: 'Circuito Salmão · Planaltos de Amuth & Fendas de Men-Aj',
    color: '#f59e0b',
    glow: 'rgba(245,158,11,0.55)',
    culturalParallels: 'Alto Egito e Núbia, tradições hebraicas e aramaicas levantinas, fenícios, civilizações mesopotâmicas, povos árabes e matrizes iranianas.',
    territorio:
      'Vales irrigados entre grandes rios, o Levante, desertos abrigando as Fendas de Men-Aj e os Planaltos de Amuth.',
    organizacaoSocial:
      'Estados urbanos, comunidades de irrigação, sociedades caravaneiras e territórios de planalto em convivência autônoma.',
    vidaCotidiana:
      'Astronomia prática, canais de irrigação, lapidação, vidro, cerâmica, logística de oásis e vigilância junto às Fendas de Men-Aj.',
    saberes: ['Irrigação e canais', 'Astronomia', 'Lapidação, vidro e cerâmica', 'Logística de oásis'],
    lugaresContatos: '7.2 · Bag’Batè; Planaltos de Amuth; Fendas de Men-Aj; relação histórica com Zimun (10).',
    notaDelimitacao:
      'A língua amuthina de Zimun mantém trajetória própria influenciada por Bagi; Bagi não representa todas as línguas do Nordeste.',
    polygon: '945,425 1065,395 1158,425 1120,475 965,495',
    pin: { x: 1056, y: 428 },
  },
  {
    id: '7.3',
    code: '7.3',
    name: 'Igbô',
    subtitle: "Florestas, Rios e Centro-Sul de Ma'isha · Igbalim",
    macrorregionId: '7',
    macrorregionTitle: "Ma'isha · Grande Conjunto Austral",
    kind: 'dialeto',
    languageRoot: "Ma'isha",
    dialects: ['Igbalim'],
    circuitLabel: 'Circuito Salmão · Rotas Fluviais & Cabotagem rumo a Iluilu (7.5)',
    color: '#10b981',
    glow: 'rgba(16,185,129,0.55)',
    culturalParallels: 'Matrizes do Golfo da Guiné (Nigéria, Gana, Benin, Togo, Camarões), Congo, Angola e tradições bantas.',
    territorio:
      'Centro-sul de florestas tropicais, grandes rios, mosaicos de savana e planaltos meridionais ricos em recursos.',
    organizacaoSocial:
      'Mosaico de reinos florestais, comunidades ribeirinhas e confederações regionais; não existe um único reino dos Igbalim.',
    vidaCotidiana:
      'Oficinas de madeira e ferramentas metálicas, tecidos e tinturas, circulação pelos rios, manejo agroflorestal, percussão e transmissão oral.',
    saberes: ['Metalurgia e madeira', 'Tecidos e tinturas', 'Navegação fluvial e agrofloresta', 'Artes de percussão'],
    lugaresContatos: '7.3 · Igbô; rotas interiores e de cabotagem em direção a Iluilu (7.5).',
    notaDelimitacao:
      'Os paralelos abrangem povos distintos; o tronco Ma’isha serve como circuito de familiaridade narrativa.',
    polygon: '722,555 815,505 945,525 945,625 825,625 720,602',
    pin: { x: 882, y: 555 },
  },
  {
    id: '7.4',
    code: '7.4',
    name: 'Nairóbi',
    subtitle: 'Planaltos Orientais e Costa · Meemiri',
    macrorregionId: '7',
    macrorregionTitle: "Ma'isha · Grande Conjunto Austral",
    kind: 'dialeto',
    languageRoot: "Ma'isha",
    dialects: ['Meemiri'],
    circuitLabel: 'Circuito Salmão · Comércio Oceânico & Entrepostos em Tobokata (8)',
    color: '#eab308',
    glow: 'rgba(234,179,8,0.55)',
    culturalParallels: 'Etíopes, eritreus, somalis, quenianos, tanzanianos e ugandenses, incluindo tradições costeiras suaílis.',
    territorio:
      'Planaltos orientais, vales elevados, lagos e cidades portuárias da costa voltada ao oceano oriental.',
    organizacaoSocial:
      'Reinos de altitude, comunidades de vale e cidades portuárias mercantis com organização autônoma.',
    vidaCotidiana:
      'Agricultura em altitude, manejo animal, tecelagem e construção portuária conectando terras interiores a Iluilu e Tobokata.',
    saberes: ['Comércio marítimo', 'Construção portuária', 'Cultivo de altitude', 'Tecidos e manejo animal'],
    lugaresContatos: '7.4 · Nairóbi; 7.5 · Iluilu; entrepostos Nairóbi em Tobokata (8).',
    notaDelimitacao:
      'Nairóbi designa tanto a região continental/costeira quanto os entrepostos de sua diáspora comercial, não uma cidade única.',
    polygon: '945,505 1075,485 1075,585 965,638 935,605',
    pin: { x: 1012, y: 550 },
  },
  {
    id: '7.5',
    code: '7.5',
    name: 'Iluilu',
    subtitle: 'Metrópole-Ilha de Mediação Cultural Multilingue',
    macrorregionId: '7',
    macrorregionTitle: "Ma'isha · Grande Conjunto Austral",
    kind: 'especial',
    languageRoot: "Ma'isha",
    dialects: ['Meemiri', 'Igbalim', 'Bagi', 'Ofoês'],
    circuitLabel: 'Circuito Salmão · Lugar de Encontro da Federação Austral',
    color: '#fde047',
    glow: 'rgba(253,224,71,0.6)',
    culturalParallels: 'Entroncamento cosmopolita de mercadores e diplomatas dos reinos de Ma’isha e rotas oceânicas.',
    territorio:
      'Metrópole situada em ilha própria ao largo da costa oriental de Ma’isha, diante de Nairóbi e Bag’Batè.',
    organizacaoSocial:
      'Centro neutro de aproximação diplomática e mercantil da Federação Austral, onde diferentes reinos mantêm representação.',
    vidaCotidiana:
      'Convivência multilingue contínua entre comerciantes, navegadores, tradutores e diplomatas provenientes de todo o continente.',
    saberes: ['Mediação diplomática', 'Comércio multilingue', 'Logística insular'],
    lugaresContatos: '7.5 · Iluilu; ponto de convergência de Meemiri (7.4), Igbalim (7.3), Bagi (7.2) e Ofoês (7.1).',
    notaDelimitacao:
      'Iluilu é uma metrópole-ilha e lugar de contato multilingue: não constitui nem cria um quinto dialeto de Ma’isha.',
    polygon: '1078,468 1138,468 1144,538 1078,538',
    pin: { x: 1107, y: 499 },
  },

  // =========================================================================
  // 8 — TOBOKATA (Macrorregião) & 8.1 TOBATA (Tronco Botokata)
  // =========================================================================
  {
    id: '8',
    code: '8',
    name: 'Tobokata',
    subtitle: 'Ligas dos Navegadores · Tronco Botokata (Akobo)',
    macrorregionId: '8',
    macrorregionTitle: 'Tobokata · Ligas dos Navegadores',
    kind: 'macrorregiao',
    languageRoot: 'Botokata',
    dialects: ['Tokamey', 'Bomatan', 'Akobo'],
    circuitLabel: 'Circuito Dourado · Portos Livres & Entrepostos de Diáspora',
    color: '#fb7185',
    glow: 'rgba(251,113,133,0.55)',
    culturalParallels: 'Matriz oceânica Tobata em contato com comerciantes tai/khmer, malaio-indonésios, filipinos e suaílis.',
    territorio:
      'Arco de ilhas, atóis e recifes entre Mei-Huon (5.2) e Abudonga (9), pontuado por portos livres e entrepostos comerciais.',
    organizacaoSocial:
      'Ligas autônomas de navegadores mantêm portos livres onde entrepostos Katan, Elbar, Basu e Nairóbi operam sem apagar as línguas locais.',
    vidaCotidiana:
      'Tradução informal, redistribuição de mercadorias, reparos navais e hospedagem de tripulações geram o falar mercantil Akobo nos portos.',
    saberes: ['Logística de portos livres', 'Construção e reparo naval', 'Navegação astronômica', 'Mediação comercial'],
    lugaresContatos: '8 · Tobokata; 8.1 · Tobata; entrepostos Katan, Elbar, Basu e Nairóbi.',
    notaDelimitacao:
      'Atenção à grafia intencional: Tobokata é a macrorregião geográfica (8), enquanto Botokata é o nome da família linguística. Akobo é falar de contato portuário.',
    polygon: '1220,440 1370,430 1435,468 1405,505 1245,492',
    pin: { x: 1328, y: 461 },
    isMacrorregionBadge: true,
  },
  {
    id: '8.1',
    code: '8.1',
    name: 'Tobata',
    subtitle: 'Núcleo Cultural dos Navegadores · Tokamey, Bomatan & Akobo',
    macrorregionId: '8',
    macrorregionTitle: 'Tobokata · Ligas dos Navegadores',
    kind: 'dialeto',
    languageRoot: 'Botokata',
    dialects: ['Tokamey', 'Bomatan', 'Akobo'],
    circuitLabel: 'Circuito Dourado · Porto Tobata & Ilhas Centrais e Meridionais',
    color: '#f43f5e',
    glow: 'rgba(244,63,94,0.55)',
    culturalParallels: 'Matrizes polinésias e micronésias de navegação (Tokamey) e tradições maori e oceânicas meridionais (Bomatan).',
    territorio:
      'Ilhas centrais e meridionais de Tobata entre recifes, atóis e mares abertos onde o espaço marítimo vale tanto quanto a terra firme.',
    organizacaoSocial:
      'Comunidades insulares com redes de parentesco, memória genealógica e ligas autônomas de navegadores ligadas por Porto Tobata.',
    vidaCotidiana:
      'Leitura de correntes, estrelas e recifes, pesca de mar aberto, fabricação de embarcações e transmissão intergeracional de rotas.',
    saberes: ['Navegação astronômica', 'Leitura de correntes e recifes', 'Cordames e embarcações', 'Hospitalidade portuária'],
    lugaresContatos: '8.1 · Porto Tobata; intercâmbio constante com Mei-Huon (5.2) e Abudonga (9).',
    notaDelimitacao:
      'Tokamey e Bomatan representam tradições oceânicas distintas dentro de Botokata; nenhum deles sozinho define todos os habitantes de Tobokata.',
    polygon: '1255,492 1412,492 1402,558 1265,556',
    pin: { x: 1328, y: 513 },
  },

  // =========================================================================
  // 9 — ABUDONGA (Tronco Dongalin)
  // =========================================================================
  {
    id: '9',
    code: '9',
    name: 'Abudonga',
    subtitle: 'Dongi e Terras Setentrionais · Tronco Dongalin',
    macrorregionId: '9',
    macrorregionTitle: 'Abudonga · Dongi e Terras Setentrionais',
    kind: 'macrorregiao',
    languageRoot: 'Dongalin',
    dialects: ['Kahakaka', 'Ogoron'],
    circuitLabel: 'Circuito Salmão · Dongi-Aba & Conexão com Tobokata (8)',
    color: '#f97316',
    glow: 'rgba(249,115,22,0.55)',
    culturalParallels: 'Matrizes de povos aborígenes australianos (Kahakaka) e comunidades papuas e melanésias (Ogoron).',
    territorio:
      'Grande continente austral em que o extenso deserto Dongi (9.1) contrasta com as montanhas e ilhas úmidas das Terras Setentrionais (9.2).',
    organizacaoSocial:
      'Territorialidades e autonomias locais diversas no continente e nas ilhas; Dongi-Aba atua como ponto de contato externo, não como capital universal.',
    vidaCotidiana:
      'Orientação de longo alcance em terras áridas e manejo sazonal em Dongi; agricultura de encosta, fibras e navegação costeira ao norte.',
    saberes: ['Orientação de longo alcance', 'Manejo ambiental e sazonal', 'Agricultura de encosta', 'Navegação costeira'],
    lugaresContatos: '9.1 Dongi continental · 9.2 Terras Setentrionais · Dongi-Aba · travessias para Tobokata (8).',
    notaDelimitacao:
      'Dongalin é uma classificação operacional do RPG e não reivindica parentesco linguístico real único entre línguas papuas e australianas.',
    polygon: '1152,615 1255,565 1425,548 1502,592 1578,660 1515,765 1315,752 1170,680',
    pin: { x: 1488, y: 626 },
    isMacrorregionBadge: true,
  },
  {
    id: '9.1',
    code: '9.1',
    name: 'Dongi Continental',
    subtitle: 'Deserto Dongi e Margens Continentais · Kahakaka',
    macrorregionId: '9',
    macrorregionTitle: 'Abudonga · Dongi e Terras Setentrionais',
    kind: 'dialeto',
    languageRoot: 'Dongalin',
    dialects: ['Kahakaka'],
    circuitLabel: 'Circuito Salmão · Ponto de Contato em Dongi-Aba',
    color: '#f97316',
    glow: 'rgba(249,115,22,0.55)',
    culturalParallels: 'Diversos povos aborígenes australianos de ecossistemas distintos.',
    territorio:
      'Interior desértico e grandes distâncias alternadas com litorais e áreas de recursos sazonais reconhecidas por caminhos específicos.',
    organizacaoSocial:
      'Territorialidades e autonomias locais sem Estado central único sobre o continente.',
    vidaCotidiana:
      'Orientação em terras áridas, conhecimento preciso das épocas de disponibilidade de recursos, trabalho em madeira e fibras e trocas entre comunidades distantes.',
    saberes: ['Orientação em terras áridas', 'Calendário de recursos sazonais', 'Madeira e fibras', 'Manejo ecológico'],
    lugaresContatos: '9.1 · Dongi continental; Deserto Dongi; contato externo em Dongi-Aba.',
    notaDelimitacao:
      'Não presumir que todos os povos do continente compartilhem costumes ou ancestralidade linguística uniformes.',
    polygon: '1152,615 1495,605 1578,660 1515,765 1315,752 1170,680',
    pin: { x: 1363, y: 645 },
  },
  {
    id: '9.2',
    code: '9.2',
    name: 'Terras Setentrionais',
    subtitle: 'Montanhas e Ilhas Úmidas de Abudonga · Ogoron',
    macrorregionId: '9',
    macrorregionTitle: 'Abudonga · Dongi e Terras Setentrionais',
    kind: 'dialeto',
    languageRoot: 'Dongalin',
    dialects: ['Ogoron'],
    circuitLabel: 'Circuito Salmão · Mares Rasos e Recifes rumo a Tobokata (8)',
    color: '#fb923c',
    glow: 'rgba(251,146,60,0.55)',
    culturalParallels: 'Povos papuas e melanésios de ampla diversidade histórica e cultural.',
    territorio:
      'Montanhas úmidas, florestas densas, vales de encosta e ilhas setentrionais contrastantes com o deserto meridional.',
    organizacaoSocial:
      'Comunidades montanhosas e insulares autônomas com redes próprias de circulação, sem unificação política pressuposta.',
    vidaCotidiana:
      'Agricultura em encostas, construções adaptadas à umidade, trabalho com fibras e plantas florestais e navegação costeira entre recifes.',
    saberes: ['Agricultura de encosta', 'Arquitetura de clima úmido', 'Plantas florestais e fibras', 'Navegação costeira'],
    lugaresContatos: '9.2 · Terras Setentrionais; mares rasos e recifes que levam a Tobokata (8).',
    notaDelimitacao:
      'Dongalin agrupa Ogoron e Kahakaka por conveniência cartográfica de campanha, sem impor origem linguística única.',
    polygon: '1250,565 1425,548 1495,585 1425,620 1255,615',
    pin: { x: 1338, y: 588 },
  },

  // =========================================================================
  // 10 — ZIMUN (Situação Linguística Especial · Tradição Amuthina)
  // =========================================================================
  {
    id: '10',
    code: '10',
    name: 'Zimun',
    subtitle: 'Terras Amuthine · Extremo Sul Geotérmico e Glacial',
    macrorregionId: '10',
    macrorregionTitle: 'Zimun · Terras Amuthine',
    kind: 'especial',
    languageRoot: "Ma'isha",
    dialects: ['Bagi'],
    circuitLabel: 'Circuito Dourado Meridional · Memória dos Planaltos de Amuth (7.2)',
    color: '#cbd5e1',
    glow: 'rgba(203,213,225,0.55)',
    culturalParallels: 'Pequenos assentamentos austrais próximos a vales geotérmicos ligados à diáspora histórica dos Planaltos de Amuth.',
    territorio:
      'Continente austral de geleiras, cordilheiras nevadas e vales geotérmicos habitáveis no extremo sul do mundo conhecido.',
    organizacaoSocial:
      'Pequenos assentamentos austrais voltados à cooperação prática e preservação de memória dos exilados dos Planaltos de Amuth (7.2).',
    vidaCotidiana:
      'Técnicas avançadas de proteção contra o frio extremo, aproveitamento de vales geotérmicos e gestão rigorosa de recursos limitados.',
    saberes: ['Proteção térmica austrais', 'Gestão rigorosa de recursos', 'Aproveitamento geotérmico'],
    lugaresContatos: '10 · Terras Amuthine; relação histórica com os Planaltos de Amuth em Bag’Batè (7.2).',
    notaDelimitacao:
      'A Tradição Amuthina mantém trajetória própria e conservadora influenciada por Bagi, mas não é simples Bagi arcaico e permanece fora dos 24 dialetos.',
    polygon: '50,785 450,765 855,745 1295,775 1622,795 1622,938 50,938',
    pin: { x: 853, y: 847 },
    isMacrorregionBadge: true,
  },
];

export const LANGUAGE_TOOLTIPS: Record<string, LanguageTooltipInfo> = {
  // ======================= TRONCO TANTUMÁ =======================
  Tantumá: {
    name: 'Tantumá',
    kind: 'tronco',
    root: 'Tantumá',
    code: '6',
    regionName: 'Quatro Ilhas Elementais (Arquipélago Ocidental)',
    wherePresent: 'Ilhas de Mayantun (6.1), Anaské (6.2), Aztanak (6.3) e Tupaguá (6.4).',
    usability: 'Língua-tronco de confederação marítima e intercâmbio técnico entre as quatro ilhas soberanas.',
    trades: 'Engenharia em pedra, obsidiana, navegação fluvial e orientação terrestre.',
    parallels: 'Matrizes indígenas das Américas (mesoamericanas, andinas, amazônicas e norte-ameríndias).',
    caveat: 'Vínculos elementais indicam paisagem e tradição técnica, não determinação psicológica ou religião.',
    mapZoneId: '6',
    accentColor: '#34d399',
  },
  Aztanak: {
    name: 'Aztanak',
    kind: 'dialeto',
    root: 'Tantumá',
    code: '6.3',
    regionName: 'Ilha do Fogo · Sul de Tantumá',
    wherePresent: 'Planaltos férteis, caldeiras vulcânicas e cidades monumentais de pedra ao sul de Tantumá.',
    usability: 'Indispensável em cidades de pedra, oficinas artesanais, extração mineral e rotas entre as ilhas de Tantumá.',
    trades: 'Obsidiana, cerâmica fina, metalurgia, pigmentos minerais e arquitetura monumental.',
    parallels: 'Povos nahuas, mexicas, mixtecas e zapotecas dos planaltos.',
    caveat: 'Fogo expressa paisagem vulcânica e ofício, não temperamento guerreiro.',
    mapZoneId: '6.3',
    accentColor: '#f97316',
  },
  Tupaguá: {
    name: 'Tupaguá',
    kind: 'dialeto',
    root: 'Tantumá',
    code: '6.4',
    regionName: 'Ilha da Água · Oeste de Tantumá',
    wherePresent: 'Grandes rios, florestas tropicais, várzeas, manguezais e litorais úmidos do oeste de Tantumá.',
    usability: 'Essencial para navegação fluvial em canoas, botânica aplicada, coleta e rotas aquáticas.',
    trades: 'Navegação fluvial, botânica, manejo florestal, pesca, agricultura de várzea e fibras.',
    parallels: 'Povos tupi-guarani, arawak, macro-jê e culturas amazônicas e litorâneas.',
    caveat: 'Proximidade cultural ancestral com Ari-Ka-Uè (4) e Ânima, mas não é idêntica ao falar Iakaré.',
    mapZoneId: '6.4',
    accentColor: '#22d3ee',
  },
  Mayantun: {
    name: 'Mayantun',
    kind: 'dialeto',
    root: 'Tantumá',
    code: '6.1',
    regionName: 'Ilha da Terra · Norte de Tantumá',
    wherePresent: 'Altitudes, vales, florestas montanas e cordilheiras agrícolas ao norte de Tantumá.',
    usability: 'Usado entre centros agrícolas de montanha, rotas de encosta, pontes e obras de irrigação.',
    trades: 'Engenharia de pedra, terraços agrícolas, irrigação, pontes, estradas e calendários.',
    parallels: 'Povos maias, quéchuas, aimarás, mapuches e tradições Pueblo.',
    caveat: 'Terra simboliza permanência e manejo territorial, não crença uniforme.',
    mapZoneId: '6.1',
    accentColor: '#a3e635',
  },
  Anaské: {
    name: 'Anaské',
    kind: 'dialeto',
    root: 'Tantumá',
    code: '6.2',
    regionName: 'Ilha do Ar · Leste de Tantumá',
    wherePresent: 'Pradarias, cânions, planaltos ventosos e florestas temperadas a leste de Tantumá.',
    usability: 'Útil em mensageria de longa distância, pactos diplomáticos, orientação terrestre e expedições.',
    trades: 'Orientação, observação meteorológica, mensageria, diplomacia e equipamentos de viagem.',
    parallels: 'Lakota, Cheyenne, Diné/Navajo, comunidades algonquinas e Haudenosaunee/Iroquesas.',
    caveat: 'Ar simboliza circulação de saberes e viajantes, não nomadismo obrigatório.',
    mapZoneId: '6.2',
    accentColor: '#38bdf8',
  },

  // ======================= TRONCO UHZDIN =======================
  Uhzdin: {
    name: 'Uhzdin',
    kind: 'tronco',
    root: 'Uhzdin',
    code: '2',
    regionName: 'Kuzde (Orieth 2.1, Iseon 2.2 e Choson 2.3)',
    wherePresent: 'Todo o continente setentrional de Kuzde, das florestas e rios ocidentais às estepes e península oriental.',
    usability: 'Tronco comum do norte boreal para principados, estepes caravaneiras e fronteiras orientais.',
    trades: 'Metalurgia, carpintaria de fortalezas, caravanas de estepe e comércio costeiro.',
    parallels: 'Matrizes germânicas, eslavas, báltico-escandinavas, mongólicas, túrquicas e coreanas.',
    caveat: 'Ailaor (1) tem raiz afim a Ylavik, mas os Falares dos Laores não formam um 5º dialeto Uhzdin.',
    mapZoneId: '2',
    accentColor: '#a78bfa',
  },
  Voslank: {
    name: 'Voslank',
    kind: 'dialeto',
    root: 'Uhzdin',
    code: '2.1',
    regionName: 'Orieth Centro-Leste (Kuzde · Rio Volga-Kuz)',
    wherePresent: 'Bacias fluviais, cidades de passagem, campos agrícolas e fortalezas de Orieth (2.1).',
    usability: 'Muito presente em rotas fluviais do Rio Volga-Kuz, mercados de travessia, ferrarias e contatos com o norte de Mereen.',
    trades: 'Agricultura fluvial, fortificações, carpintaria, metalurgia e comércio de madeira e minerais.',
    parallels: 'Referências eslavas russas, polonesas, ucranianas e bielorrussas.',
    caveat: 'Não é nacionalidade única; habitantes de vários feudos e reinos o utilizam.',
    mapZoneId: '2.1',
    accentColor: '#a78bfa',
  },
  Manzhufã: {
    name: 'Manzhufã',
    kind: 'dialeto',
    root: 'Uhzdin',
    code: '2.2',
    regionName: 'Estepes de Iseon (Kuzde · Karak-Iseon)',
    wherePresent: 'Estepes, pastagens e planaltos a leste dos Montes Kuzdine ao longo do Corredor Verde.',
    usability: 'Língua principal das rotas caravaneiras entre Kuzde e o Oriente (Ra’Kama / Choson), feiras de montarias e entrepostos.',
    trades: 'Criação de montarias, selaria, couro, logística de caravanas e comércio de lã.',
    parallels: 'Matrizes mongólicas, túrquicas, cazaques, siberianas, manchus e tungúsicas.',
    caveat: 'Rotas móveis convivem com cidades de entreposto e populações sedentárias.',
    mapZoneId: '2.2',
    accentColor: '#c084fc',
  },
  'Han Gul': {
    name: 'Han Gul',
    kind: 'dialeto',
    root: 'Uhzdin',
    code: '2.3',
    regionName: 'Península de Choson (Borda Oriental de Kuzde)',
    wherePresent: 'Península oriental entre a costa de Kuzde e o norte de Mei-Huon (5.2).',
    usability: 'Chave para comércio costeiro, intercâmbio intelectual e negociações na fronteira entre Kuzde e Kamarin.',
    trades: 'Comércio costeiro, intercâmbio intelectual, diplomacia portuária e técnicas de oficina.',
    parallels: 'Matriz coreana.',
    caveat: 'Embora dialogue intensamente com Huo-ni (Mei-Huon), pertence ao tronco Uhzdin.',
    mapZoneId: '2.3',
    accentColor: '#818cf8',
  },
  Ylavik: {
    name: 'Ylavik',
    kind: 'dialeto',
    root: 'Uhzdin',
    code: '2.1',
    regionName: 'Oeste e Norte de Orieth (Ost-Orien)',
    wherePresent: 'Cidades alpinas, lagos, florestas e costas frias do oeste/norte de Orieth, com contato sazonal em Ailaor (1).',
    usability: 'Forte em mercados urbanos de ferraria de precisão, navegação de águas frias e comércio sazonal com os Laores.',
    trades: 'Metalurgia de precisão, construção, navegação fria, madeira, tecidos e ferramentas de inverno.',
    parallels: 'Matrizes germânicas/alpinas, bálticas, finlandesas e escandinavas.',
    caveat: 'Ailaor compartilha raiz afim, mas não deve ser reduzido a mero dialeto Ylavik.',
    mapZoneId: '2.1',
    accentColor: '#93c5fd',
  },

  // ======================= TRONCO EILEN =======================
  Eilen: {
    name: 'Eilen',
    kind: 'tronco',
    root: 'Eilen',
    code: '3',
    regionName: 'Mereen — Os Miríados (Mar Interior)',
    wherePresent: 'Portos, feudos, repúblicas mercantis e arquipélagos ao redor de todo o Mar Interior.',
    usability: 'Tronco de grande circulação marítima, imprensa, direito e comércio em volta do Mar Interior.',
    trades: 'Imprensa em Kana, navegação mercantil, direito, filosofia, têxteis e cartografia.',
    parallels: 'Matrizes ibéricas, lusófonas, itálicas, atlânticas, célticas, helênicas, balcânicas e púnico-mediterrâneas.',
    caveat: 'Mereen é mosaico de poderes autônomos; Kana não é capital universal.',
    mapZoneId: '3',
    accentColor: '#fb7185',
  },
  Piogriessini: {
    name: 'Piogriessini',
    kind: 'dialeto',
    root: 'Eilen',
    code: '3.1 / 3.3',
    regionName: 'Ocidente Ibérico-Lusófono (3.1) e Centro Itálico (3.3)',
    wherePresent: 'Portos ocidentais, repúblicas mercantis do centro de Mereen e o polo tipográfico de Kana.',
    usability: 'Amplamente usado em mercados, imprensa, papelaria, cartas mercantis, pilotagem, cartografia e contabilidade.',
    trades: 'Construção naval, pilotagem, cartografia, finanças, impressão, papelaria e joalheria.',
    parallels: 'Portugueses, espanhóis, repertórios lusófonos brasileiros, romanos e italianos.',
    caveat: 'Muito ouvido em comércio e jornais, porém não é língua materna obrigatória de todo Mereen.',
    mapZoneId: '3.3',
    accentColor: '#f472b6',
  },
  Battan: {
    name: 'Battan',
    kind: 'dialeto',
    root: 'Eilen',
    code: '3.2',
    regionName: 'Norte Atlântico e Celta (Mereen)',
    wherePresent: 'Arquipélagos, estuários e portos do noroeste de Mereen, ligados a Piogriessini e Orieth (2.1).',
    usability: 'Essencial na navegação atlântica de mar aberto, centros de escribas insulares e tradição oral.',
    trades: 'Carpintaria naval, têxteis, navegação atlântica, tradição oral e formação de escribas.',
    parallels: 'Matrizes inglesa, irlandesa, escocesa, francesa e britônica.',
    caveat: 'Os arquipélagos não se reduzem a uma cultura céltica uniforme.',
    mapZoneId: '3.2',
    accentColor: '#60a5fa',
  },
  Semoari: {
    name: 'Semoari',
    kind: 'dialeto',
    root: 'Eilen',
    code: '3.5',
    regionName: 'Bacia Mediterrânea Sul (Mereen)',
    wherePresent: 'Costa meridional do Mar Interior, em contato constante com Ofoês (7.1) e Bagi (7.2).',
    usability: 'Dialeto mercantil de cabotagem que serve de ponte entre portos de Mereen e caravanas do norte de Ma’isha.',
    trades: 'Cabotagem, tinturas, tecidos, cerâmica, vidro e conservação de alimentos em clima seco.',
    parallels: 'Povos amazigh/berberes, fenícios, cartagineses e egípcios litorâneos.',
    caveat: 'Não há rio contínuo cruzando o mar até Bag’Batè.',
    mapZoneId: '3.5',
    accentColor: '#fb923c',
  },
  Valius: {
    name: 'Valius',
    kind: 'dialeto',
    root: 'Eilen',
    code: '3.4',
    regionName: 'Oriente Helênico e Balcânico (Mereen)',
    wherePresent: 'Enseadas e ilhas orientais de Mereen; também bibliotecas e escolas além de sua área nativa.',
    usability: 'Registro de prestígio em tratados diplomáticos, direito, filosofia, alquimia escrita e projetos portuários.',
    trades: 'Ensino filosófico, diplomacia, navegação entre ilhas e infraestrutura portuária.',
    parallels: 'Matrizes grega, egeia e balcânica.',
    caveat: 'Apesar do prestígio acadêmico, nem todos os estudiosos ou livros do mundo usam Valius.',
    mapZoneId: '3.4',
    accentColor: '#38bdf8',
  },

  // ======================= TRONCO MA'ISHA =======================
  "Ma'isha": {
    name: "Ma'isha",
    kind: 'tronco',
    root: "Ma'isha",
    code: '7',
    regionName: "Grande Conjunto Austral (7.1 a 7.4 + ilha 7.5)",
    wherePresent: 'Do Sahel (Ofoá) aos vales e desertos de Bag’Batè, florestas de Igbô, planaltos de Nairóbi e ilha Iluilu.',
    usability: 'Eixo austral de intercâmbio caravaneiro, fluvial e marítimo ligado aos circuitos da Federação Austral.',
    trades: 'Caravanas sahelianas, astronomia e irrigação, metalurgia florestal e comércio oceânico.',
    parallels: 'Matrizes sahelianas, oeste/centro-africanas, leste/nordeste africanas, levantinas e mesopotâmicas.',
    caveat: 'Iluilu (7.5) e Akobo (8.1) NÃO são um 5º dialeto de Ma’isha.',
    mapZoneId: '7',
    accentColor: '#fbbf24',
  },
  Meemiri: {
    name: 'Meemiri',
    kind: 'dialeto',
    root: "Ma'isha",
    code: '7.4',
    regionName: 'Nairóbi (Planaltos Orientais e Costa de Ma’isha)',
    wherePresent: 'Planaltos e portos de Nairóbi (7.4), Iluilu (7.5) e entrepostos Nairóbi em Tobokata (8).',
    usability: 'Forte presença no comércio marítimo do oceano oriental, portos de diáspora e rotas entre Nairóbi e Tobokata.',
    trades: 'Comércio marítimo, tecidos, manejo animal, cultivo de altitude e construção portuária.',
    parallels: 'Etíopes, eritreus, somalis, quenianos, tanzanianos e ugandenses, incluindo tradições suaílis.',
    caveat: 'Nairóbi designa região e entrepostos de diáspora, não uma única cidade transplantada.',
    mapZoneId: '7.4',
    accentColor: '#eab308',
  },
  Ofoês: {
    name: 'Ofoês',
    kind: 'dialeto',
    root: "Ma'isha",
    code: '7.1',
    regionName: 'Ofoá (Noroeste Saheliano de Ma’isha)',
    wherePresent: 'Oásis, savanas, rios sahelianos e vias entre a costa sul de Mereen (3.5) e Bag’Batè (7.2).',
    usability: 'Essencial em expedições terrestres, mercados de troca trans-sahelianos e logística de oásis.',
    trades: 'Navegação caravaneira, couro, selaria, negociação e conservação de alimentos.',
    parallels: 'Matrizes de Mauritânia, Mali, Níger, Chade e Sudão.',
    caveat: 'Ofoá inclui rios, savanas e cidades além das faixas de deserto.',
    mapZoneId: '7.1',
    accentColor: '#fbbf24',
  },
  Igbalim: {
    name: 'Igbalim',
    kind: 'dialeto',
    root: "Ma'isha",
    code: '7.3',
    regionName: 'Igbô (Florestas, Rios e Centro-Sul de Ma’isha)',
    wherePresent: 'Florestas tropicais, grandes rios e planaltos meridionais com rotas rumo a Iluilu (7.5).',
    usability: 'Útil em navegação fluvial, comércio de madeira/metais/tinturas e negociações no centro-sul de Ma’isha.',
    trades: 'Madeira, metalurgia, tecidos, tinturas, navegação fluvial, agrofloresta e percussão.',
    parallels: 'Matrizes do Golfo da Guiné (Nigéria, Gana, Benin, Togo, Camarões), Congo, Angola e bantas.',
    caveat: 'Não existe um único reino dos Igbalim; agrupa reinos e comunidades diversos.',
    mapZoneId: '7.3',
    accentColor: '#10b981',
  },
  Bagi: {
    name: 'Bagi',
    kind: 'dialeto',
    root: "Ma'isha",
    code: '7.2',
    regionName: "Bag'Batè (Nordeste, Planaltos de Amuth & Fendas de Men-Aj)",
    wherePresent: 'Vales irrigados, Levante, terras entre grandes rios, desertos e Planaltos de Amuth (com eco histórico em Zimun).',
    usability: 'Importante em centros urbanos de irrigação, estudos astronômicos, lapidação/vidro e travessias junto às Fendas de Men-Aj.',
    trades: 'Irrigação, lapidação, vidro, cerâmica, astronomia, canais e caravanas.',
    parallels: 'Alto Egito, Núbia, tradições levantinas, fenícios, Mesopotâmia, árabes e matrizes iranianas.',
    caveat: 'A Tradição Amuthina de Zimun (10) recebeu influência de Bagi, mas segue trajetória própria.',
    mapZoneId: '7.2',
    accentColor: '#f59e0b',
  },

  // ======================= TRONCO KAMARIN =======================
  Kamarin: {
    name: 'Kamarin',
    kind: 'tronco',
    root: 'Kamarin',
    code: '5',
    regionName: "Ra'Kama (5.1) e Mei-Huon (5.2)",
    wherePresent: 'Cordilheira de Kama, planícies de monção, portos orientais e arquipélagos do sudeste.',
    usability: 'Tronco de grande circulação pelas rotas de especiarias, centros manufatureiros e navegação insular oriental.',
    trades: 'Irrigação, arroz, medicina tradicional, papel e escrita, cerâmica fina e especiarias.',
    parallels: 'Matrizes indianas, dravídicas, himalaias, do Sudeste Asiático, sínicas e japonesas.',
    caveat: 'Abrange culturas continentais e insulares distintas sem impor uniformidade.',
    mapZoneId: '5',
    accentColor: '#2dd4bf',
  },
  Rakai: {
    name: 'Rakai',
    kind: 'dialeto',
    root: 'Kamarin',
    code: '5.1',
    regionName: "Interior de Ra'Kama (Cordilheira de Kama & Kama-Puri)",
    wherePresent: 'Planícies fluviais, vales da Cordilheira de Kama, Kama-Puri, Corredor Verde e planaltos do sul.',
    usability: 'Usado nos grandes centros agrícolas, rotas caravaneiras do Corredor Verde, oficinas de lapidação e comércio de especiarias.',
    trades: 'Irrigação, medicina tradicional, têxteis, construção em pedra, lapidação e especiarias.',
    parallels: 'Norte da Índia, Bangladesh, Nepal, Tibete, culturas himalaias e matrizes dravídicas.',
    caveat: 'Norte indo-gangético e sul dravídico permanecem culturalmente distintos dentro de Rakai.',
    mapZoneId: '5.1',
    accentColor: '#2dd4bf',
  },
  Mairake: {
    name: 'Mairake',
    kind: 'dialeto',
    root: 'Kamarin',
    code: '5.1 / 5.2',
    regionName: "Vales das Monções de Ra'Kama e Arquipélagos de Mei-Huon",
    wherePresent: 'Deltas orientais de Ra’Kama (5.1), ilhas meridionais de Mei-Huon (5.2) e contato com Tobokata (8).',
    usability: 'Dialeto de transição e circulação ideal para comércio de especiarias, navegação entre deltas e arquipélagos do sudeste.',
    trades: 'Arroz irrigado, navegação fluvial e naval, cerâmica, tinturas, fibras tropicais e especiarias.',
    parallels: 'Myanmar, Tailândia, Laos, Camboja, Vietnã, Filipinas, Malásia e Indonésia.',
    caveat: 'Dialeto de transição e contato, não uma única cultura homogênea.',
    mapZoneId: '5.1',
    accentColor: '#06b6d4',
  },
  'Huo-ni': {
    name: 'Huo-ni',
    kind: 'dialeto',
    root: 'Kamarin',
    code: '5.2',
    regionName: 'Mei-Huon (Litoral Continental & Arco Insular Oriental)',
    wherePresent: 'Vales agrícolas de Mei-Huon, Porto Mei-Huon, arco insular oriental e fronteira cultural com Choson (2.3).',
    usability: 'Essencial em oficinas manufatureiras, arquivos escritos, obras hidráulicas e portos do litoral oriental.',
    trades: 'Papel e escrita, cerâmica fina, obras hidráulicas, ferragens, madeira refinada e tecidos.',
    parallels: 'Tradições chinesas regionais, japonesas e taiwanesas.',
    caveat: 'Culturas sínicas e japonesas não compartilham obrigatoriamente a mesma história ou gramática.',
    mapZoneId: '5.2',
    accentColor: '#14b8a6',
  },

  // ======================= TRONCO BOTOKATA =======================
  Botokata: {
    name: 'Botokata',
    kind: 'tronco',
    root: 'Botokata',
    code: '8',
    regionName: 'Tobokata (8) e Núcleo de Tobata (8.1)',
    wherePresent: 'Arco de ilhas, atóis, recifes e portos livres entre Mei-Huon e Abudonga.',
    usability: 'Tronco oceânico das ligas de navegadores e portos livres de longa distância.',
    trades: 'Navegação astronômica, construção naval, logística de portos livres e mediação comercial.',
    parallels: 'Matrizes polinésias, micronésias e maori em contato com diásporas mercantis.',
    caveat: 'Botokata é o tronco linguístico; Tobokata é a macrorregião geográfica (grafias distintas intencionais).',
    mapZoneId: '8',
    accentColor: '#fb7185',
  },
  Tokamey: {
    name: 'Tokamey',
    kind: 'dialeto',
    root: 'Botokata',
    code: '8.1',
    regionName: 'Ilhas Centrais de Tobata (Porto Tobata)',
    wherePresent: 'Ilhas vulcânicas, recifes e mares abertos do núcleo central de Tobata e rotas rumo a Mei-Huon e Abudonga.',
    usability: 'Essencial para travessias oceânicas de longa distância, leitura de estrelas/correntes e ligas de navegadores.',
    trades: 'Navegação astronômica, construção naval, recifes, pesca de mar aberto, cordames e portos.',
    parallels: 'Tradições polinésias e micronésias de navegação oceânica.',
    caveat: 'Representa uma tradição de navegação, não todos os habitantes de Tobokata.',
    mapZoneId: '8.1',
    accentColor: '#f43f5e',
  },
  Bomatan: {
    name: 'Bomatan',
    kind: 'dialeto',
    root: 'Botokata',
    code: '8.1',
    regionName: 'Ilhas Meridionais de Tobata',
    wherePresent: 'Conjunto meridional das ilhas de Tobata em contato com comunidades navegadoras vizinhas.',
    usability: 'Usado em redes de parentesco insular, memória genealógica, manejo costeiro e navegação regional.',
    trades: 'Conhecimento costeiro, pesca, fabricação de embarcações, fibras e transmissão de saberes.',
    parallels: 'Matrizes maori e tradições oceânicas meridionais.',
    caveat: 'Preserva referências comunitárias próprias distintas de Tokamey.',
    mapZoneId: '8.1',
    accentColor: '#e11d48',
  },
  Akobo: {
    name: 'Akobo',
    kind: 'dialeto',
    root: 'Botokata',
    code: '8 / 8.1',
    regionName: 'Portos Livres & Entrepostos de Tobokata',
    wherePresent: 'Entrepostos Katan, Elbar, Basu e Nairóbi ao longo dos portos livres de Tobokata.',
    usability: 'Falar mercantil de contato indispensável em negociações portuárias, tradução informal, reparos e hospedagem de tripulações.',
    trades: 'Logística de portos, comércio, hospitalidade, construção naval e conhecimento de rotas.',
    parallels: 'Matriz oceânica Tobata em contato com comerciantes tai/khmer, malaio-indonésios, filipinos e suaílis.',
    caveat: 'Não constitui povo homogêneo nem substitui Meemiri, Mairake ou Huo-ni nos portos.',
    mapZoneId: '8',
    accentColor: '#fb7185',
  },

  // ======================= TRONCO DONGALIN =======================
  Dongalin: {
    name: 'Dongalin',
    kind: 'tronco',
    root: 'Dongalin',
    code: '9',
    regionName: 'Abudonga (Dongi 9.1 e Terras Setentrionais 9.2)',
    wherePresent: 'Deserto continental de Dongi, entreposto Dongi-Aba e montanhas/ilhas úmidas do norte de Abudonga.',
    usability: 'Classificação operacional do sistema para orientar sobrevivência, trocas e circulação em Abudonga.',
    trades: 'Orientação em terras áridas, manejo sazonal, agricultura de encosta e navegação costeira.',
    parallels: 'Matrizes de povos aborígenes australianos e de comunidades papuas e melanésias.',
    caveat: 'É ferramenta do RPG: não afirma parentesco linguístico real único entre línguas australianas e papuas.',
    mapZoneId: '9',
    accentColor: '#f97316',
  },
  Kahakaka: {
    name: 'Kahakaka',
    kind: 'dialeto',
    root: 'Dongalin',
    code: '9.1',
    regionName: 'Dongi Continental (Deserto Dongi & Dongi-Aba)',
    wherePresent: 'Interior árido de Dongi, caminhos de recursos sazonais e ponto de contato externo em Dongi-Aba.',
    usability: 'Fundamental para orientação em terras áridas, localização de água/recursos sazonais e trocas de longa distância.',
    trades: 'Orientação de longo alcance, recursos sazonais, madeira, fibras e manejo ambiental.',
    parallels: 'Diversos povos aborígenes australianos de ecossistemas distintos.',
    caveat: 'Não presumir costumes ou ancestralidade uniformes para todos os povos do continente.',
    mapZoneId: '9.1',
    accentColor: '#f97316',
  },
  Ogoron: {
    name: 'Ogoron',
    kind: 'dialeto',
    root: 'Dongalin',
    code: '9.2',
    regionName: 'Terras Setentrionais de Abudonga',
    wherePresent: 'Montanhas úmidas, ilhas setentrionais e mares rasos/recifes em direção a Tobokata (8).',
    usability: 'Usado em comunidades montanhosas e insulares do norte de Abudonga e travessias costeiras para Tobokata.',
    trades: 'Agricultura de encosta, arquitetura úmida, fibras, plantas florestais e navegação costeira.',
    parallels: 'Povos papuas e melanésios de ampla diversidade histórica e cultural.',
    caveat: 'Mantém autonomia cultural e organizacional frente ao interior continental.',
    mapZoneId: '9.2',
    accentColor: '#fb923c',
  },
};
