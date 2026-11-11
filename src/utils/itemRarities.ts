// Sistema Canônico de Raridade & Força de Itens - Aurora RPG
// Ranking oficial medido pela quantidade de estrelas (*):
// 1★ Comum – O padrão básico do dia a dia.
// 2★ Incomum – Qualidade superior, apresentando pequenas melhorias em relação ao padrão.
// 3★ Raro – Escasso e valioso, com características únicas e difíceis de encontrar.
// 4★ Épico – Excepcionalmente poderoso e forjado com maestria.
// 5★ Lendário – Itens de grande renome, geralmente únicos e com poder inestimável.
// 6★ Mítico – Tão absurdamente raros que sua existência é considerada um mito.
// 7★ Divino – Imbuído com a essência e o poder de deuses ou entidades superiores.
// 8★ Transcendente – Ultrapassa as leis físicas e a realidade conhecida do seu universo.
// 9★ Primordial – O ápice perfeito e insuperável, a raridade final do sistema.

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
    name: 'Comum',
    description: 'O padrão básico do dia a dia.',
    color: '#94a3b8',
    border: 'border-slate-500/40',
    glow: 'shadow-none',
    bgGlow: 'bg-slate-500/10',
    badgeBg: 'bg-slate-500/20 text-slate-300 border-slate-500/30',
    text: 'text-slate-300',
  },
  2: {
    stars: 2,
    starSymbol: '2★',
    name: 'Incomum',
    description: 'Qualidade superior, apresentando pequenas melhorias em relação ao padrão.',
    color: '#22c55e',
    border: 'border-emerald-500/40',
    glow: 'shadow-[0_0_10px_rgba(34,197,94,0.3)]',
    bgGlow: 'bg-emerald-500/10',
    badgeBg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    text: 'text-emerald-400',
  },
  3: {
    stars: 3,
    starSymbol: '3★',
    name: 'Raro',
    description: 'Escasso e valioso, com características únicas e difíceis de encontrar.',
    color: '#0ea5e9',
    border: 'border-sky-500/50',
    glow: 'shadow-[0_0_12px_rgba(14,165,233,0.4)]',
    bgGlow: 'bg-sky-500/15',
    badgeBg: 'bg-sky-500/20 text-sky-300 border-sky-500/40',
    text: 'text-sky-400',
  },
  4: {
    stars: 4,
    starSymbol: '4★',
    name: 'Épico',
    description: 'Excepcionalmente poderoso e forjado com maestria.',
    color: '#a855f7',
    border: 'border-purple-500/50',
    glow: 'shadow-[0_0_14px_rgba(168,85,247,0.45)]',
    bgGlow: 'bg-purple-500/15',
    badgeBg: 'bg-purple-500/20 text-purple-300 border-purple-500/40',
    text: 'text-purple-400',
  },
  5: {
    stars: 5,
    starSymbol: '5★',
    name: 'Lendário',
    description: 'Itens de grande renome, geralmente únicos e com poder inestimável.',
    color: '#f97316',
    border: 'border-orange-500/60',
    glow: 'shadow-[0_0_16px_rgba(249,115,22,0.5)]',
    bgGlow: 'bg-orange-500/15',
    badgeBg: 'bg-orange-500/20 text-orange-300 border-orange-500/40',
    text: 'text-orange-400',
  },
  6: {
    stars: 6,
    starSymbol: '6★',
    name: 'Mítico',
    description: 'Tão absurdamente raros que sua existência é considerada um mito.',
    color: '#ef4444',
    border: 'border-red-500/60',
    glow: 'shadow-[0_0_18px_rgba(239,68,68,0.55)]',
    bgGlow: 'bg-red-500/15',
    badgeBg: 'bg-red-500/20 text-red-300 border-red-500/40',
    text: 'text-red-400',
  },
  7: {
    stars: 7,
    starSymbol: '7★',
    name: 'Divino',
    description: 'Imbuído com a essência e o poder de deuses ou entidades superiores.',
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
    name: 'Transcendente',
    description: 'Ultrapassa as leis físicas e a realidade conhecida do seu universo.',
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
    name: 'Primordial',
    description: 'O ápice perfeito e insuperável, a raridade final do sistema.',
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
 * Identifica a raridade canônica de um item a partir de estrelas ou menção textual.
 */
export function resolveItemRarity(item: any): ItemRarityDefinition {
  if (!item) return ITEM_RARITIES[1];

  // 1. Verificação explícita de estrelas numéricas (1 a 9)
  const explicitStars = Number(item.stars || item.rarityStars);
  if (!isNaN(explicitStars) && explicitStars >= 1 && explicitStars <= 9) {
    return ITEM_RARITIES[explicitStars];
  }

  // 2. Análise de texto
  const explicitRarity = String(item.rarity || '').toLowerCase();
  const name = String(item.name || '').toLowerCase();
  const extras = String(('extras' in item ? item.extras : '') || '').toLowerCase();
  const desc = String(('description' in item ? item.description : '') || '').toLowerCase();
  const fullText = `${explicitRarity} ${name} ${extras} ${desc}`;

  // 9★ Primordial
  if (fullText.includes('9*') || fullText.includes('9★') || fullText.includes('primordial')) {
    return ITEM_RARITIES[9];
  }
  // 8★ Transcendente
  if (fullText.includes('8*') || fullText.includes('8★') || fullText.includes('transcendente') || fullText.includes('transcendent')) {
    return ITEM_RARITIES[8];
  }
  // 7★ Divino
  if (fullText.includes('7*') || fullText.includes('7★') || fullText.includes('divino') || fullText.includes('divine') || fullText.includes('deus')) {
    return ITEM_RARITIES[7];
  }
  // 6★ Mítico
  if (fullText.includes('6*') || fullText.includes('6★') || fullText.includes('mítico') || fullText.includes('mitico') || fullText.includes('mythic')) {
    return ITEM_RARITIES[6];
  }
  // 5★ Lendário
  if (fullText.includes('5*') || fullText.includes('5★') || fullText.includes('lendári') || fullText.includes('legendary') || fullText.includes('sagrado')) {
    return ITEM_RARITIES[5];
  }
  // 4★ Épico
  if (fullText.includes('4*') || fullText.includes('4★') || fullText.includes('épic') || fullText.includes('epic') || fullText.includes('constelar')) {
    return ITEM_RARITIES[4];
  }
  // 3★ Raro
  if (fullText.includes('3*') || fullText.includes('3★') || fullText.includes('raro') || fullText.includes('rare') || fullText.includes('valioso')) {
    return ITEM_RARITIES[3];
  }
  // 2★ Incomum
  if (fullText.includes('2*') || fullText.includes('2★') || fullText.includes('incomum') || fullText.includes('uncommon') || fullText.includes('superior')) {
    return ITEM_RARITIES[2];
  }
  // 1★ Comum
  if (fullText.includes('1*') || fullText.includes('1★') || fullText.includes('comum') || fullText.includes('common') || fullText.includes('básico')) {
    return ITEM_RARITIES[1];
  }

  // Padrão canônico
  return ITEM_RARITIES[1];
}

/**
 * Mapeia pontos de PA (Pontos de Aprimoramento) para a respectiva raridade e estrelas canônicas (1★ a 9★).
 */
export function resolveItemRarityByPA(totalPA: number): CraftingLevelBudget {
  const pa = Math.max(0, Number(totalPA) || 0);
  // Percorre do 9★ até o 1★ encontrando o maior tier cujo PA necessário seja <= pa
  for (let lvl = 9; lvl >= 1; lvl--) {
    const budget = ITEM_CRAFTING_BUDGETS[lvl];
    if (pa >= budget.pa) {
      return budget;
    }
  }
  return ITEM_CRAFTING_BUDGETS[1];
}

// ==========================================
// SISTEMA DE CRAFTING & BALANCEAMENTO DE ITENS (PA)
// ==========================================

export interface CraftingLevelCeilings {
  reducao_ap: number; // Redução máxima em AP (ex: 0, -1, -2, -3)
  precisao: number; // Bônus máximo de precisão (+0, +1, +2, +3)
  passo_dado: number; // Passos máximos de dado (+0, +1, +2, +3)
  dano_fixo: number; // Bônus máximo de dano fixo (+0, +1, +2, +3)
  agravado_liberado: boolean;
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
    raridade: 'Comum',
    pa: 0,
    tetos: { reducao_ap: 0, precisao: 0, passo_dado: 0, dano_fixo: 0, agravado_liberado: false },
    descricao: 'Chassi base mundano padrão (0 PA). Ações compensam vantagens com desvantagens.'
  },
  2: {
    nivel: 2,
    stars: 2,
    raridade: 'Incomum',
    pa: 2,
    tetos: { reducao_ap: 0, precisao: 0, passo_dado: 0, dano_fixo: 1, agravado_liberado: false },
    descricao: 'Qualidade superior forjada com esmero (+1 Dano Fixo ou Resistência/Durabilidade).'
  },
  3: {
    nivel: 3,
    stars: 3,
    raridade: 'Raro',
    pa: 5,
    tetos: { reducao_ap: 0, precisao: 1, passo_dado: 1, dano_fixo: 1, agravado_liberado: false },
    descricao: 'Peça valiosa e encantada (permite +1 passo de dado, +1 precisão ou +1 dano fixo).'
  },
  4: {
    nivel: 4,
    stars: 4,
    raridade: 'Épico',
    pa: 9,
    tetos: { reducao_ap: -1, precisao: 1, passo_dado: 1, dano_fixo: 1, agravado_liberado: false },
    descricao: 'Forjado com mestria heroica (libera -1 AP e combinações raras de vantagens).'
  },
  5: {
    nivel: 5,
    stars: 5,
    raridade: 'Lendário',
    pa: 14,
    tetos: { reducao_ap: -1, precisao: 2, passo_dado: 2, dano_fixo: 2, agravado_liberado: false },
    descricao: 'Arma ou armadura de renome histórico com propriedades formidáveis.'
  },
  6: {
    nivel: 6,
    stars: 6,
    raridade: 'Mítico',
    pa: 20,
    tetos: { reducao_ap: -2, precisao: 2, passo_dado: 2, dano_fixo: 2, agravado_liberado: false },
    descricao: 'Artefato com poder mítico capaz de definir o rumo de batalhas continentais.'
  },
  7: {
    nivel: 7,
    stars: 7,
    raridade: 'Divino',
    pa: 28,
    tetos: { reducao_ap: -2, precisao: 3, passo_dado: 2, dano_fixo: 2, agravado_liberado: true },
    descricao: 'Imbuído com essência de divindades. Libera dano de Severidade Agravada.'
  },
  8: {
    nivel: 8,
    stars: 8,
    raridade: 'Transcendente',
    pa: 38,
    tetos: { reducao_ap: -3, precisao: 3, passo_dado: 3, dano_fixo: 3, agravado_liberado: true },
    descricao: 'Transcende as leis físicas do universo e rompe limitações ordinárias.'
  },
  9: {
    nivel: 9,
    stars: 9,
    raridade: 'Primordial',
    pa: 50,
    tetos: { reducao_ap: -3, precisao: 3, passo_dado: 3, dano_fixo: 3, agravado_liberado: true },
    descricao: 'O ápice absoluto e insuperável da criação cosmológica.'
  }
};

