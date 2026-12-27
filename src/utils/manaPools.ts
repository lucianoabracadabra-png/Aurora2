import type { CharacterData, Domains } from '../types';

export type ManaPoolKey =
  | 'vigor'
  | 'foco'
  | 'graca'
  | 'alma'
  | 'agua'
  | 'ar'
  | 'anima'
  | 'fogo'
  | 'terra';

export interface ManaPoolSnapshot {
  key: ManaPoolKey;
  label: string;
  shortLabel: string;
  category: 'Atributos' | 'Spiritus' | 'Natureza';
  domainKey?: keyof Domains;
  current: number;
  max: number;
  spent: number;
  theme: 'rose' | 'cyan' | 'emerald' | 'amber' | 'blue' | 'violet' | 'orange';
}

const DOMAIN_META: Array<{
  poolKey: ManaPoolKey;
  domainKey: keyof Domains;
  label: string;
  shortLabel: string;
  theme: ManaPoolSnapshot['theme'];
}> = [
  { poolKey: 'agua', domainKey: 'water', label: 'Natureza · Água', shortLabel: 'Água', theme: 'blue' },
  { poolKey: 'ar', domainKey: 'air', label: 'Natureza · Ar', shortLabel: 'Ar', theme: 'cyan' },
  { poolKey: 'anima', domainKey: 'anima', label: 'Natureza · Anima', shortLabel: 'Anima', theme: 'violet' },
  { poolKey: 'fogo', domainKey: 'fire', label: 'Natureza · Fogo', shortLabel: 'Fogo', theme: 'orange' },
  { poolKey: 'terra', domainKey: 'earth', label: 'Natureza · Terra', shortLabel: 'Terra', theme: 'emerald' },
];

export function getActiveFluxo(data: Pick<CharacterData, 'spiritus' | 'flowAndPatron'>): number {
  const sp = data.spiritus || data.flowAndPatron || { fluxo: 2, patrono: 3, rachadura: [] };
  const cracks = Array.isArray(sp.rachadura) ? sp.rachadura.filter(Boolean).length : 0;
  return Math.max(0, (sp.fluxo ?? 2) - cracks);
}

export function getPersonalityTotal(data: Pick<CharacterData, 'personality'>): number {
  const p = data.personality || { courage: 0, conviction: 0, serenity: 0 };
  return (p.courage || 0) + (p.conviction || 0) + (p.serenity || 0);
}

export function getAllPoolSnapshots(data: CharacterData): ManaPoolSnapshot[] {
  const phys = data.attributes?.physical || { strength: 0, dexterity: 0, agility: 0, constitution: 0 };
  const ment = data.attributes?.mental || { intelligence: 0, perception: 0, reasoning: 0, wisdom: 0 };
  const soc = data.attributes?.social || { empathy: 0, manipulation: 0, expression: 0, resilience: 0 };

  const vigorMax = (phys.strength || 0) + (phys.dexterity || 0) + (phys.agility || 0) + (phys.constitution || 0);
  const focoMax = (ment.intelligence || 0) + (ment.perception || 0) + (ment.reasoning || 0) + (ment.wisdom || 0);
  const gracaMax = (soc.empathy || 0) + (soc.manipulation || 0) + (soc.expression || 0) + (soc.resilience || 0);

  const spent = data.manaSpent || { physical: 0, mental: 0, social: 0 };
  const vigorSpent = Math.max(0, spent.physical || 0);
  const focoSpent = Math.max(0, spent.mental || 0);
  const gracaSpent = Math.max(0, spent.social || 0);

  const sp = data.spiritus || data.flowAndPatron || { fluxo: 2, patrono: 3, rachadura: [] };
  const rachaduraArr = Array.isArray(sp.rachadura) ? sp.rachadura : Array(10).fill(false);
  const activeCracks = rachaduraArr.filter(Boolean).length;
  const fluxoBase = Math.max(0, sp.fluxo ?? 2);
  const almaCurrent = Math.max(0, fluxoBase - activeCracks);

  const persTotal = getPersonalityTotal(data);
  const domains = data.domains || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
  const natSpent = data.naturezaSpent || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };

  const list: ManaPoolSnapshot[] = [
    {
      key: 'vigor',
      label: 'Vigor (Físico)',
      shortLabel: 'Vigor',
      category: 'Atributos',
      current: Math.max(0, vigorMax - vigorSpent),
      max: vigorMax,
      spent: vigorSpent,
      theme: 'rose',
    },
    {
      key: 'foco',
      label: 'Foco (Mental)',
      shortLabel: 'Foco',
      category: 'Atributos',
      current: Math.max(0, focoMax - focoSpent),
      max: focoMax,
      spent: focoSpent,
      theme: 'cyan',
    },
    {
      key: 'graca',
      label: 'Graça (Social)',
      shortLabel: 'Graça',
      category: 'Atributos',
      current: Math.max(0, gracaMax - gracaSpent),
      max: gracaMax,
      spent: gracaSpent,
      theme: 'emerald',
    },
    {
      key: 'alma',
      label: 'Alma (Spiritus · Fluxo)',
      shortLabel: 'Alma',
      category: 'Spiritus',
      current: almaCurrent,
      max: fluxoBase,
      spent: activeCracks,
      theme: 'amber',
    },
  ];

  for (const dom of DOMAIN_META) {
    const domVal = Math.max(0, domains[dom.domainKey] || 0);
    const max = persTotal + domVal;
    const spentVal = Math.max(0, natSpent[dom.domainKey] || 0);
    list.push({
      key: dom.poolKey,
      label: dom.label,
      shortLabel: dom.shortLabel,
      category: 'Natureza',
      domainKey: dom.domainKey,
      current: Math.max(0, max - spentVal),
      max,
      spent: spentVal,
      theme: dom.theme,
    });
  }

  return list;
}

