import { CharacterData, EquipmentSlot, DamageType, Ability, Trait } from '../types';
import { createEmptyCharacterData } from '../initialState';
import { applyDamageWithEvolution } from './healthEvolution';
import { resolveItemRarity, getItemCraftingBudget } from './itemRarities';
import { AURORA_TOOL_DEFINITIONS } from './auroraToolDefinitions';

export { AURORA_TOOL_DEFINITIONS };

export type ValidCoin = 'gold' | 'silver' | 'copper';
export const VALID_COINS: readonly ValidCoin[] = ['gold', 'silver', 'copper'];

/**
 * Safely parse JSON with try/catch and fallback
 */
export function safeJsonParse<T>(jsonStr: any, fallback: T): T {
  if (jsonStr === undefined || jsonStr === null) return fallback;
  if (typeof jsonStr !== 'string') {
    try {
      return jsonStr as T;
    } catch {
      return fallback;
    }
  }
  try {
    return JSON.parse(jsonStr) as T;
  } catch (err) {
    console.warn('[SafeJsonParse] Error parsing JSON string:', err);
    return fallback;
  }
}

/**
 * Validates and normalizes coin types for Arcana economy
 */
export function normalizeCoinType(raw: any): ValidCoin | null {
  if (!raw || typeof raw !== 'string') return null;
  const n = raw.toLowerCase().trim();
  if (n === 'gold' || n === 'ouro' || n === 'po' || n === 'moedas de ouro' || n === 'peças de ouro' || n === 'pecas de ouro') {
    return 'gold';
  }
  if (n === 'silver' || n === 'prata' || n === 'pp' || n === 'moedas de prata' || n === 'peças de prata' || n === 'pecas de prata') {
    return 'silver';
  }
  if (n === 'copper' || n === 'cobre' || n === 'pc' || n === 'moedas de cobre' || n === 'peças de cobre' || n === 'pecas de cobre') {
    return 'copper';
  }
  return null;
}

export function coerceNumber(val: any, fallback: number, min?: number, max?: number): number {
  let num = fallback;
  if (typeof val === 'number' && !isNaN(val)) {
    num = val;
  } else if (typeof val === 'string') {
    const match = val.replace(',', '.').match(/-?\d+(\.\d+)?/);
    if (match) {
      const parsed = Number(match[0]);
      if (!isNaN(parsed)) num = parsed;
    }
  }
  if (min !== undefined) num = Math.max(min, num);
  if (max !== undefined) num = Math.min(max, num);
  return num;
}

export function coerceReach(reachVal: any, rangeVal?: any): string {
  const raw = reachVal !== undefined && reachVal !== null && String(reachVal).trim() !== ''
    ? String(reachVal).trim()
    : rangeVal !== undefined && rangeVal !== null && String(rangeVal).trim() !== ''
    ? String(rangeVal).trim()
    : '2';
  // Se vier "Alcance 2" ou similar, extrair apenas o número (mantendo unidade como "25m" se existir)
  const unitMatch = raw.match(/(\d+(?:[.,]\d+)?\s*m)/i);
  if (unitMatch) return unitMatch[1].replace(/\s+/g, '');
  const numMatch = raw.match(/-?\d+/);
  if (numMatch) return numMatch[0];
  return '2';
}

export interface ToolExecutionResult {
  success: boolean;
  message: string;
  category?: string;
  updatedData?: CharacterData;
  undoData?: CharacterData;
  description?: string;
  toolData?: Record<string, any>;
  diceRoll?: {
    formula: string;
    rolls: number[];
    total: number;
    modifier?: number;
  };
}

/**
 * Generates an exhaustive, high-fidelity context prompt with ALL fields of the character sheet
 */
export function buildCharacterContext(data: CharacterData): string {
  try {
    const ident = data.identity || ({} as any);
    const physAttrs = data.attributes?.physical || ({} as any);
    const mentAttrs = data.attributes?.mental || ({} as any);
    const socAttrs = data.attributes?.social || ({} as any);

    const physManaTotal = Object.values(physAttrs).reduce((a: any, b: any) => (Number(a) || 0) + (Number(b) || 0), 0) as number;
    const mentManaTotal = Object.values(mentAttrs).reduce((a: any, b: any) => (Number(a) || 0) + (Number(b) || 0), 0) as number;
    const socManaTotal = Object.values(socAttrs).reduce((a: any, b: any) => (Number(a) || 0) + (Number(b) || 0), 0) as number;

    const physManaAvail = Math.max(0, physManaTotal - (data.manaSpent?.physical || 0));
    const mentManaAvail = Math.max(0, mentManaTotal - (data.manaSpent?.mental || 0));
    const socManaAvail = Math.max(0, socManaTotal - (data.manaSpent?.social || 0));

    // Languages list
    const languagesList = Array.isArray(ident.languages) && ident.languages.length > 0 
      ? ident.languages.join(', ') 
      : 'Nenhum idioma registrado (adicione via manage_language)';

    // Injuries list
    const injuries: string[] = [];
    if (data.health) {
      Object.entries(data.health).forEach(([part, slots]) => {
        if (Array.isArray(slots)) {
          const damages = slots.filter((s: string) => s !== 'none');
          if (damages.length > 0) {
            injuries.push(`${part}: ${damages.length}/${slots.length} (${damages.join(', ')})`);
          }
        }
      });
    }

    // Weapons list
    const weaponsList = (data.inventory?.weapons || []).map(w => 
      `${w.name}${w.equipped ? ' [EQUIPADA]' : ''} (Estocada: ${w.thrust?.damage || '-'}, Balanço: ${w.swing?.damage || '-'})`
    ).join('; ') || 'Nenhuma arma';

    // Armors list
    const armorsList = (data.inventory?.armors || []).map(a => 
      `${a.name}${a.equipped ? ' [EQUIPADA]' : ''} (Res: ${a.resistance || 0}, Cob: ${a.coverage || 0}%, Dur: ${a.durabilityCurrent}/${a.durabilityMax})`
    ).join('; ') || 'Nenhuma armadura';

    // General Items list
    const itemsList = (data.inventory?.generalItems || []).map(i => 
      `${i.name} (x${i.quantity || 1})`
    ).join(', ') || 'Nenhum item geral';

    // Projectiles
    const projList = (data.inventory?.projectiles || []).map(p => 
      `${p.name} (x${p.quantity || 1}, Dano: ${p.damage || '-'})`
    ).join(', ') || 'Nenhum projétil';

    // Accessories
    const accList = (data.inventory?.accessories || []).map(acc => 
      `${acc.name}${acc.equipped ? ' [EQUIPADO]' : ''}`
    ).join(', ') || 'Nenhum acessório';

    // Traits (Vantagens e Desvantagens)
    const traitsList = (data.traits || []).map(t => 
      `${t.name} [${t.type === 'advantage' ? 'Vantagem' : 'Desvantagem'}, ${t.value} pts]: ${t.description || ''}`
    ).join(' | ') || 'Nenhuma vantagem/desvantagem';

    // Abilities (Habilidades)
    const abilitiesList = (data.abilities || []).map(a => 
      `${a.name} (Custo: ${a.cost || '0'}, Mecânica: ${a.mechanic || '-'})${a.selected ? ' [Ativa]' : ''}: ${a.description || ''}`
    ).join(' | ') || 'Nenhuma habilidade';

    // Custom Skills (Técnicas, Conhecimentos, Dinâmicas)
    const customTecnicas = (data.customSkills?.treinamentos || []).map(s => `${s.name} (${s.value})`).join(', ') || 'Nenhum';
    const customConhecimentos = (data.customSkills?.ciencias || []).map(s => `${s.name} (${s.value})`).join(', ') || 'Nenhum';
    const customDinamicas = (data.customSkills?.artes || []).map(s => `${s.name} (${s.value})`).join(', ') || 'Nenhuma';

    return `FICHA COMPLETA DO PERSONAGEM (SISTEMA ARCANA):
=== IDENTIDADE ===
• Nome: ${ident.name || 'Sem Nome'}
• Arquétipo: ${ident.archetype || 'Não definido'}
• Origem: ${ident.origin || 'Não definida'}
• Ideais: ${ident.ideals || 'Não definidos'}
• Idade: ${ident.age || '-'} | Altura: ${ident.height || '-'} | Peso: ${ident.weight || '-'}
• Olhos: ${ident.eyes || '-'} | Cabelos: ${ident.hair || '-'} | Pele: ${ident.skin || '-'}
• IDIOMAS CONHECIDOS: ${languagesList}

=== PERSONALIDADE & ALINHAMENTO ===
• Coragem: ${data.personality?.courage || 1}/5 | Convicção: ${data.personality?.conviction || 1}/5 | Serenidade: ${data.personality?.serenity || 1}/5
• Alinhamento: Social (${data.alignment?.social === 0 ? 'Individualismo' : 'Altruísmo'}) | Racional (${data.alignment?.rational === 0 ? 'Emoção' : 'Lógica'}) | Moral (${data.alignment?.moral === 0 ? 'Resultados' : 'Princípios'}) | Ordem (${data.alignment?.order === 0 ? 'Autonomia' : 'Hierarquia'}) | Crença (${data.alignment?.belief === 0 ? 'Ceticismo' : 'Fé'}) | Mudança (${data.alignment?.change === 0 ? 'Transformação' : 'Preservação'})

=== ATRIBUTOS ===
• Físicos: Força: ${physAttrs.strength || 0}, Destreza: ${physAttrs.dexterity || 0}, Agilidade: ${physAttrs.agility || 0}, Constituição: ${physAttrs.constitution || 0}
• Mentais: Inteligência: ${mentAttrs.intelligence || 0}, Percepção: ${mentAttrs.perception || 0}, Raciocínio: ${mentAttrs.reasoning || 0}, Sabedoria: ${mentAttrs.wisdom || 0}
• Sociais: Empatia: ${socAttrs.empathy || 0}, Manipulação: ${socAttrs.manipulation || 0}, Expressão: ${socAttrs.expression || 0}, Resiliência: ${socAttrs.resilience || 0}

=== PERÍCIAS (0 a 5) ===
• Físicas: Armas Brancas: ${data.skills?.physical?.melee || 0}, Atletismo: ${data.skills?.physical?.athletics || 0}, Briga: ${data.skills?.physical?.brawl || 0}, Combate: ${data.skills?.physical?.combat || 0}, Condução: ${data.skills?.physical?.driving || 0}, Furtividade: ${data.skills?.physical?.stealth || 0}, Pontaria: ${data.skills?.physical?.marksmanship || 0}, Prontidão: ${data.skills?.physical?.alertness || 0}
• Mentais: Acadêmicos: ${data.skills?.mental?.academics || 0}, Intuição: ${data.skills?.mental?.intuition || 0}, Investigação: ${data.skills?.mental?.investigation || 0}, Mecanismos: ${data.skills?.mental?.mechanisms || 0}, Medicina: ${data.skills?.mental?.medicine || 0}, Ocultismo: ${data.skills?.mental?.occultism || 0}, Segurança: ${data.skills?.mental?.security || 0}, Sobrevivência: ${data.skills?.mental?.survival || 0}
• Sociais: Adestramento: ${data.skills?.social?.taming || 0}, Etiqueta: ${data.skills?.social?.etiquette || 0}, Intimidação: ${data.skills?.social?.intimidation || 0}, Liderança: ${data.skills?.social?.leadership || 0}, Performance: ${data.skills?.social?.performance || 0}, Persuasão: ${data.skills?.social?.persuasion || 0}, Sagacidade: ${data.skills?.social?.sagacity || 0}, Tradições: ${data.skills?.social?.traditions || 0}
• Customizadas: Técnicas: [${customTecnicas}] | Conhecimentos: [${customConhecimentos}] | Dinâmicas: [${customDinamicas}]

=== VANTAGENS & HABILIDADES ===
• Vantagens/Desvantagens: ${traitsList}
• Habilidades Arcanas/Marciais: ${abilitiesList}

=== MANA & NATUREZA ===
• Mana Física (Vigor): ${physManaAvail}/${physManaTotal} disponíveis (${data.manaSpent?.physical || 0} gastos)
• Mana Mental (Foco): ${mentManaAvail}/${mentManaTotal} disponíveis (${data.manaSpent?.mental || 0} gastos)
• Mana Social (Graça): ${socManaAvail}/${socManaTotal} disponíveis (${data.manaSpent?.social || 0} gastos)
• Domínios de Magia: Água: ${data.domains?.water || 0}/5, Ar: ${data.domains?.air || 0}/5, Ânima: ${data.domains?.anima || 0}/5, Fogo: ${data.domains?.fire || 0}/5, Terra: ${data.domains?.earth || 0}/5
• Natureza Gasta: Água: ${data.naturezaSpent?.water || 0}, Ar: ${data.naturezaSpent?.air || 0}, Ânima: ${data.naturezaSpent?.anima || 0}, Fogo: ${data.naturezaSpent?.fire || 0}, Terra: ${data.naturezaSpent?.earth || 0}

=== SAÚDE CORPORAL ===
• Ferimentos Ativos: ${injuries.length > 0 ? injuries.join(' | ') : 'Nenhum (Totalmente Saudável)'}

=== INVENTÁRIO & FINANÇAS ===
• Moedas: ${data.inventory?.currency?.gold || 0} PO (Ouro), ${data.inventory?.currency?.silver || 0} PP (Prata), ${data.inventory?.currency?.copper || 0} PC (Cobre)${data.inventory?.currency?.gems ? ` | Gemas: ${data.inventory.currency.gems}` : ''}
• Armas: ${weaponsList}
• Armaduras: ${armorsList}
• Projéteis: ${projList}
• Acessórios: ${accList}
• Itens Gerais: ${itemsList}

=== SPIRITUS ===
• Fluxo: ${data.spiritus?.fluxo || 0}
• Patrono: ${data.spiritus?.patrono || 0}
• Rachadura Ativas: ${(data.spiritus?.rachadura || []).filter(Boolean).length} / 10`;
  } catch (err) {
    console.error('Failed to build character context:', err);
    return 'Ficha carregada com sucesso.';
  }
}

