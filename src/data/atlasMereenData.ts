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
  circuitId: AtlasCircuitId;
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
export const ATLAS_MAP_BORDERLESS_IMAGE_URL =
  '/assets/aistudio/Mapa-m_ndi_fant_stico_sem_fronteiras_coloridas_4e5154f1.png';
export const ATLAS_MAP_CLEAN_IMAGE_URL =
  '/assets/aistudio/Atlas_Fant_stico_em_Pergaminho_Antigo_d9b2d22e.png';
export const ATLAS_MAP_BORDERED_IMAGE_URL =
  '/assets/aistudio/a_detailed_vintage_fantasy_atlas_map_illustration_b071a7df.png';
export const ATLAS_MAP_IMAGE_URL = ATLAS_MAP_BORDERLESS_IMAGE_URL;

export const ATLAS_LANGUAGE_FAMILIES: { root: string; code: string; dialects: string[] }[] = [
  { root: 'Tantumá', code: '6', dialects: ['Aztanak', 'Tupaguá', 'Mayantun', 'Anaské'] },
  { root: 'Uhzdin', code: '2', dialects: ['Voslank', 'Manzhufã', 'Han Gul', 'Ylavik'] },
  { root: 'Eilen', code: '3', dialects: ['Piogriessini', 'Battan', 'Semoari', 'Valius'] },
  { root: "Ma'isha", code: '7', dialects: ['Meemiri', 'Ofoês', 'Igbalim', 'Bagi'] },
  { root: 'Kamarin', code: '5', dialects: ['Rakai', 'Mairake', 'Huo-ni'] },
  { root: 'Botokata', code: '8', dialects: ['Tokamey', 'Bomatan', 'Akobo'] },
  { root: 'Dongalin', code: '9', dialects: ['Kahakaka', 'Ogoron'] },
];

// Circuitos de contato geocultural; não são troncos linguísticos nem soberanias.
export const ATLAS_CIRCUITS = {
  gold: { name: 'Amarelo-ouro', color: '#C6A04F', glow: 'rgba(198,160,79,0.18)', scope: 'Ailaor (1), Tantumá (6) e Zimun (10)' },
  olive: { name: 'Verde-oliva', color: '#89934F', glow: 'rgba(137,147,79,0.18)', scope: 'Kuzde (2), Ra’Kama e Mei-Huon (5), Tobokata (8)' },
  rust: { name: 'Marrom-avermelhado', color: '#AD6950', glow: 'rgba(173,105,80,0.18)', scope: 'Mereen (3) e Ari-Ka-Uè (4)' },
  rose: { name: 'Rosa-antigo', color: '#C17E82', glow: 'rgba(193,126,130,0.18)', scope: 'Ma’isha (7) e Abudonga (9)' },
} as const;

export type AtlasCircuitId = keyof typeof ATLAS_CIRCUITS;
export const ATLAS_CIRCUIT_NOTES = Object.values(ATLAS_CIRCUITS);

