import { createEmptyCharacterData } from '../initialState';
import {
  AccessoryItem,
  ArmorItem,
  CharacterData,
  EquipmentSlot,
  GeneralItem,
  MechanicalWeight,
  ProjectileItem,
  WeaponItem,
} from '../types';
import { ATLAS_CIRCUITS, LANGUAGE_TOOLTIPS } from '../data/atlasMereenData';
import { placesForTerritory, territoryById } from '../data/atlasTerritories';
import { resolveOriginZoneId } from '../components/atlas/AtlasRegionPickerModal';
import { FOCUS_LABELS, normalizeFocusLevel } from './expCalculations';
import { SHEET_AXIS_DEFINITIONS } from '../data/sheetAxisDefinitions';

export function createCreationWizardCharacterData(
  characterName: string,
  playerName: string,
  color: string = '#a855f7'
): CharacterData {
  const base = createEmptyCharacterData(characterName, color);

  return {
    ...base,
    identity: {
      ...base.identity,
      name: characterName,
      playerName,
      originZoneId: '',
      languages: [],
    },
    attributes: {
      physical: { strength: 1, dexterity: 1, agility: 1, constitution: 1 },
      mental: { intelligence: 1, perception: 1, reasoning: 1, wisdom: 1 },
      social: { empathy: 1, manipulation: 1, expression: 1, resilience: 1 },
    },
    skills: {
      physical: {
        melee: 0,
        athletics: 0,
        brawl: 0,
        combat: 0,
        driving: 0,
        stealth: 0,
        marksmanship: 0,
        alertness: 0,
      },
      mental: {
        academics: 0,
        intuition: 0,
        investigation: 0,
        mechanisms: 0,
        medicine: 0,
        occultism: 0,
        security: 0,
        survival: 0,
      },
      social: {
        taming: 0,
        etiquette: 0,
        intimidation: 0,
        leadership: 0,
        performance: 0,
        persuasion: 0,
        sagacity: 0,
        traditions: 0,
      },
    },
    domains: {
      water: 0,
      air: 0,
      anima: 0,
      fire: 0,
      earth: 0,
    },
    personality: {
      courage: 1,
      conviction: 1,
      serenity: 1,
    },
    spiritus: {
      fluxo: 1,
      patrono: 1,
      rachadura: Array(10).fill(false),
    },
    expBudget: {
      initial: 1100,
      campaign: 0,
    },
    focusConfig: {
      distribution: 'padrao',
      physical: 'F1',
      mental: 'F2',
      social: 'SF',
    },
  };
}

export function readAuroraGeminiKey(): string {
  try {
    return (localStorage.getItem('arcana_aurora_gemini_key') || '').trim();
  } catch {
    return '';
  }
}

export function buildAtlasLoreContext(data: CharacterData): string {
  const id = data.identity;
  const zoneId = resolveOriginZoneId(id.origin, id.originZoneId);
  const territory = zoneId ? territoryById.get(zoneId) : undefined;
  const parentMacro = territory?.parentId ? territoryById.get(territory.parentId) : undefined;
  const places = territory ? placesForTerritory(territory.id).slice(0, 8) : [];

  const parts: string[] = [];
  if (territory) {
    const circuit = ATLAS_CIRCUITS[territory.circuitId];
    parts.push(`Território de Origem: ${territory.code} · ${territory.name} (${territory.sourceZone.subtitle})`);
    if (parentMacro) {
      parts.push(`Macrorregião: ${parentMacro.code} · ${parentMacro.name} — ${parentMacro.geography}`);
    }
    if (circuit) {
      parts.push(`Circuito Geocultural: ${circuit.name} (${circuit.scope})`);
    }
    parts.push(`Geografia: ${territory.geography}`);
    parts.push(`Organização Social: ${territory.society}`);
    parts.push(`Vida Cotidiana & Cultura: ${territory.culture}`);
    if (territory.materialCulture.length > 0) {
      parts.push(`Saberes & Cultura Material: ${territory.materialCulture.join(', ')}`);
    }
    if (territory.contacts) {
      parts.push(`Lugares & Contatos: ${territory.contacts}`);
    }
    if (territory.editorialParallels) {
      parts.push(`Paralelos Culturais: ${territory.editorialParallels}`);
    }
    if (territory.languages.length > 0) {
      parts.push(`Idiomas/Dialetos da Região: ${territory.languages.join(', ')}`);
    }
    if (places.length > 0) {
      parts.push(
        `Lugares Notáveis Próximos: ${places
          .map((p) => `${p.name} (${p.kind}): ${p.description}`)
          .join(' | ')}`
      );
    }
  } else if (id.origin) {
    parts.push(`Origem informada: ${id.origin}`);
  }

  const langs = Array.isArray(id.languages) ? id.languages : [];
  if (langs.length > 0) {
    const langDetails = langs.map((lang) => {
      const tip = LANGUAGE_TOOLTIPS[lang];
      return tip
        ? `${lang} (${tip.kind === 'tronco' ? 'Tronco' : `Dialeto de ${tip.root}`}, região: ${tip.regionName} — ${tip.wherePresent}; ofícios: ${tip.trades})`
        : lang;
    });
    parts.push(`Idiomas do Personagem: ${langDetails.join(' | ')}`);
  }

  return parts.join('\n');
}

