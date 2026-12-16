import {
  CharacterData,
  CustomSkill,
  GmModifier,
  SheetNotification,
  SheetNotificationCategory,
} from '../types';
import {
  ATTRIBUTE_TRANSLATIONS,
  DOMAIN_TRANSLATIONS,
  PERSONALITY_TRANSLATIONS,
  SKILL_TRANSLATIONS,
} from './expCalculations';

export const NOTIFICATION_CATEGORY_ORDER: SheetNotificationCategory[] = [
  'exp',
  'attributes',
  'traits',
  'gold',
  'items',
];

export const NOTIFICATION_CATEGORY_META: Record<
  SheetNotificationCategory,
  {
    label: string;
    shortLabel: string;
    accentColor: string;
    textClass: string;
    borderClass: string;
    bgClass: string;
    activeClass: string;
  }
> = {
  exp: {
    label: 'EXP Recebida',
    shortLabel: 'EXP',
    accentColor: '#f59e0b',
    textClass: 'text-amber-300',
    borderClass: 'border-amber-500/35',
    bgClass: 'bg-amber-500/10',
    activeClass: 'bg-amber-500/20 border-amber-400/60 text-amber-200',
  },
  attributes: {
    label: 'Atributos & Perícias',
    shortLabel: 'Atributos',
    accentColor: '#22d3ee',
    textClass: 'text-cyan-300',
    borderClass: 'border-cyan-500/35',
    bgClass: 'bg-cyan-500/10',
    activeClass: 'bg-cyan-500/20 border-cyan-400/60 text-cyan-200',
  },
  traits: {
    label: 'Vantagens & Desvantagens',
    shortLabel: 'Vant. / Desv.',
    accentColor: '#a855f7',
    textClass: 'text-violet-300',
    borderClass: 'border-violet-500/35',
    bgClass: 'bg-violet-500/10',
    activeClass: 'bg-violet-500/20 border-violet-400/60 text-violet-200',
  },
  gold: {
    label: 'Alteração no Ouro',
    shortLabel: 'Ouro',
    accentColor: '#eab308',
    textClass: 'text-yellow-300',
    borderClass: 'border-yellow-500/35',
    bgClass: 'bg-yellow-500/10',
    activeClass: 'bg-yellow-500/20 border-yellow-400/60 text-yellow-200',
  },
  items: {
    label: 'Alteração nos Itens',
    shortLabel: 'Itens',
    accentColor: '#10b981',
    textClass: 'text-emerald-300',
    borderClass: 'border-emerald-500/35',
    bgClass: 'bg-emerald-500/10',
    activeClass: 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200',
  },
};

export function createSheetNotification(params: {
  category: SheetNotificationCategory;
  title: string;
  message: string;
  detail?: string;
  actor?: string;
  createdAt?: number;
}): SheetNotification {
  const now = params.createdAt ?? Date.now();
  return {
    id: `notif_${now}_${Math.random().toString(36).slice(2, 7)}`,
    category: params.category,
    title: params.title,
    message: params.message,
    detail: params.detail?.trim() ? params.detail.trim() : undefined,
    actor: params.actor?.trim() ? params.actor.trim() : 'Game Master',
    createdAt: now,
    read: false,
  };
}

export function mergeSheetNotifications(
  existing: SheetNotification[] | undefined,
  incoming: SheetNotification[] | undefined
): SheetNotification[] {
  const map = new Map<string, SheetNotification>();
  for (const item of incoming || []) {
    if (item?.id) map.set(item.id, item);
  }
  for (const item of existing || []) {
    if (item?.id && !map.has(item.id)) map.set(item.id, item);
  }
  return Array.from(map.values())
    .sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0))
    .slice(0, 120);
}

export function countUnreadNotifications(notifications: SheetNotification[] | undefined): number {
  if (!Array.isArray(notifications)) return 0;
  return notifications.reduce((sum, n) => sum + (n && !n.read ? 1 : 0), 0);
}

