// Sistema Canônico de Qualidade (Estrelas) & Orçamento de PA — Bruxo V2.0
// Ponto Zero de referência: 3★ Comum = 0 PA (perfil-base do arquétipo).
// 1★ Lixo / Sucata (-4 PA) | 2★ Ruim / Precário (-2 PA) | 3★ Comum (0 PA)
// 4★ Bom (+4 PA) | 5★ Superior (+9 PA) | 6★ Excelente (+15 PA)
// 7★ Obra-prima (+22 PA) | 8★ Lendário (+30 PA) | 9★ Mítico (+40 PA)

export interface ItemRarityDefinition {
  stars: number; // 1 a 9
  starSymbol: string; // '1★' a '9★'
  name: string;
  description: string;
  color: string;
  border: string;
  glow: string;
  bgGlow: string;
  badgeBg: string;
  text: string;
}

export const ITEM_RARITIES: Record<number, ItemRarityDefinition> = {
  1: {
    stars: 1,
    starSymbol: '1★',
    name: 'Lixo / Sucata',
    description: 'Equipamento defeituoso ou sucateado, abaixo do padrão comum (-4 PA).',
    color: '#78716c',
    border: 'border-stone-500/40',
    glow: 'shadow-none',
    bgGlow: 'bg-stone-500/10',
    badgeBg: 'bg-stone-500/20 text-stone-300 border-stone-500/30',
    text: 'text-stone-300',
  },
  2: {
    stars: 2,
    starSymbol: '2★',
    name: 'Ruim / Precário',
    description: 'Fabricação precária com falhas mecânicas evidentes (-2 PA).',
    color: '#94a3b8',
    border: 'border-slate-500/40',
    glow: 'shadow-none',
    bgGlow: 'bg-slate-500/10',
    badgeBg: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    text: 'text-slate-300',
  },
  3: {
    stars: 3,
    starSymbol: '3★',
    name: 'Comum',
    description: 'Ponto Zero de referência do sistema (0 PA). Arquétipo padrão balanceado.',
    color: '#22c55e',
    border: 'border-emerald-500/40',
    glow: 'shadow-[0_0_10px_rgba(34,197,94,0.28)]',
    bgGlow: 'bg-emerald-500/10',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    text: 'text-emerald-400',
  },
  4: {
    stars: 4,
    starSymbol: '4★',
    name: 'Bom',
    description: 'Fabricação aprimorada de boa confiabilidade e acabamento (+4 PA).',
    color: '#0ea5e9',
    border: 'border-sky-500/50',
    glow: 'shadow-[0_0_12px_rgba(14,165,233,0.4)]',
    bgGlow: 'bg-sky-500/15',
    badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    text: 'text-sky-400',
  },
  5: {
    stars: 5,
    starSymbol: '5★',
    name: 'Superior',
    description: 'Equipamento superior forjado para combates exigentes (+9 PA).',
    color: '#a855f7',
    border: 'border-purple-500/50',
    glow: 'shadow-[0_0_14px_rgba(168,85,247,0.45)]',
    bgGlow: 'bg-purple-500/15',
    badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    text: 'text-purple-400',
  },
  6: {
    stars: 6,
    starSymbol: '6★',
    name: 'Excelente',
    description: 'Peça excepcional de altíssimo desempenho artesanal (+15 PA).',
    color: '#f97316',
    border: 'border-orange-500/60',
    glow: 'shadow-[0_0_16px_rgba(249,115,22,0.5)]',
    bgGlow: 'bg-orange-500/15',
    badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    text: 'text-orange-400',
  },
  7: {
    stars: 7,
    starSymbol: '7★',
    name: 'Obra-prima',
    description: 'Obra-prima histórica forjada com maestria ímpar (+22 PA).',
    color: '#eab308',
    border: 'border-yellow-400/70',
    glow: 'shadow-[0_0_22px_rgba(234,179,8,0.65)] ring-1 ring-yellow-400/40',
    bgGlow: 'bg-yellow-500/20',
    badgeBg: 'bg-yellow-500/25 text-yellow-300 border-yellow-400/60',
    text: 'text-yellow-300',
  },
  8: {
    stars: 8,
    starSymbol: '8★',
    name: 'Lendário',
    description: 'Relíquia lendária de renome; libera indestrutibilidade física (+30 PA).',
    color: '#06b6d4',
    border: 'border-cyan-400/80',
    glow: 'shadow-[0_0_24px_rgba(6,182,212,0.7)] ring-1 ring-cyan-300/50',
    bgGlow: 'bg-cyan-500/20',
    badgeBg: 'bg-cyan-500/25 text-cyan-200 border-cyan-400/60',
    text: 'text-cyan-300',
  },
  9: {
    stars: 9,
    starSymbol: '9★',
    name: 'Mítico',
    description: 'O ápice mítico e insuperável de criação (+40 PA).',
    color: '#ec4899',
    border: 'border-pink-500/90',
    glow: 'shadow-[0_0_28px_rgba(236,72,153,0.8)] ring-1 ring-pink-400/70',
    bgGlow: 'bg-pink-500/25',
    badgeBg: 'bg-pink-500/30 text-pink-200 border-pink-400/70',
    text: 'text-pink-300 font-extrabold',
  },
};

