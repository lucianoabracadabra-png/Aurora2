import { CharacterData } from '../types';
import { createEmptyCharacterData } from '../initialState';
import { BODY_PART_LIMITS } from './healthEvolution';
import {copperValue,splitCopper,validCopper} from './currency';

export function normalizeCharacterData(parsed: any): CharacterData {
  if (!parsed || typeof parsed !== 'object') return createEmptyCharacterData();

  if (!parsed.identity) {
    parsed.identity = {
      name: 'Novo Personagem',
      playerName: '',
      avatarUrl: '',
      archetype: '',
      height: '',
      weight: '',
      hair: '',
      eyes: '',
      skin: '',
      age: '',
      ideals: '',
      origin: '',
      originZoneId: '',
      languages: [],
    };
  } else {
    if (parsed.identity.playerName === undefined) parsed.identity.playerName = '';
    if (parsed.identity.archetype === undefined) parsed.identity.archetype = '';
    if (parsed.identity.originZoneId === undefined) parsed.identity.originZoneId = '';
    if (parsed.identity.background === undefined) parsed.identity.background = '';
    if (!Array.isArray(parsed.identity.languages)) parsed.identity.languages = [];
  }

  if (!parsed.alignment) {
    parsed.alignment = {
      social: 0,
      rational: 0,
      moral: 0,
      order: 0,
      belief: 0,
      change: 0,
    };
  } else {
    if (parsed.alignment.social === undefined) parsed.alignment.social = parsed.alignment.altruism ?? 0;
    if (parsed.alignment.rational === undefined) parsed.alignment.rational = parsed.alignment.logic ?? 0;
    if (parsed.alignment.moral === undefined) parsed.alignment.moral = parsed.alignment.integrity ?? 0;
    if (parsed.alignment.order === undefined) parsed.alignment.order = 0;
    if (parsed.alignment.belief === undefined) parsed.alignment.belief = 0;
    if (parsed.alignment.change === undefined) parsed.alignment.change = 0;
  }

  if (!parsed.personality) {
    parsed.personality = { courage: 0, conviction: 0, serenity: 0 };
  }

  if (!parsed.attributes) {
    parsed.attributes = {
      physical: { strength: 0, dexterity: 0, agility: 0, constitution: 0 },
      mental: { intelligence: 0, perception: 0, reasoning: 0, wisdom: 0 },
      social: { empathy: 0, manipulation: 0, expression: 0, resilience: 0 },
    };
  }

  if (!parsed.skills) {
    parsed.skills = {
      physical: { melee: 0, athletics: 0, brawl: 0, combat: 0, driving: 0, stealth: 0, marksmanship: 0, alertness: 0 },
      mental: { academics: 0, intuition: 0, investigation: 0, mechanisms: 0, medicine: 0, occultism: 0, security: 0, survival: 0 },
      social: { taming: 0, etiquette: 0, intimidation: 0, leadership: 0, performance: 0, persuasion: 0, sagacity: 0, traditions: 0 },
    };
  } else {
    const oldPhys = parsed.skills.physical || {};
    const oldMent = parsed.skills.mental || {};
    const oldSoc = parsed.skills.social || {};

    const oldMarksmanship = Math.max(Number(oldPhys.archery) || 0, Number(oldPhys.firearms) || 0);
    const oldPersuasion = Math.max(Number(oldSoc.smoothTalk) || 0, Number(oldSoc.bargain) || 0);

    parsed.skills = {
      physical: {
        melee: oldPhys.melee ?? 0,
        athletics: oldPhys.athletics ?? oldPhys.throwing ?? 0,
        brawl: oldPhys.brawl ?? 0,
        combat: oldPhys.combat ?? 0,
        driving: oldPhys.driving ?? oldSoc.riding ?? 0,
        stealth: oldPhys.stealth ?? 0,
        marksmanship: oldPhys.marksmanship ?? (oldMarksmanship || 0),
        alertness: oldPhys.alertness ?? 0,
      },
      mental: {
        academics: oldMent.academics ?? 0,
        intuition: oldMent.intuition ?? 0,
        investigation: oldMent.investigation ?? 0,
        mechanisms: oldMent.mechanisms ?? oldMent.traps ?? 0,
        medicine: oldMent.medicine ?? 0,
        occultism: oldMent.occultism ?? 0,
        security: oldMent.security ?? 0,
        survival: oldMent.survival ?? 0,
      },
      social: {
        taming: oldSoc.taming ?? 0,
        etiquette: oldSoc.etiquette ?? 0,
        intimidation: oldSoc.intimidation ?? 0,
        leadership: oldSoc.leadership ?? 0,
        performance: oldSoc.performance ?? oldSoc.seduction ?? 0,
        persuasion: oldSoc.persuasion ?? (oldPersuasion || 0),
        sagacity: oldSoc.sagacity ?? 0,
        traditions: oldSoc.traditions ?? 0,
      },
    };
  }

  if (!parsed.domains) {
    parsed.domains = { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
  }

  if (!parsed.customSkills) {
    parsed.customSkills = { treinamentos: [], ciencias: [], artes: [] };
  } else {
    if (!parsed.customSkills.treinamentos) parsed.customSkills.treinamentos = [];
    if (!parsed.customSkills.ciencias) parsed.customSkills.ciencias = [];
    if (!parsed.customSkills.artes) parsed.customSkills.artes = [];
  }

  if (!parsed.manaSpent) {
    parsed.manaSpent = { physical: 0, mental: 0, social: 0 };
  }

  if (!parsed.naturezaSpent) {
    parsed.naturezaSpent = { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
  }

  const fitHealth = (arr: any, count: number) => {
    const res = Array(count).fill('none');
    if (Array.isArray(arr)) {
      for (let i = 0; i < Math.min(arr.length, count); i++) {
        res[i] = arr[i];
      }
    }
    return res;
  };

  parsed.health = {
    head: fitHealth(parsed.health?.head, BODY_PART_LIMITS.head),
    torso: fitHealth(parsed.health?.torso, BODY_PART_LIMITS.torso),
    leftArm: fitHealth(parsed.health?.leftArm, BODY_PART_LIMITS.leftArm),
    rightArm: fitHealth(parsed.health?.rightArm, BODY_PART_LIMITS.rightArm),
    leftLeg: fitHealth(parsed.health?.leftLeg, BODY_PART_LIMITS.leftLeg),
    rightLeg: fitHealth(parsed.health?.rightLeg, BODY_PART_LIMITS.rightLeg),
  };

  if (!parsed.traits || !Array.isArray(parsed.traits)) {
    parsed.traits = [];
  }

  if (!parsed.abilities || !Array.isArray(parsed.abilities)) {
    parsed.abilities = [];
  }

  if (!parsed.inventory) {
    parsed.inventory = {
      weapons: [],
      armors: [],
      projectiles: [],
      accessories: [],
      generalItems: [],
      currency: {
        gold: 0,
        silver: 0,
        copper: 0,
        gems: '',
        history: [],
      },
    };
  } else {
    if (!Array.isArray(parsed.inventory.weapons)) parsed.inventory.weapons = [];
    if (!Array.isArray(parsed.inventory.armors)) parsed.inventory.armors = [];
    if (!Array.isArray(parsed.inventory.projectiles)) parsed.inventory.projectiles = [];
    if (!Array.isArray(parsed.inventory.accessories)) parsed.inventory.accessories = [];
    if (!Array.isArray(parsed.inventory.generalItems)) parsed.inventory.generalItems = [];

    const enforceStorageExclusion = (items: any[]) =>
      items.map((it) => {
        if (!it || typeof it !== 'object') return it;
        if (it.stored) {
          return { ...it, equipped: false, slot: undefined, slots: undefined };
        }
        return { ...it, stored: false, storageLocation: undefined };
      });

    parsed.inventory.weapons = enforceStorageExclusion(parsed.inventory.weapons);
    parsed.inventory.armors = enforceStorageExclusion(parsed.inventory.armors);
    parsed.inventory.projectiles = enforceStorageExclusion(parsed.inventory.projectiles);
    parsed.inventory.accessories = enforceStorageExclusion(parsed.inventory.accessories);
    parsed.inventory.generalItems = enforceStorageExclusion(parsed.inventory.generalItems);

    if (!parsed.inventory.currency) {
      parsed.inventory.currency = {
        gold: 0,
        silver: 0,
        copper: 0,
        gems: '',
        history: [],
      };
    } else {
      // Carry denominations without destroying value in legacy balances.
      const cur=parsed.inventory.currency;
      const parts={gold:cur.gold??0,silver:cur.silver??0,copper:cur.copper??0};
      if(Object.values(parts).every((n)=>typeof n==='number'&&validCopper(n))&&validCopper(copperValue(parts)))Object.assign(cur,splitCopper(copperValue(parts)));
      if (!Array.isArray(parsed.inventory.currency.history)) {
        parsed.inventory.currency.history = [];
      }
    }
  }

  if (!parsed.spiritus) {
    parsed.spiritus = {
      fluxo: 3,
      patrono: 4,
      rachadura: Array(10).fill(false)
    };
  }

  if (!parsed.focusConfig) {
    parsed.focusConfig = {
      distribution: 'padrao',
      physical: 'F1',
      mental: 'F2',
      social: 'SF'
    };
  } else {
    if ((parsed.focusConfig.physical as any) === 'Fe') parsed.focusConfig.physical = 'FE';
    if ((parsed.focusConfig.physical as any) === 'F3') parsed.focusConfig.physical = 'SF';
    if ((parsed.focusConfig.mental as any) === 'Fe') parsed.focusConfig.mental = 'FE';
    if ((parsed.focusConfig.mental as any) === 'F3') parsed.focusConfig.mental = 'SF';
    if ((parsed.focusConfig.social as any) === 'Fe') parsed.focusConfig.social = 'FE';
    if ((parsed.focusConfig.social as any) === 'F3') parsed.focusConfig.social = 'SF';
  }

  if (!parsed.expBudget) {
    parsed.expBudget = {
      initial: 1100,
      campaign: 0
    };
  }

  if (!parsed.gmModifiers || typeof parsed.gmModifiers !== 'object') {
    parsed.gmModifiers = {};
  }

  if (!Array.isArray(parsed.notes)) {
    parsed.notes = [];
  }

  const validNotifCategories = new Set(['exp', 'attributes', 'traits', 'gold', 'items']);
  if (!Array.isArray(parsed.notifications)) {
    parsed.notifications = [];
  } else {
    parsed.notifications = parsed.notifications
      .filter((n: any) => n && typeof n === 'object' && validNotifCategories.has(n.category))
      .map((n: any, idx: number) => ({
        id: typeof n.id === 'string' && n.id.trim() ? n.id.trim() : `notif_${idx}_${Number(n.createdAt) || Date.now()}`,
        category: n.category,
        title: typeof n.title === 'string' ? n.title : 'Atualização Externa',
        message: typeof n.message === 'string' ? n.message : '',
        detail: typeof n.detail === 'string' && n.detail.trim() ? n.detail : undefined,
        actor: typeof n.actor === 'string' && n.actor.trim() ? n.actor : 'Game Master',
        createdAt: Number.isFinite(Number(n.createdAt)) ? Number(n.createdAt) : Date.now(),
        read: Boolean(n.read),
      }))
      .slice(0, 120);
  }

  if (!Array.isArray(parsed.calendarReminders)) {
    parsed.calendarReminders = [];
  } else {
    parsed.calendarReminders = parsed.calendarReminders
      .filter((r: any) => r && typeof r === 'object' && typeof r.id === 'string' && r.id.trim() && typeof r.calendarId === 'string' && r.calendarId.trim() && r.date && typeof r.date === 'object' && Number.isSafeInteger(r.date.year) && Number.isSafeInteger(r.date.month) && Number.isSafeInteger(r.date.day) && typeof r.title === 'string' && r.title.trim())
      .map((r: any) => ({
        id: r.id.trim(),
        calendarId: r.calendarId.trim(),
        date: { year: Number(r.date.year), month: Number(r.date.month), day: Number(r.date.day) },
        title: r.title.trim().slice(0, 120),
        ...(typeof r.note === 'string' && r.note.trim() ? { note: r.note.trim().slice(0, 500) } : {}),
        ...(typeof r.color === 'string' && ['amber', 'cyan', 'emerald', 'violet', 'rose'].includes(r.color) ? { color: r.color } : {}),
        createdBy: typeof r.createdBy === 'string' && r.createdBy.trim() ? r.createdBy.trim() : 'player',
      }))
      .slice(0, 200);
  }

  return parsed;
}