export function markNotificationRead(
  notifications: SheetNotification[] | undefined,
  id: string
): SheetNotification[] {
  if (!Array.isArray(notifications)) return [];
  return notifications.map((n) => (n.id === id ? { ...n, read: true } : n));
}

export function markAllNotificationsRead(
  notifications: SheetNotification[] | undefined
): SheetNotification[] {
  if (!Array.isArray(notifications)) return [];
  return notifications.map((n) => (n.read ? n : { ...n, read: true }));
}

export function removeNotification(
  notifications: SheetNotification[] | undefined,
  id: string
): SheetNotification[] {
  if (!Array.isArray(notifications)) return [];
  return notifications.filter((n) => n.id !== id);
}

export function clearNotifications(): SheetNotification[] {
  return [];
}

function summarizeChangesList(changes: string[], maxInline = 3): { summary: string; detail?: string } {
  if (changes.length === 0) return { summary: '' };
  if (changes.length <= maxInline) {
    return { summary: changes.join(' · ') };
  }
  const head = changes.slice(0, maxInline).join(' · ');
  const restCount = changes.length - maxInline;
  return {
    summary: `${head} (+${restCount} alterações)`,
    detail: changes.join('\n'),
  };
}

function formatSigned(delta: number): string {
  return delta > 0 ? `+${delta}` : `${delta}`;
}