/**
 * Generates an ultra-compact context summary for tool-driven AI calls.
 * The AI must call query_character_sheet to inspect detailed sheet sections on demand.
 */
export function buildMinimalCharacterContext(data: CharacterData): string {
  try {
    const ident = data.identity || ({} as any);
    const inv = data.inventory || ({} as any);
    const totalItems =
      (inv.weapons?.length || 0) +
      (inv.armors?.length || 0) +
      (inv.projectiles?.length || 0) +
      (inv.accessories?.length || 0) +
      (inv.generalItems?.length || 0);

    return `RESUMO MÍNIMO DA FICHA ATIVA (Use 'query_character_sheet' para ler qualquer seção em detalhe):
• Personagem: ${ident.name || 'Sem Nome'} | Arquétipo: ${ident.archetype || 'Não definido'} | Origem: ${ident.origin || '-'}
• Idiomas registrados: ${(ident.languages || []).length} | Traços: ${(data.traits || []).length} | Habilidades: ${(data.abilities || []).length} | Itens no Inventário: ${totalItems}
• IMPORTANTE: Não presuma números de atributos, perícias, moedas, mana, ferimentos ou itens de memória — chame 'query_character_sheet' com a seção desejada sempre que precisar consultar ou validar dados da ficha.`;
  } catch {
    return 'Ficha ativa carregada. Use query_character_sheet para consultar os campos.';
  }
}

// Tool declarations moved to ./auroraToolDefinitions.ts for lightweight server/serverless sharing

/**
 * Executes a tool called by an LLM with strict validation, error catching, and cloned immutability
 */
