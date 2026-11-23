import { CharacterData, DamageType } from '../types';
import { safeJsonParse, normalizeCoinType, executeAuroraTool } from './auroraTools';
import { createEmptyCharacterData } from '../initialState';
import { applyDamageWithEvolution } from './healthEvolution';

export interface AuroraActionResult {
  success: boolean;
  message: string;
  category?: 'personality' | 'mana' | 'attribute' | 'skill' | 'currency' | 'health' | 'domain' | 'flow' | 'dice' | 'query' | 'identity' | 'alignment' | 'inventory' | 'system' | 'help' | 'unknown';
  updatedData?: CharacterData;
  undoData?: CharacterData;
  description?: string;
  diceRoll?: {
    formula: string;
    rolls: number[];
    total: number;
    modifier?: number;
  };
}

// Convert common Portuguese number words to numbers
const NUMBER_WORDS: Record<string, number> = {
  'zero': 0,
  'um': 1,
  'uma': 1,
  'dois': 2,
  'duas': 2,
  'tres': 3,
  'três': 3,
  'quatro': 4,
  'cinco': 5,
  'seis': 6,
  'sete': 7,
  'oito': 8,
  'nove': 9,
  'dez': 10,
  'onze': 11,
  'doze': 12,
  'treze': 13,
  'quatorze': 14,
  'catorze': 14,
  'quinze': 15,
  'dezesseis': 16,
  'dezessete': 17,
  'dezoito': 18,
  'dezenove': 19,
  'vinte': 20,
  'trinta': 30,
  'quarenta': 40,
  'cinquenta': 50,
  'sessenta': 60,
  'setenta': 70,
  'oitenta': 80,
  'noventa': 90,
  'cem': 100,
};

function normalizeText(text: string): string {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // remove acentos
    .trim();
}

function cleanCommand(input: string): string {
  let cleaned = input.trim();
  
  // Remove wake prefixes like "ei aurora,", "aurora,", "ola aurora", "oi aurora", "por favor"
  const prefixes = [
    /^ei[\s,]+aurora[\s,:]*/i,
    /^ola[\s,]+aurora[\s,:]*/i,
    /^oi[\s,]+aurora[\s,:]*/i,
    /^aurora[\s,:]*/i,
    /^por[\s]+favor[\s,:]*/i,
    /^por[\s]+gentileza[\s,:]*/i,
  ];

  for (const prefix of prefixes) {
    cleaned = cleaned.replace(prefix, '').trim();
  }

  return cleaned;
}

function extractNumber(text: string, defaultNum = 1): number {
  // First check for direct digits
  const digitMatch = text.match(/-?\d+/);
  if (digitMatch) {
    return parseInt(digitMatch[0], 10);
  }

  // Check for Portuguese words
  const words = text.toLowerCase().split(/\s+/);
  for (const w of words) {
    const cleanW = normalizeText(w);
    if (NUMBER_WORDS[cleanW] !== undefined) {
      return NUMBER_WORDS[cleanW];
    }
  }

  return defaultNum;
}