export function serializeCharacterForCreationAi(data: CharacterData): string {
  const id = data.identity;
  const al = data.alignment;
  const alignPairs = [
    `Social: ${(al.social ?? al.altruism ?? 0) === 0 ? 'Individualismo' : 'Altruísmo'}`,
    `Racional: ${(al.rational ?? al.logic ?? 0) === 0 ? 'Emoção' : 'Lógica'}`,
    `Moral: ${(al.moral ?? al.integrity ?? 0) === 0 ? 'Resultados' : 'Princípios'}`,
    `Ordem: ${(al.order ?? 0) === 0 ? 'Autonomia' : 'Hierarquia'}`,
    `Crença: ${(al.belief ?? 0) === 0 ? 'Ceticismo' : 'Fé'}`,
    `Mudança: ${(al.change ?? 0) === 0 ? 'Transformação' : 'Preservação'}`,
  ];

  const focusCfg = data.focusConfig || { distribution: 'padrao', physical: 'F1', mental: 'F2', social: 'SF' };
  const axisSummaries = (['physical', 'mental', 'social'] as const).map((groupKey) => {
    const def = SHEET_AXIS_DEFINITIONS[groupKey];
    const focusLvl = normalizeFocusLevel(focusCfg[groupKey]);
    const attrs = def.attr
      .map(([k, label]) => `${label}: ${(data.attributes[groupKey] as Record<string, number>)[k] ?? 1}`)
      .join(', ');
    const skills = def.skills
      .map(([k, label]) => `${label}: ${(data.skills[groupKey] as Record<string, number>)[k] ?? 0}`)
      .join(', ');
    const customList = data.customSkills?.[def.category] || [];
    const customStr =
      customList.length > 0
        ? ` | ${def.customTitle}: ${customList.map((c) => `${c.name}: ${c.value}`).join(', ')}`
        : '';
    return `[${def.title} (${focusLvl} · ${FOCUS_LABELS[focusLvl].name})] Atributos: ${attrs} | Perícias: ${skills}${customStr}`;
  });

  const traitsSummary =
    data.traits.length > 0
      ? data.traits
          .map(
            (t) =>
              `${t.type === 'advantage' ? 'Vantagem (+' : 'Desvantagem (-'}${t.value}): ${t.name}${
                t.description ? ` — ${t.description}` : ''
              }`
          )
          .join('\n')
      : 'Nenhum traço adicionado ainda.';

  const abilitiesSummary =
    data.abilities.length > 0
      ? data.abilities
          .map(
            (a) =>
              `• ${a.name} (${a.cost || 'Sem custo'}) [${(a.tags || []).join(', ')}]: ${a.mechanic || a.description || ''}`
          )
          .join('\n')
      : 'Nenhuma habilidade adicionada ainda.';

  return [
    `Nome: ${id.name || 'Sem nome'} | Jogador: ${id.playerName || 'Não informado'}`,
    `Arquétipo: ${id.archetype || 'Não definido'} | Origem: ${id.origin || 'Não definida'}`,
    `Idade: ${id.age || '-'} | Altura: ${id.height || '-'} | Peso: ${id.weight || '-'} | Cabelo: ${id.hair || '-'} | Olhos: ${id.eyes || '-'} | Pele: ${id.skin || '-'}`,
    `Idiomas: ${(id.languages || []).join(', ') || 'Nenhum'}`,
    `Ideais: ${id.ideals || 'Não informados'}`,
    `Background & História: ${id.background || 'Não informado'}`,
    `Alinhamento: ${alignPairs.join(' | ')}`,
    `Personalidade: Coragem ${data.personality.courage}, Convicção ${data.personality.conviction}, Serenidade ${data.personality.serenity}`,
    `Domínios Elementais: Água ${data.domains.water}, Ar ${data.domains.air}, Ânima ${data.domains.anima}, Fogo ${data.domains.fire}, Terra ${data.domains.earth}`,
    `Spiritus: Fluxo ${data.spiritus?.fluxo ?? 1}, Patrono ${data.spiritus?.patrono ?? 1}`,
    `Estilo de Eixos (${focusCfg.distribution}):`,
    ...axisSummaries,
    `Vantagens e Desvantagens atuais:\n${traitsSummary}`,
    `Habilidades Especiais atuais:\n${abilitiesSummary}`,
  ].join('\n');
}