// Curvas quadráticas locais: suavizam as quinas sem deslocar os limites inteiros.
// A geometria de referência continua editável em polygon (coordenadas 1672×941).
export function atlasRoundedPath(polygon: string, radius = 14): string {
  const pts = polygon.trim().split(/\s+/).map(p => p.split(',').map(Number));
  const n = pts.length;
  if (n < 3 || pts.some(p => p.length !== 2 || p.some(v => !Number.isFinite(v)))) return '';
  const toward = (a: number[], b: number[], distance: number) => {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const t = len ? Math.min(distance / len, 0.24) : 0;
    return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
  };
  const fmt = (p: number[]) => p.map(v => Number(v.toFixed(2))).join(' ');
  const corners = pts.map((p, i) => ({
    p,
    entry: toward(p, pts[(i + n - 1) % n], radius),
    exit: toward(p, pts[(i + 1) % n], radius),
  }));
  return corners.map((c, i) => `${i === 0 ? 'M' : 'L'} ${fmt(c.entry)} Q ${fmt(c.p)} ${fmt(c.exit)}`).join(' ') + ' Z';
}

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
    circuitId: 'gold',
    circuitLabel: 'Circuito Amarelo-ouro · Contato Sazonal com Orieth (2.1)',
    color: ATLAS_CIRCUITS.gold.color,
    glow: ATLAS_CIRCUITS.gold.glow,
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
    polygon: '339,0 1121,0 1088,21 1041,35 988,41 942,57 885,69 817,86 758,101 696,92 643,83 597,65 544,55 488,41 432,30 386,17',
    pin: { x: 720, y: 50 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Contato com Ailaor (1), Mereen (3) e Mei-Huon (5.2)',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '791,142 829,110 887,97 938,81 988,85 1047,58 1106,66 1167,76 1207,66 1267,54 1299,59 1329,104 1356,120 1400,147 1449,184 1434,205 1392,216 1360,245 1322,252 1278,280 1248,309 1197,304 1146,289 1100,293 1045,303 996,295 961,293 930,272 924,231 899,212 858,203 827,184 797,167',
    pin: { x: 1213, y: 108 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Rio Volga-Kuz & Ost-Orien',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '791,142 829,110 887,97 938,81 988,85 1047,58 1106,66 1140,80 1150,129 1159,171 1148,221 1167,261 1197,304 1146,289 1100,293 1045,303 996,295 961,293 930,272 924,231 899,212 858,203 827,184 797,167',
    pin: { x: 1033, y: 193 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Karak-Iseon & Corredor Verde',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '1140,80 1167,76 1207,66 1267,54 1299,59 1329,104 1356,120 1400,147 1449,184 1398,188 1361,179 1323,189 1288,210 1248,230 1211,249 1167,261 1148,221 1159,171 1150,129',
    pin: { x: 1273, y: 165 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Fronteira Cultural com Mei-Huon (5.2)',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '1167,261 1211,249 1248,230 1288,210 1323,189 1361,179 1398,188 1449,184 1434,205 1392,216 1360,245 1322,252 1278,280 1248,309 1197,304',
    pin: { x: 1345, y: 219 },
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
    circuitId: 'rust',
    circuitLabel: 'Circuito Marrom-avermelhado · Portos do Mar Interior & Imprensa de Kana',
    color: ATLAS_CIRCUITS.rust.color,
    glow: ATLAS_CIRCUITS.rust.glow,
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
    polygon: '306,300 320,249 351,213 401,188 458,175 518,171 566,156 634,152 701,151 764,161 802,187 823,235 822,292 825,338 811,387 790,434 758,477 705,517 644,539 582,552 535,566 480,560 431,536 388,507 363,464 355,427 328,387 309,345',
    pin: { x: 715, y: 277 },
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
    circuitId: 'rust',
    circuitLabel: 'Circuito Marrom-avermelhado · Portos Atlânticos & Kana',
    color: ATLAS_CIRCUITS.rust.color,
    glow: ATLAS_CIRCUITS.rust.glow,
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
    polygon: '306,314 339,311 380,324 413,339 431,369 436,406 465,431 440,459 417,475 382,460 359,426 329,390 311,357',
    pin: { x: 376, y: 370 },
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
    circuitId: 'rust',
    circuitLabel: 'Circuito Marrom-avermelhado · Arquipélagos do Noroeste',
    color: ATLAS_CIRCUITS.rust.color,
    glow: ATLAS_CIRCUITS.rust.glow,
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
    polygon: '306,300 320,249 351,213 401,188 458,175 518,171 566,156 634,152 701,151 724,176 690,216 646,231 598,249 551,248 505,272 462,285 431,309 413,339 380,324 339,311 306,314',
    pin: { x: 480, y: 248 },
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
    circuitId: 'rust',
    circuitLabel: 'Circuito Marrom-avermelhado · Polo de Imprensa & Finanças (Kana)',
    color: ATLAS_CIRCUITS.rust.color,
    glow: ATLAS_CIRCUITS.rust.glow,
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
    polygon: '603,344 629,319 659,304 691,317 709,351 712,390 698,429 676,457 631,461 587,450 556,437 578,401',
    pin: { x: 641, y: 391 },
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
    circuitId: 'rust',
    circuitLabel: 'Circuito Marrom-avermelhado · Escolas, Tratados & Portos Orientais',
    color: ATLAS_CIRCUITS.rust.color,
    glow: ATLAS_CIRCUITS.rust.glow,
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
    polygon: '701,151 764,161 802,187 823,235 822,292 825,338 811,387 790,434 758,477 714,473 676,457 698,429 712,390 709,351 691,317 659,304 648,268 646,231 690,216 724,176',
    pin: { x: 747, y: 373 },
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
    circuitId: 'rust',
    circuitLabel: 'Circuito Marrom-avermelhado · Cabotagem com Ma’isha (7.1 / 7.2)',
    color: ATLAS_CIRCUITS.rust.color,
    glow: ATLAS_CIRCUITS.rust.glow,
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
    polygon: '417,475 440,459 465,431 507,440 556,437 587,450 631,461 676,457 714,473 758,477 705,517 644,539 582,552 535,566 480,560 431,536 388,507',
    pin: { x: 562, y: 486 },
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
    circuitId: 'rust',
    circuitLabel: 'Circuito Marrom-avermelhado · Isolamento Autônomo no Centro do Mar Interior',
    color: ATLAS_CIRCUITS.rust.color,
    glow: ATLAS_CIRCUITS.rust.glow,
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
    polygon: '443,343 455,312 482,289 512,274 547,258 577,260 603,281 618,312 616,345 599,375 569,400 539,415 507,414 473,403 447,383 438,361',
    pin: { x: 535, y: 342 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Cordilheira de Kama, Vales de Monção e Arco Insular',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '919,328 957,302 1012,294 1065,296 1116,307 1172,315 1229,323 1278,310 1319,281 1367,256 1414,226 1447,221 1465,245 1468,289 1459,335 1475,382 1471,431 1456,460 1430,467 1391,450 1339,433 1301,418 1255,411 1203,395 1140,395 1084,386 1022,389 973,388 935,373 922,354',
    pin: { x: 1329, y: 342 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Cordilheira de Kama, Kama-Puri & Corredor Verde',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '919,328 957,302 1012,294 1065,296 1116,307 1172,315 1229,323 1278,310 1301,321 1315,352 1301,380 1301,418 1255,411 1203,395 1140,395 1084,386 1022,389 973,388 935,373 922,354',
    pin: { x: 1176, y: 355 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Porto Mei-Huon & Navegação Insular',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '1278,310 1319,281 1367,256 1414,226 1447,221 1465,245 1468,289 1459,335 1475,382 1471,431 1456,460 1430,467 1391,450 1339,433 1301,418 1301,380 1315,352 1301,321',
    pin: { x: 1396, y: 373 },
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
    circuitId: 'gold',
    circuitLabel: 'Circuito Amarelo-ouro · Confederação Marítima Ocidental',
    color: ATLAS_CIRCUITS.gold.color,
    glow: ATLAS_CIRCUITS.gold.glow,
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
    polygon: '27,405 49,374 91,353 119,323 164,315 206,293 248,303 278,319 302,358 311,394 340,422 357,453 371,497 365,528 340,547 309,560 285,601 258,634 225,651 200,650 170,633 152,601 113,577 86,569 56,548 30,518 22,477 23,436',
    pin: { x: 200, y: 456 },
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
    circuitId: 'gold',
    circuitLabel: 'Circuito Amarelo-ouro · Confederação de Tantumá',
    color: ATLAS_CIRCUITS.gold.color,
    glow: ATLAS_CIRCUITS.gold.glow,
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
    polygon: '113,356 136,324 169,313 206,300 245,312 272,334 289,362 288,391 270,419 242,432 212,426 184,437 153,423 126,405 113,382',
    pin: { x: 213, y: 360 },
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
    circuitId: 'gold',
    circuitLabel: 'Circuito Amarelo-ouro · Confederação de Tantumá',
    color: ATLAS_CIRCUITS.gold.color,
    glow: ATLAS_CIRCUITS.gold.glow,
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
    polygon: '289,403 297,386 314,399 330,419 347,448 357,482 356,508 335,528 308,522 286,500 258,487 253,467 270,433',
    pin: { x: 299, y: 453 },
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
    circuitId: 'gold',
    circuitLabel: 'Circuito Amarelo-ouro · Confederação de Tantumá',
    color: ATLAS_CIRCUITS.gold.color,
    glow: ATLAS_CIRCUITS.gold.glow,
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
    polygon: '91,521 118,500 151,489 188,495 219,483 250,495 275,519 290,550 284,581 266,613 238,640 214,646 189,630 171,601 146,585 111,575 88,556',
    pin: { x: 212, y: 554 },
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
    circuitId: 'gold',
    circuitLabel: 'Circuito Amarelo-ouro · Vinculação Cultural Ancestral com Ari-Ka-Uè (4)',
    color: ATLAS_CIRCUITS.gold.color,
    glow: ATLAS_CIRCUITS.gold.glow,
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
    polygon: '39,427 61,410 92,408 119,422 140,440 153,467 141,485 117,496 82,496 54,489 38,468 30,449',
    pin: { x: 94, y: 459 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Federação Austral (Circuitos de Cooperação)',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '711,576 726,547 750,514 776,493 798,458 826,434 858,427 872,444 888,460 903,474 917,472 897,440 876,415 861,379 866,350 885,341 905,354 924,376 959,391 987,394 1023,390 1058,389 1095,397 1129,415 1157,444 1162,465 1145,487 1151,518 1130,549 1105,566 1081,585 1050,611 1024,625 984,639 948,640 923,629 891,633 855,637 819,624 778,619 742,608 720,596',
    pin: { x: 947, y: 512 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Ligação Saheliana com Bacia Sul de Mereen (3.5)',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '754,513 776,493 798,458 826,434 858,427 872,444 888,460 903,474 917,472 928,496 927,522 898,535 861,529 831,525 798,538 770,538',
    pin: { x: 842, y: 480 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Planaltos de Amuth & Fendas de Men-Aj',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '861,379 866,350 885,341 905,354 924,376 959,391 987,394 1023,390 1058,389 1095,397 1129,415 1157,444 1162,465 1145,487 1111,478 1077,467 1045,472 1014,484 985,497 960,495 928,496 917,472 897,440 876,415',
    pin: { x: 1065, y: 430 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Rotas Fluviais & Cabotagem rumo a Iluilu (7.5)',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '711,576 726,547 750,514 754,513 770,538 798,538 831,525 861,529 898,535 927,522 949,547 953,576 938,605 923,629 891,633 855,637 819,624 778,619 742,608 720,596',
    pin: { x: 887, y: 559 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Comércio Oceânico & Entrepostos em Tobokata (8)',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '928,496 960,495 985,497 1014,484 1045,472 1068,487 1079,518 1076,550 1065,584 1050,611 1024,625 984,639 948,640 923,629 938,605 953,576 949,547 927,522',
    pin: { x: 1006, y: 548 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Lugar de Encontro da Federação Austral',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '1082,490 1097,481 1121,488 1136,501 1142,521 1131,542 1115,558 1097,555 1083,537 1079,517',
    pin: { x: 1109, y: 513 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Portos Livres & Entrepostos de Diáspora',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '1208,419 1228,413 1255,425 1288,435 1327,436 1360,446 1395,455 1425,473 1444,495 1450,519 1435,539 1403,548 1366,544 1330,549 1295,552 1263,561 1232,557 1210,541 1206,521 1218,498 1225,475 1211,453',
    pin: { x: 1327, y: 466 },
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
    circuitId: 'olive',
    circuitLabel: 'Circuito Verde-oliva · Porto Tobata & Ilhas Centrais e Meridionais',
    color: ATLAS_CIRCUITS.olive.color,
    glow: ATLAS_CIRCUITS.olive.glow,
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
    polygon: '1228,504 1263,484 1292,488 1327,494 1363,487 1400,496 1427,512 1435,539 1403,548 1366,544 1330,549 1295,552 1263,561 1232,557 1210,541 1206,521',
    pin: { x: 1327, y: 514 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Dongi-Aba & Conexão com Tobokata (8)',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '1154,644 1175,611 1211,586 1253,557 1291,546 1332,546 1365,550 1405,542 1447,546 1482,556 1522,570 1556,597 1579,631 1583,660 1568,691 1549,715 1534,748 1497,762 1456,763 1416,749 1380,734 1337,740 1305,741 1266,720 1231,714 1194,692 1165,669',
    pin: { x: 1493, y: 624 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Ponto de Contato em Dongi-Aba',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '1154,644 1175,611 1211,586 1236,597 1264,612 1306,617 1348,620 1387,609 1417,599 1452,600 1481,616 1516,621 1556,597 1579,631 1583,660 1568,691 1549,715 1534,748 1497,762 1456,763 1416,749 1380,734 1337,740 1305,741 1266,720 1231,714 1194,692 1165,669',
    pin: { x: 1365, y: 648 },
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
    circuitId: 'rose',
    circuitLabel: 'Circuito Rosa-antigo · Mares Rasos e Recifes rumo a Tobokata (8)',
    color: ATLAS_CIRCUITS.rose.color,
    glow: ATLAS_CIRCUITS.rose.glow,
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
    polygon: '1211,586 1253,557 1291,546 1332,546 1365,550 1405,542 1447,546 1482,556 1522,570 1556,597 1516,621 1481,616 1452,600 1417,599 1387,609 1348,620 1306,617 1264,612 1236,597',
    pin: { x: 1334, y: 578 },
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
    circuitId: 'gold',
    circuitLabel: 'Circuito Amarelo-ouro · Memória dos Planaltos de Amuth (7.2)',
    color: ATLAS_CIRCUITS.gold.color,
    glow: ATLAS_CIRCUITS.gold.glow,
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
    polygon: '0,851 86,815 166,787 224,779 286,759 343,735 403,736 472,739 532,743 598,759 653,759 708,747 764,724 831,714 892,718 961,740 1016,765 1071,774 1135,774 1194,792 1260,804 1321,808 1387,822 1451,830 1512,836 1577,857 1672,882 1672,941 0,941',
    pin: { x: 861, y: 843 },
    isMacrorregionBadge: true,
  },
];

// O contorno de Mereen tem um vazio independente para Ari-Ka-Uè.
// fillRule="evenodd" no SVG preserva o recorte visual e a área de clique.
const ariKaUe = ATLAS_ZONES.find(zone => zone.id === '4');
export const ATLAS_ZONE_PATHS: Readonly<Record<string, string>> = Object.fromEntries(
  ATLAS_ZONES.map(zone => [zone.id,
    atlasRoundedPath(zone.polygon) + (zone.id === '3' && ariKaUe ? ` ${atlasRoundedPath(ariKaUe.polygon)}` : '')
  ])
);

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

export interface AtlasDetailedMapHotspot {
  zoneId: string;
  label: string;
  x: number;
  y: number;
}

export interface AtlasDetailedMap {
  id: string;
  shortLabel: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  macroIds: string[];
  zoneIds: string[];
  hotspots: AtlasDetailedMapHotspot[];
}

export const ATLAS_DETAILED_MAPS: AtlasDetailedMap[] = [
  {
    id: 'kuzde_meihuon',
    shortLabel: "2·5 Kuzde & Ra'Kama",
    title: "Kuzde & Ra'Kama / Mei-Huon — Regiões 2 e 5",
    subtitle: 'Subdivisões 2.1 Orieth · 2.2 Iseon · 2.3 Choson · 5.1 Ra’Kama · 5.2 Mei-Huon',
    imageUrl: '/assets/aistudio/Atlas_Fant_stico_de_Kuzde_e_Mei-Huon_35737123.png',
    macroIds: ['2', '5'],
    zoneIds: ['2', '2.1', '2.2', '2.3', '5', '5.1', '5.2'],
    hotspots: [
      { zoneId: '2.1', label: '2.1 Orieth', x: 32.0, y: 27.5 },
      { zoneId: '2.2', label: '2.2 Iseon', x: 70.5, y: 22.5 },
      { zoneId: '2.3', label: '2.3 Choson', x: 74.5, y: 40.5 },
      { zoneId: '5.1', label: "5.1 Ra'Kama", x: 42.5, y: 66.5 },
      { zoneId: '5.2', label: '5.2 Mei-Huon', x: 80.5, y: 66.5 },
    ],
  },
  {
    id: 'mereen_arikaue',
    shortLabel: '3·4 Mereen & Ari-Ka-Uè',
    title: 'Mereen & Ari-Ka-Uè — Regiões 3 e 4',
    subtitle: 'Subdivisões 3.1 · 3.2 · 3.3 · 3.4 · 3.5 e 4 Ari-Ka-Uè',
    imageUrl: '/assets/aistudio/Mapa_Antigo_de_Mereen_e_Ari-Ka-U__373ccfa5.png',
    macroIds: ['3', '4'],
    zoneIds: ['3', '3.1', '3.2', '3.3', '3.4', '3.5', '4'],
    hotspots: [
      { zoneId: '3.2', label: '3.2 Norte Atlântico e Celta', x: 35.0, y: 13.5 },
      { zoneId: '4', label: '4 Ari-Ka-Uè', x: 47.0, y: 35.0 },
      { zoneId: '3.4', label: '3.4 Oriente Helênico', x: 84.5, y: 44.5 },
      { zoneId: '3.1', label: '3.1 Ocidente Ibérico-Lusófono', x: 17.5, y: 57.0 },
      { zoneId: '3.3', label: '3.3 Centro Itálico', x: 59.0, y: 50.5 },
      { zoneId: '3.5', label: '3.5 Bacia Mediterrânea Sul', x: 44.5, y: 77.5 },
    ],
  },
  {
    id: 'tantuma',
    shortLabel: '6 Tantumá',
    title: 'Arquipélago de Tantumá — Região 6',
    subtitle: 'Subdivisões 6.1 Mayantun · 6.2 Anaské · 6.3 Aztanak · 6.4 Tupaguá',
    imageUrl: '/assets/aistudio/Atlas_Fant_stico_do_Arquip_lago_de_Tantum__612eec83.png',
    macroIds: ['6'],
    zoneIds: ['6', '6.1', '6.2', '6.3', '6.4'],
    hotspots: [
      { zoneId: '6.1', label: '6.1 Mayantun', x: 45.5, y: 17.5 },
      { zoneId: '6.4', label: '6.4 Tupaguá', x: 21.5, y: 44.0 },
      { zoneId: '6.2', label: '6.2 Anaské', x: 74.0, y: 46.0 },
      { zoneId: '6.3', label: '6.3 Aztanak', x: 44.5, y: 72.0 },
    ],
  },
  {
    id: 'maisha',
    shortLabel: "7 Ma'isha",
    title: "Ma'isha — Região 7",
    subtitle: "Subdivisões 7.1 Ofoá · 7.2 Bag'Batè · 7.3 Igbô · 7.4 Nairóbi · 7.5 Iluilu",
    imageUrl: '/assets/aistudio/Atlas_Antigo_da_Regi_o_Ma_isha_38575e69.png',
    macroIds: ['7'],
    zoneIds: ['7', '7.1', '7.2', '7.3', '7.4', '7.5'],
    hotspots: [
      { zoneId: '7.1', label: '7.1 Ofoá', x: 29.0, y: 29.5 },
      { zoneId: '7.2', label: "7.2 Bag'Batè", x: 58.0, y: 30.0 },
      { zoneId: '7.3', label: '7.3 Igbô', x: 24.0, y: 64.0 },
      { zoneId: '7.4', label: '7.4 Nairóbi', x: 56.5, y: 64.0 },
      { zoneId: '7.5', label: '7.5 Iluilu', x: 86.5, y: 48.5 },
    ],
  },
  {
    id: 'tobokata_abudonga',
    shortLabel: '8·9 Tobokata & Abudonga',
    title: 'Tobokata & Abudonga — Regiões 8 e 9',
    subtitle: 'Subdivisões 8.1 Tobokata · 9.1 Abudonga Sul (Dongi) · 9.2 Abudonga Norte',
    imageUrl: '/assets/aistudio/Mapa_Antigo_de_Tobokata_e_Abudonga_09ab8f0e.png',
    macroIds: ['8', '9'],
    zoneIds: ['8', '8.1', '9', '9.1', '9.2'],
    hotspots: [
      { zoneId: '8.1', label: '8.1 Tobokata', x: 37.0, y: 25.0 },
      { zoneId: '9.2', label: '9.2 Abudonga Norte', x: 51.5, y: 40.5 },
      { zoneId: '9.1', label: '9.1 Abudonga Sul', x: 51.0, y: 64.5 },
    ],
  },
];

export function getDetailedMapForZone(zoneId: string): AtlasDetailedMap | null {
  if (!zoneId) return null;
  const direct = ATLAS_DETAILED_MAPS.find((m) => m.zoneIds.includes(zoneId));
  if (direct) return direct;
  const zone = ATLAS_ZONES.find((z) => z.id === zoneId);
  if (!zone) return null;
  return ATLAS_DETAILED_MAPS.find((m) => m.macroIds.includes(zone.macrorregionId)) || null;
}