export const ITEM_RARITY_LIST: ItemRarityDefinition[] = [
  ITEM_RARITIES[1],
  ITEM_RARITIES[2],
  ITEM_RARITIES[3],
  ITEM_RARITIES[4],
  ITEM_RARITIES[5],
  ITEM_RARITIES[6],
  ITEM_RARITIES[7],
  ITEM_RARITIES[8],
  ITEM_RARITIES[9],
];

/**
 * Identifica a qualidade canônica de um item a partir de estrelas ou menção textual.
 */
export function resolveItemRarity(item: any): ItemRarityDefinition {
  if (!item) return ITEM_RARITIES[3];

  const explicitStars = Number(item.stars || item.rarityStars);
  if (!isNaN(explicitStars) && explicitStars >= 1 && explicitStars <= 9) {
    return ITEM_RARITIES[explicitStars];
  }

  const explicitRarity = String(item.rarity || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  const extras = String(('extras' in item ? item.extras : '') || '').toLowerCase();
  const desc = String(('description' in item ? item.description : '') || '').toLowerCase();
  const fullText = `${explicitRarity} ${name} ${extras} ${desc}`;

  if (fullText.includes('9*') || fullText.includes('9★') || fullText.includes('mítico') || fullText.includes('mitico') || fullText.includes('primordial')) {
    return ITEM_RARITIES[9];
  }
  if (fullText.includes('8*') || fullText.includes('8★') || fullText.includes('lendári') || fullText.includes('lendario') || fullText.includes('transcendente')) {
    return ITEM_RARITIES[8];
  }
  if (fullText.includes('7*') || fullText.includes('7★') || fullText.includes('obra-prima') || fullText.includes('obra prima') || fullText.includes('divino')) {
    return ITEM_RARITIES[7];
  }
  if (fullText.includes('6*') || fullText.includes('6★') || fullText.includes('excelente')) {
    return ITEM_RARITIES[6];
  }
  if (fullText.includes('5*') || fullText.includes('5★') || fullText.includes('superior')) {
    return ITEM_RARITIES[5];
  }
  if (fullText.includes('4*') || fullText.includes('4★') || fullText.includes('bom') || fullText.includes('épic')) {
    return ITEM_RARITIES[4];
  }
  if (fullText.includes('3*') || fullText.includes('3★') || fullText.includes('comum') || fullText.includes('common')) {
    return ITEM_RARITIES[3];
  }
  if (fullText.includes('2*') || fullText.includes('2★') || fullText.includes('ruim') || fullText.includes('precári') || fullText.includes('precario')) {
    return ITEM_RARITIES[2];
  }
  if (fullText.includes('1*') || fullText.includes('1★') || fullText.includes('lixo') || fullText.includes('sucata')) {
    return ITEM_RARITIES[1];
  }

  return ITEM_RARITIES[3];
}

// ==========================================
// SISTEMA DE CRAFTING & BALANCEAMENTO V2.0 (PA)
// ==========================================

export interface CraftingLevelCeilings {
  reducao_ap: number; // Limite proposto por perfil (-3 max)
  precisao: number;
  passo_dado: number;
  dano_fixo: number;
  indestrutibilidade_sugerida: boolean;
}

export interface CraftingLevelBudget {
  nivel: number;
  stars: number;
  raridade: string;
  pa: number;
  tetos: CraftingLevelCeilings;
  descricao: string;
}

export const ITEM_CRAFTING_BUDGETS: Record<number, CraftingLevelBudget> = {
  1: {
    nivel: 1,
    stars: 1,
    raridade: 'Lixo / Sucata',
    pa: -4,
    tetos: { reducao_ap: 0, precisao: 0, passo_dado: 0, dano_fixo: 0, indestrutibilidade_sugerida: false },
    descricao: 'Item abaixo do padrão comum (-4 PA): exige defeitos reais compatíveis (ex: +AP, -Precisão, -Res).'
  },
  2: {
    nivel: 2,
    stars: 2,
    raridade: 'Ruim / Precário',
    pa: -2,
    tetos: { reducao_ap: 0, precisao: 0, passo_dado: 0, dano_fixo: 0, indestrutibilidade_sugerida: false },
    descricao: 'Fabricação precária (-2 PA): apresenta falha estrutural ou cadência piorada frente ao arquétipo 3★.'
  },
  3: {
    nivel: 3,
    stars: 3,
    raridade: 'Comum',
    pa: 0,
    tetos: { reducao_ap: 0, precisao: 0, passo_dado: 0, dano_fixo: 0, indestrutibilidade_sugerida: false },
    descricao: 'Ponto Zero (0 PA): arquétipo base da categoria. Variações estéticas não custam PA.'
  },
  4: {
    nivel: 4,
    stars: 4,
    raridade: 'Bom',
    pa: 4,
    tetos: { reducao_ap: -1, precisao: 1, passo_dado: 1, dano_fixo: 1, indestrutibilidade_sugerida: false },
    descricao: 'Fabricação aprimorada (+4 PA): permite -1 AP (4 PA), +1 Precisão (3 PA) ou +1 passo de dado (3 PA).'
  },
  5: {
    nivel: 5,
    stars: 5,
    raridade: 'Superior',
    pa: 9,
    tetos: { reducao_ap: -2, precisao: 2, passo_dado: 2, dano_fixo: 2, indestrutibilidade_sugerida: false },
    descricao: 'Equipamento superior (+9 PA): permite -2 AP (4+5=9 PA) ou combinações de dano, precisão e resistência.'
  },
  6: {
    nivel: 6,
    stars: 6,
    raridade: 'Excelente',
    pa: 15,
    tetos: { reducao_ap: -3, precisao: 3, passo_dado: 3, dano_fixo: 3, indestrutibilidade_sugerida: false },
    descricao: 'Excelente (+15 PA): atinge -3 AP máximo regular (4+5+6=15 PA) ou refino amplo entre múltiplos perfis.'
  },
  7: {
    nivel: 7,
    stars: 7,
    raridade: 'Obra-prima',
    pa: 22,
    tetos: { reducao_ap: -3, precisao: 3, passo_dado: 3, dano_fixo: 3, indestrutibilidade_sugerida: false },
    descricao: 'Obra-prima (+22 PA): aprimoramentos profundos em Swing/Thrust, bloqueio, proteção /N e integridade.'
  },
  8: {
    nivel: 8,
    stars: 8,
    raridade: 'Lendário',
    pa: 30,
    tetos: { reducao_ap: -3, precisao: 3, passo_dado: 3, dano_fixo: 3, indestrutibilidade_sugerida: true },
    descricao: 'Lendário (+30 PA): libera Indestrutibilidade Física (24 PA) e sinergias de alto impacto.'
  },
  9: {
    nivel: 9,
    stars: 9,
    raridade: 'Mítico',
    pa: 40,
    tetos: { reducao_ap: -3, precisao: 3, passo_dado: 3, dano_fixo: 3, indestrutibilidade_sugerida: true },
    descricao: 'Mítico (+40 PA): orçamento máximo para artefatos singulares e equipamentos de elite absoluta.'
  }
};

/**
 * Mapeia saldo líquido de PA (-4 a +40+) para a respectiva qualidade (1★ a 9★).
 */
export function resolveItemRarityByPA(totalPA: number): CraftingLevelBudget {
  const pa = Number(totalPA) || 0;
  for (let lvl = 9; lvl >= 1; lvl--) {
    const budget = ITEM_CRAFTING_BUDGETS[lvl];
    if (pa >= budget.pa) {
      return budget;
    }
  }
  return ITEM_CRAFTING_BUDGETS[1];
}

export const GLOBAL_ABSOLUTE_LIMITS = {
  ap_minimo_absoluto: 1,
  esquiva_ap_minimo: 2,
  bloqueio_ap_minimo: 2,
  limite_reducoes_ap_por_perfil: 3,
  cobertura_minima: 0,
  cobertura_maxima: 5,
  protecao_melhor_divisor: 2, // /2
  protecao_pior_divisor: 5, // /5
  limite_creditos_defeitos_percentual: 0.5, // min(50% custos positivos, 50% orcamento estrelas)
};

export const V2_MARGINAL_COSTS = {
  arma_acao: {
    ap_menos_1: [4, 5, 6], // acumulados: 4, 9, 15 (max 3 niveis, min AP 1)
    ap_mais_1_credito: [-2, -1], // max 2 niveis
    precisao_mais_1: [3, 4, 5], // max 3 niveis
    precisao_menos_1_credito: [-2, -1], // max 2 niveis
    dado_mais_1: [3, 4, 5], // 1d4 -> 1d6 -> 1d8 -> 1d10 -> 1d12 (max 3 niveis)
    dado_menos_1_credito: [-2, -1], // max 2 niveis
    dano_fixo_mais_1: [2, 3, 4], // max 3 niveis
    dano_fixo_menos_1_credito: [-1], // max 1 nivel
    impacto_1_ap_mais_cedo: 4, // provisorio
    dano_secundario_mesma_acao: 3,
  },
  arma_geral: {
    alcance_mais_1: [2, 3], // max 2 niveis
    alcance_menos_1_credito: [-1], // max 1 nivel
    resistencia_mais_1: 1,
    resistencia_menos_1_credito: -1, // max 2 niveis
    durabilidade_mais_2: 1,
    durabilidade_menos_2_credito: -1, // max 2 niveis
    apara_bloqueio_menos_1_ap: [3, 5], // min 2 AP
    apara_bloqueio_mais_1_ap_credito: -2, // max 1 nivel
  },
  armadura: {
    cobertura_mais_1_por_regiao: [3, 5], // max cobertura 5
    cobertura_menos_1_credito: -2, // max 1 nivel
    protecao_5_para_4: 2,
    protecao_4_para_3: 3,
    protecao_3_para_2: 5,
    protecao_2_para_3_credito: -3,
    protecao_3_para_4_credito: -2,
    protecao_4_para_5_credito: -1,
    resistencia_mais_1: 1,
    durabilidade_mais_2: 1,
    penalidade_esquiva_mais_1_ap_credito: -3, // max 1 nivel
    reduzir_penalidade_esquiva_1_ap: 4,
  },
  escudo: {
    bloqueio_menos_1_ap: [4, 6], // min 2 AP
    bloqueio_mais_1_ap_credito: -2, // max 2 niveis
    resistencia_mais_1: 1,
    durabilidade_mais_2: 1,
  },
  acessorio: {
    precisao_mais_1_condicional: 3,
    precisao_mais_1_todos_ataques: 8,
    dado_mais_1_pericia_condicional: 10,
    dado_mais_1_pericia_permanente: 18,
    atributo_mais_1: 20,
    utilidade_pontual_min: 1,
    utilidade_pontual_max: 4,
    sem_desgaste_convencional: 8,
    indestrutibilidade_fisica: 24, // 8★+ sugerida
  },
};

export function sumMarginalCost(levels: number, marginalCosts: number[]): number {
  let total = 0;
  for (let i = 0; i < levels; i++) {
    const cost = i < marginalCosts.length ? marginalCosts[i] : marginalCosts[marginalCosts.length - 1];
    total += cost;
  }
  return total;
}

/**
 * Retorna as regras de criação completas para um determinado nível / estrela (1 a 9).
 */
export function getItemCraftingBudget(starsOrLevel: number): CraftingLevelBudget {
  const lvl = Math.max(1, Math.min(9, Math.floor(Number(starsOrLevel) || 3)));
  return ITEM_CRAFTING_BUDGETS[lvl] || ITEM_CRAFTING_BUDGETS[3];
}

/**
 * Retorna o limite máximo de crédito em PA recuperável por defeitos acima de 3★.
 * Regra V2: min(50% da soma dos custos positivos, 50% do orçamento de estrelas).
 */
export function getMaxDrawbackPAReturn(starsOrLevel: number, positiveCostsSum?: number): number {
  const budget = getItemCraftingBudget(starsOrLevel);
  if (budget.pa <= 0) return Math.abs(budget.pa);
  const halfBudget = Math.floor(budget.pa * GLOBAL_ABSOLUTE_LIMITS.limite_creditos_defeitos_percentual);
  if (typeof positiveCostsSum === 'number' && positiveCostsSum >= 0) {
    const halfPositive = Math.floor(positiveCostsSum * GLOBAL_ABSOLUTE_LIMITS.limite_creditos_defeitos_percentual);
    return Math.min(halfBudget, halfPositive);
  }
  return halfBudget;
}