export interface SuggestedTraitItem {
  id: string;
  name: string;
  type: 'advantage' | 'disadvantage';
  value: number;
  description: string;
  rationale: string;
}

export interface SuggestedAbilityItem {
  id: string;
  name: string;
  cost: string;
  mechanic: string;
  description: string;
  tags: string[];
}

export interface SuggestedKitItem {
  id: string;
  title: string;
  summary: string;
  tags: string[];
  internalIntent: string;
}

export interface GeneratedKitInventory {
  weapons: WeaponItem[];
  armors: ArmorItem[];
  projectiles: ProjectileItem[];
  accessories: AccessoryItem[];
  generalItems: GeneralItem[];
}

async function postCreationJson<T>(endpoint: string, payload: Record<string, any>): Promise<T> {
  const res = await fetch(endpoint, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      ...payload,
      auroraApiKey: readAuroraGeminiKey(),
    }),
  });
  const rawText = await res.text();
  let data: any = null;
  try {
    data = rawText ? JSON.parse(rawText) : null;
  } catch {
    data = null;
  }

  if (!data) {
    const looksLikeHtml =
      rawText.trimStart().startsWith('<!') ||
      rawText.trimStart().toLowerCase().startsWith('<html');
    if (looksLikeHtml) {
      throw new Error(
        `A rota ${endpoint} retornou HTML em vez de JSON (HTTP ${res.status}). O servidor de API precisa estar ativo com as rotas de criação.`
      );
    }
    throw new Error(
      `Resposta inválida de ${endpoint} (HTTP ${res.status}): ${rawText.slice(0, 140) || 'corpo vazio'}`
    );
  }

  if (!res.ok || !data?.success) {
    throw new Error(
      data?.error || `Falha ao consultar ${endpoint} (HTTP ${res.status}).`
    );
  }
  return data as T;
}

export async function suggestCreationTraits(data: CharacterData): Promise<{
  characterReading: string;
  traits: SuggestedTraitItem[];
}> {
  return postCreationJson('/api/creation/suggest-traits', {
    characterProfile: serializeCharacterForCreationAi(data),
    atlasLore: buildAtlasLoreContext(data),
  });
}

export async function suggestCreationAbilities(data: CharacterData): Promise<{
  fictionalReading: string;
  abilities: SuggestedAbilityItem[];
}> {
  return postCreationJson('/api/creation/suggest-abilities', {
    characterProfile: serializeCharacterForCreationAi(data),
    atlasLore: buildAtlasLoreContext(data),
  });
}

export async function suggestCreationKits(data: CharacterData): Promise<{
  fictionalConcept: string;
  kits: SuggestedKitItem[];
}> {
  return postCreationJson('/api/creation/suggest-kits', {
    characterProfile: serializeCharacterForCreationAi(data),
    atlasLore: buildAtlasLoreContext(data),
  });
}

function asMechWeight(mw: unknown): MechanicalWeight {
  return mw === 'pesado' ? 'pesado' : mw === 'medio' ? 'medio' : 'leve';
}