export function parseAndExecuteAurora(
  rawInput: string,
  currentData: CharacterData
): AuroraActionResult {
  const command = cleanCommand(rawInput);
  const norm = normalizeText(command);

  if (!norm) {
    return {
      success: false,
      message: 'Olá! Sou a Aurora. Diga o que deseja alterar, como: "aumente a coragem um ponto" ou "tire 6 pontos de mana física".',
      category: 'help'
    };
  }

  // --- 1. COMANDOS DE AJUDA ---
  if (
    norm === 'ajuda' ||
    norm === 'socorro' ||
    norm === 'help' ||
    norm.includes('o que voce pode fazer') ||
    norm.includes('o que voce faz') ||
    norm.includes('comandos') ||
    norm.includes('como funciona')
  ) {
    return {
      success: true,
      category: 'help',
      message: 
`✨ **Eu sou a Aurora (NLP Offline)!** Comandos suportados instantaneamente sem IA:
• **Testes RPG Bruxo (d10)**: "testar destreza + furtividade", "testar força + combate dif 12 vantagem", "rolar iniciativa"
• **Regras (23/11/2026)**: "regra teste", "regra iniciativa", "regra defesa", "regra acertos", "regra cobertura", "regra armadura", "regra pendentes", "regra pa"
• **Consultas**: "ver atributos", "ver perícias", "ver inventário", "ver saúde", "ver alinhamento", "ver domínios"
• **Personalidade & Alinhamento**: "aumente a coragem 1", "alinhamento moral princípios", "mude racional para lógica"
• **Atributos, Perícias & Domínios**: "aumente agilidade em 1", "coloque furtividade em 3", "domínio fogo em 2"
• **Inventário**: "equipar adaga", "desequipar armadura", "adicionar item Tocha"
• **Mana, Moedas & Vida**: "tire 6 de foco", "adicione 50 peças de ouro", "cure tudo", "2 dano letal torso"
• **Dados**: "role 1d20", "role 2d10+4"`
    };
  }

  // --- 1A. ROLAGEM DE INICIATIVA ("rolar iniciativa", "testar iniciativa", "iniciativa") ---
  if (norm === 'iniciativa' || /^(?:testar|teste de|rolar|jogar|calcular)\s+iniciativa\b/.test(norm)) {
    const vantCount = (norm.match(/\bvantagem\b/g) || []).length;
    const desvCount = (norm.match(/\bdesvantagem\b/g) || []).length;
    const res = executeAuroraTool(
      'roll_skill_check',
      { rollType: 'initiative', advantageDice: vantCount - desvCount },
      currentData
    );
    return {
      success: res.success,
      category: 'dice',
      diceRoll: res.diceRoll,
      message: res.message,
    };
  }

  // --- 1B. TESTE UNIVERSAL RPG BRUXO ("testar X + Y [dif N] [vantagem|desvantagem]") ---
  const skillCheckMatch = norm.match(
    /^(?:testar|teste de|rolar teste|rolar|fazer teste de)\s+([a-z\s]+?)\s*(?:\+|e|com)\s*([a-z\s]+?)(?:\s+(?:dif|dificuldade)\s*(\d+))?(?:\s+(vantagem|desvantagem))?(?:\s+([+-]\s*\d+))?$/
  );
  if (skillCheckMatch && !norm.match(/^\s*(?:role|rolar|jogar)?\s*\d*d\d+/)) {
    const attrCandidate = skillCheckMatch[1].trim();
    const skillCandidate = skillCheckMatch[2].trim();
    const difficulty = skillCheckMatch[3] ? parseInt(skillCheckMatch[3], 10) : 10;
    const condFlag = skillCheckMatch[4];
    const bonusRaw = skillCheckMatch[5] ? parseInt(skillCheckMatch[5].replace(/\s+/g, ''), 10) : 0;
    const advantageDice =
      condFlag === 'vantagem' ? 1 : condFlag === 'desvantagem' ? -1 : isNaN(bonusRaw) ? 0 : bonusRaw;

    const res = executeAuroraTool(
      'roll_skill_check',
      {
        rollType: 'universal',
        attribute: attrCandidate,
        skill: skillCandidate,
        difficulty,
        advantageDice,
      },
      currentData
    );
    return {
      success: res.success,
      category: 'dice',
      diceRoll: res.diceRoll,
      message: res.message,
    };
  }

  // --- 1C. CONSULTA DE REGRAS DO SISTEMA (RPG BRUXO 23/11/2026) ---
  if (norm.startsWith('regra') || norm.startsWith('como funciona') || norm.includes('regra de ') || norm.includes('regras do ')) {
    let topic = 'all';
    if (norm.includes('teste') || norm.includes('explosao') || norm.includes('vantagem') || norm.includes('desvantagem')) topic = 'teste_universal';
    else if (norm.includes('iniciativa') || norm.includes('velocidade') || norm.includes('ap') || norm.includes('tick')) topic = 'iniciativa_ap';
    else if (norm.includes('defesa') || norm.includes('esquiva') || norm.includes('bloqueio')) topic = 'defesa';
    else if (norm.includes('acerto') || norm.includes('tabela')) topic = 'acertos';
    else if (norm.includes('cobertura') || norm.includes('precisao')) topic = 'cobertura_precisao';
    else if (norm.includes('armadura') || norm.includes('absor')) topic = 'armaduras';
    else if (norm.includes('desgaste')) topic = 'desgaste';
    else if (norm.includes('folego') || norm.includes('estamina')) topic = 'folego';
    else if (norm.includes('pendente') || norm.includes('pendencia')) topic = 'pendentes';
    else if (norm.includes('hp') || norm.includes('dano') || norm.includes('ferimento') || norm.includes('saturacao') || norm.includes('agravado')) topic = 'dano_ferimentos';
    else if (norm.includes('mana') || norm.includes('magia') || norm.includes('regen')) topic = 'mana_magia';
    else if (norm.includes('peso')) topic = 'peso';
    else if (norm.includes('economia') || norm.includes('moeda')) topic = 'economia';
    else if (norm.includes('pa') || norm.includes('forja') || norm.includes('estrela')) topic = 'forja_pa';
    else if (norm.includes('pericia') || norm.includes('atributo')) topic = 'pericias_atributos';

    const res = executeAuroraTool('consult_system_rules', { topic }, currentData);
    return {
      success: res.success,
      category: 'query',
      message: res.message,
    };
  }

  // --- 2. COMANDOS DE DADOS (DICE ROLLER) ---
  const diceMatch = norm.match(/(?:role|rola|jogar|girar|rolar|jogue|dado|dados)?\s*(\d*)\s*d\s*(\d+)(?:\s*([+-])\s*(\d+))?/i);
  if (diceMatch && (norm.includes('d') || norm.includes('role') || norm.includes('dado'))) {
    const count = parseInt(diceMatch[1] || '1', 10);
    const sides = parseInt(diceMatch[2], 10);
    const sign = diceMatch[3];
    const mod = diceMatch[4] ? parseInt(diceMatch[4], 10) : 0;
    const modifier = sign === '-' ? -mod : mod;

    if (count > 0 && count <= 50 && sides > 1 && sides <= 1000) {
      const rolls: number[] = [];
      let sum = 0;
      for (let i = 0; i < count; i++) {
        const val = Math.floor(Math.random() * sides) + 1;
        rolls.push(val);
        sum += val;
      }
      const total = sum + modifier;
      const modStr = modifier !== 0 ? ` ${sign} ${mod}` : '';
      const rollDetails = rolls.length > 1 ? ` [${rolls.join(', ')}]` : ` [${rolls[0]}]`;

      return {
        success: true,
        category: 'dice',
        diceRoll: { formula: `${count}d${sides}${modStr}`, rolls, total, modifier },
        message: `🎲 **Rolagem ${count}d${sides}${modStr}**: ${rollDetails}${modifier !== 0 ? ` ${sign} ${mod}` : ''} = **${total}**!`
      };
    }
  }

  // --- 3. CONSULTAS / QUERIES ("quanto...", "qual...", "mostrar...") ---
  if (norm.startsWith('quanto') || norm.startsWith('qual') || norm.startsWith('quais') || norm.startsWith('ver') || norm.startsWith('mostrar')) {
    // Mana física
    if (norm.includes('mana fisica') || norm.includes('vigor')) {
      const total = (Object.values(currentData.attributes.physical) as number[]).reduce((a, b) => a + b, 0);
      const spent = currentData.manaSpent.physical;
      const current = Math.max(0, total - spent);
      return {
        success: true,
        category: 'query',
        message: `🔮 **Mana Física (Vigor)**: Você possui **${current}/${total}** disponíveis (${spent} gastos).`
      };
    }
    // Mana mental / foco
    if (norm.includes('mana mental') || norm.includes('foco')) {
      const total = (Object.values(currentData.attributes.mental) as number[]).reduce((a, b) => a + b, 0);
      const spent = currentData.manaSpent.mental;
      const current = Math.max(0, total - spent);
      return {
        success: true,
        category: 'query',
        message: `🧠 **Mana Mental (Foco)**: Você possui **${current}/${total}** disponíveis (${spent} gastos).`
      };
    }
    // Mana social / graça
    if (norm.includes('mana social') || norm.includes('graca')) {
      const total = (Object.values(currentData.attributes.social) as number[]).reduce((a, b) => a + b, 0);
      const spent = currentData.manaSpent.social;
      const current = Math.max(0, total - spent);
      return {
        success: true,
        category: 'query',
        message: `✨ **Mana Social (Graça)**: Você possui **${current}/${total}** disponíveis (${spent} gastos).`
      };
    }
    // Coragem / Convicção / Serenidade
    if (norm.includes('coragem')) {
      return {
        success: true,
        category: 'query',
        message: `🦁 Sua **Coragem** atual é **${currentData.personality.courage}**.`
      };
    }
    if (norm.includes('conviccao')) {
      return {
        success: true,
        category: 'query',
        message: `⚖️ Sua **Convicção** atual é **${currentData.personality.conviction}**.`
      };
    }
    if (norm.includes('serenidade')) {
      return {
        success: true,
        category: 'query',
        message: `🕊️ Sua **Serenidade** atual é **${currentData.personality.serenity}**.`
      };
    }
    // Dinheiro
    if (norm.includes('ouro') || norm.includes('moeda') || norm.includes('dinheiro') || norm.includes('prata') || norm.includes('cobre')) {
      const { gold, silver, copper } = currentData.inventory.currency;
      return {
        success: true,
        category: 'query',
        message: `💰 **Suas Finanças**: **${gold}** PO (Ouro), **${silver}** PP (Prata), **${copper}** PC (Cobre).`
      };
    }
    // Idiomas
    if (norm.includes('idioma') || norm.includes('idiomas') || norm.includes('lingua') || norm.includes('linguas')) {
      const langs = currentData.identity?.languages || [];
      return {
        success: true,
        category: 'query',
        message: `🗣️ **Idiomas Conhecidos**: ${langs.length > 0 ? langs.join(', ') : 'Nenhum idioma registrado na ficha.'}`
      };
    }
    // Vantagens / Traços
    if (norm.includes('vantagem') || norm.includes('vantagens') || norm.includes('desvantagem') || norm.includes('traco') || norm.includes('tracos')) {
      const traits = currentData.traits || [];
      const list = traits.map(t => `• **${t.name}** (${t.type === 'advantage' ? 'Vantagem' : 'Desvantagem'}, ${t.value} pts)`).join('\n');
      return {
        success: true,
        category: 'query',
        message: `✨ **Vantagens & Desvantagens**:\n${list || 'Nenhum traço registrado.'}`
      };
    }
    // Habilidades
    if (norm.includes('habilidade') || norm.includes('habilidades')) {
      const abs = currentData.abilities || [];
      const list = abs.map(a => `• **${a.name}** (Custo: ${a.cost || '0'})${a.selected ? ' [Ativa]' : ''}`).join('\n');
      return {
        success: true,
        category: 'query',
        message: `🔮 **Habilidades**:\n${list || 'Nenhuma habilidade registrada.'}`
      };
    }
    // Atributos
    if (norm.includes('atributo') || norm.includes('atributos')) {
      const res = executeAuroraTool('query_character_sheet', { section: 'attributes' }, currentData);
      return { success: res.success, category: 'query', message: res.message };
    }
    // Perícias
    if (norm.includes('pericia') || norm.includes('pericias')) {
      const res = executeAuroraTool('query_character_sheet', { section: 'skills' }, currentData);
      return { success: res.success, category: 'query', message: res.message };
    }
    // Inventário / Mochila / Itens
    if (norm.includes('inventario') || norm.includes('mochila') || norm.includes('itens') || norm.includes('equipamento') || norm.includes('armas') || norm.includes('armaduras')) {
      const res = executeAuroraTool('query_character_sheet', { section: 'inventory' }, currentData);
      return { success: res.success, category: 'query', message: res.message };
    }
    // Saúde / Vida / Ferimentos
    if (norm.includes('saude') || norm.includes('vida') || norm.includes('ferimento') || norm.includes('hp')) {
      const res = executeAuroraTool('query_character_sheet', { section: 'health' }, currentData);
      return { success: res.success, category: 'query', message: res.message };
    }
    // Alinhamento
    if (norm.includes('alinhamento')) {
      const res = executeAuroraTool('query_character_sheet', { section: 'alignment' }, currentData);
      return { success: res.success, category: 'query', message: res.message };
    }
    // Domínios
    if (norm.includes('dominio') || norm.includes('dominios')) {
      const res = executeAuroraTool('query_character_sheet', { section: 'domains' }, currentData);
      return { success: res.success, category: 'query', message: res.message };
    }
    // Spiritus / Fluxo / Patrono
    if (norm.includes('spiritus') || norm.includes('fluxo') || norm.includes('patrono')) {
      const res = executeAuroraTool('query_character_sheet', { section: 'spiritus' }, currentData);
      return { success: res.success, category: 'query', message: res.message };
    }
  }

  // Determina intenção: aumento (+), diminuição (-), definição (=), restauração total
  const isIncrease = 
    norm.includes('aumente') ||
    norm.includes('aumenta') ||
    norm.includes('adicione') ||
    norm.includes('adiciona') ||
    norm.includes('some') ||
    norm.includes('coloque mais') ||
    norm.includes('mais') ||
    norm.includes('suba') ||
    norm.includes('ganhei') ||
    norm.includes('acrescente') ||
    norm.includes('eleve');

  const isDecrease = 
    norm.includes('tire') ||
    norm.includes('tira') ||
    norm.includes('remova') ||
    norm.includes('diminua') ||
    norm.includes('gaste') ||
    norm.includes('gasta') ||
    norm.includes('consuma') ||
    norm.includes('perdi') ||
    norm.includes('menos') ||
    norm.includes('subtraia') ||
    norm.includes('baixe');

  const isSet = 
    norm.includes('coloque em') ||
    norm.includes('defina para') ||
    norm.includes('defina em') ||
    norm.includes('mude para') ||
    norm.includes('deixe em') ||
    norm.includes('ajuste para') ||
    norm.includes('bote em') ||
    norm.includes('agora e');

  const isReset = 
    norm.includes('restaure toda') ||
    norm.includes('recupere toda') ||
    norm.includes('restaurar toda') ||
    norm.includes('recuperar toda') ||
    norm.includes('recupere toda a mana') ||
    norm.includes('encher mana') ||
    norm.includes('reset') ||
    norm.includes('limpe todos os ferimentos') ||
    norm.includes('cure tudo');

  // --- 4. MANA TOTAL / RESTAURAÇÃO DE MANA ---
  if (isReset && (norm.includes('mana') || norm.includes('todas'))) {
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
    updated.manaSpent = { physical: 0, mental: 0, social: 0 };
    return {
      success: true,
      category: 'mana',
      updatedData: updated,
      undoData: currentData,
      message: `✨ **Todas as reservas de Mana foram totalmente restauradas!** Físico, Foco e Graça estão no máximo.`,
      description: 'Restaurar toda a mana'
    };
  }

  // --- 5. MANA (FÍSICA, MENTAL, SOCIAL) ---
  // Exemplo: "tire 6 pontos de mana física" ou "gaste 6 de foco" ou "recupere 3 de mana mental"
  const isPhysicalMana = norm.includes('mana fisica') || norm.includes('mana do vigor') || (norm.includes('vigor') && !norm.includes('forca'));
  const isMentalMana = norm.includes('mana mental') || norm.includes('foco') || norm.includes('mana do foco');
  const isSocialMana = norm.includes('mana social') || norm.includes('graca') || norm.includes('mana da graca');

  if (isPhysicalMana || isMentalMana || isSocialMana || (norm.includes('mana') && !isReset)) {
    const num = extractNumber(command, 1);
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);

    let target: 'physical' | 'mental' | 'social' = 'physical';
    let label = 'Mana Física (Vigor)';
    let total = (Object.values(currentData.attributes.physical) as number[]).reduce((a, b) => a + b, 0);

    if (isMentalMana) {
      target = 'mental';
      label = 'Mana Mental (Foco)';
      total = (Object.values(currentData.attributes.mental) as number[]).reduce((a, b) => a + b, 0);
    } else if (isSocialMana) {
      target = 'social';
      label = 'Mana Social (Graça)';
      total = (Object.values(currentData.attributes.social) as number[]).reduce((a, b) => a + b, 0);
    }

    const currentSpent = updated.manaSpent[target];
    const currentAvailable = Math.max(0, total - currentSpent);

    // "tire 6 de mana" / "gaste 6 de mana" significa que o pool DISPONÍVEL diminui em 6, ou seja, manaSpent aumenta em 6!
    // "recupere 6 de mana" / "adicione 6 de mana" significa que o pool DISPONÍVEL aumenta em 6, ou seja, manaSpent diminui em 6!
    const isSpending = isDecrease || norm.includes('gaste') || norm.includes('tire') || norm.includes('consuma');
    const isRecovering = isIncrease || norm.includes('recupere') || norm.includes('cure') || norm.includes('restaure') || norm.includes('adicione');

    if (isSpending) {
      const newSpent = Math.min(total, currentSpent + num);
      updated.manaSpent[target] = newSpent;
      const newAvailable = Math.max(0, total - newSpent);
      return {
        success: true,
        category: 'mana',
        updatedData: updated,
        undoData: currentData,
        message: `⚡ **${label}**: Consumiu **${num}** ponto(s). Restam **${newAvailable}/${total}** disponíveis.`,
        description: `Gastar ${num} de ${label}`
      };
    } else if (isRecovering) {
      const newSpent = Math.max(0, currentSpent - num);
      updated.manaSpent[target] = newSpent;
      const newAvailable = Math.max(0, total - newSpent);
      return {
        success: true,
        category: 'mana',
        updatedData: updated,
        undoData: currentData,
        message: `✨ **${label}**: Recuperou **${num}** ponto(s). Agora possui **${newAvailable}/${total}** disponíveis.`,
        description: `Recuperar ${num} de ${label}`
      };
    } else if (isSet) {
      const newAvailable = Math.max(0, Math.min(total, num));
      updated.manaSpent[target] = total - newAvailable;
      return {
        success: true,
        category: 'mana',
        updatedData: updated,
        undoData: currentData,
        message: `🔮 **${label}** definida para **${newAvailable}/${total}**.`,
        description: `Definir ${label} em ${newAvailable}`
      };
    }
  }

  // --- 6. PERSONALIDADE (CORAGEM, CONVICÇÃO, SERENIDADE) ---
  // Exemplo: "ei aurora, aumente a coragem um ponto" ou "tire 1 de serenidade"
  if (norm.includes('coragem') || norm.includes('conviccao') || norm.includes('serenidade')) {
    const num = extractNumber(command, 1);
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
    
    let key: keyof typeof currentData.personality = 'courage';
    let label = 'Coragem';

    if (norm.includes('conviccao')) {
      key = 'conviction';
      label = 'Convicção';
    } else if (norm.includes('serenidade')) {
      key = 'serenity';
      label = 'Serenidade';
    }

    const currentVal = updated.personality[key];
    let nextVal = currentVal;

    if (isSet) {
      nextVal = Math.max(1, Math.min(5, num));
    } else if (isDecrease) {
      nextVal = Math.max(1, Math.min(5, currentVal - num));
    } else {
      // Default to increase if stated or implied
      nextVal = Math.max(1, Math.min(5, currentVal + num));
    }

    updated.personality[key] = nextVal;
    const diff = nextVal - currentVal;
    const diffText = diff > 0 ? `(+${diff})` : diff < 0 ? `(${diff})` : '(inalterado)';

    return {
      success: true,
      category: 'personality',
      updatedData: updated,
      undoData: currentData,
      message: `🦁 **Personalidade**: ${label} alterada de **${currentVal}** para **${nextVal}** ${diffText}.`,
      description: `Alterar ${label} para ${nextVal}`
    };
  }

  // --- 7. ATRIBUTOS (FÍSICOS, MENTAIS, SOCIAIS) ---
  const attributeMap: Record<string, { group: 'physical' | 'mental' | 'social'; key: string; label: string }> = {
    'forca': { group: 'physical', key: 'strength', label: 'Força' },
    'destreza': { group: 'physical', key: 'dexterity', label: 'Destreza' },
    'agilidade': { group: 'physical', key: 'agility', label: 'Agilidade' },
    'constituicao': { group: 'physical', key: 'constitution', label: 'Constituição' },
    'inteligencia': { group: 'mental', key: 'intelligence', label: 'Inteligência' },
    'intelecto': { group: 'mental', key: 'intelligence', label: 'Inteligência' },
    'percepcao': { group: 'mental', key: 'perception', label: 'Percepção' },
    'raciocinio': { group: 'mental', key: 'reasoning', label: 'Raciocínio' },
    'sabedoria': { group: 'mental', key: 'wisdom', label: 'Sabedoria' },
    'empatia': { group: 'social', key: 'empathy', label: 'Empatia' },
    'manipulacao': { group: 'social', key: 'manipulation', label: 'Manipulação' },
    'expressao': { group: 'social', key: 'expression', label: 'Expressão' },
    'resiliencia': { group: 'social', key: 'resilience', label: 'Resiliência' },
  };

  for (const [attrName, info] of Object.entries(attributeMap)) {
    if (norm.includes(attrName)) {
      const num = extractNumber(command, 1);
      const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
      const groupObj = updated.attributes[info.group] as Record<string, number>;
      const currentVal = groupObj[info.key] || 0;
      let nextVal = currentVal;

      if (isSet) {
        nextVal = Math.max(0, num);
      } else if (isDecrease) {
        nextVal = Math.max(0, currentVal - num);
      } else {
        nextVal = Math.max(0, currentVal + num);
      }

      groupObj[info.key] = nextVal;
      const diff = nextVal - currentVal;
      const diffText = diff > 0 ? `(+${diff})` : `(${diff})`;

      return {
        success: true,
        category: 'attribute',
        updatedData: updated,
        undoData: currentData,
        message: `🛡️ **Atributo**: ${info.label} alterado de **${currentVal}** para **${nextVal}** ${diffText}.`,
        description: `Alterar ${info.label} para ${nextVal}`
      };
    }
  }

  // --- 8. PERÍCIAS (SKILLS) ---
  const skillMap: Record<string, { group: 'physical' | 'mental' | 'social'; key: string; label: string }> = {
    'armas brancas': { group: 'physical', key: 'melee', label: 'Armas Brancas' },
    'atletismo': { group: 'physical', key: 'athletics', label: 'Atletismo' },
    'briga': { group: 'physical', key: 'brawl', label: 'Briga' },
    'combate': { group: 'physical', key: 'combat', label: 'Combate' },
    'conducao': { group: 'physical', key: 'driving', label: 'Condução' },
    'furtividade': { group: 'physical', key: 'stealth', label: 'Furtividade' },
    'pontaria': { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
    'prontidao': { group: 'physical', key: 'alertness', label: 'Prontidão' },
    'academicos': { group: 'mental', key: 'academics', label: 'Acadêmicos' },
    'intuicao': { group: 'mental', key: 'intuition', label: 'Intuição' },
    'investigacao': { group: 'mental', key: 'investigation', label: 'Investigação' },
    'mecanismos': { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
    'medicina': { group: 'mental', key: 'medicine', label: 'Medicina' },
    'ocultismo': { group: 'mental', key: 'occultism', label: 'Ocultismo' },
    'seguranca': { group: 'mental', key: 'security', label: 'Segurança' },
    'sobrevivencia': { group: 'mental', key: 'survival', label: 'Sobrevivência' },
    'adestramento': { group: 'social', key: 'taming', label: 'Adestramento' },
    'etiqueta': { group: 'social', key: 'etiquette', label: 'Etiqueta' },
    'intimidacao': { group: 'social', key: 'intimidation', label: 'Intimidação' },
    'lideranca': { group: 'social', key: 'leadership', label: 'Liderança' },
    'performance': { group: 'social', key: 'performance', label: 'Performance' },
    'persuasao': { group: 'social', key: 'persuasion', label: 'Persuasão' },
    'sagacidade': { group: 'social', key: 'sagacity', label: 'Sagacidade' },
    'tradicoes': { group: 'social', key: 'traditions', label: 'Tradições' },
    // Aliases legados
    'armas de fogo': { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
    'arquearia': { group: 'physical', key: 'marksmanship', label: 'Pontaria' },
    'arremesso': { group: 'physical', key: 'athletics', label: 'Atletismo' },
    'armadilhas': { group: 'mental', key: 'mechanisms', label: 'Mecanismos' },
    'barganha': { group: 'social', key: 'persuasion', label: 'Persuasão' },
    'labia': { group: 'social', key: 'persuasion', label: 'Persuasão' },
    'cavalgar': { group: 'physical', key: 'driving', label: 'Condução' },
    'montaria': { group: 'physical', key: 'driving', label: 'Condução' },
    'seducao': { group: 'social', key: 'performance', label: 'Performance' },
  };

  for (const [skillName, info] of Object.entries(skillMap)) {
    if (norm.includes(skillName)) {
      const num = extractNumber(command, 1);
      const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
      const groupObj = updated.skills[info.group] as Record<string, number>;
      const currentVal = groupObj[info.key] || 0;
      let nextVal = currentVal;

      if (isSet) {
        nextVal = Math.max(0, Math.min(5, num));
      } else if (isDecrease) {
        nextVal = Math.max(0, Math.min(5, currentVal - num));
      } else {
        nextVal = Math.max(0, Math.min(5, currentVal + num));
      }

      groupObj[info.key] = nextVal;
      const diff = nextVal - currentVal;
      const diffText = diff > 0 ? `(+${diff})` : `(${diff})`;

      return {
        success: true,
        category: 'skill',
        updatedData: updated,
        undoData: currentData,
        message: `🎯 **Perícia**: ${info.label} alterada de **${currentVal}** para **${nextVal}** ${diffText}.`,
        description: `Alterar ${info.label} para ${nextVal}`
      };
    }
  }

  // --- 9. DINHEIRO & MOEDAS (CURRENCY) ---
  // Exemplo: "adicione 50 peças de ouro", "tire 10 moedas de prata", "gastei 5 de ouro"
  const isGold = norm.includes('ouro') || norm.includes('po ') || norm.includes('po');
  const isSilver = norm.includes('prata') || norm.includes('pp ') || norm.includes('pp');
  const isCopper = norm.includes('cobre') || norm.includes('pc ') || norm.includes('pc');

  // Strict check: if user mentions an invalid currency (like platina, diamante, rubi, etc.)
  if (norm.includes('platina') || norm.includes('diamante') || norm.includes('rubi') || norm.includes('esmeralda') || norm.includes('dolar') || norm.includes('real')) {
    return {
      success: false,
      category: 'currency',
      message: `❌ **Moeda Inválida**: O sistema Arcana aceita apenas **Ouro (PO)**, **Prata (PP)** e **Cobre (PC)**. Moedas como platina ou gemas brutas não são moedas correntes suportadas.`
    };
  }

  if (isGold || isSilver || isCopper) {
    const num = extractNumber(command, 1);
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
    let coin: 'gold' | 'silver' | 'copper' = 'gold';
    let coinLabel = 'Moedas de Ouro (PO)';

    if (isSilver) {
      coin = 'silver';
      coinLabel = 'Moedas de Prata (PP)';
    } else if (isCopper) {
      coin = 'copper';
      coinLabel = 'Moedas de Cobre (PC)';
    }

    const currentVal = updated.inventory.currency[coin] || 0;
    let nextVal = currentVal;

    if (isSet) {
      nextVal = Math.max(0, num);
    } else if (isDecrease) {
      nextVal = Math.max(0, currentVal - num);
    } else {
      nextVal = currentVal + num;
    }

    updated.inventory.currency[coin] = nextVal;
    const diff = nextVal - currentVal;
    const diffText = diff > 0 ? `(+${diff})` : `(${diff})`;

    return {
      success: true,
      category: 'currency',
      updatedData: updated,
      undoData: currentData,
      message: `💰 **Finanças**: ${coinLabel} atualizado de **${currentVal}** para **${nextVal}** ${diffText}.`,
      description: `Alterar ${coinLabel} para ${nextVal}`
    };
  }

  // --- 10. SAÚDE & FERIMENTOS (HEALTH) ---
  // Exemplo: "cure todos os ferimentos", "cure a cabeça", "dano no torso"
  if (norm.includes('cura') || norm.includes('cure') || norm.includes('ferimento') || norm.includes('ferimentos') || norm.includes('vida')) {
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
    
    // Curar tudo
    if (norm.includes('tudo') || norm.includes('todos') || norm.includes('toda a vida') || norm.includes('total')) {
      const parts: (keyof typeof updated.health)[] = ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'];
      for (const p of parts) {
        updated.health[p] = updated.health[p].map(() => 'none');
      }
      return {
        success: true,
        category: 'health',
        updatedData: updated,
        undoData: currentData,
        message: `❤️ **Cura Completa**: Todos os ferimentos do corpo foram curados e limpos!`,
        description: 'Curar todos os ferimentos'
      };
    }

    // Curar parte específica
    const partMap: Record<string, keyof typeof updated.health> = {
      'cabeca': 'head',
      'torso': 'torso',
      'peitoral': 'torso',
      'braco esquerdo': 'leftArm',
      'braco direito': 'rightArm',
      'perna esquerda': 'leftLeg',
      'perna direita': 'rightLeg',
    };

    for (const [pName, pKey] of Object.entries(partMap)) {
      if (norm.includes(pName)) {
        updated.health[pKey] = updated.health[pKey].map(() => 'none');
        return {
          success: true,
          category: 'health',
          updatedData: updated,
          undoData: currentData,
          message: `❤️ **Cura**: Todos os ferimentos na região **${pName}** foram curados!`,
          description: `Curar ${pName}`
        };
      }
    }
  }

  // --- DANO NO CORPO COM EVOLUÇÃO (Vazio > Simples > Letal > Agravado) ---
  if (norm.includes('dano') || norm.includes('ferimento') || norm.includes('tomou') || norm.includes('tomei') || norm.includes('sofreu')) {
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
    const partMap: Record<string, keyof typeof updated.health> = {
      'cabeca': 'head',
      'cabeça': 'head',
      'torso': 'torso',
      'peitoral': 'torso',
      'peito': 'torso',
      'braco esquerdo': 'leftArm',
      'braço esquerdo': 'leftArm',
      'braco direito': 'rightArm',
      'braço direito': 'rightArm',
      'perna esquerda': 'leftLeg',
      'perna direita': 'rightLeg',
    };

    let targetPart: keyof typeof updated.health = 'torso';
    let targetName = 'torso';
    for (const [pName, pKey] of Object.entries(partMap)) {
      if (norm.includes(pName)) {
        targetPart = pKey;
        targetName = pName;
        break;
      }
    }

    const numMatch = norm.match(/\b(\d+)\b/);
    const amount = numMatch ? Math.max(1, parseInt(numMatch[1], 10)) : 1;
    let dmgType: DamageType = 'simple';
    if (norm.includes('agravado')) dmgType = 'aggravated';
    else if (norm.includes('letal')) dmgType = 'lethal';

    const partSlots = [...(updated.health[targetPart] || [])];
    const evoResult = applyDamageWithEvolution(partSlots, dmgType, amount);
    updated.health[targetPart] = evoResult.nextSlots;

    return {
      success: true,
      category: 'health',
      updatedData: updated,
      undoData: currentData,
      message: `🩸 **Dano Aplicado**: ${evoResult.historySummary} na região **${targetName}**${evoResult.isFullyAggravated ? ' ⚠️ (Região Crítica: Totalmente Agravada!)' : ''}.`,
      description: `Aplicar ${amount} dano em ${targetName}`
    };
  }

  // --- 11. RESET / FICHA LIMPA ---
  if (norm.includes('ficha limpa') || norm.includes('zerar ficha') || norm.includes('limpar ficha')) {
    const freshData = safeJsonParse<CharacterData>(JSON.stringify(createEmptyCharacterData(currentData.identity?.name || 'Aventureiro')), currentData);
    return {
      success: true,
      category: 'identity',
      updatedData: freshData,
      undoData: currentData,
      message: '✨ **Ficha Limpa**: Todos os campos da ficha foram zerados e reiniciados com sucesso!',
      description: 'Zerar ficha limpa'
    };
  }

  // --- 12. SPIRITUS (FLUXO & PATRONO) ---
  if (norm.includes('fluxo') || norm.includes('patrono')) {
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
    if (!updated.spiritus) {
      updated.spiritus = {
        fluxo: 1,
        patrono: 1,
        rachadura: Array(10).fill(false)
      };
    }
    const isPatrono = norm.includes('patrono');
    const label = isPatrono ? 'Patrono' : 'Fluxo';
    const num = extractNumber(command, 1);
    const currentVal = isPatrono ? updated.spiritus.patrono : updated.spiritus.fluxo;
    const nextVal = isDecrease ? Math.max(0, currentVal - num) : currentVal + num;

    if (isPatrono) {
      updated.spiritus.patrono = nextVal;
    } else {
      updated.spiritus.fluxo = nextVal;
    }

    return {
      success: true,
      category: 'flow',
      updatedData: updated,
      undoData: currentData,
      message: `🔮 **${label}** ajustado de **${currentVal}** para **${nextVal}**.`,
      description: `Alterar ${label}`
    };
  }

  // --- 12B. PERÍCIAS CUSTOMIZADAS EXISTENTES ---
  if (currentData.customSkills) {
    const categories: Array<{ key: 'treinamentos' | 'ciencias' | 'artes'; label: string }> = [
      { key: 'treinamentos', label: 'Técnicas' },
      { key: 'ciencias', label: 'Conhecimentos' },
      { key: 'artes', label: 'Dinâmicas' },
    ];
    for (const cat of categories) {
      const list = currentData.customSkills[cat.key] || [];
      for (const cs of list) {
        const csNorm = normalizeText(cs.name);
        if (csNorm && norm.includes(csNorm)) {
          const num = extractNumber(command, 1);
          const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
          const target = updated.customSkills[cat.key].find((x) => x.id === cs.id);
          if (target) {
            const currentVal = target.value || 0;
            let nextVal = currentVal;
            if (isSet) nextVal = Math.max(0, Math.min(5, num));
            else if (isDecrease) nextVal = Math.max(0, Math.min(5, currentVal - num));
            else nextVal = Math.max(0, Math.min(5, currentVal + num));
            target.value = nextVal;
            const diff = nextVal - currentVal;
            const diffText = diff > 0 ? `(+${diff})` : `(${diff})`;
            return {
              success: true,
              category: 'skill',
              updatedData: updated,
              undoData: currentData,
              message: `🎯 **Perícia Customizada (${cat.label})**: **${target.name}** alterada de **${currentVal}** para **${nextVal}** ${diffText}.`,
              description: `Alterar ${target.name} para ${nextVal}`,
            };
          }
        }
      }
    }
  }

  // --- 12C. ALINHAMENTO (6 EIXOS) ---
  if (
    norm.includes('alinhamento') ||
    norm.includes('individualismo') || norm.includes('altruismo') ||
    norm.includes('emocao') || norm.includes('logica') ||
    norm.includes('resultados') || norm.includes('principios') ||
    norm.includes('autonomia') || norm.includes('hierarquia') ||
    norm.includes('ceticismo') || norm.includes('transformacao') || norm.includes('preservacao') ||
    /\bfe\b/.test(norm)
  ) {
    let field: string | null = null;
    let targetVal: number | null = null;

    if (norm.includes('individualismo')) { field = 'social'; targetVal = 0; }
    else if (norm.includes('altruismo')) { field = 'social'; targetVal = 100; }
    else if (norm.includes('emocao')) { field = 'rational'; targetVal = 0; }
    else if (norm.includes('logica')) { field = 'rational'; targetVal = 100; }
    else if (norm.includes('resultados')) { field = 'moral'; targetVal = 0; }
    else if (norm.includes('principios')) { field = 'moral'; targetVal = 100; }
    else if (norm.includes('autonomia')) { field = 'order'; targetVal = 0; }
    else if (norm.includes('hierarquia')) { field = 'order'; targetVal = 100; }
    else if (norm.includes('ceticismo')) { field = 'belief'; targetVal = 0; }
    else if (/\bfe\b/.test(norm) || norm.includes('crenca')) { field = 'belief'; targetVal = 100; }
    else if (norm.includes('transformacao')) { field = 'change'; targetVal = 0; }
    else if (norm.includes('preservacao') || norm.includes('mudanca')) { field = 'change'; targetVal = 100; }

    if (!field) {
      if (norm.includes('social')) field = 'social';
      else if (norm.includes('racional')) field = 'rational';
      else if (norm.includes('moral')) field = 'moral';
      else if (norm.includes('ordem')) field = 'order';
      else if (norm.includes('crenca')) field = 'belief';
      else if (norm.includes('mudanca')) field = 'change';
    }

    if (field) {
      const numeric = norm.match(/\b(\d+)\b/);
      const finalVal = numeric ? Math.max(0, Math.min(100, parseInt(numeric[1], 10))) : (targetVal ?? 100);
      const res = executeAuroraTool('modify_alignment', { field, value: finalVal }, currentData);
      if (res.success && res.updatedData) {
        return {
          success: true,
          category: 'alignment',
          updatedData: res.updatedData,
          undoData: res.undoData,
          message: res.message,
          description: res.description,
        };
      }
    }
  }

  // --- 12D. DOMÍNIOS DE MAGIA ---
  if (norm.includes('dominio')) {
    const domMap: Record<string, 'water' | 'air' | 'anima' | 'fire' | 'earth'> = {
      agua: 'water',
      ar: 'air',
      anima: 'anima',
      fogo: 'fire',
      terra: 'earth',
    };
    let foundDom: 'water' | 'air' | 'anima' | 'fire' | 'earth' | null = null;
    for (const [k, v] of Object.entries(domMap)) {
      if (new RegExp(`\\b${k}\\b`).test(norm)) {
        foundDom = v;
        break;
      }
    }
    if (foundDom) {
      const num = extractNumber(command, 1);
      const actionType = isSet ? 'set' : isDecrease ? 'decrease' : 'increase';
      const res = executeAuroraTool('modify_domain', { domain: foundDom, action: actionType, value: num }, currentData);
      if (res.success && res.updatedData) {
        return {
          success: true,
          category: 'domain',
          updatedData: res.updatedData,
          undoData: res.undoData,
          message: res.message,
          description: res.description,
        };
      }
    }
  }

  // --- 12E. INVENTÁRIO (EQUIPAR / DESEQUIPAR / ADICIONAR ITEM / REMOVER ITEM) ---
  const equipMatch = command.match(/^(?:equipe|equipar|vestir|vista|empunhar|empunhe)\s+(?:o|a|os|as)?\s*(.+)$/i);
  if (equipMatch) {
    const itemName = equipMatch[1].trim();
    const res = executeAuroraTool('manage_inventory_item', { action: 'equip', name: itemName }, currentData);
    return {
      success: res.success,
      category: 'inventory',
      updatedData: res.updatedData,
      undoData: res.undoData,
      message: res.message,
      description: res.description,
    };
  }

  const unequipMatch = command.match(/^(?:desequipe|desequipar|guarde|guardar|tirar equipamento)\s+(?:o|a|os|as)?\s*(.+)$/i);
  if (unequipMatch) {
    const itemName = unequipMatch[1].trim();
    const res = executeAuroraTool('manage_inventory_item', { action: 'unequip', name: itemName }, currentData);
    return {
      success: res.success,
      category: 'inventory',
      updatedData: res.updatedData,
      undoData: res.undoData,
      message: res.message,
      description: res.description,
    };
  }

  const addItemMatch = command.match(/^(?:adicione|adicionar|coloque|criar|crie)\s+(?:um|uma)?\s*item\s+(.+)$/i);
  if (addItemMatch) {
    const itemName = addItemMatch[1].trim();
    const res = executeAuroraTool('manage_inventory_item', { action: 'add', category: 'general', name: itemName }, currentData);
    return {
      success: res.success,
      category: 'inventory',
      updatedData: res.updatedData,
      undoData: res.undoData,
      message: res.message,
      description: res.description,
    };
  }

  const removeItemMatch = command.match(/^(?:remova|remover|apague|apagar|exclua|excluir)\s+(?:o|a)?\s*item\s+(.+)$/i);
  if (removeItemMatch) {
    const itemName = removeItemMatch[1].trim();
    const res = executeAuroraTool('manage_inventory_item', { action: 'remove', name: itemName }, currentData);
    return {
      success: res.success,
      category: 'inventory',
      updatedData: res.updatedData,
      undoData: res.undoData,
      message: res.message,
      description: res.description,
    };
  }

  // --- 13. IDIOMAS (LANGUAGES) ---
  if (norm.includes('idioma') || norm.includes('lingua')) {
    const updated = safeJsonParse<CharacterData>(JSON.stringify(currentData), currentData);
    if (!updated.identity.languages) updated.identity.languages = [];

    const words = command.split(/\s+/);
    const cleanedWords = words.filter(w => {
      const nw = normalizeText(w);
      return nw !== 'idioma' && nw !== 'idiomas' && nw !== 'lingua' && nw !== 'linguas' &&
             nw !== 'adicione' && nw !== 'adiciona' && nw !== 'coloque' && nw !== 'aprendi' &&
             nw !== 'remova' && nw !== 'tire' && nw !== 'o' && nw !== 'a' && nw !== 'um' && nw !== 'novo' && nw !== 'de';
    });
    const langTarget = cleanedWords.join(' ').trim();

    if (langTarget) {
      if (isDecrease || norm.includes('remova') || norm.includes('tire')) {
        updated.identity.languages = updated.identity.languages.filter(l => normalizeText(l) !== normalizeText(langTarget));
        return {
          success: true,
          category: 'identity',
          updatedData: updated,
          undoData: currentData,
          message: `🗣️ **Idioma Removido**: "${langTarget}" foi removido da ficha.`,
          description: `Remover idioma ${langTarget}`
        };
      } else {
        const alreadyHas = updated.identity.languages.some(l => normalizeText(l) === normalizeText(langTarget));
        if (!alreadyHas) {
          updated.identity.languages.push(langTarget.charAt(0).toUpperCase() + langTarget.slice(1));
        }
        return {
          success: true,
          category: 'identity',
          updatedData: updated,
          undoData: currentData,
          message: `🗣️ **Novo Idioma**: O personagem agora fala **${langTarget}**! (Idiomas: ${updated.identity.languages.join(', ')})`,
          description: `Aprender idioma ${langTarget}`
        };
      }
    }
  }

  // --- 14. FALLBACK INTELIGENTE COM SUGESTÃO ---
  return {
    success: false,
    category: 'unknown',
    message: `🤔 Não compreendi com exatidão o comando: *"${rawInput}"*.\n\n**Tente frases como:**\n• "testar destreza + furtividade"\n• "regra cobertura"\n• "ver atributos"\n• "equipar espada"\n• "tire 6 pontos de mana física"\n• "adicione 20 moedas de ouro"\n• Digite **ajuda** para ver todos os comandos.`
  };
}