export const GLOBAL_ABSOLUTE_LIMITS = {
  precisao_fixa_maxima: 5,
  cobertura_maxima: 5,
  alcance_maximo: 4,
  reducao_ap_maxima: -3,
  ap_minimo_ataque: 2,
};

export const POSITIVE_ENHANCEMENT_COSTS = {
  // Leves (1 a 2 PA)
  durabilidade_mais_1: 1,
  resistencia_mais_1: 1,
  traco_narrativo: 1,
  alcance_mais_1: 2,
  dano_fixo_mais_1: 2,

  // Médios (3 PA)
  passo_dado_mais_1: 3, // d4 -> d6 -> d8 -> d10 -> d12
  precisao_mais_1: 3,
  cobertura_armadura_mais_1: 3,
  infusao_elemental_agravada: 3,

  // Pesados (4 a 15 PA)
  reducao_ap_1: 4,
  reducao_ap_2: 9,
  reducao_ap_3: 15,
  multiplicador_1_5_sem_ap: 4,
  multiplicador_2_sem_ap: 9,
  severidade_simples_para_letal: 4,
  severidade_letal_para_agravado: 6 // Exige Nível 7+
};

export const ARMOR_FRACTION_COSTS = {
  fracao_5: { por_coluna: 3, armadura_completa: 5, divisor: 5 },
  fracao_4: { por_coluna: 4, armadura_completa: 8, divisor: 4 },
  fracao_3: { por_coluna: 6, armadura_completa: 12, divisor: 3 },
  fracao_2: { por_coluna: 11, armadura_completa: 22, divisor: 2 },
};

export const DRAWBACKS_PA_RETURN = {
  reduzir_passo_dado: 3,
  reduzir_precisao_1: 3,
  reduzir_alcance_1: 2,
  ponto_cego_mais_2_ap_perto: 2,
  aumentar_custo_1_ap: 4,
  limite_retorno_percentual: 0.5 // máximo de 50% dos PA do nível
};

/**
 * Retorna as regras de criação completas para um determinado nível / estrela (1 a 9).
 */
export function getItemCraftingBudget(starsOrLevel: number): CraftingLevelBudget {
  const lvl = Math.max(1, Math.min(9, Math.floor(Number(starsOrLevel) || 1)));
  return ITEM_CRAFTING_BUDGETS[lvl] || ITEM_CRAFTING_BUDGETS[1];
}

/**
 * Retorna o limite máximo de PA recuperáveis por fraquezas para determinado nível.
 */
export function getMaxDrawbackPAReturn(starsOrLevel: number): number {
  const budget = getItemCraftingBudget(starsOrLevel);
  return Math.floor(budget.pa * DRAWBACKS_PA_RETURN.limite_retorno_percentual);
}