export async function generateCreationKitItems(
  data: CharacterData,
  selectedKits: SuggestedKitItem[]
): Promise<{
  inventory: GeneratedKitInventory;
}> {
  const raw = await postCreationJson<{ inventory: any }>('/api/creation/generate-kit-items', {
    characterProfile: serializeCharacterForCreationAi(data),
    atlasLore: buildAtlasLoreContext(data),
    selectedKits,
  });

  const inv = raw.inventory || {};

  const weapons: WeaponItem[] = (Array.isArray(inv.weapons) ? inv.weapons : []).map((w: any) => {
    const slot = (w.slot || 'main_hand') as EquipmentSlot;
    const dur = Math.max(1, Number(w.durabilityMax ?? w.durability) || 10);
    return {
      id: String(w.id || `w_${Date.now()}`),
      name: String(w.name || 'Arma Comum'),
      category: 'weapon',
      equipped: Boolean(w.equipped),
      slot,
      slots: Array.isArray(w.slots) ? w.slots : [slot],
      stars: 3,
      rarity: 'Comum',
      size: w.mechanicalWeight === 'pesado' ? 'gg' : w.mechanicalWeight === 'medio' ? 'g' : 'm',
      weight: Number(w.weight) || 1200,
      mechanicalWeight: asMechWeight(w.mechanicalWeight),
      location: w.equipped ? 'Equipado' : 'Mochila',
      reach: String(w.reach || '1'),
      thrust: {
        damage: String(w.thrust?.damage || '1d4'),
        type: String(w.thrust?.type || 'per'),
        ap: Number(w.thrust?.ap) || 4,
        precision: Number(w.thrust?.precision) || 0,
      },
      swing: {
        damage: String(w.swing?.damage || '1d6'),
        type: String(w.swing?.type || 'cor'),
        ap: Number(w.swing?.ap) || 5,
        precision: Number(w.swing?.precision) || 0,
      },
      resistance: Number(w.resistance) || 10,
      durabilityMax: dur,
      durabilityCurrent: dur,
      extras: String(w.extras || ''),
    };
  });

  const armors: ArmorItem[] = (Array.isArray(inv.armors) ? inv.armors : []).map((a: any) => {
    const slot = (a.slot || 'chest') as EquipmentSlot;
    const dur = Math.max(1, Number(a.durabilityMax ?? a.durability) || 6);
    return {
      id: String(a.id || `a_${Date.now()}`),
      name: String(a.name || 'Proteção Comum'),
      category: 'armor',
      equipped: Boolean(a.equipped),
      slot,
      slots: Array.isArray(a.slots) ? a.slots : [slot],
      stars: 3,
      rarity: 'Comum',
      size: a.mechanicalWeight === 'pesado' ? 'gg' : 'g',
      weight: Number(a.weight) || 1500,
      mechanicalWeight: asMechWeight(a.mechanicalWeight),
      location: a.equipped ? 'Equipado' : 'Mochila',
      slashing: Number(a.slashing) || 3,
      bludgeoning: Number(a.bludgeoning) || 3,
      piercing: Number(a.piercing) || 4,
      coverage: Number(a.coverage) || 2,
      resistance: Number(a.resistance) || 8,
      durabilityMax: dur,
      durabilityCurrent: dur,
      extras: String(a.extras || ''),
    };
  });

  const projectiles: ProjectileItem[] = (Array.isArray(inv.projectiles) ? inv.projectiles : []).map((p: any) => {
    const slot = (p.slot || 'off_hand') as EquipmentSlot;
    return {
      id: String(p.id || `p_${Date.now()}`),
      name: String(p.name || 'Munição Comum'),
      category: 'projectile',
      equipped: false,
      slot,
      slots: Array.isArray(p.slots) ? p.slots : [slot],
      stars: 3,
      rarity: 'Comum',
      quantity: Number(p.quantity) || 15,
      size: 'p',
      weight: Number(p.weight) || 45,
      mechanicalWeight: asMechWeight(p.mechanicalWeight),
      location: 'Aljava / Mochila',
      damage: String(p.damage || '1d6'),
      type: String(p.type || 'per'),
      ap: Number(p.ap) || 5,
      precision: Number(p.precision) || 1,
      extras: String(p.extras || ''),
    };
  });

  const accessories: AccessoryItem[] = (Array.isArray(inv.accessories) ? inv.accessories : []).map((acc: any) => {
    const slot = (acc.slot || 'trinket') as EquipmentSlot;
    const text = String(acc.effects || acc.effect || acc.description || 'Acessório comum.');
    return {
      id: String(acc.id || `acc_${Date.now()}`),
      name: String(acc.name || 'Acessório Comum'),
      category: 'accessory',
      equipped: Boolean(acc.equipped),
      slot,
      slots: Array.isArray(acc.slots) ? acc.slots : [slot],
      stars: 3,
      rarity: 'Comum',
      size: 'p',
      weight: Number(acc.weight) || 150,
      mechanicalWeight: asMechWeight(acc.mechanicalWeight),
      location: acc.equipped ? 'Equipado' : 'Mochila',
      effect: text,
      description: text,
    };
  });

  const generalItems: GeneralItem[] = (Array.isArray(inv.generalItems) ? inv.generalItems : []).map((g: any) => {
    const slot = (g.slot || 'etc_1') as EquipmentSlot;
    const text = String(g.effects || g.description || 'Suprimento comum.');
    return {
      id: String(g.id || `g_${Date.now()}`),
      name: String(g.name || 'Suprimento Comum'),
      category: 'general',
      itemType: g.itemType || 'misc',
      equipped: false,
      slot,
      slots: Array.isArray(g.slots) ? g.slots : [slot],
      stars: 3,
      rarity: 'Comum',
      quantity: Number(g.quantity) || 1,
      size: 'p',
      weight: Number(g.weight) || 350,
      mechanicalWeight: asMechWeight(g.mechanicalWeight),
      location: 'Mochila',
      description: text,
    };
  });

  return {
    inventory: { weapons, armors, projectiles, accessories, generalItems },
  };
}