export function executeAuroraTool(
  toolName: string,
  rawArgs: any,
  currentData: CharacterData
): ToolExecutionResult {
  const args = typeof rawArgs === 'string' ? safeJsonParse(rawArgs, {}) : (rawArgs || {});
  const undoData = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
  const updatedData = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);

  try {
    switch (toolName) {
      // 0. QUERY / READ CHARACTER SHEET (CRÍTICO PARA LEITURA DE QUALQUER CAMPO)
      case 'query_character_sheet': {
        const { section } = args;
        const ident = updatedData.identity || ({} as any);
        const sec = String(section || 'all').toLowerCase();

        if (sec === 'languages' || sec === 'idiomas') {
          const langs = Array.isArray(ident.languages) ? ident.languages : [];
          const list = langs.length > 0 ? langs.join(', ') : 'Nenhum idioma registrado na ficha';
          return {
            success: true,
            category: 'identity',
            toolData: { section: 'languages', languages: langs },
            message: `🗣️ **Idiomas Conhecidos**: O personagem fala e compreende: **${list}**.`
          };
        }

        if (sec === 'identity' || sec === 'identidade') {
          return {
            success: true,
            category: 'identity',
            toolData: { section: 'identity', identity: ident },
            message: `👤 **Identidade**: Nome: **${ident.name || '-'}** | Arquétipo: **${ident.archetype || '-'}** | Origem: **${ident.origin || '-'}** | Ideais: **${ident.ideals || '-'}** | Idade: **${ident.age || '-'}** | Altura: **${ident.height || '-'}** | Peso: **${ident.weight || '-'}** | Cabelos: **${ident.hair || '-'}** | Olhos: **${ident.eyes || '-'}** | Pele: **${ident.skin || '-'}** | Idiomas: **${(ident.languages || []).join(', ') || 'Nenhum'}**.`
          };
        }

        if (sec === 'currency' || sec === 'moedas' || sec === 'dinheiro') {
          const cur = updatedData.inventory?.currency || { gold: 0, silver: 0, copper: 0 };
          return {
            success: true,
            category: 'currency',
            toolData: { section: 'currency', currency: cur },
            message: `💰 **Finanças**: **${cur.gold || 0}** PO (Ouro), **${cur.silver || 0}** PP (Prata), **${cur.copper || 0}** PC (Cobre)${cur.gems ? ` | Gemas: ${cur.gems}` : ''}.`
          };
        }

        if (sec === 'mana') {
          const physAttrs = updatedData.attributes?.physical || ({} as any);
          const mentAttrs = updatedData.attributes?.mental || ({} as any);
          const socAttrs = updatedData.attributes?.social || ({} as any);
          const pTot = Object.values(physAttrs).reduce((a: any, b: any) => (Number(a) || 0) + (Number(b) || 0), 0) as number;
          const mTot = Object.values(mentAttrs).reduce((a: any, b: any) => (Number(a) || 0) + (Number(b) || 0), 0) as number;
          const sTot = Object.values(socAttrs).reduce((a: any, b: any) => (Number(a) || 0) + (Number(b) || 0), 0) as number;
          const pAvail = Math.max(0, pTot - (updatedData.manaSpent?.physical || 0));
          const mAvail = Math.max(0, mTot - (updatedData.manaSpent?.mental || 0));
          const sAvail = Math.max(0, sTot - (updatedData.manaSpent?.social || 0));
          return {
            success: true,
            category: 'mana',
            toolData: {
              section: 'mana',
              physical: { available: pAvail, total: pTot, spent: updatedData.manaSpent?.physical || 0 },
              mental: { available: mAvail, total: mTot, spent: updatedData.manaSpent?.mental || 0 },
              social: { available: sAvail, total: sTot, spent: updatedData.manaSpent?.social || 0 },
            },
            message: `⚡ **Mana**: Física (Vigor): ${pAvail}/${pTot} | Mental (Foco): ${mAvail}/${mTot} | Social (Graça): ${sAvail}/${sTot}.`
          };
        }

        if (sec === 'natureza') {
          return {
            success: true,
            category: 'mana',
            toolData: { section: 'natureza', domains: updatedData.domains, naturezaSpent: updatedData.naturezaSpent },
            message: `🌿 **Natureza & Domínios**: Domínios [Água: ${updatedData.domains?.water || 0}, Ar: ${updatedData.domains?.air || 0}, Ânima: ${updatedData.domains?.anima || 0}, Fogo: ${updatedData.domains?.fire || 0}, Terra: ${updatedData.domains?.earth || 0}] | Gastos [Água: ${updatedData.naturezaSpent?.water || 0}, Ar: ${updatedData.naturezaSpent?.air || 0}, Ânima: ${updatedData.naturezaSpent?.anima || 0}, Fogo: ${updatedData.naturezaSpent?.fire || 0}, Terra: ${updatedData.naturezaSpent?.earth || 0}].`
          };
        }

        if (sec === 'attributes' || sec === 'atributos') {
          const p = (updatedData.attributes?.physical || {}) as any;
          const m = (updatedData.attributes?.mental || {}) as any;
          const s = (updatedData.attributes?.social || {}) as any;
          return {
            success: true,
            category: 'attribute',
            toolData: { section: 'attributes', attributes: updatedData.attributes },
            message: `🛡️ **Atributos**: Físicos [Força: ${p.strength}, Destreza: ${p.dexterity}, Agilidade: ${p.agility}, Constituição: ${p.constitution}] | Mentais [Inteligência: ${m.intelligence}, Percepção: ${m.perception}, Raciocínio: ${m.reasoning}, Sabedoria: ${m.wisdom}] | Sociais [Empatia: ${s.empathy}, Manipulação: ${s.manipulation}, Expressão: ${s.expression}, Resiliência: ${s.resilience}].`
          };
        }

        if (sec === 'skills' || sec === 'pericias') {
          const p = (updatedData.skills?.physical || {}) as any;
          const m = (updatedData.skills?.mental || {}) as any;
          const s = (updatedData.skills?.social || {}) as any;
          return {
            success: true,
            category: 'skill',
            toolData: { section: 'skills', skills: updatedData.skills, customSkills: updatedData.customSkills },
            message: `🎯 **Perícias**: Físicas [Armas Brancas: ${p.melee}, Atletismo: ${p.athletics}, Briga: ${p.brawl}, Combate: ${p.combat}, Condução: ${p.driving}, Furtividade: ${p.stealth}, Pontaria: ${p.marksmanship}, Prontidão: ${p.alertness}] | Mentais [Acadêmicos: ${m.academics}, Intuição: ${m.intuition}, Investigação: ${m.investigation}, Mecanismos: ${m.mechanisms}, Medicina: ${m.medicine}, Ocultismo: ${m.occultism}, Segurança: ${m.security}, Sobrevivência: ${m.survival}] | Sociais [Adestramento: ${s.taming}, Etiqueta: ${s.etiquette}, Intimidação: ${s.intimidation}, Liderança: ${s.leadership}, Performance: ${s.performance}, Persuasão: ${s.persuasion}, Sagacidade: ${s.sagacity}, Tradições: ${s.traditions}].`
          };
        }

        if (sec === 'customskills') {
          const cs = updatedData.customSkills || { treinamentos: [], ciencias: [], artes: [] };
          const tec = (cs.treinamentos || []).map(x => `${x.name} (${x.value})`).join(', ') || 'Nenhuma';
          const con = (cs.ciencias || []).map(x => `${x.name} (${x.value})`).join(', ') || 'Nenhuma';
          const din = (cs.artes || []).map(x => `${x.name} (${x.value})`).join(', ') || 'Nenhuma';
          return {
            success: true,
            category: 'skill',
            toolData: { section: 'customSkills', customSkills: cs },
            message: `📚 **Perícias Customizadas**: Técnicas: [${tec}] | Conhecimentos: [${con}] | Dinâmicas: [${din}].`
          };
        }

        if (sec === 'traits') {
          const traits = updatedData.traits || [];
          const summary = traits.map(t => `${t.name} (${t.type === 'advantage' ? 'Vantagem' : 'Desvantagem'}, ${t.value} pts)`).join(', ') || 'Nenhum traço';
          return {
            success: true,
            category: 'trait',
            toolData: { section: 'traits', traits },
            message: `✨ **Vantagens & Desvantagens**: ${summary}.`
          };
        }

        if (sec === 'abilities') {
          const abs = updatedData.abilities || [];
          const summary = abs.map(a => `${a.name} (${a.cost || '0'})${a.selected ? ' [Ativa]' : ''}`).join(', ') || 'Nenhuma habilidade';
          return {
            success: true,
            category: 'ability',
            toolData: { section: 'abilities', abilities: abs },
            message: `🔮 **Habilidades**: ${summary}.`
          };
        }

        if (sec === 'personality') {
          const per = updatedData.personality || { courage: 1, conviction: 1, serenity: 1 };
          return {
            success: true,
            category: 'personality',
            toolData: { section: 'personality', personality: per },
            message: `🦁 **Personalidade**: Coragem: ${per.courage}/5 | Convicção: ${per.conviction}/5 | Serenidade: ${per.serenity}/5.`
          };
        }

        if (sec === 'alignment') {
          const al = updatedData.alignment || ({} as any);
          return {
            success: true,
            category: 'alignment',
            toolData: { section: 'alignment', alignment: al },
            message: `⚖️ **Alinhamento**: Social ${al.social ?? 0}% | Racional ${al.rational ?? 0}% | Moral ${al.moral ?? 0}% | Ordem ${al.order ?? 0}% | Crença ${al.belief ?? 0}% | Mudança ${al.change ?? 0}%.`
          };
        }

        if (sec === 'domains') {
          const dm = updatedData.domains || { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
          return {
            success: true,
            category: 'domain',
            toolData: { section: 'domains', domains: dm },
            message: `🌊 **Domínios**: Água ${dm.water}/5 | Ar ${dm.air}/5 | Ânima ${dm.anima}/5 | Fogo ${dm.fire}/5 | Terra ${dm.earth}/5.`
          };
        }

        if (sec === 'health' || sec === 'vida' || sec === 'saude') {
          const h = updatedData.health || {};
          const partsInfo = Object.entries(h).map(([part, slots]) => {
            const damaged = (slots as string[]).filter(x => x !== 'none');
            return `${part}: ${damaged.length > 0 ? damaged.join(', ') : 'Saudável'}`;
          }).join(' | ');
          return {
            success: true,
            category: 'health',
            toolData: { section: 'health', health: h },
            message: `❤️ **Saúde Corporal**: ${partsInfo}.`
          };
        }

        if (sec === 'inventory' || sec === 'inventario') {
          const inv = (updatedData.inventory || {}) as any;
          const w = (inv.weapons || []).map((x: any) => `${x.name}${x.equipped ? ' [equipada]' : ''}`).join(', ') || 'Nenhuma';
          const a = (inv.armors || []).map((x: any) => `${x.name}${x.equipped ? ' [equipada]' : ''}`).join(', ') || 'Nenhuma';
          const p = (inv.projectiles || []).map((x: any) => `${x.name} (x${x.quantity})`).join(', ') || 'Nenhum';
          const ac = (inv.accessories || []).map((x: any) => `${x.name}${x.equipped ? ' [equipado]' : ''}`).join(', ') || 'Nenhum';
          const g = (inv.generalItems || []).map((x: any) => `${x.name} (x${x.quantity})`).join(', ') || 'Nenhum';
          return {
            success: true,
            category: 'inventory',
            toolData: { section: 'inventory', inventory: inv },
            message: `🎒 **Inventário**: Armas: ${w} | Armaduras: ${a} | Projéteis: ${p} | Acessórios: ${ac} | Itens Gerais: ${g}.`
          };
        }

        if (sec === 'spiritus' || sec === 'fluxo' || sec === 'patrono' || sec === 'flowandpatron') {
          const sp = updatedData.spiritus;
          return {
            success: true,
            category: 'spiritus',
            toolData: { section: 'spiritus', spiritus: sp },
            message: `🔮 **Spiritus**: Fluxo: ${sp?.fluxo || 0} | Patrono: ${sp?.patrono || 0} | Rachadura Ativas: ${(sp?.rachadura || []).filter(Boolean).length}/10`
          };
        }

        // Caso geral (all)
        return {
          success: true,
          category: 'query',
          toolData: { section: 'all', summary: buildCharacterContext(updatedData) },
          message: buildCharacterContext(updatedData)
        };
      }

      // 1. MANAGE LANGUAGE (NOVO & CRÍTICO)
      case 'manage_language': {
        const { action, language, languages } = args;
        if (!updatedData.identity.languages) {
          updatedData.identity.languages = [];
        }

        const langName = String(language || '').trim();

        if (action === 'add') {
          if (!langName) return { success: false, message: 'Nome do idioma não fornecido.' };
          const exists = updatedData.identity.languages.some(l => l.toLowerCase() === langName.toLowerCase());
          if (!exists) {
            updatedData.identity.languages.push(langName);
          }
          return {
            success: true,
            category: 'identity',
            updatedData,
            undoData,
            description: `Aprender idioma ${langName}`,
            message: `🗣️ **Idioma Adicionado**: O personagem agora fala e compreende **${langName}**! (Total: ${updatedData.identity.languages.join(', ')})`
          };
        } else if (action === 'remove') {
          if (!langName) return { success: false, message: 'Nome do idioma não fornecido.' };
          updatedData.identity.languages = updatedData.identity.languages.filter(l => l.toLowerCase() !== langName.toLowerCase());
          return {
            success: true,
            category: 'identity',
            updatedData,
            undoData,
            description: `Remover idioma ${langName}`,
            message: `🗣️ **Idioma Removido**: O idioma **${langName}** foi removido da ficha.`
          };
        } else if (action === 'set_list') {
          const list = Array.isArray(languages) ? languages.map((s: any) => String(s).trim()).filter(Boolean) : [];
          updatedData.identity.languages = list;
          return {
            success: true,
            category: 'identity',
            updatedData,
            undoData,
            description: `Atualizar lista de idiomas`,
            message: `🗣️ **Idiomas Atualizados**: Agora a ficha possui: **${list.join(', ') || 'Nenhum'}**.`
          };
        }

        return { success: false, message: `Ação de idioma desconhecida: "${action}".` };
      }

      // 2. MANAGE IDENTITY
      case 'manage_identity': {
        const { field, value } = args;
        const validFields = ['name', 'archetype', 'age', 'height', 'weight', 'hair', 'eyes', 'skin', 'ideals', 'origin', 'avatarUrl'];

        if (validFields.includes(field)) {
          (updatedData.identity as any)[field] = String(value || '').trim();
          return {
            success: true,
            category: 'identity',
            updatedData,
            undoData,
            description: `Identidade: ${field} atualizado`,
            message: `👤 **Identidade**: Campo **${field}** atualizado para *"${value}"*.`
          };
        }
        return { success: false, message: `Campo de identidade inválido: "${field}".` };
      }

      // 3. MANAGE CURRENCY
      case 'manage_currency': {
        const { coin, action, amount, reason, gems } = args;

        if (gems !== undefined && gems !== null) {
          updatedData.inventory.currency.gems = String(gems);
        }

        if (!coin && gems) {
          return {
            success: true,
            category: 'currency',
            updatedData,
            undoData,
            description: 'Atualizar gemas',
            message: `💎 **Gemas**: Anotação de gemas atualizada para *"${gems}"*.`
          };
        }

        const normalizedCoin = normalizeCoinType(coin);
        if (!normalizedCoin) {
          return {
            success: false,
            message: `❌ Tipo de moeda inválido: "${coin}". O sistema Arcana aceita estritamente: Ouro (gold / PO), Prata (silver / PP) e Cobre (copper / PC).`
          };
        }

        const validAmount = typeof amount === 'number' && !isNaN(amount) ? Math.max(0, Math.floor(amount)) : 0;
        const currentAmount = updatedData.inventory.currency[normalizedCoin] || 0;
        let newAmount = currentAmount;

        const coinLabel = normalizedCoin === 'gold' ? 'Ouro (PO)' : normalizedCoin === 'silver' ? 'Prata (PP)' : 'Cobre (PC)';

        if (action === 'add') {
          newAmount = currentAmount + validAmount;
        } else if (action === 'spend') {
          newAmount = Math.max(0, currentAmount - validAmount);
        } else if (action === 'set') {
          newAmount = validAmount;
        } else {
          return { success: false, message: `❌ Ação monetária desconhecida: "${action}". Use add, spend ou set.` };
        }

        updatedData.inventory.currency[normalizedCoin] = newAmount;

        if (!updatedData.inventory.currency.history) {
          updatedData.inventory.currency.history = [];
        }
        updatedData.inventory.currency.history.unshift({
          id: `tx-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
          type: action === 'spend' ? 'expense' : 'income',
          amount: validAmount,
          coin: normalizedCoin,
          reason: reason || (action === 'spend' ? 'Gasto via Aurora' : 'Recebimento via Aurora'),
          timestamp: Date.now()
        });

        const diff = newAmount - currentAmount;
        const diffText = diff > 0 ? `(+${diff})` : `(${diff})`;

        return {
          success: true,
          category: 'currency',
          updatedData,
          undoData,
          description: `Alteração de ${coinLabel}: ${newAmount} ${diffText}`,
          message: `💰 **Finanças**: Moedas de ${coinLabel} atualizadas de **${currentAmount}** para **${newAmount}** ${diffText}.${reason ? ` *(Motivo: ${reason})*` : ''}`
        };
      }

      // 4. MANAGE MANA
      case 'manage_mana': {
        const { pool, action, amount } = args;
        const num = typeof amount === 'number' && !isNaN(amount) ? Math.max(0, Math.floor(amount)) : 1;

        if (action === 'restore_all' || pool === 'all') {
          updatedData.manaSpent = { physical: 0, mental: 0, social: 0 };
          return {
            success: true,
            category: 'mana',
            updatedData,
            undoData,
            description: 'Restaurar toda a mana',
            message: `✨ **Todas as reservas de mana foram totalmente restauradas!** Físico (Vigor), Mental (Foco) e Social (Graça) estão no máximo.`
          };
        }

        const validPool: 'physical' | 'mental' | 'social' =
          pool === 'mental' || pool === 'foco' ? 'mental' : pool === 'social' || pool === 'graca' ? 'social' : 'physical';

        const poolName = validPool === 'physical' ? 'Mana Física (Vigor)' : validPool === 'mental' ? 'Mana Mental (Foco)' : 'Mana Social (Graça)';
        const total = (Object.values(updatedData.attributes[validPool]) as number[]).reduce((a, b) => a + b, 0);
        const currentSpent = updatedData.manaSpent[validPool] || 0;

        if (action === 'spend') {
          const newSpent = Math.min(total, currentSpent + num);
          updatedData.manaSpent[validPool] = newSpent;
          const available = Math.max(0, total - newSpent);
          return {
            success: true,
            category: 'mana',
            updatedData,
            undoData,
            description: `Gastar ${num} de ${poolName}`,
            message: `⚡ **${poolName}**: Consumiu **${num}** ponto(s). Restam **${available}/${total}** disponíveis.`
          };
        } else if (action === 'recover') {
          const newSpent = Math.max(0, currentSpent - num);
          updatedData.manaSpent[validPool] = newSpent;
          const available = Math.max(0, total - newSpent);
          return {
            success: true,
            category: 'mana',
            updatedData,
            undoData,
            description: `Recuperar ${num} de ${poolName}`,
            message: `✨ **${poolName}**: Recuperou **${num}** ponto(s). Agora possui **${available}/${total}** disponíveis.`
          };
        } else if (action === 'set_available') {
          const availableTarget = Math.max(0, Math.min(total, num));
          updatedData.manaSpent[validPool] = total - availableTarget;
          return {
            success: true,
            category: 'mana',
            updatedData,
            undoData,
            description: `Definir ${poolName} em ${availableTarget}`,
            message: `🔮 **${poolName}** definida para **${availableTarget}/${total}** disponíveis.`
          };
        }

        return { success: false, message: `Ação de mana não reconhecida: "${action}".` };
      }

      // 5. MANAGE NATUREZA
      case 'manage_natureza': {
        const { domain, action, amount } = args;
        if (!updatedData.naturezaSpent) {
          updatedData.naturezaSpent = { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
        }

        if (action === 'restore_all' || domain === 'all') {
          updatedData.naturezaSpent = { water: 0, air: 0, anima: 0, fire: 0, earth: 0 };
          return {
            success: true,
            category: 'mana',
            updatedData,
            undoData,
            description: 'Restaurar toda a Natureza Elemental',
            message: `🌿 **Natureza Elemental**: Todos os pontos gastos de Natureza foram totalmente recuperados!`
          };
        }

        const validDom: keyof typeof updatedData.naturezaSpent =
          domain === 'air' || domain === 'ar' ? 'air' :
          domain === 'anima' ? 'anima' :
          domain === 'fire' || domain === 'fogo' ? 'fire' :
          domain === 'earth' || domain === 'terra' ? 'earth' : 'water';

        const domNames: Record<string, string> = { water: 'Água', air: 'Ar', anima: 'Ânima', fire: 'Fogo', earth: 'Terra' };
        const num = typeof amount === 'number' && !isNaN(amount) ? Math.max(0, Math.floor(amount)) : 1;
        const curSpent = updatedData.naturezaSpent[validDom] || 0;

        if (action === 'spend') {
          updatedData.naturezaSpent[validDom] = curSpent + num;
          return {
            success: true,
            category: 'mana',
            updatedData,
            undoData,
            description: `Gastar ${num} de Natureza de ${domNames[validDom]}`,
            message: `🍃 **Natureza (${domNames[validDom]})**: Gastou **${num}** ponto(s). Total gasto: ${updatedData.naturezaSpent[validDom]}.`
          };
        } else if (action === 'recover') {
          updatedData.naturezaSpent[validDom] = Math.max(0, curSpent - num);
          return {
            success: true,
            category: 'mana',
            updatedData,
            undoData,
            description: `Recuperar ${num} de Natureza de ${domNames[validDom]}`,
            message: `🌿 **Natureza (${domNames[validDom]})**: Recuperou **${num}** ponto(s). Total gasto restante: ${updatedData.naturezaSpent[validDom]}.`
          };
        }

        return { success: false, message: `Ação de natureza não reconhecida: "${action}".` };
      }

      // 6. MODIFY ATTRIBUTE
      case 'modify_attribute': {
        const { group, name, action, value } = args;
        const validGroup: 'physical' | 'mental' | 'social' =
          group === 'mental' ? 'mental' : group === 'social' ? 'social' : 'physical';

        const attrMap: Record<string, string> = {
          forca: 'strength', strength: 'strength',
          destreza: 'dexterity', dexterity: 'dexterity',
          agilidade: 'agility', agility: 'agility',
          constituicao: 'constitution', constitution: 'constitution',
          inteligencia: 'intelligence', intelligence: 'intelligence', intelecto: 'intelligence',
          percepcao: 'perception', perception: 'perception',
          raciocinio: 'reasoning', reasoning: 'reasoning',
          sabedoria: 'wisdom', wisdom: 'wisdom',
          empatia: 'empathy', empathy: 'empathy',
          manipulacao: 'manipulation', manipulation: 'manipulation',
          expressao: 'expression', expression: 'expression',
          resiliencia: 'resilience', resilience: 'resilience'
        };

        const key = attrMap[String(name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '')];
        if (!key) {
          return { success: false, message: `❌ Atributo "${name}" não foi encontrado no sistema Arcana.` };
        }

        const groupObj = updatedData.attributes[validGroup] as Record<string, number>;
        const currentVal = groupObj[key] || 0;
        const delta = typeof value === 'number' && !isNaN(value) ? Math.floor(value) : 1;
        let nextVal = currentVal;

        if (action === 'set') {
          nextVal = Math.max(0, delta);
        } else if (action === 'decrease') {
          nextVal = Math.max(0, currentVal - delta);
        } else {
          nextVal = Math.max(0, currentVal + delta);
        }

        groupObj[key] = nextVal;
        const diff = nextVal - currentVal;
        const diffText = diff > 0 ? `(+${diff})` : `(${diff})`;

        return {
          success: true,
          category: 'attribute',
          updatedData,
          undoData,
          description: `Atributo ${key} alterado para ${nextVal}`,
          message: `🛡️ **Atributo**: **${name}** alterado de **${currentVal}** para **${nextVal}** ${diffText}.`
        };
      }

      // 7. MODIFY SKILL
      case 'modify_skill': {
        const { group, name, action, value } = args;
        const validGroup: 'physical' | 'mental' | 'social' =
          group === 'mental' ? 'mental' : group === 'social' ? 'social' : 'physical';

        const skillMap: Record<string, string> = {
          'armas brancas': 'melee', melee: 'melee',
          atletismo: 'athletics', athletics: 'athletics',
          briga: 'brawl', brawl: 'brawl',
          combate: 'combat', combat: 'combat',
          conducao: 'driving', driving: 'driving',
          furtividade: 'stealth', stealth: 'stealth',
          pontaria: 'marksmanship', marksmanship: 'marksmanship',
          prontidao: 'alertness', alertness: 'alertness',
          academicos: 'academics', academics: 'academics',
          intuicao: 'intuition', intuition: 'intuition',
          investigacao: 'investigation', investigation: 'investigation',
          mecanismos: 'mechanisms', mechanisms: 'mechanisms',
          medicina: 'medicine', medicine: 'medicine',
          ocultismo: 'occultism', occultism: 'occultism',
          seguranca: 'security', security: 'security',
          sobrevivencia: 'survival', survival: 'survival',
          adestramento: 'taming', taming: 'taming',
          etiqueta: 'etiquette', etiquette: 'etiquette',
          intimidacao: 'intimidation', intimidation: 'intimidation',
          lideranca: 'leadership', leadership: 'leadership',
          performance: 'performance',
          persuasao: 'persuasion', persuasion: 'persuasion',
          sagacidade: 'sagacity', sagacity: 'sagacity',
          tradicoes: 'traditions', traditions: 'traditions',
          // Aliases legados
          'armas de fogo': 'marksmanship', firearms: 'marksmanship',
          arquearia: 'marksmanship', archery: 'marksmanship',
          arremesso: 'athletics', throwing: 'athletics',
          armadilhas: 'mechanisms', traps: 'mechanisms',
          barganha: 'persuasion', bargain: 'persuasion',
          labia: 'persuasion', smoothtalk: 'persuasion',
          cavalgar: 'driving', montaria: 'driving', riding: 'driving',
          seducao: 'performance', seduction: 'performance'
        };

        const cleanKey = String(name || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const key = skillMap[cleanKey];
        if (!key) {
          return { success: false, message: `❌ Perícia "${name}" não foi encontrada no sistema.` };
        }

        const groupObj = updatedData.skills[validGroup] as Record<string, number>;
        const currentVal = groupObj[key] || 0;
        const delta = typeof value === 'number' && !isNaN(value) ? Math.floor(value) : 1;
        let nextVal = currentVal;

        if (action === 'set') {
          nextVal = Math.max(0, Math.min(5, delta));
        } else if (action === 'decrease') {
          nextVal = Math.max(0, Math.min(5, currentVal - delta));
        } else {
          nextVal = Math.max(0, Math.min(5, currentVal + delta));
        }

        groupObj[key] = nextVal;
        const diff = nextVal - currentVal;
        const diffText = diff > 0 ? `(+${diff})` : `(${diff})`;

        return {
          success: true,
          category: 'skill',
          updatedData,
          undoData,
          description: `Perícia ${name} alterada para ${nextVal}`,
          message: `🎯 **Perícia**: **${name}** alterada de **${currentVal}** para **${nextVal}** ${diffText}.`
        };
      }

      // 8. MANAGE CUSTOM SKILL
      case 'manage_custom_skill': {
        const { category, action, name, value } = args;
        const normCat = String(category || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
        const validCategory: 'treinamentos' | 'ciencias' | 'artes' =
          normCat === 'ciencias' || normCat === 'conhecimentos'
            ? 'ciencias'
            : normCat === 'artes' || normCat === 'dinamicas'
            ? 'artes'
            : 'treinamentos';
        const displayCategory =
          validCategory === 'ciencias' ? 'Conhecimentos' : validCategory === 'artes' ? 'Dinâmicas' : 'Técnicas';

        if (!updatedData.customSkills) {
          updatedData.customSkills = { treinamentos: [], ciencias: [], artes: [] };
        }

        const skillName = String(name || '').trim();
        const skillVal = typeof value === 'number' && !isNaN(value) ? Math.max(0, Math.min(5, Math.floor(value))) : 0;

        if (action === 'add') {
          updatedData.customSkills[validCategory].push({
            id: `cskill-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            name: skillName,
            value: skillVal
          });
          return {
            success: true,
            category: 'skill',
            updatedData,
            undoData,
            description: `Adicionar perícia ${skillName}`,
            message: `✨ **Perícia Customizada Adicionada**: "${skillName}" (${skillVal} pontos) em ${displayCategory}.`
          };
        } else if (action === 'remove') {
          updatedData.customSkills[validCategory] = updatedData.customSkills[validCategory].filter(
            s => s.name.toLowerCase() !== skillName.toLowerCase()
          );
          return {
            success: true,
            category: 'skill',
            updatedData,
            undoData,
            description: `Remover perícia ${skillName}`,
            message: `🗑️ **Perícia Customizada Removida**: "${skillName}" foi removida.`
          };
        } else if (action === 'update') {
          const item = updatedData.customSkills[validCategory].find(s => s.name.toLowerCase() === skillName.toLowerCase());
          if (item) {
            item.value = skillVal;
            return {
              success: true,
              category: 'skill',
              updatedData,
              undoData,
              description: `Perícia ${skillName} em ${skillVal}`,
              message: `🎯 **Perícia Customizada**: "${skillName}" agora possui **${skillVal}** pontos.`
            };
          }
        }

        return { success: false, message: `Perícia customizada "${skillName}" não encontrada.` };
      }

      // 9. MANAGE TRAIT (VANTAGENS & DESVANTAGENS)
      case 'manage_trait': {
        const { action, name, trait_type, value, description } = args;
        if (!updatedData.traits) updatedData.traits = [];

        const traitName = String(name || '').trim();
        if (!traitName) return { success: false, message: 'Nome do traço não fornecido.' };

        if (action === 'add') {
          const newTrait: Trait = {
            id: `trait-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            name: traitName,
            type: trait_type === 'disadvantage' ? 'disadvantage' : 'advantage',
            value: typeof value === 'number' && !isNaN(value) ? Math.floor(value) : 1,
            description: description || ''
          };
          updatedData.traits.push(newTrait);
          return {
            success: true,
            category: 'trait',
            updatedData,
            undoData,
            description: `Adicionar ${newTrait.type === 'advantage' ? 'Vantagem' : 'Desvantagem'} ${traitName}`,
            message: `✨ **${newTrait.type === 'advantage' ? 'Vantagem' : 'Desvantagem'} Adicionada**: "${traitName}" (${newTrait.value} pts).`
          };
        } else if (action === 'remove') {
          updatedData.traits = updatedData.traits.filter(t => t.name.toLowerCase() !== traitName.toLowerCase());
          return {
            success: true,
            category: 'trait',
            updatedData,
            undoData,
            description: `Remover traço ${traitName}`,
            message: `🗑️ **Traço Removido**: "${traitName}" foi removido da ficha.`
          };
        }

        return { success: false, message: `Ação de traço inválida: "${action}".` };
      }

      // 10. MANAGE ABILITY (HABILIDADES)
      case 'manage_ability': {
        const { action, name, description, mechanic, cost } = args;
        if (!updatedData.abilities) updatedData.abilities = [];

        const abilityName = String(name || '').trim();
        if (!abilityName) return { success: false, message: 'Nome da habilidade não fornecido.' };

        if (action === 'add') {
          const newAbility: Ability = {
            id: `ability-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
            name: abilityName,
            description: description || '',
            mechanic: mechanic || '',
            cost: cost || '0',
            selected: true
          };
          updatedData.abilities.push(newAbility);
          return {
            success: true,
            category: 'ability',
            updatedData,
            undoData,
            description: `Adicionar habilidade ${abilityName}`,
            message: `🔮 **Habilidade Adicionada**: "${abilityName}" (Custo: ${newAbility.cost}).`
          };
        } else if (action === 'remove') {
          updatedData.abilities = updatedData.abilities.filter(a => a.name.toLowerCase() !== abilityName.toLowerCase());
          return {
            success: true,
            category: 'ability',
            updatedData,
            undoData,
            description: `Remover habilidade ${abilityName}`,
            message: `🗑️ **Habilidade Removida**: "${abilityName}" foi removida da ficha.`
          };
        } else if (action === 'toggle') {
          const found = updatedData.abilities.find(a => a.name.toLowerCase() === abilityName.toLowerCase());
          if (found) {
            found.selected = !found.selected;
            return {
              success: true,
              category: 'ability',
              updatedData,
              undoData,
              description: `Alternar habilidade ${abilityName}`,
              message: `⚡ **Habilidade "${abilityName}"**: Agora está ${found.selected ? 'ATIVA' : 'INATIVA'}.`
            };
          }
        }

        return { success: false, message: `Habilidade "${abilityName}" não encontrada.` };
      }

      // 11. MODIFY PERSONALITY
      case 'modify_personality': {
        const { trait, action, value } = args;
        const validTrait: 'courage' | 'conviction' | 'serenity' =
          trait === 'conviction' || trait === 'conviccao' ? 'conviction' :
          trait === 'serenity' || trait === 'serenidade' ? 'serenity' : 'courage';

        const label = validTrait === 'courage' ? 'Coragem' : validTrait === 'conviction' ? 'Convicção' : 'Serenidade';
        const currentVal = updatedData.personality[validTrait] || 1;
        const delta = typeof value === 'number' && !isNaN(value) ? Math.floor(value) : 1;
        let nextVal = currentVal;

        if (action === 'set') {
          nextVal = Math.max(1, Math.min(5, delta));
        } else if (action === 'decrease') {
          nextVal = Math.max(1, Math.min(5, currentVal - delta));
        } else {
          nextVal = Math.max(1, Math.min(5, currentVal + delta));
        }

        updatedData.personality[validTrait] = nextVal;
        const diff = nextVal - currentVal;
        const diffText = diff > 0 ? `(+${diff})` : diff < 0 ? `(${diff})` : '(inalterado)';

        return {
          success: true,
          category: 'personality',
          updatedData,
          undoData,
          description: `Personalidade: ${label} em ${nextVal}`,
          message: `🦁 **Personalidade**: ${label} alterada de **${currentVal}** para **${nextVal}** ${diffText}.`
        };
      }

      // 12. MODIFY ALIGNMENT
      case 'modify_alignment': {
        const { field, value } = args;
        const normalizedField = String(field).toLowerCase();
        const validField: keyof typeof updatedData.alignment =
          normalizedField === 'rational' || normalizedField === 'racional' || normalizedField === 'logic' || normalizedField === 'logica' ? 'rational' :
          normalizedField === 'moral' || normalizedField === 'integrity' || normalizedField === 'integridade' ? 'moral' :
          normalizedField === 'order' || normalizedField === 'ordem' ? 'order' :
          normalizedField === 'belief' || normalizedField === 'crenca' || normalizedField === 'crença' ? 'belief' :
          normalizedField === 'change' || normalizedField === 'mudanca' || normalizedField === 'mudança' ? 'change' : 'social';

        const labels: Record<string, string> = {
          social: 'Social (Individualismo / Altruísmo)',
          rational: 'Racional (Emoção / Lógica)',
          moral: 'Moral (Resultados / Princípios)',
          order: 'Ordem (Autonomia / Hierarquia)',
          belief: 'Crença (Ceticismo / Fé)',
          change: 'Mudança (Transformação / Preservação)'
        };

        const label = labels[validField] || validField;
        const nextVal = Math.max(0, Math.min(100, Math.floor(value || 0)));
        const prevVal = (updatedData.alignment as any)[validField] || 0;

        (updatedData.alignment as any)[validField] = nextVal;
        if (validField === 'social') (updatedData.alignment as any).altruism = nextVal;
        if (validField === 'rational') (updatedData.alignment as any).logic = nextVal;
        if (validField === 'moral') (updatedData.alignment as any).integrity = nextVal;

        return {
          success: true,
          category: 'alignment',
          updatedData,
          undoData,
          description: `Alinhamento: ${label} em ${nextVal}%`,
          message: `⚖️ **Alinhamento**: ${label} ajustado de **${prevVal}%** para **${nextVal}%**.`
        };
      }

      // 13. MODIFY DOMAIN
      case 'modify_domain': {
        const { domain, action, value } = args;
        const validDomain: 'water' | 'air' | 'anima' | 'fire' | 'earth' =
          domain === 'air' || domain === 'ar' ? 'air' :
          domain === 'anima' ? 'anima' :
          domain === 'fire' || domain === 'fogo' ? 'fire' :
          domain === 'earth' || domain === 'terra' ? 'earth' : 'water';

        const domainNames: Record<string, string> = { water: 'Água', air: 'Ar', anima: 'Ânima', fire: 'Fogo', earth: 'Terra' };
        const label = domainNames[validDomain];
        const currentVal = updatedData.domains[validDomain] || 0;
        const delta = typeof value === 'number' && !isNaN(value) ? Math.floor(value) : 1;
        let nextVal = currentVal;

        if (action === 'set') {
          nextVal = Math.max(0, Math.min(5, delta));
        } else if (action === 'decrease') {
          nextVal = Math.max(0, Math.min(5, currentVal - delta));
        } else {
          nextVal = Math.max(0, Math.min(5, currentVal + delta));
        }

        updatedData.domains[validDomain] = nextVal;

        return {
          success: true,
          category: 'domain',
          updatedData,
          undoData,
          description: `Domínio de ${label} em ${nextVal}`,
          message: `🌊 **Domínio de ${label}**: Nível ajustado de **${currentVal}** para **${nextVal}**.`
        };
      }

      // 14. MANAGE HEALTH
      case 'manage_health': {
        const { action, body_part, damage_type, slots_count } = args;

        if (action === 'heal_all') {
          const parts: (keyof typeof updatedData.health)[] = ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];
          for (const p of parts) {
            updatedData.health[p] = updatedData.health[p].map(() => 'none');
          }
          return {
            success: true,
            category: 'health',
            updatedData,
            undoData,
            description: 'Cura total do corpo',
            message: `❤️ **Cura Completa**: Todos os ferimentos do corpo foram totalmente limpos e curados!`
          };
        }

        const validPart: keyof typeof updatedData.health =
          body_part === 'torso' || body_part === 'peito' ? 'torso' :
          body_part === 'leftArm' || body_part === 'bracoEsquerdo' ? 'leftArm' :
          body_part === 'rightArm' || body_part === 'bracoDireito' ? 'rightArm' :
          body_part === 'leftLeg' || body_part === 'pernaEsquerda' ? 'leftLeg' :
          body_part === 'rightLeg' || body_part === 'pernaDireita' ? 'rightLeg' : 'head';

        const count = typeof slots_count === 'number' && !isNaN(slots_count) ? Math.max(1, Math.floor(slots_count)) : 1;

        if (action === 'heal_part') {
          updatedData.health[validPart] = updatedData.health[validPart].map(() => 'none');
          return {
            success: true,
            category: 'health',
            updatedData,
            undoData,
            description: `Cura da região ${validPart}`,
            message: `❤️ **Cura**: Todos os ferimentos na região **${validPart}** foram curados.`
          };
        } else if (action === 'apply_damage') {
          const dmgType: DamageType =
            damage_type === 'aggravated' || damage_type === 'agravado' ? 'aggravated' :
            damage_type === 'lethal' || damage_type === 'letal' ? 'lethal' : 'simple';

          const partSlots = [...(updatedData.health[validPart] || [])];
          const evolutionResult = applyDamageWithEvolution(partSlots, dmgType, count);
          updatedData.health[validPart] = evolutionResult.nextSlots;

          return {
            success: true,
            category: 'health',
            updatedData,
            undoData,
            description: `Dano ${dmgType} em ${validPart}`,
            message: `🩸 **Dano Aplicado**: ${evolutionResult.historySummary} na região **${validPart}**${evolutionResult.isFullyAggravated ? ' ⚠️ (Região Crítica: Totalmente Agravada!)' : ''}.`
          };
        }

        return { success: false, message: `Ação de vida não suportada: "${action}".` };
      }

      // 15. MANAGE INVENTORY ITEM
      case 'manage_inventory_item': {
        const {
          action,
          category,
          name,
          quantity,
          description,
          slot,
          slots,
          mechanicalWeight,
          magicalEffect,
          damage,
          resistance,
          ap,
          precision,
          range,
          reach,
          coverage,
          fraction,
          slashing,
          bludgeoning,
          piercing,
          stars: rawStars,
          thrustDamage,
          thrustType,
          thrustAp,
          thrustPrecision,
          swingDamage,
          swingType,
          swingAp,
          swingPrecision,
        } = args;
        const itemName = String(name || '').trim();
        if (!itemName) return { success: false, message: 'Nome do item não fornecido.' };

        const resolveSlots = (fallbackSlot: EquipmentSlot): EquipmentSlot[] => {
          if (Array.isArray(slots) && slots.length > 0) {
            return slots.map((s: any) => String(s).trim() as EquipmentSlot).filter(Boolean);
          }
          if (slot && String(slot).trim()) {
            return [String(slot).trim() as EquipmentSlot];
          }
          return [fallbackSlot];
        };

        const resolveMechWeight = (defaultW: 'leve' | 'medio' | 'pesado') =>
          mechanicalWeight === 'leve' || mechanicalWeight === 'medio' || mechanicalWeight === 'pesado'
            ? mechanicalWeight
            : defaultW;

        if (action === 'add') {
          const newId = `item-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`;

          // Resolve canonical rarity and stars
          const parsedStars = rawStars !== undefined ? coerceNumber(rawStars, 3, 1, 9) : undefined;
          const resolvedRarity = resolveItemRarity({ name: itemName, description, stars: parsedStars });
          const itemStars = parsedStars ?? resolvedRarity.stars;
          const craftingBudget = getItemCraftingBudget(itemStars);

          if (category === 'weapon') {
            const baseAp = coerceNumber(ap, 6, 1, 20);
            const basePrec = coerceNumber(precision, 0, -5, 15);
            const tAp = coerceNumber(thrustAp, Math.max(1, baseAp - 1), 1, 20);
            const tPrec = coerceNumber(thrustPrecision, basePrec + 1, -5, 15);
            const sAp = coerceNumber(swingAp, baseAp, 1, 20);
            const sPrec = coerceNumber(swingPrecision, basePrec, -5, 15);
            const weaponReach = coerceReach(reach, range);
            const resolvedSlots = resolveSlots('main_hand');
            const weaponRes = resistance !== undefined ? coerceNumber(resistance, 10, 0, 100) : 10;
            const weaponDur = args.durability !== undefined ? coerceNumber(args.durability, 10, 1, 200) : 10;
            const itemWeight = coerceNumber(args.weight, 1500, 0, 100000);

            updatedData.inventory.weapons.push({
              id: newId,
              name: itemName,
              category: 'weapon',
              equipped: false,
              slot: resolvedSlots[0],
              slots: resolvedSlots,
              thrust: {
                damage: thrustDamage || damage || '1d4',
                type: thrustType || 'per',
                ap: tAp,
                precision: tPrec,
              },
              swing: {
                damage: swingDamage || damage || '1d6',
                type: swingType || 'cor',
                ap: sAp,
                precision: sPrec,
              },
              reach: weaponReach,
              resistance: weaponRes,
              durabilityMax: weaponDur,
              durabilityCurrent: weaponDur,
              size: 'm',
              weight: itemWeight,
              mechanicalWeight: resolveMechWeight('medio'),
              location: 'Mochila',
              stars: itemStars,
              rarity: craftingBudget.raridade,
              magicalEffect: magicalEffect || undefined,
              description: description || '',
            });
          } else if (category === 'armor') {
            const armorFraction = fraction || '/5';
            const armorCoverage = coerceNumber(coverage, 3, 0, 5);
            const armorRes = coerceNumber(resistance, 10, 0, 100);
            const armorDur = coerceNumber(args.durability, 10, 1, 200);
            const resolvedSlots = resolveSlots('chest');
            const itemWeight = coerceNumber(args.weight, 4000, 0, 100000);

            updatedData.inventory.armors.push({
              id: newId,
              name: itemName,
              category: 'armor',
              equipped: false,
              slot: resolvedSlots[0],
              slots: resolvedSlots,
              slashing: slashing || armorFraction,
              bludgeoning: bludgeoning || armorFraction,
              piercing: piercing || armorFraction,
              coverage: armorCoverage,
              resistance: armorRes,
              durabilityMax: armorDur,
              durabilityCurrent: armorDur,
              size: 'm',
              weight: itemWeight,
              mechanicalWeight: resolveMechWeight('pesado'),
              location: 'Mochila',
              stars: itemStars,
              rarity: craftingBudget.raridade,
              magicalEffect: magicalEffect || undefined,
              description: description || '',
            });
          } else if (category === 'projectile') {
            const resolvedSlots = resolveSlots('off_hand');
            const itemWeight = coerceNumber(args.weight, 500, 0, 50000);
            const qty = coerceNumber(quantity, 20, 1, 9999);

            updatedData.inventory.projectiles.push({
              id: newId,
              name: itemName,
              category: 'projectile',
              equipped: false,
              slot: resolvedSlots[0],
              slots: resolvedSlots,
              damage: damage || '1d6',
              type: 'per',
              ap: coerceNumber(ap, 0, 0, 20),
              precision: coerceNumber(precision, 0, -5, 15),
              quantity: qty,
              size: 'p',
              weight: itemWeight,
              mechanicalWeight: resolveMechWeight('leve'),
              location: 'Mochila',
              stars: itemStars,
              rarity: craftingBudget.raridade,
              magicalEffect: magicalEffect || undefined,
              description: description || '',
            });
          } else if (category === 'accessory') {
            const resolvedSlots = resolveSlots('trinket');
            const itemWeight = coerceNumber(args.weight, 100, 0, 50000);

            updatedData.inventory.accessories.push({
              id: newId,
              name: itemName,
              category: 'accessory',
              equipped: false,
              slot: resolvedSlots[0],
              slots: resolvedSlots,
              weight: itemWeight,
              mechanicalWeight: resolveMechWeight('leve'),
              location: 'Mochila',
              stars: itemStars,
              rarity: craftingBudget.raridade,
              magicalEffect: magicalEffect || undefined,
              description: description || '',
            });
          } else {
            const resolvedSlots = resolveSlots('etc_1');
            const itemWeight = coerceNumber(args.weight, 200, 0, 50000);
            const qty = coerceNumber(quantity, 1, 1, 9999);

            updatedData.inventory.generalItems.push({
              id: newId,
              name: itemName,
              category: 'general',
              itemType: 'misc',
              quantity: qty,
              weight: itemWeight,
              mechanicalWeight: resolveMechWeight('leve'),
              equipped: false,
              slot: resolvedSlots[0],
              slots: resolvedSlots,
              location: 'Mochila',
              stars: itemStars,
              rarity: craftingBudget.raridade,
              magicalEffect: magicalEffect || undefined,
              description: description || '',
            });
          }

          const rarityBadge = `${craftingBudget.stars}★ ${craftingBudget.raridade} (${craftingBudget.pa} PA)`;

          return {
            success: true,
            category: 'inventory',
            updatedData,
            undoData,
            toolData: { action: 'add', name: itemName, category: category || 'general', stars: itemStars, pa: craftingBudget.pa },
            description: `Adicionar ${itemName} [${rarityBadge}]`,
            message: `🎒 **Item Adicionado**: "${itemName}" [**${rarityBadge}**] foi guardado no inventário com suas estatísticas calibradas!`,
          };
        } else if (action === 'remove') {
          const normName = itemName.toLowerCase();
          updatedData.inventory.generalItems = updatedData.inventory.generalItems.filter(i => !i.name.toLowerCase().includes(normName));
          updatedData.inventory.weapons = updatedData.inventory.weapons.filter(i => !i.name.toLowerCase().includes(normName));
          updatedData.inventory.armors = updatedData.inventory.armors.filter(i => !i.name.toLowerCase().includes(normName));
          updatedData.inventory.projectiles = updatedData.inventory.projectiles.filter(i => !i.name.toLowerCase().includes(normName));
          updatedData.inventory.accessories = updatedData.inventory.accessories.filter(i => !i.name.toLowerCase().includes(normName));

          return {
            success: true,
            category: 'inventory',
            updatedData,
            undoData,
            toolData: { action: 'remove', name: itemName },
            description: `Remover ${itemName}`,
            message: `🗑️ **Item Removido**: "${itemName}" foi removido do inventário.`,
          };
        } else if (action === 'equip' || action === 'unequip') {
          const isEquip = action === 'equip';
          const normName = itemName.toLowerCase();
          let itemFound = false;
          let targetId = '';
          let targetSlots: EquipmentSlot[] = [];

          const explicitSlots = Array.isArray(slots) && slots.length > 0
            ? slots.map((s: any) => String(s).trim() as EquipmentSlot).filter(Boolean)
            : slot
            ? [String(slot).trim() as EquipmentSlot]
            : null;

          const allLists = [
            { items: updatedData.inventory.weapons, fallback: 'main_hand' as EquipmentSlot },
            { items: updatedData.inventory.armors, fallback: 'chest' as EquipmentSlot },
            { items: updatedData.inventory.accessories, fallback: 'trinket' as EquipmentSlot },
            { items: updatedData.inventory.generalItems, fallback: 'etc_1' as EquipmentSlot },
            { items: updatedData.inventory.projectiles, fallback: 'off_hand' as EquipmentSlot },
          ];

          for (const group of allLists) {
            for (const item of group.items as any[]) {
              if (!itemFound && item.name.toLowerCase().includes(normName)) {
                itemFound = true;
                targetId = item.id;
                const currentSlots: EquipmentSlot[] =
                  explicitSlots ||
                  (Array.isArray(item.slots) && item.slots.length > 0
                    ? item.slots
                    : [item.slot || group.fallback]);
                targetSlots = currentSlots;
                item.equipped = isEquip;
                if (isEquip) {
                  item.slot = currentSlots[0];
                  item.slots = currentSlots;
                  item.stored = false;
                }
              }
            }
          }

          if (itemFound && isEquip && targetSlots.length > 0) {
            for (const group of allLists) {
              for (const other of group.items as any[]) {
                if (other.id !== targetId && other.equipped) {
                  const otherSlots: EquipmentSlot[] =
                    Array.isArray(other.slots) && other.slots.length > 0
                      ? other.slots
                      : other.slot
                      ? [other.slot]
                      : [];
                  if (otherSlots.some((s) => targetSlots.includes(s))) {
                    other.equipped = false;
                  }
                }
              }
            }
          }

          return {
            success: itemFound,
            category: 'inventory',
            updatedData,
            undoData,
            toolData: { action, name: itemName, equipped: isEquip, slots: targetSlots },
            description: `${isEquip ? 'Equipar' : 'Desequipar'} ${itemName}`,
            message: itemFound
              ? `⚔️ **Item ${isEquip ? 'Equipado' : 'Desequipado'}**: "${itemName}" agora está ${isEquip ? 'em uso' : 'guardado'}.`
              : `Item "${itemName}" não encontrado no inventário.`,
          };
        } else if (action === 'update_quantity') {
          const normName = itemName.toLowerCase();
          const qty = coerceNumber(quantity, 1, 0, 9999);
          let found = false;
          updatedData.inventory.generalItems.forEach(i => {
            if (i.name.toLowerCase().includes(normName)) {
              i.quantity = qty;
              found = true;
            }
          });
          updatedData.inventory.projectiles.forEach(p => {
            if (p.name.toLowerCase().includes(normName)) {
              p.quantity = qty;
              found = true;
            }
          });

          return {
            success: found,
            category: 'inventory',
            updatedData,
            undoData,
            toolData: { action: 'update_quantity', name: itemName, quantity: qty },
            description: `Atualizar quantidade de ${itemName}`,
            message: found
              ? `📦 **Quantidade Atualizada**: "${itemName}" agora possui **${qty}** unidades.`
              : `Item "${itemName}" não encontrado.`,
          };
        }

        return { success: false, message: `Ação de inventário não suportada: "${action}".` };
      }

      // 16. MANAGE SPIRITUS (FLUXO & PATRONO)
      case 'manage_flow_patron': {
        const { target, action, value } = args;
        const isPatrono = target === 'patrono';
        const label = isPatrono ? 'Patrono' : 'Fluxo';

        if (!updatedData.spiritus) {
          updatedData.spiritus = {
            fluxo: 1,
            patrono: 1,
            rachadura: Array(10).fill(false)
          };
        }

        const num = coerceNumber(value, 1, 0, 20);
        const currentVal = isPatrono ? updatedData.spiritus.patrono : updatedData.spiritus.fluxo;
        let nextVal = currentVal;

        if (action === 'set_level' || action === 'set_hp' || action === 'set') {
          nextVal = Math.max(0, num);
        } else if (action === 'adjust_level' || action === 'adjust_hp' || action === 'adjust') {
          nextVal = Math.max(0, currentVal + num);
        }

        if (isPatrono) {
          updatedData.spiritus.patrono = nextVal;
        } else {
          updatedData.spiritus.fluxo = nextVal;
        }

        return {
          success: true,
          category: 'spiritus',
          updatedData,
          undoData,
          toolData: { target, value: nextVal },
          description: `Atualização de ${label}`,
          message: `🔮 **${label}**: Valor atualizado para ${nextVal}.`
        };
      }

      // 17. ROLL DICE
      case 'roll_dice': {
        const { formula, reason } = args;
        const normFormula = String(formula || '').toLowerCase().replace(/\s+/g, '');
        const match = normFormula.match(/^(\d*)d(\d+)([+-]\d+)?$/);

        if (!match) {
          return {
            success: false,
            message: `Formato de dado inválido: "${formula}". Use ex: 1d20, 2d10+4, 3d6-1.`
          };
        }

        const count = parseInt(match[1] || '1', 10);
        const sides = parseInt(match[2], 10);
        const mod = match[3] ? parseInt(match[3], 10) : 0;

        if (count < 1 || count > 50 || sides < 2 || sides > 1000) {
          return { success: false, message: 'Quantidade ou lados dos dados fora do limite permitido (1-50 dados, 2-1000 lados).' };
        }

        const rolls: number[] = [];
        let sum = 0;
        for (let i = 0; i < count; i++) {
          const val = Math.floor(Math.random() * sides) + 1;
          rolls.push(val);
          sum += val;
        }

        const total = sum + mod;
        const modStr = mod !== 0 ? (mod > 0 ? ` + ${mod}` : ` - ${Math.abs(mod)}`) : '';
        const rollList = rolls.length > 1 ? ` [${rolls.join(', ')}]` : ` [${rolls[0]}]`;

        return {
          success: true,
          category: 'dice',
          diceRoll: { formula: `${count}d${sides}${mod !== 0 ? (mod > 0 ? `+${mod}` : `${mod}`) : ''}`, rolls, total, modifier: mod },
          toolData: { formula: `${count}d${sides}${modStr}`, rolls, total, modifier: mod, reason: reason || null },
          message: `🎲 **Rolagem ${formula}**${reason ? ` (${reason})` : ''}: ${rollList}${modStr} = **${total}**!`
        };
      }

      // 18. TESTE UNIVERSAL E INICIATIVA — RPG BRUXO (VERSÃO CONSOLIDADA 23/11/2026)
      case 'roll_skill_check': {
        const {
          rollType,
          attribute,
          skill,
          difficulty,
          advantageDice,
          bonusDice,
          weaponPrecision,
          targetCoverage,
          reason,
        } = args;

        const normStr = (s: string) =>
          String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim();

        const rawAdvantage =
          advantageDice !== undefined
            ? coerceNumber(advantageDice, 0, -10, 10)
            : bonusDice !== undefined
            ? coerceNumber(bonusDice, 0, -10, 10)
            : 0;

        // MODO INICIATIVA: floor(Velocidade/3) + 2 × sucessos(Prontidão d10 >= 7)
        if (rollType === 'initiative' || normStr(skill) === 'iniciativa' || normStr(reason).includes('iniciativa')) {
          const agi = updatedData.attributes?.physical?.agility || 0;
          const exp = updatedData.attributes?.social?.expression || 0;
          const rac = updatedData.attributes?.mental?.reasoning || 0;
          const prontidao = updatedData.skills?.physical?.alertness || 0;
          const velocidade = agi + exp + rac;
          const baseInit = Math.floor(velocidade / 3);

          const effAdv = prontidao === 0 && rawAdvantage === 0 ? -1 : rawAdvantage;
          const basePool = Math.max(1, Math.min(7, prontidao));
          const initialCount = basePool + Math.abs(effAdv);

          const baseDice: { val: number; discarded: boolean }[] = [];
          for (let i = 0; i < initialCount; i++) {
            baseDice.push({ val: Math.floor(Math.random() * 10) + 1, discarded: false });
          }

          if (effAdv > 0) {
            const indexed = baseDice.map((d, i) => ({ val: d.val, i })).sort((a, b) => a.val - b.val);
            for (let k = 0; k < Math.min(effAdv, baseDice.length - 1); k++) {
              baseDice[indexed[k].i].discarded = true;
            }
          } else if (effAdv < 0) {
            const indexed = baseDice.map((d, i) => ({ val: d.val, i })).sort((a, b) => b.val - a.val);
            for (let k = 0; k < Math.min(Math.abs(effAdv), baseDice.length - 1); k++) {
              baseDice[indexed[k].i].discarded = true;
            }
          }

          const explosionRolls: number[] = [];
          const queue: number[] = [];
          let hits = 0;
          let baseOnes = 0;

          baseDice.forEach((d) => {
            if (d.discarded) return;
            if (d.val >= 7) hits += 1;
            if (d.val === 1) baseOnes += 1;
            if (d.val === 10) queue.push(1);
          });

          let safety = 0;
          while (queue.length > 0 && safety < 50) {
            queue.shift();
            safety++;
            const v = Math.floor(Math.random() * 10) + 1;
            explosionRolls.push(v);
            if (v >= 7) hits += 1;
            if (v === 10) queue.push(1);
          }

          const netSuccesses = Math.max(0, hits - baseOnes);
          const totalInitiative = baseInit + 2 * netSuccesses;
          const keptList = baseDice.map((d) => (d.discarded ? `~~${d.val}~~` : `${d.val}`));
          const expStr = explosionRolls.length > 0 ? ` + Explosões [${explosionRolls.join(', ')}]` : '';

          return {
            success: true,
            category: 'dice',
            diceRoll: {
              formula: `${initialCount}d10 (Prontidão >= 7)`,
              rolls: [...baseDice.filter((d) => !d.discarded).map((d) => d.val), ...explosionRolls],
              total: totalInitiative,
              modifier: baseInit,
            },
            toolData: {
              rollType: 'initiative',
              velocidade,
              agility: agi,
              expression: exp,
              reasoning: rac,
              baseInit,
              alertness: prontidao,
              advantageDice: effAdv,
              baseDice,
              explosionRolls,
              hits,
              baseOnes,
              netSuccesses,
              totalInitiative,
            },
            message: `⚡ **Iniciativa RPG Bruxo**: Velocidade = ${agi} (AGI) + ${exp} (EXP) + ${rac} (RAC) = **${velocidade}** (base ⌊Vel/3⌋ = **${baseInit}**). Prontidão (${prontidao}) rolou [${keptList.join(', ')}]${expStr} com Dificuldade 7 → **${netSuccesses} sucesso(s)** (${hits} acertos - ${baseOnes} erro(s) base). **Iniciativa Total = ${baseInit} + 2×${netSuccesses} = ${totalInitiative}**!`,
          };
        }

        // MODO TESTE UNIVERSAL: Perícia d10 + Atributo >= Dificuldade
        const attrLookup: Record<string, { group: 'physical' | 'mental' | 'social'; key: string; label: string }> = {
          forca: { group: 'physical', key: 'strength', label: 'Força' },
          strength: { group: 'physical', key: 'strength', label: 'Força' },
          destreza: { group: 'physical', key: 'dexterity', label: 'Destreza' },
          dexterity: { group: 'physical', key: 'dexterity', label: 'Destreza' },
          agilidade: { group: 'physical', key: 'agility', label: 'Agilidade' },
          agility: { group: 'physical', key: 'agility', label: 'Agilidade' },
          constituicao: { group: 'physical', key: 'constitution', label: 'Constituição' },
          constitution: { group: 'physical', key: 'constitution', label: 'Constituição' },
          inteligencia: { group: 'mental', key: 'intelligence', label: 'Inteligência' },
          intelligence: { group: 'mental', key: 'intelligence', label: 'Inteligência' },
          percepcao: { group: 'mental', key: 'perception', label: 'Percepção' },
          perception: { group: 'mental', key: 'perception', label: 'Percepção' },
          raciocinio: { group: 'mental', key: 'reasoning', label: 'Raciocínio' },
          reasoning: { group: 'mental', key: 'reasoning', label: 'Raciocínio' },
          sabedoria: { group: 'mental', key: 'wisdom', label: 'Sabedoria' },
          wisdom: { group: 'mental', key: 'wisdom', label: 'Sabedoria' },
          empatia: { group: 'social', key: 'empathy', label: 'Empatia' },
          empathy: { group: 'social', key: 'empathy', label: 'Empatia' },
          manipulacao: { group: 'social', key: 'manipulation', label: 'Manipulação' },
          manipulation: { group: 'social', key: 'manipulation', label: 'Manipulação' },
          expressao: { group: 'social', key: 'expression', label: 'Expressão' },
          expression: { group: 'social', key: 'expression', label: 'Expressão' },
          resiliencia: { group: 'social', key: 'resilience', label: 'Resiliência' },
          resilience: { group: 'social', key: 'resilience', label: 'Resiliência' },
        };

        const skillLookup: Record<string, { group: 'physical' | 'mental' | 'social'; key: string; label: string }> = {
          'armas brancas': { group: 'physical', key: 'melee', label: 'Armas Brancas' },
          melee: { group: 'physical', key: 'melee', label: 'Armas Brancas' },
          atletismo: { group: 'physical', key: 'athletics', label: 'Atletismo' },
          athletics: { group: 'physical', key: 'athletics', label: 'Atletismo' },
          briga: { group: 'physical', key: 'brawl', label: 'Briga' },
          brawl: { group: 'physical', key: 'brawl', label: 'Briga' },
          combate: { group: 'physical', key: 'combat', label: 'Combate' },
          combat: { group: 'physical', key: 'combat', label: 'Combate' },
          conducao: { group: 'physical', key: 'driving', label: 'Condução' },
          driving: { group: 'physical', key: 'driving', label: 'Condução' },
          furtividade: { group: 'physical', key: 'stealth', label: 'Furtividade' },
          stealth: { group: 'physical', key: 'stealth', label: 'Furtividade' },
          pontaria: { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
          marksmanship: { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
          prontidao: { group: 'physical', key: 'alertness', label: 'Prontidão' },
          alertness: { group: 'physical', key: 'alertness', label: 'Prontidão' },
          academicos: { group: 'mental', key: 'academics', label: 'Acadêmicos' },
          academics: { group: 'mental', key: 'academics', label: 'Acadêmicos' },
          intuicao: { group: 'mental', key: 'intuition', label: 'Intuição' },
          intuition: { group: 'mental', key: 'intuition', label: 'Intuição' },
          investigacao: { group: 'mental', key: 'investigation', label: 'Investigação' },
          investigation: { group: 'mental', key: 'investigation', label: 'Investigação' },
          mecanismos: { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
          mechanisms: { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
          medicina: { group: 'mental', key: 'medicine', label: 'Medicina' },
          medicine: { group: 'mental', key: 'medicine', label: 'Medicina' },
          ocultismo: { group: 'mental', key: 'occultism', label: 'Ocultismo' },
          occultism: { group: 'mental', key: 'occultism', label: 'Ocultismo' },
          seguranca: { group: 'mental', key: 'security', label: 'Segurança' },
          security: { group: 'mental', key: 'security', label: 'Segurança' },
          sobrevivencia: { group: 'mental', key: 'survival', label: 'Sobrevivência' },
          survival: { group: 'mental', key: 'survival', label: 'Sobrevivência' },
          adestramento: { group: 'social', key: 'taming', label: 'Adestramento' },
          taming: { group: 'social', key: 'taming', label: 'Adestramento' },
          etiqueta: { group: 'social', key: 'etiquette', label: 'Etiqueta' },
          etiquette: { group: 'social', key: 'etiquette', label: 'Etiqueta' },
          intimidacao: { group: 'social', key: 'intimidation', label: 'Intimidação' },
          intimidation: { group: 'social', key: 'intimidation', label: 'Intimidação' },
          lideranca: { group: 'social', key: 'leadership', label: 'Liderança' },
          leadership: { group: 'social', key: 'leadership', label: 'Liderança' },
          performance: { group: 'social', key: 'performance', label: 'Performance' },
          persuasao: { group: 'social', key: 'persuasion', label: 'Persuasão' },
          persuasion: { group: 'social', key: 'persuasion', label: 'Persuasão' },
          sagacidade: { group: 'social', key: 'sagacity', label: 'Sagacidade' },
          sagacity: { group: 'social', key: 'sagacity', label: 'Sagacidade' },
          tradicoes: { group: 'social', key: 'traditions', label: 'Tradições' },
          traditions: { group: 'social', key: 'traditions', label: 'Tradições' },
        };

        const aInfo = attrLookup[normStr(attribute)];
        const attrVal = aInfo ? ((updatedData.attributes?.[aInfo.group] as any)?.[aInfo.key] || 0) : 0;
        const attrLabel = aInfo ? aInfo.label : String(attribute || 'Atributo');

        const sNorm = normStr(skill);
        const sInfo = skillLookup[sNorm];
        let skillVal = 0;
        let skillLabel = String(skill || 'Perícia');

        if (sInfo) {
          skillVal = (updatedData.skills?.[sInfo.group] as any)?.[sInfo.key] || 0;
          skillLabel = sInfo.label;
        } else {
          const allCustom = [
            ...(updatedData.customSkills?.treinamentos || []),
            ...(updatedData.customSkills?.ciencias || []),
            ...(updatedData.customSkills?.artes || []),
          ];
          const foundCustom = allCustom.find((cs) => normStr(cs.name) === sNorm || normStr(cs.name).includes(sNorm));
          if (foundCustom) {
            skillVal = foundCustom.value || 0;
            skillLabel = foundCustom.name;
          }
        }

        const diffTarget = difficulty !== undefined ? coerceNumber(difficulty, 10, 2, 40) : 10;
        const isZeroSkillPenalty = skillVal === 0 && rawAdvantage === 0;
        const effAdvantage = isZeroSkillPenalty ? -1 : rawAdvantage;

        const basePool = Math.max(1, Math.min(7, skillVal));
        const extraRollCount = Math.abs(effAdvantage);
        const totalInitialDice = Math.min(20, basePool + extraRollCount);

        // 1. Rolar dados-base
        const baseDice: { raw: number; adjusted: number; discarded: boolean; isHit: boolean; isBaseOne: boolean }[] = [];
        for (let i = 0; i < totalInitialDice; i++) {
          const raw = Math.floor(Math.random() * 10) + 1;
          baseDice.push({
            raw,
            adjusted: raw + attrVal,
            discarded: false,
            isHit: false,
            isBaseOne: false,
          });
        }

        // 2. Aplicar descarte de Vantagem (menor) ou Desvantagem (maior) antes de acertos/explosões/erros
        if (effAdvantage > 0) {
          const sortedIdx = baseDice.map((d, i) => ({ val: d.raw, i })).sort((a, b) => a.val - b.val);
          for (let k = 0; k < Math.min(effAdvantage, baseDice.length - 1); k++) {
            baseDice[sortedIdx[k].i].discarded = true;
          }
        } else if (effAdvantage < 0) {
          const sortedIdx = baseDice.map((d, i) => ({ val: d.raw, i })).sort((a, b) => b.val - a.val);
          for (let k = 0; k < Math.min(Math.abs(effAdvantage), baseDice.length - 1); k++) {
            baseDice[sortedIdx[k].i].discarded = true;
          }
        }

        // 3. Contabilizar acertos, erros-base (1 natural) e fila de explosão (10 natural) nos mantidos
        let hits = 0;
        let baseOnes = 0;
        const explosionQueue: number[] = [];

        baseDice.forEach((d) => {
          if (d.discarded) return;
          if (d.adjusted >= diffTarget) {
            d.isHit = true;
            hits += 1;
          }
          if (d.raw === 1) {
            d.isBaseOne = true;
            baseOnes += 1;
          }
          if (d.raw === 10) {
            explosionQueue.push(1);
          }
        });

        // 4. Resolver explosões recursivas (1 em explosão NÃO cancela sucesso)
        const explosionDice: { raw: number; adjusted: number; isHit: boolean }[] = [];
        let safetyCount = 0;
        while (explosionQueue.length > 0 && safetyCount < 50) {
          explosionQueue.shift();
          safetyCount++;
          const raw = Math.floor(Math.random() * 10) + 1;
          const adjusted = raw + attrVal;
          const isHit = adjusted >= diffTarget;
          if (isHit) hits += 1;
          explosionDice.push({ raw, adjusted, isHit });
          if (raw === 10) {
            explosionQueue.push(1);
          }
        }

        const netSuccesses = hits - baseOnes;
        const positiveHits = Math.max(0, netSuccesses);
        const precisionBonus =
          positiveHits <= 3 ? 0 : positiveHits === 4 ? 1 : positiveHits === 5 ? 2 : positiveHits === 6 ? 3 : 3 + (positiveHits - 6);
        const basePrec = weaponPrecision !== undefined ? coerceNumber(weaponPrecision, 0, -5, 15) : 0;
        const totalPrecision = basePrec + precisionBonus;
        const covCheck = targetCoverage !== undefined ? coerceNumber(targetCoverage, 0, 0, 5) : null;
        const openedGuard = covCheck !== null && netSuccesses > 0 ? totalPrecision >= covCheck : covCheck !== null ? false : null;

        let outcomeLabel = `${netSuccesses} sucesso(s)`;
        if (netSuccesses === 0) outcomeLabel = 'Falha normal (0)';
        else if (netSuccesses === -1) outcomeLabel = 'Erro crítico (-1)';
        else if (netSuccesses <= -2) outcomeLabel = `Falha agravada (${netSuccesses})`;

        const baseDisplay = baseDice.map((d) =>
          d.discarded ? `~~${d.raw}~~` : `${d.raw}(=${d.adjusted}${d.raw === 10 ? '⚡' : d.raw === 1 ? '✖' : ''})`
        );
        const expDisplay =
          explosionDice.length > 0
            ? ` + Explosão [${explosionDice.map((e) => `${e.raw}(=${e.adjusted}${e.raw === 10 ? '⚡' : ''})`).join(', ')}]`
            : '';

        const condNote =
          effAdvantage > 0
            ? ` | Vantagem +${effAdvantage}d10`
            : effAdvantage < 0
            ? ` | Desvantagem +${Math.abs(effAdvantage)}d10${isZeroSkillPenalty ? ' (Perícia 0)' : ''}`
            : '';

        const guardText =
          covCheck !== null
            ? ` | Precisão Total: **${totalPrecision}** (arma ${basePrec >= 0 ? `+${basePrec}` : basePrec} + tabela +${precisionBonus}) vs Cobertura **${covCheck}** → ${
                netSuccesses <= 0
                  ? 'Ataque falhou'
                  : openedGuard
                  ? '**Abriu a guarda!**'
                  : 'Acertou na armadura'
              }`
            : positiveHits >= 4
            ? ` | Bônus de Precisão (tabela): **+${precisionBonus}**`
            : '';

        return {
          success: true,
          category: 'dice',
          diceRoll: {
            formula: `${totalInitialDice}d10 + ${attrVal} (Dif ${diffTarget})`,
            rolls: [...baseDice.filter((d) => !d.discarded).map((d) => d.raw), ...explosionDice.map((e) => e.raw)],
            total: netSuccesses,
            modifier: attrVal,
          },
          toolData: {
            rollType: 'universal',
            attribute: attrLabel,
            attributeValue: attrVal,
            skill: skillLabel,
            skillValue: skillVal,
            difficulty: diffTarget,
            advantageDice: effAdvantage,
            baseDice,
            explosionDice,
            grossHits: hits,
            baseOnes,
            netSuccesses,
            outcomeLabel,
            precisionBonus,
            totalPrecision,
            targetCoverage: covCheck,
            openedGuard,
            reason: reason || null,
          },
          message: `🎲 **Teste Universal: ${skillLabel} (${skillVal}d10) + ${attrLabel} (+${attrVal}) vs Dif ${diffTarget}**${condNote}${reason ? ` — *${reason}*` : ''}\n• Dados: [${baseDisplay.join(', ')}]${expDisplay}\n• Resultado: **${outcomeLabel}** (${hits} acertos brutos - ${baseOnes} erro(s) base)${guardText}.`,
        };
      }

      // 19. CONSULTAR REGRAS DO RPG BRUXO (VERSÃO CONSOLIDADA 23/11/2026)
      case 'consult_system_rules': {
        const topic = String(args.topic || 'all').toLowerCase();
        const rules: Record<string, string> = {
          teste_universal:
            '**[Regra Definida] Teste Universal (RPG Bruxo 23/11/2026)**:\n• Combina **Perícia + Atributo** coerentes. A **Perícia** (1 a 7) define quantos **d10** são rolados; o **Atributo** (1 a 15; 3 = humano médio, 9 = extraordinário) é somado individualmente a **cada dado**.\n• Cada dado ajustado **>= Dificuldade** gera 1 sucesso *(Referência de Trabalho: Dif 10 é calibração para tarefas medianas)*.\n• **Explosão**: 10 natural gera outro d10 recursivamente sem limite (original continua valendo).\n• **Erro**: cada 1 natural nos **dados-base** cancela 1 sucesso; 1 em **dados explosivos** NÃO cancela.\n• **Falha**: 0 líquido = falha normal; −1 = erro crítico; <= −2 = falhas agravadas.\n• **Vantagem / Desvantagem**: +1d10 por instância (descarta menor na Vantagem / maior na Desvantagem). Dados descartados não geram sucessos, explosões nem erros críticos.',
          iniciativa_ap:
            '**[Regra Definida] Tempo, AP & Iniciativa**:\n• O combate usa **linha do tempo por AP / Ticks** (custo mínimo = 1 AP). Velocidade NÃO reduz custo de AP.\n• **Velocidade** = Agilidade + Expressão + Raciocínio.\n• **Iniciativa** = ⌊Velocidade / 3⌋ + 2 × sucessos(teste de **Prontidão em d10 >= 7**).',
          defesa:
            '**[Regra Definida / Parcial] Defesa Oposta**:\n• Esquivas e bloqueios exigem **>= 2 AP** e funcionam em oposição ao ataque.\n• Cada reação defensiva consecutiva acumula **+1 AP cumulativo** de custo/penalidade na linha do tempo *(Pendência: custo base exato por tipo de manobra e distância de esquiva ainda em calibração)*.',
          acertos:
            '**[Regra Definida] Tabela de Acertos → Precisão**:\n• **0 a 3 acertos**: +0 Precisão\n• **4 acertos**: +1 Precisão\n• **5 acertos**: +2 Precisão\n• **6 acertos**: +3 Precisão\n• **7+ acertos**: 3 + (acertos − 6) de Precisão.',
          cobertura_precisao:
            '**[Regra Definida] Cobertura vs Precisão**:\n• **Precisão Total** = Precisão da Arma/Ataque + Bônus da Tabela de Acertos.\n• A Cobertura do alvo varia de **0 a 5** (placas fechadas = 5).\n• Se **Precisão Total >= Cobertura**, o ataque encontra brecha e **abre a guarda**.',
          armaduras:
            '**[Regra Definida / Ref. Trabalho] Armaduras & Absorção (/N)**:\n• Escala de absorção: **/2** (melhor), **/3**, **/4**, **/5** (pior) até **0** (sem proteção), diferenciada entre Cortante, Perfurante e Esmagamento.\n• Cada peça possui **Resistência** estrutural e **Durabilidade** (alerta visual laranja <= 60%, vermelho <= 30%). *(Referência: impacto reduzido conforme fração /N quando não abre a guarda)*.\n• *Pendência*: relação numérica definitiva entre desgaste por impacto e redução de cobertura/absorção.',
          dano_ferimentos:
            '**[Regra Definida / Parcial] Dano Bruto & Ferimentos por Saturação**:\n• **Fórmula de Dano Bruto**: `dado da arma + floor(Força × multiplicador)` *(ex: multiplicadores por porte/golpe leve, médio ou pesado)*.\n• **Saturação Corporal (HP)**: cada caixa nas partes do corpo (Cabeça, Torso, Braços, Pernas) evolui `Vazio > Simples > Letal > Agravado`. Quando todas as caixas de uma parte preenchem, novos danos convertem os ferimentos mais leves ao próximo estágio. Regeneração de HP = Patrono + Constituição + Personalidade.\n• *Pendência*: limiares exatos de pontos de dano por parte do corpo e incapacitação localizada ainda estão em definição.',
          desgaste:
            '**[Mecânica Pendente] Desgaste de Equipamento**:\n• A existência de desgaste em armas e armaduras durante o combate está prevista no sistema, porém as taxas exatas de perda de Durabilidade/Resistência por bloqueio, aparo e impacto ainda são uma **Mecânica Pendente** (o narrador arbitra provisoriamente quando necessário).',
          folego:
            '**[Mecânica Pendente] Fôlego / Vigor em Combate**:\n• O sistema prevê consumo e recuperação de Fôlego/estamina em ações prolongadas, porém a fórmula final de reserva máxima, custos por ação e recuperação pós-combate ainda é uma **Mecânica Pendente**.',
          pendentes:
            '**[Seção 10 — Pendências Oficiais RPG Bruxo (NÃO INVENTAR REGRAS)]**:\n1. Custo exato de Fôlego por ataque/defesa e taxa de recuperação.\n2. Desgaste numérico exato de Durabilidade/Resistência ao defender ou bloquear.\n3. Distância de deslocamento em metros por AP e movimento tático completo.\n4. Limiares numéricos fechados de ferimentos por parte do corpo / nocaute.\n5. Regras finais de recarga/munição avançada e combate montado.\n*Diretriz: Quando o usuário perguntar sobre qualquer item acima, informe claramente que é uma Mecânica Pendente e ofereça apenas sugestões de trabalho se solicitado, sem afirmar como regra oficial.*',
          hp_dano:
            '**[Regra Definida] HP & Saturação Corporal**: Cada caixa evolui `Vazio > Simples > Letal > Agravado`. Ao preencher uma região, novos danos convertem caixas mais leves para o estágio seguinte. Regeneração = Patrono + Constituição + Personalidade. *(Fórmula de dano bruto: dado + ⌊Força × mult⌋)*',
          mana_magia:
            '**[Regra Definida] Mana, Natureza & Regeneração**: Mana Física (Vigor), Mental (Foco) e Social (Graça) têm reserva igual à soma dos 4 atributos do grupo. Regeneração = Domínio + Personalidade + Fluxo. Margem segura = Domínio Usado + Fluxo.',
          combate_ap:
            '**[Regra Definida] Combate & Linha do Tempo AP**: Velocidade = AGI + EXP + RAC; Iniciativa = ⌊Velocidade/3⌋ + 2×sucessos(Prontidão d10 >= 7). Ações custam AP (mínimo 1 AP). Defesas opostas exigem >= 2 AP e somam +1 AP cumulativo.',
          peso:
            '**[Referência de Trabalho] Peso Mecânico vs Narrativo**: Itens têm Peso Narrativo (gramas) para mochila/armazém e Peso Mecânico (`leve`, `medio`, `pesado`) como guia de porte em combate.',
          economia:
            '**[Regra Definida] Economia Canônica**: Apenas **Ouro (PO / gold)**, **Prata (PP / silver)** e **Cobre (PC / copper)** são moedas aceitas, além de gemas descritivas opcionais.',
          forja_pa:
            '**[Referência de Trabalho] Forja de Equipamentos Bruxo V2.0 (PA)**: Ponto Zero = 3★ Comum (0 PA). Orçamento: 1★=-4 | 2★=-2 | 3★=0 | 4★=+4 | 5★=+9 | 6★=+15 | 7★=+22 | 8★=+30 | 9★=+40 PA. Estrelas não concedem magia automaticamente.',
          pericias_atributos:
            '**[Regra Definida] Atributos & 24 Perícias**: 12 Atributos (escala 1 a 15; 3 humano médio, 9 extraordinário) em 3 grupos (Físico, Mental, Social) e 24 Perícias (escala 1 a 7 na regra universal; ficha padrão de 0 a 5 + especializações/customizadas em Técnicas, Conhecimentos e Dinâmicas).',
        };

        const selectedText =
          topic === 'all'
            ? [
                rules.teste_universal,
                rules.iniciativa_ap,
                rules.defesa,
                rules.acertos,
                rules.cobertura_precisao,
                rules.armaduras,
                rules.dano_ferimentos,
                rules.pendentes,
                rules.mana_magia,
                rules.forja_pa,
              ].join('\n\n')
            : rules[topic] || rules.all;

        return {
          success: true,
          category: 'query',
          toolData: { topic, content: selectedText },
          message: `📖 **Compêndio RPG Bruxo — 23/11/2026 (${topic})**:\n${selectedText}`,
        };
      }

      // 20. ATIVAR CÉREBRO / MÓDULO ESPECIALIZADO
      case 'activate_brain_module': {
        const mod = String(args.module || 'forja_itens');
        const brains: Record<string, string> = {
          forja_itens:
            'CÉREBRO FORJA BRUXO V2.0 (Referência de Trabalho): 3★ Comum = 0 PA base. Orçamentos: 1★=-4, 2★=-2, 3★=0, 4★=+4, 5★=+9, 6★=+15, 7★=+22, 8★=+30, 9★=+40 PA. Perfis 3★ base: Espada Reta (Alc 2, Balanço 1d6 cor 6AP Prec 0, Estocada 1d4 per 5AP Prec +1); Adaga (Alc 0, Balanço 1d4 cor 5AP Prec +1, Estocada 1d4 per 4AP Prec +2); Katana 2M (Alc 2, Balanço 1d6 cor 6AP Prec 0, Estocada 1d4 per 5AP Prec +1); Armaduras: Acolchoada (/3 cor, /4 per, /3 esm, Cob 2), Malha (/2 cor, /4 per, /5 esm, Cob 4), Placas (/2 cor, /2 per, /3 esm, Cob 5). Custos marginais: -1 AP [4,5,6] (min 1 AP); +1 Precisão [3,4,5]; +1 passo dado [3,4,5]; +1 dano fixo [2,3,4]; +1 Alcance [2,3]; +1 Cobertura [3,5] (max 5); Armadura /5->/4 (+2), /4->/3 (+3), /3->/2 (+5). Preencha thrustDamage/thrustAp/thrustPrecision e swingDamage/swingAp/swingPrecision separadamente, e use alcance numérico (reach).',
          forja_habilidades:
            'CÉREBRO FORJA DE HABILIDADES ARCANA: Sempre preencher name, cost ("X Mana [Mental/Físico/Social] • Y Ticks" ou "X Natureza de [Elemento] • Y Ticks"), mechanic (Teste Universal: Perícia d10 + Atributo vs Dificuldade, dados de dano/efeito e alcance em metros) e description (manifestação sensorial e arcana).',
          narrativa_cenas:
            'CÉREBRO COMPOSIÇÃO SOB DEMANDA (SEM NARRAÇÃO DE TURNO DE MESTRE): Auxilia o usuário a estruturar descrições de cenas estáticas, NPCs ou conceitos de personagem EXCLUSIVAMENTE quando pedido. Proibido avançar eventos de campanha, controlar turnos de combate ou tomar decisões pelo Mestre.',
          regras_combate:
            'CÉREBRO COMBATE RPG BRUXO (23/11/2026): Teste Universal = Perícia d10 (1..7) + Atributo (1..15) individualmente >= Dificuldade (Dif 10 é referência de calibração). 10 natural explode sem limite; 1 natural nos dados-base cancela 1 sucesso (1 em explosão não cancela). Vantagem/Desvantagem adicionam +1d10 e descartam menor/maior sem gerar acertos, explosões ou erros. Velocidade = AGI + EXP + RAC; Iniciativa = floor(Velocidade/3) + 2×sucessos(Prontidão d10 >= 7). Tabela Acertos->Precisão: 0-3=+0, 4=+1, 5=+2, 6=+3, 7+=3+(acertos-6). Precisão Total >= Cobertura (0..5) abre guarda. Defesa >= 2 AP com +1 AP cumulativo. Dano bruto = dado + floor(Força × mult). HP corporal evolui Vazio > Simples > Letal > Agravado.',
          regras_pendentes:
            'CÉREBRO TRANSPARÊNCIA & PENDÊNCIAS (SEÇÃO 10-11 RPG BRUXO): NUNCA invente ou oficialize mecânicas pendentes: (1) custos e recuperação exata de Fôlego, (2) desgaste numérico por bloqueio/impacto, (3) deslocamento completo em metros por AP, (4) limiares fechados de dano por parte do corpo/nocaute, (5) recarga avançada/combate montado. Sempre informe ao usuário que está em status PENDENTE quando perguntado.',
          economia_riquezas:
            'CÉREBRO ECONOMIA ARCANA: Moedas estritamente PO (gold), PP (silver) e PC (copper), mais gemas textuais opcionais. Recuse platina/diamantes como moeda corrente.',
        };

        const brainSpec = brains[mod] || brains.regras_combate;
        return {
          success: true,
          category: 'system',
          toolData: { module: mod, instructions: brainSpec },
          message: `🧠 **Módulo Especializado Carregado**: \`${mod}\`.`,
        };
      }

      // 21. COMPOSIÇÃO DE CENA, NPC OU CONCEITO (APENAS SOB PEDIDO)
      case 'compose_scene_or_character': {
        const { kind, title, summary, keyStats, hooks } = args;
        const kindLabel =
          kind === 'npc' ? 'NPC' : kind === 'character_concept' ? 'Conceito de Personagem' : 'Cena';
        return {
          success: true,
          category: 'query',
          toolData: { kind: kind || 'scene', title, summary, keyStats: keyStats || null, hooks: hooks || null },
          message: `📜 **${kindLabel}: ${title}**\n${summary}${keyStats ? `\n\n⚙️ **Estatísticas**: ${keyStats}` : ''}${hooks ? `\n🪝 **Ganchos**: ${hooks}` : ''}`,
        };
      }

      // 22. RESET CHARACTER SHEET
      case 'reset_character_sheet': {
        const freshData = createEmptyCharacterData(updatedData.identity?.name || 'Aventureiro');
        return {
          success: true,
          category: 'system',
          updatedData: freshData,
          undoData,
          toolData: { reset: true },
          description: 'Zerar ficha limpa',
          message: '✨ **Ficha Limpa**: Todos os campos da ficha foram zerados e reiniciados com sucesso!'
        };
      }

      default:
        return { success: false, message: `Ferramenta desconhecida: "${toolName}".` };
    }
  } catch (error: any) {
    console.error('Error executing tool:', toolName, error);
    return {
      success: false,
      message: `Erro ao executar ação da ferramenta ${toolName}: ${error?.message || 'Falha desconhecida.'}`
    };
  }
}