export function diffSheetNotifications(
  prev: CharacterData | undefined | null,
  next: CharacterData | undefined | null,
  actorName = 'Game Master'
): SheetNotification[] {
  if (!prev || !next) return [];
  const results: SheetNotification[] = [];
  const baseTime = Date.now();

  // -------------------------------------------------------------------------
  // 1. EXP Recebida / Ajustada
  // -------------------------------------------------------------------------
  const prevInit = Number.isFinite(Number(prev.expBudget?.initial)) ? Number(prev.expBudget!.initial) : 1100;
  const prevCamp = Number.isFinite(Number(prev.expBudget?.campaign)) ? Number(prev.expBudget!.campaign) : 0;
  const nextInit = Number.isFinite(Number(next.expBudget?.initial)) ? Number(next.expBudget!.initial) : 1100;
  const nextCamp = Number.isFinite(Number(next.expBudget?.campaign)) ? Number(next.expBudget!.campaign) : 0;

  const initDelta = nextInit - prevInit;
  const campDelta = nextCamp - prevCamp;
  const totalDelta = initDelta + campDelta;

  if (initDelta !== 0 || campDelta !== 0) {
    const parts: string[] = [];
    if (campDelta !== 0) {
      parts.push(`Campanha: ${prevCamp} → ${nextCamp} (${formatSigned(campDelta)} EXP)`);
    }
    if (initDelta !== 0) {
      parts.push(`Inicial: ${prevInit} → ${nextInit} (${formatSigned(initDelta)} EXP)`);
    }
    results.push(
      createSheetNotification({
        category: 'exp',
        title: totalDelta >= 0 ? `EXP recebida (${formatSigned(totalDelta)} EXP)` : `EXP ajustada (${formatSigned(totalDelta)} EXP)`,
        message: parts.join(' · '),
        actor: actorName,
        createdAt: baseTime,
      })
    );
  }

  // -------------------------------------------------------------------------
  // 2. Atributos, Perícias, Domínios, Personalidade, Spiritus & Bônus do Mestre
  // -------------------------------------------------------------------------
  const statChanges: string[] = [];

  (['physical', 'mental', 'social'] as const).forEach((group) => {
    const prevAttrs = (prev.attributes?.[group] || {}) as Record<string, number>;
    const nextAttrs = (next.attributes?.[group] || {}) as Record<string, number>;
    const keys = new Set([...Object.keys(prevAttrs), ...Object.keys(nextAttrs)]);
    keys.forEach((key) => {
      const pVal = Number(prevAttrs[key] ?? 0);
      const nVal = Number(nextAttrs[key] ?? 0);
      if (pVal !== nVal) {
        statChanges.push(`${ATTRIBUTE_TRANSLATIONS[key] || key}: ${pVal} → ${nVal}`);
      }
    });

    const prevSkills = (prev.skills?.[group] || {}) as Record<string, number>;
    const nextSkills = (next.skills?.[group] || {}) as Record<string, number>;
    const sKeys = new Set([...Object.keys(prevSkills), ...Object.keys(nextSkills)]);
    sKeys.forEach((key) => {
      const pVal = Number(prevSkills[key] ?? 0);
      const nVal = Number(nextSkills[key] ?? 0);
      if (pVal !== nVal) {
        statChanges.push(`${SKILL_TRANSLATIONS[key] || key}: ${pVal} → ${nVal}`);
      }
    });
  });

  (['treinamentos', 'ciencias', 'artes'] as const).forEach((cat) => {
    const prevList = (prev.customSkills?.[cat] || []) as CustomSkill[];
    const nextList = (next.customSkills?.[cat] || []) as CustomSkill[];
    const prevMap = new Map(prevList.map((s) => [s.id, s]));
    const nextMap = new Map(nextList.map((s) => [s.id, s]));

    nextList.forEach((ns) => {
      const ps = prevMap.get(ns.id);
      if (!ps) {
        statChanges.push(`${ns.name}: adicionada (${ns.value})`);
      } else if (ps.value !== ns.value || ps.name !== ns.name) {
        statChanges.push(`${ns.name}: ${ps.value} → ${ns.value}`);
      }
    });
    prevList.forEach((ps) => {
      if (!nextMap.has(ps.id)) {
        statChanges.push(`${ps.name}: removida`);
      }
    });
  });

  Object.keys(DOMAIN_TRANSLATIONS).forEach((key) => {
    const pVal = Number((prev.domains as any)?.[key] ?? 0);
    const nVal = Number((next.domains as any)?.[key] ?? 0);
    if (pVal !== nVal) {
      statChanges.push(`Domínio ${DOMAIN_TRANSLATIONS[key]}: ${pVal} → ${nVal}`);
    }
  });

  Object.keys(PERSONALITY_TRANSLATIONS).forEach((key) => {
    const pVal = Number((prev.personality as any)?.[key] ?? 0);
    const nVal = Number((next.personality as any)?.[key] ?? 0);
    if (pVal !== nVal) {
      statChanges.push(`${PERSONALITY_TRANSLATIONS[key]}: ${pVal} → ${nVal}`);
    }
  });

  const prevFluxo = Number(prev.spiritus?.fluxo ?? 0);
  const nextFluxo = Number(next.spiritus?.fluxo ?? 0);
  if (prevFluxo !== nextFluxo) {
    statChanges.push(`Fluxo: ${prevFluxo} → ${nextFluxo}`);
  }
  const prevPatrono = Number(prev.spiritus?.patrono ?? 0);
  const nextPatrono = Number(next.spiritus?.patrono ?? 0);
  if (prevPatrono !== nextPatrono) {
    statChanges.push(`Patrono: ${prevPatrono} → ${nextPatrono}`);
  }

  // GM Modifiers (bonus & reasons belong to 'attributes'; condition belongs to 'traits')
  const prevMods = (prev.gmModifiers || {}) as Record<string, GmModifier>;
  const nextMods = (next.gmModifiers || {}) as Record<string, GmModifier>;
  const modKeys = new Set([...Object.keys(prevMods), ...Object.keys(nextMods)]);
  const conditionChanges: string[] = [];

  modKeys.forEach((statName) => {
    const pm = prevMods[statName];
    const nm = nextMods[statName];
    const pBonus = Number(pm?.bonus ?? 0);
    const nBonus = Number(nm?.bonus ?? 0);
    const pReasons = JSON.stringify([pm?.reason || '', pm?.reasons || []]);
    const nReasons = JSON.stringify([nm?.reason || '', nm?.reasons || []]);

    if (pBonus !== nBonus) {
      const reasonSuffix = nm?.reason ? ` (${nm.reason})` : '';
      statChanges.push(`Mod. Mestre em ${statName}: ${formatSigned(pBonus)} → ${formatSigned(nBonus)}${reasonSuffix}`);
    } else if (pReasons !== nReasons && nBonus !== 0) {
      statChanges.push(`Motivo atualizado em ${statName}: ${nm?.reason || 'ajustado'}`);
    }

    const pCond = pm?.condition || 'normal';
    const nCond = nm?.condition || 'normal';
    const pCondReason = pm?.conditionReason || '';
    const nCondReason = nm?.conditionReason || '';

    if (pCond !== nCond) {
      if (nCond === 'normal') {
        conditionChanges.push(
          `${pCond === 'vantagem' ? 'Vantagem' : 'Desvantagem'} removida em ${statName}`
        );
      } else {
        const label = nCond === 'vantagem' ? 'Vantagem' : 'Desvantagem';
        const reasonSuffix = nCondReason ? ` (${nCondReason})` : '';
        conditionChanges.push(`${label} aplicada em ${statName}${reasonSuffix}`);
      }
    } else if (nCond !== 'normal' && pCondReason !== nCondReason) {
      const label = nCond === 'vantagem' ? 'Vantagem' : 'Desvantagem';
      conditionChanges.push(`${label} em ${statName}: ${nCondReason || 'motivo atualizado'}`);
    }
  });

  if (statChanges.length > 0) {
    const { summary, detail } = summarizeChangesList(statChanges, 3);
    results.push(
      createSheetNotification({
        category: 'attributes',
        title: statChanges.length === 1 ? 'Atributo alterado pelo Mestre' : 'Atributos alterados pelo Mestre',
        message: summary,
        detail,
        actor: actorName,
        createdAt: baseTime + 1,
      })
    );
  }

  // -------------------------------------------------------------------------
  // 3. Vantagens & Desvantagens (Traits + GM Condition Advantage/Disadvantage)
  // -------------------------------------------------------------------------
  const traitChanges: string[] = [...conditionChanges];
  const prevTraits = Array.isArray(prev.traits) ? prev.traits : [];
  const nextTraits = Array.isArray(next.traits) ? next.traits : [];
  const prevTraitMap = new Map(prevTraits.map((t) => [t.id, t]));
  const nextTraitMap = new Map(nextTraits.map((t) => [t.id, t]));

  nextTraits.forEach((nt) => {
    const pt = prevTraitMap.get(nt.id);
    const kindLabel = nt.type === 'advantage' ? 'Vantagem' : 'Desvantagem';
    if (!pt) {
      traitChanges.push(`${kindLabel} adicionada: ${nt.name || 'Sem nome'} (${nt.value >= 0 ? `+${nt.value}` : nt.value})`);
    } else if (
      pt.name !== nt.name ||
      pt.type !== nt.type ||
      pt.value !== nt.value ||
      pt.description !== nt.description
    ) {
      traitChanges.push(`${kindLabel} editada: ${nt.name || 'Sem nome'}`);
    }
  });

  prevTraits.forEach((pt) => {
    if (!nextTraitMap.has(pt.id)) {
      const kindLabel = pt.type === 'advantage' ? 'Vantagem' : 'Desvantagem';
      traitChanges.push(`${kindLabel} removida: ${pt.name || 'Sem nome'}`);
    }
  });

  if (traitChanges.length > 0) {
    const { summary, detail } = summarizeChangesList(traitChanges, 3);
    results.push(
      createSheetNotification({
        category: 'traits',
        title: traitChanges.length === 1 ? 'Vantagem / Desvantagem alterada' : 'Vantagens e Desvantagens alteradas',
        message: summary,
        detail,
        actor: actorName,
        createdAt: baseTime + 2,
      })
    );
  }

  // -------------------------------------------------------------------------
  // 4. Alteração no Ouro / Moedas / Gemas
  // -------------------------------------------------------------------------
  const pCur = prev.inventory?.currency || { gold: 0, silver: 0, copper: 0, gems: '', history: [] };
  const nCur = next.inventory?.currency || { gold: 0, silver: 0, copper: 0, gems: '', history: [] };
  const dGold = Number(nCur.gold || 0) - Number(pCur.gold || 0);
  const dSilver = Number(nCur.silver || 0) - Number(pCur.silver || 0);
  const dCopper = Number(nCur.copper || 0) - Number(pCur.copper || 0);
  const gemsChanged = (pCur.gems || '').trim() !== (nCur.gems || '').trim();

  if (dGold !== 0 || dSilver !== 0 || dCopper !== 0 || gemsChanged) {
    const coinParts: string[] = [];
    if (dGold !== 0) coinParts.push(`${formatSigned(dGold)} Ouro (PO)`);
    if (dSilver !== 0) coinParts.push(`${formatSigned(dSilver)} Prata (PP)`);
    if (dCopper !== 0) coinParts.push(`${formatSigned(dCopper)} Cobre (PC)`);
    if (gemsChanged) coinParts.push('Gemas e pedras atualizadas');

    const prevHistoryIds = new Set((pCur.history || []).map((h) => h.id));
    const latestExternalTx = (nCur.history || []).find((h) => !prevHistoryIds.has(h.id) && h.reason?.trim());
    const detail = latestExternalTx?.reason?.trim()
      ? `Motivo: ${latestExternalTx.reason.trim()}`
      : `Saldo atual: ${nCur.gold || 0} PO · ${nCur.silver || 0} PP · ${nCur.copper || 0} PC`;

    results.push(
      createSheetNotification({
        category: 'gold',
        title: 'Alteração no Ouro',
        message: coinParts.join(' · '),
        detail,
        actor: actorName,
        createdAt: baseTime + 3,
      })
    );
  }

  // -------------------------------------------------------------------------
  // 5. Alteração nos Itens
  // -------------------------------------------------------------------------
  const itemChanges: string[] = [];
  const collectItems = (inv: CharacterData['inventory'] | undefined) => {
    const map = new Map<string, { name: string; quantity?: number; equipped: boolean; stored: boolean }>();
    if (!inv) return map;
    const lists = [
      inv.weapons || [],
      inv.armors || [],
      inv.projectiles || [],
      inv.accessories || [],
      inv.generalItems || [],
    ];
    for (const list of lists) {
      for (const item of list as any[]) {
        if (!item?.id) continue;
        map.set(item.id, {
          name: item.name || 'Item sem nome',
          quantity: typeof item.quantity === 'number' ? item.quantity : undefined,
          equipped: Boolean(item.equipped),
          stored: Boolean(item.stored),
        });
      }
    }
    return map;
  };

  const prevItems = collectItems(prev.inventory);
  const nextItems = collectItems(next.inventory);

  nextItems.forEach((ni, id) => {
    const pi = prevItems.get(id);
    if (!pi) {
      const qtyLabel = ni.quantity !== undefined && ni.quantity > 1 ? ` (x${ni.quantity})` : '';
      itemChanges.push(`Adicionado: ${ni.name}${qtyLabel}`);
    } else if (pi.quantity !== ni.quantity && pi.quantity !== undefined && ni.quantity !== undefined) {
      itemChanges.push(`${ni.name}: ${pi.quantity} → ${ni.quantity}`);
    } else if (pi.name !== ni.name || pi.equipped !== ni.equipped || pi.stored !== ni.stored) {
      itemChanges.push(`Atualizado: ${ni.name}`);
    }
  });

  prevItems.forEach((pi, id) => {
    if (!nextItems.has(id)) {
      itemChanges.push(`Removido: ${pi.name}`);
    }
  });

  if (itemChanges.length > 0) {
    const { summary, detail } = summarizeChangesList(itemChanges, 3);
    results.push(
      createSheetNotification({
        category: 'items',
        title: itemChanges.length === 1 ? 'Item alterado pelo Mestre' : 'Itens alterados pelo Mestre',
        message: summary,
        detail,
        actor: actorName,
        createdAt: baseTime + 4,
      })
    );
  }

  return results;
}