export function getPoolSnapshot(data: CharacterData, key: ManaPoolKey): ManaPoolSnapshot {
  return getAllPoolSnapshots(data).find((p) => p.key === key) || getAllPoolSnapshots(data)[0];
}

export interface SafeMarginReport {
  domainValue: number;
  activeFluxo: number;
  safeMargin: number;
}

/**
 * Margem Segura (Regra Bruxo): Domínio usado + Fluxo ativo.
 */
export function computeSafeMargin(data: CharacterData, domainKey?: keyof Domains | 'highest'): SafeMarginReport {
  const activeFluxo = getActiveFluxo(data);
  const domains = data.domains || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };

  let domainValue = 0;
  if (domainKey && domainKey !== 'highest') {
    domainValue = Math.max(0, domains[domainKey] || 0);
  } else {
    domainValue = Math.max(0, domains.water || 0, domains.air || 0, domains.anima || 0, domains.fire || 0, domains.earth || 0);
  }

  return {
    domainValue,
    activeFluxo,
    safeMargin: domainValue + activeFluxo,
  };
}

export function getManaPoolLabel(key: ManaPoolKey): string {
  switch (key) {
    case 'vigor':
      return 'Vigor';
    case 'foco':
      return 'Foco';
    case 'graca':
      return 'Graça';
    case 'alma':
      return 'Alma';
    case 'agua':
      return 'Natureza (Água)';
    case 'ar':
      return 'Natureza (Ar)';
    case 'anima':
      return 'Natureza (Anima)';
    case 'fogo':
      return 'Natureza (Fogo)';
    case 'terra':
      return 'Natureza (Terra)';
  }
}

export function trySpendManaFromCharacter(
  prev: CharacterData,
  poolKey: ManaPoolKey,
  amountRaw: number,
): { ok: true; data: CharacterData; remaining: number } | { ok: false; error: string } {
  const amount = Math.floor(amountRaw);
  if (!Number.isFinite(amount) || amount < 0) {
    return { ok: false, error: 'Quantidade de Mana inválida.' };
  }
  const snap = getPoolSnapshot(prev, poolKey);
  if (amount === 0) {
    return { ok: true, data: prev, remaining: snap.current };
  }
  if (amount > snap.current) {
    return {
      ok: false,
      error: `Saldo insuficiente em ${snap.label}: disponível ${snap.current}, solicitado ${amount}.`,
    };
  }

  if (poolKey === 'vigor' || poolKey === 'foco' || poolKey === 'graca') {
    const field = poolKey === 'vigor' ? 'physical' : poolKey === 'foco' ? 'mental' : 'social';
    const curSpent = prev.manaSpent || { physical: 0, mental: 0, social: 0 };
    const nextSpent = Math.min(snap.max, (curSpent[field] || 0) + amount);
    return {
      ok: true,
      data: {
        ...prev,
        manaSpent: {
          ...curSpent,
          [field]: nextSpent,
        },
      },
      remaining: Math.max(0, snap.max - nextSpent),
    };
  }

  if (poolKey === 'alma') {
    const sp = prev.spiritus || { fluxo: 2, patrono: 3, rachadura: Array(10).fill(false) };
    const baseRach = Array.isArray(sp.rachadura) ? [...sp.rachadura] : Array(10).fill(false);
    while (baseRach.length < 10) baseRach.push(false);
    let toMark = amount;
    for (let i = 0; i < baseRach.length && toMark > 0; i++) {
      if (!baseRach[i]) {
        baseRach[i] = true;
        toMark -= 1;
      }
    }
    if (toMark > 0) {
      return {
        ok: false,
        error: `Capacidade de rachadura em Alma insuficiente para registrar ${amount} Mana.`,
      };
    }
    return {
      ok: true,
      data: {
        ...prev,
        spiritus: {
          ...sp,
          rachadura: baseRach,
        },
      },
      remaining: snap.current - amount,
    };
  }

  const domMap: Record<'agua' | 'ar' | 'anima' | 'fogo' | 'terra', keyof Domains> = {
    agua: 'water',
    ar: 'air',
    anima: 'anima',
    fogo: 'fire',
    terra: 'earth',
  };
  const domKey = domMap[poolKey];
  const curNat = prev.naturezaSpent || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
  const nextNatSpent = Math.min(snap.max, (curNat[domKey] || 0) + amount);
  return {
    ok: true,
    data: {
      ...prev,
      naturezaSpent: {
        ...curNat,
        [domKey]: nextNatSpent,
      },
    },
    remaining: Math.max(0, snap.max - nextNatSpent),
  };
}
