import { GoogleGenAI, Type } from '@google/genai';

const DEFAULT_GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash-lite',
];

const VALID_SLOTS = new Set([
  'head',
  'shoulders',
  'chest',
  'wrist',
  'hands',
  'waist',
  'legs',
  'feet',
  'neck',
  'back',
  'finger',
  'trinket',
  'main_hand',
  'off_hand',
  'etc_1',
]);

function createGeminiClient(apiKey: string) {
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function resolveGeminiKey(body: any): string {
  const clientKey = typeof body?.auroraApiKey === 'string' ? body.auroraApiKey.trim() : '';
  const envKey = typeof process.env.GEMINI_API_KEY === 'string' ? process.env.GEMINI_API_KEY.trim() : '';
  return clientKey || envKey;
}

function isInvalidApiKeyError(errStr: string): boolean {
  const lower = errStr.toLowerCase();
  return (
    lower.includes('api_key_invalid') ||
    lower.includes('api key not valid') ||
    lower.includes('invalid api key') ||
    lower.includes('permission_denied') ||
    lower.includes('unauthenticated')
  );
}

function isRetriableModelError(errStr: string): boolean {
  const lower = errStr.toLowerCase();
  return (
    lower.includes('404') ||
    lower.includes('not_found') ||
    lower.includes('not found') ||
    lower.includes('not supported') ||
    lower.includes('unsupported') ||
    lower.includes('deprecated') ||
    lower.includes('unknown model') ||
    lower.includes('invalid_argument') ||
    lower.includes('invalid argument') ||
    lower.includes('503') ||
    lower.includes('unavailable') ||
    lower.includes('high demand') ||
    lower.includes('overloaded') ||
    lower.includes('429') ||
    lower.includes('resource_exhausted') ||
    lower.includes('quota')
  );
}

function clipText(val: unknown, maxLen: number = 1200): string {
  if (val === null || val === undefined) return '';
  const s = String(val).trim();
  return s.length > maxLen ? `${s.slice(0, maxLen)}…` : s;
}

function sanitizeJsonText(raw: string): string {
  let text = String(raw || '').trim();
  if (text.startsWith('```json')) {
    text = text.replace(/^```json/, '').replace(/```$/, '').trim();
  } else if (text.startsWith('```')) {
    text = text.replace(/^```/, '').replace(/```$/, '').trim();
  }
  return text;
}

async function callGeminiStructuredJson(options: {
  apiKey: string;
  systemInstruction: string;
  userPrompt: string;
  responseSchema: any;
  temperature?: number;
}): Promise<{ ok: true; data: any; model: string } | { ok: false; status: number; error: string }> {
  const { apiKey, systemInstruction, userPrompt, responseSchema, temperature = 0.7 } = options;

  if (!apiKey) {
    return {
      ok: false,
      status: 503,
      error:
        'Nenhuma chave da Gemini API está configurada no servidor (.env GEMINI_API_KEY) nem no assistente interno Aurora.',
    };
  }

  const ai = createGeminiClient(apiKey);
  let lastError = 'Falha ao consultar o modelo Gemini.';

  for (const modelName of DEFAULT_GEMINI_MODELS) {
    try {
      const response = await ai.models.generateContent({
        model: modelName,
        contents: [{ role: 'user', parts: [{ text: userPrompt }] }],
        config: {
          systemInstruction,
          responseMimeType: 'application/json',
          responseSchema,
          temperature,
        },
      });

      const rawText = sanitizeJsonText(response.text || '');
      if (!rawText) {
        lastError = `Modelo ${modelName} retornou resposta vazia.`;
        continue;
      }

      let parsed: any;
      try {
        parsed = JSON.parse(rawText);
      } catch (parseErr: any) {
        lastError = `JSON inválido retornado por ${modelName}: ${parseErr?.message || 'erro de sintaxe'}`;
        continue;
      }

      if (!parsed || typeof parsed !== 'object') {
        lastError = `Estrutura JSON inesperada retornada por ${modelName}.`;
        continue;
      }

      return { ok: true, data: parsed, model: modelName };
    } catch (err: any) {
      const errStr = String(err?.message || err || '');
      lastError = errStr || lastError;
      if (isInvalidApiKeyError(errStr)) {
        return {
          ok: false,
          status: 401,
          error: 'Chave da Gemini API inválida ou sem permissão. Verifique a chave do ambiente ou da Aurora.',
        };
      }
      if (isRetriableModelError(errStr)) {
        continue;
      }
      return {
        ok: false,
        status: 502,
        error: `Erro na geração de IA: ${clipText(lastError, 260)}`,
      };
    }
  }

  return {
    ok: false,
    status: 502,
    error: `Não foi possível obter resposta dos modelos Gemini: ${clipText(lastError, 260)}`,
  };
}

function buildCharacterBrief(body: any): string {
  const profile = clipText(body?.characterProfile, 6500);
  const atlasLore = clipText(body?.atlasLore, 4500);

  return [
    '=== DOSSIÊ DO PERSONAGEM FICTÍCIO ===',
    profile || '(Perfil básico não detalhado)',
    '',
    '=== CONHECIMENTO GEOGRÁFICO E CULTURAL DO ATLAS (ORIGEM & IDIOMAS) ===',
    atlasLore || '(Nenhuma região específica do Atlas informada)',
  ].join('\n');
}

export async function processSuggestCreationTraits(
  body: any
): Promise<{ status: number; payload: any }> {
  if (!body || typeof body !== 'object') {
    return { status: 400, payload: { success: false, error: 'Corpo da requisição inválido.' } };
  }

  const apiKey = resolveGeminiKey(body);
  const brief = buildCharacterBrief(body);

  const systemInstruction = `Você é o Arquivista de Personagens do Sistema Arcana / RPG Bruxo.
Sua missão é sugerir Vantagens e Desvantagens (inspiradas em Merits & Flaws / Qualidades e Defeitos / Complicações narrativas e mecânicas clássicas de RPG) perfeitamente costuradas ao personagem fictício descrito abaixo e ao lore do Atlas da sua região de origem.

DIRETRIZES:
1. Gere de 4 a 6 Vantagens e de 4 a 6 Desvantagens (total entre 8 e 12 sugestões).
2. Cada sugestão deve ter valor em pontos (1 a 4, sendo 1-2 comum/moderado, 3 marcante, 4 raro/impactante).
3. Cruze diretamente os dados da ficha (Atributos, Perícias, Domínios, Personalidade, Spiritus, Alinhamento, Arquétipo, Ideais e Background) com a cultura material, saberes, geografia e contatos do Atlas da região de origem/idiomas do personagem.
4. Evite genéricos vazios: dê nomes evocativos em português, descrição clara de efeito/interpretação e uma justificativa breve ('rationale') ligando o traço à ficha e à região do Atlas.
5. Escreva tudo em português brasileiro natural e elegante.`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      characterArchetypeReading: {
        type: Type.STRING,
        description: 'Resumo curto de 1 frase de como o personagem fictício foi interpretado.',
      },
      traits: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            type: { type: Type.STRING, enum: ['advantage', 'disadvantage'] },
            value: { type: Type.INTEGER },
            description: { type: Type.STRING },
            rationale: { type: Type.STRING },
          },
          required: ['name', 'type', 'value', 'description', 'rationale'],
        },
      },
    },
    required: ['characterArchetypeReading', 'traits'],
  };

  const result = await callGeminiStructuredJson({
    apiKey,
    systemInstruction,
    userPrompt: `${brief}\n\nGere sugestões ricas de Vantagens (Qualidades/Merits) e Desvantagens (Defeitos/Flaws/Complicações) coerentes com esse personagem e com o Atlas.`,
    responseSchema,
    temperature: 0.75,
  });

  if (!('data' in result)) {
    return { status: result.status, payload: { success: false, error: result.error } };
  }

  const rawTraits = Array.isArray(result.data?.traits) ? result.data.traits : [];
  const traits = rawTraits
    .slice(0, 14)
    .map((t: any, idx: number) => ({
      id: `ai_trait_${idx}_${Date.now()}`,
      name: clipText(t?.name, 80) || 'Traço Sem Nome',
      type: t?.type === 'disadvantage' ? ('disadvantage' as const) : ('advantage' as const),
      value: Math.min(5, Math.max(1, Math.round(Number(t?.value) || 1))),
      description: clipText(t?.description, 450),
      rationale: clipText(t?.rationale, 220),
    }))
    .filter((t: any) => Boolean(t.name));

  return {
    status: 200,
    payload: {
      success: true,
      model: result.model,
      characterReading: clipText(result.data?.characterArchetypeReading, 280),
      traits,
    },
  };
}

export async function processSuggestCreationAbilities(
  body: any
): Promise<{ status: number; payload: any }> {
  if (!body || typeof body !== 'object') {
    return { status: 400, payload: { success: false, error: 'Corpo da requisição inválido.' } };
  }

  const apiKey = resolveGeminiKey(body);
  const brief = buildCharacterBrief(body);

  const systemInstruction = `Você é o Mestre Forjador do Sistema Arcana / RPG Bruxo.
Leia TODOS os dados do personagem (Atributos, Perícias, Personalidade, Fluxo/Patrono/Spiritus, Domínios, Alinhamento, Arquétipo, Origem, Ideais, Background e Traços) junto ao conhecimento do Atlas da região, compreenda-o holisticamente como um PERSONAGEM FICTÍCIO vivo e crie ATÉ 5 Habilidades Especiais sob medida para ele.

REGRAS DO SISTEMA ARCANA:
• Teste universal usa Perícia d10 + Atributo >= Dificuldade (ou oposto).
• Custos padronizados: "X Mana [Física/Mental/Social] • Y Ticks" ou "X Natureza de [Água/Ar/Ânima/Fogo/Terra] • Y Ticks" ou "Passiva" / "X Fôlego • Y Ticks".
• Se o personagem tiver Domínios > 0 ou Fluxo/Patrono altos, proponha técnicas ou magias que explorem esses elementos e tradições regionais do Atlas; se for marcial/furtivo/social, valorize manobras táticas, técnicas corporais ou sociais ligadas às perícias mais fortes e aos saberes da região.
• Máximo absoluto de 5 habilidades. Cada uma com 'name', 'cost', 'mechanic', 'description', e 1-3 'tags' (ex: "Ofensiva", "Defensiva", "Suporte", "Utilitária", "Elemental", "Espiritual").`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      fictionalReading: {
        type: Type.STRING,
        description: 'Síntese de 1 a 2 frases do conceito fictício compreendido da ficha.',
      },
      abilities: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            cost: { type: Type.STRING },
            mechanic: { type: Type.STRING },
            description: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
          },
          required: ['name', 'cost', 'mechanic', 'description', 'tags'],
        },
      },
    },
    required: ['fictionalReading', 'abilities'],
  };

  const result = await callGeminiStructuredJson({
    apiKey,
    systemInstruction,
    userPrompt: `${brief}\n\nCompreenda este personagem fictício em profundidade e gere até 5 sugestões únicas de Habilidades Especiais para ele.`,
    responseSchema,
    temperature: 0.75,
  });

  if (!('data' in result)) {
    return { status: result.status, payload: { success: false, error: result.error } };
  }

  const rawAbilities = Array.isArray(result.data?.abilities) ? result.data.abilities : [];
  const abilities = rawAbilities.slice(0, 5).map((a: any, idx: number) => ({
    id: `ai_ab_${idx}_${Date.now()}`,
    name: clipText(a?.name, 90) || `Técnica ${idx + 1}`,
    cost: clipText(a?.cost, 90) || '1 Mana Mental • 2 Ticks',
    mechanic: clipText(a?.mechanic, 420),
    description: clipText(a?.description, 700),
    tags: Array.isArray(a?.tags)
      ? a.tags.slice(0, 4).map((t: unknown) => clipText(t, 28)).filter(Boolean)
      : [],
  }));

  return {
    status: 200,
    payload: {
      success: true,
      model: result.model,
      fictionalReading: clipText(result.data?.fictionalReading, 350),
      abilities,
    },
  };
}

export async function processSuggestCreationKits(
  body: any
): Promise<{ status: number; payload: any }> {
  if (!body || typeof body !== 'object') {
    return { status: 400, payload: { success: false, error: 'Corpo da requisição inválido.' } };
  }

  const apiKey = resolveGeminiKey(body);
  const brief = buildCharacterBrief(body);

  const systemInstruction = `Você é o Intendente e Mestre Forjador do Sistema Arcana / RPG Bruxo.
Analise a ficha completa e o lore do Atlas como um PERSONAGEM FICTÍCIO completo (por exemplo: arqueiro ladrão, guerreiro de espada pesada, erudito viajante, navegador de Tobata, xamã de Ma'isha, etc.).
Crie exatamente 5 KITS INICIAIS distintos para esse personagem escolher no final da criação.

REGRAS ESTRITAS:
1. TODOS os itens de TODOS os kits são SEMPRE DE QUALIDADE COMUM (3★ Comum · Ponto Zero 0 PA — sem bônus mágicos raros).
2. Ofereça 5 variações táticas/estilísticas que façam sentido para esse personagem específico (ex: variações como Armadura Leve vs Armadura Pesada, Arma Pesada Dupla vs Escudo & Lança, Kit Batedor Furtivo vs Kit Sobrevivência/Ofício regional do Atlas, etc.).
3. Para cada kit, retorne:
   - 'title': Título claro e marcante do kit (ex: "Kit Batedor de Couro & Arco Curto").
   - 'summary': Resumo mínimo e direto (1 a 2 frases curtas) listando o que vem no kit.
   - 'tags': 2 a 3 palavras-chave curtas (ex: "Armadura Leve", "Furtividade", "Comum 3★").
   - 'internalIntent': Instrução técnica detalhada (guardada internamente para a próxima etapa do gerador PA) descrevendo exatamente quais peças (armas, projéteis, armaduras por slot, acessórios simples e miscelânea/ferramentas) devem ser materializadas em qualidade 3★ Comum (0 PA) com foco na cultura material do Atlas do personagem.`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      fictionalConcept: {
        type: Type.STRING,
        description: 'Leitura concisa do conceito fictício e estilo de equipamento do personagem.',
      },
      kits: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.STRING },
            title: { type: Type.STRING },
            summary: { type: Type.STRING },
            tags: {
              type: Type.ARRAY,
              items: { type: Type.STRING },
            },
            internalIntent: { type: Type.STRING },
          },
          required: ['id', 'title', 'summary', 'tags', 'internalIntent'],
        },
      },
    },
    required: ['fictionalConcept', 'kits'],
  };

  const result = await callGeminiStructuredJson({
    apiKey,
    systemInstruction,
    userPrompt: `${brief}\n\nGere exatamente 5 kits iniciais de equipamento COMUM (3★ / 0 PA) adequados a este personagem fictício e sua origem no Atlas.`,
    responseSchema,
    temperature: 0.75,
  });

  if (!('data' in result)) {
    return { status: result.status, payload: { success: false, error: result.error } };
  }

  const rawKits = Array.isArray(result.data?.kits) ? result.data.kits : [];
  const kits = rawKits.slice(0, 5).map((k: any, idx: number) => ({
    id: clipText(k?.id, 40) || `kit_${idx + 1}`,
    title: clipText(k?.title, 90) || `Kit Inicial ${idx + 1}`,
    summary: clipText(k?.summary, 240),
    tags: Array.isArray(k?.tags)
      ? k.tags.slice(0, 4).map((t: unknown) => clipText(t, 28)).filter(Boolean)
      : ['Comum 3★'],
    internalIntent: clipText(k?.internalIntent, 900),
  }));

  return {
    status: 200,
    payload: {
      success: true,
      model: result.model,
      fictionalConcept: clipText(result.data?.fictionalConcept, 300),
      kits,
    },
  };
}

export async function processGenerateCreationKitItems(
  body: any
): Promise<{ status: number; payload: any }> {
  if (!body || typeof body !== 'object') {
    return { status: 400, payload: { success: false, error: 'Corpo da requisição inválido.' } };
  }

  const selectedKits = Array.isArray(body?.selectedKits) ? body.selectedKits.slice(0, 5) : [];
  if (selectedKits.length === 0) {
    return { status: 400, payload: { success: false, error: 'Selecione ao menos um kit para gerar os itens.' } };
  }

  const apiKey = resolveGeminiKey(body);
  const brief = buildCharacterBrief(body);
  const kitsContext = selectedKits
    .map(
      (k: any, i: number) =>
        `KIT ${i + 1}: ${clipText(k?.title, 100)}\nResumo: ${clipText(k?.summary, 240)}\nIntenção/Instrução PA: ${clipText(k?.internalIntent, 900)}`
    )
    .join('\n\n');

  const systemInstruction = `Você é o Motor de Forja PA (Ponto Zero = 3★ Comum = 0 PA) do Sistema Arcana / RPG Bruxo.
Materialize os itens concretos solicitados nos Kits selecionados seguindo rigorosamente o schema de inventário Bruxo V2.0.

REGRAS INVIOLÁVEIS DE FORJA COMUM (0 PA):
1. TODOS OS ITENS SÃO STRICTAMENTE COMUNS (stars = 3, 0 PA). NUNCA gere armas/armaduras épicas ou com múltiplos bônus mágicos (+1/+2/+3 de bônus arcano).
2. Valores de referência Comum (3★ / 0 PA):
   - Armas corpo a corpo 1M: estocada 1d4 per/esm AP 4-5 Pre 0-2, balanço 1d6-1d8 cor/esm AP 5-7 Pre 0, resistência 8-12, durabilidade 8-12, reach "1" ou "2".
   - Armas 2M: estocada 1d4-1d6 AP 5-6, balanço 1d6-1d10 AP 6-8 Pre 0, reach "2" a "4".
   - Armas à distância: thrustDmg 1d6-1d8 per AP 5-6 Pre 1-2, swingDmg 1d4 esm AP 3-4, reach "25m"-"45m".
   - Projéteis: projDmg 1d4-1d8 per/esm AP 4-6 Pre 1, quantity 10-20, weight 40-80g por unidade.
   - Armaduras/Escudos (escala /2 melhor até /5 pior; leve costuma ser /3 a /4 cobertura 2 res 6-8 dur 5-6; malha /2 /5 /4 cov 4 res 10-12 dur 8-10; placas /2 /3 /2 cov 4-5 res 12-16 dur 8-12).
   - Acessórios comuns: efeitos apenas narrativos/utilitários simples (ex: símbolo de clã, capa impermeável contra chuva, implemento ritual básico).
   - Itens gerais ('generalItems'): itemType entre 'consumable' | 'tool' | 'supply' | 'valuable' | 'misc', ferramentas, rações, cordas, cantil, kits de ofício/saúde.
3. Use APENAS slots válidos: head, shoulders, chest, wrist, hands, waist, legs, feet, neck, back, finger, trinket, main_hand, off_hand, etc_1.
4. Use 'mechanicalWeight' apenas entre "leve", "medio" e "pesado". Peso 'weight' em gramas (inteiro, ex: 1300 para 1,3kg).
5. Nomeie os itens em português evocando a estética da região do Atlas do personagem quando pertinente, mantendo tudo realista para equipamento inicial comum.`;

  const responseSchema = {
    type: Type.OBJECT,
    properties: {
      weapons: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            slot: { type: Type.STRING },
            weight: { type: Type.INTEGER },
            mechanicalWeight: { type: Type.STRING, enum: ['leve', 'medio', 'pesado'] },
            reach: { type: Type.STRING },
            thrustDamage: { type: Type.STRING },
            thrustType: { type: Type.STRING },
            thrustAp: { type: Type.INTEGER },
            thrustPrecision: { type: Type.INTEGER },
            swingDamage: { type: Type.STRING },
            swingType: { type: Type.STRING },
            swingAp: { type: Type.INTEGER },
            swingPrecision: { type: Type.INTEGER },
            resistance: { type: Type.INTEGER },
            durability: { type: Type.INTEGER },
            extras: { type: Type.STRING },
          },
          required: ['name', 'slot', 'weight', 'mechanicalWeight', 'reach', 'thrustDamage', 'thrustType', 'thrustAp', 'thrustPrecision', 'swingDamage', 'swingType', 'swingAp', 'swingPrecision', 'resistance', 'durability'],
        },
      },
      armors: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            slot: { type: Type.STRING },
            weight: { type: Type.INTEGER },
            mechanicalWeight: { type: Type.STRING, enum: ['leve', 'medio', 'pesado'] },
            slashing: { type: Type.INTEGER },
            bludgeoning: { type: Type.INTEGER },
            piercing: { type: Type.INTEGER },
            coverage: { type: Type.INTEGER },
            resistance: { type: Type.INTEGER },
            durability: { type: Type.INTEGER },
            extras: { type: Type.STRING },
          },
          required: ['name', 'slot', 'weight', 'mechanicalWeight', 'slashing', 'bludgeoning', 'piercing', 'coverage', 'resistance', 'durability'],
        },
      },
      projectiles: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            slot: { type: Type.STRING },
            quantity: { type: Type.INTEGER },
            weight: { type: Type.INTEGER },
            mechanicalWeight: { type: Type.STRING, enum: ['leve', 'medio', 'pesado'] },
            damage: { type: Type.STRING },
            type: { type: Type.STRING },
            ap: { type: Type.INTEGER },
            precision: { type: Type.INTEGER },
            extras: { type: Type.STRING },
          },
          required: ['name', 'slot', 'quantity', 'weight', 'mechanicalWeight', 'damage', 'type', 'ap', 'precision'],
        },
      },
      accessories: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            slot: { type: Type.STRING },
            weight: { type: Type.INTEGER },
            mechanicalWeight: { type: Type.STRING, enum: ['leve', 'medio', 'pesado'] },
            effects: { type: Type.STRING },
          },
          required: ['name', 'slot', 'weight', 'mechanicalWeight', 'effects'],
        },
      },
      generalItems: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: { type: Type.STRING },
            slot: { type: Type.STRING },
            itemType: { type: Type.STRING, enum: ['consumable', 'tool', 'supply', 'valuable', 'misc'] },
            quantity: { type: Type.INTEGER },
            weight: { type: Type.INTEGER },
            mechanicalWeight: { type: Type.STRING, enum: ['leve', 'medio', 'pesado'] },
            effects: { type: Type.STRING },
          },
          required: ['name', 'slot', 'itemType', 'quantity', 'weight', 'mechanicalWeight', 'effects'],
        },
      },
    },
    required: ['weapons', 'armors', 'projectiles', 'accessories', 'generalItems'],
  };

  const result = await callGeminiStructuredJson({
    apiKey,
    systemInstruction,
    userPrompt: `${brief}\n\n=== KITS SELECIONADOS ===\n${kitsContext}\n\nGere os itens concretos de qualidade 3★ Comum (0 PA) referentes aos kits selecionados.`,
    responseSchema,
    temperature: 0.5,
  });

  if (!('data' in result)) {
    return { status: result.status, payload: { success: false, error: result.error } };
  }

  const clampSlot = (slot: unknown, fallback: string) => {
    const s = String(slot || '').trim();
    return VALID_SLOTS.has(s) ? s : fallback;
  };
  const clampWeight = (w: unknown, fallback: number) =>
    Math.min(50000, Math.max(0, Math.round(Number(w) || fallback)));
  const clampMechWeight = (mw: unknown): 'leve' | 'medio' | 'pesado' =>
    mw === 'pesado' ? 'pesado' : mw === 'medio' ? 'medio' : 'leve';
  const ts = Date.now();

  const weapons = (Array.isArray(result.data?.weapons) ? result.data.weapons : [])
    .slice(0, 6)
    .map((w: any, idx: number) => {
      const slot = clampSlot(w?.slot, 'main_hand');
      return {
        id: `kit_w_${idx}_${ts}`,
        name: clipText(w?.name, 90) || 'Arma Comum',
        category: 'weapon' as const,
        equipped: idx === 0,
        slot,
        slots: [slot],
        stars: 3,
        rarity: 'Comum',
        weight: clampWeight(w?.weight, 1300),
        mechanicalWeight: clampMechWeight(w?.mechanicalWeight),
        reach: clipText(w?.reach, 16) || '2',
        thrust: {
          damage: clipText(w?.thrustDamage, 20) || '1d4',
          type: clipText(w?.thrustType, 12) || 'per',
          ap: Math.min(12, Math.max(1, Math.round(Number(w?.thrustAp) || 5))),
          precision: Math.min(5, Math.max(0, Math.round(Number(w?.thrustPrecision) || 1))),
        },
        swing: {
          damage: clipText(w?.swingDamage, 20) || '1d6',
          type: clipText(w?.swingType, 12) || 'cor',
          ap: Math.min(12, Math.max(1, Math.round(Number(w?.swingAp) || 6))),
          precision: Math.min(5, Math.max(0, Math.round(Number(w?.swingPrecision) || 0))),
        },
        resistance: Math.min(20, Math.max(1, Math.round(Number(w?.resistance) || 10))),
        durability: Math.min(20, Math.max(1, Math.round(Number(w?.durability) || 10))),
        extras: clipText(w?.extras, 240),
      };
    });

  const usedArmorSlots = new Set<string>();
  const armors = (Array.isArray(result.data?.armors) ? result.data.armors : [])
    .slice(0, 8)
    .map((a: any, idx: number) => {
      const slot = clampSlot(a?.slot, 'chest');
      const canEquip = !usedArmorSlots.has(slot);
      if (canEquip) usedArmorSlots.add(slot);
      return {
        id: `kit_a_${idx}_${ts}`,
        name: clipText(a?.name, 90) || 'Proteção Comum',
        category: 'armor' as const,
        equipped: canEquip,
        slot,
        slots: [slot],
        stars: 3,
        rarity: 'Comum',
        weight: clampWeight(a?.weight, 1800),
        mechanicalWeight: clampMechWeight(a?.mechanicalWeight),
        slashing: Math.min(5, Math.max(0, Math.round(Number(a?.slashing) || 3))),
        bludgeoning: Math.min(5, Math.max(0, Math.round(Number(a?.bludgeoning) || 3))),
        piercing: Math.min(5, Math.max(0, Math.round(Number(a?.piercing) || 4))),
        coverage: Math.min(5, Math.max(1, Math.round(Number(a?.coverage) || 2))),
        resistance: Math.min(20, Math.max(1, Math.round(Number(a?.resistance) || 8))),
        durability: Math.min(20, Math.max(1, Math.round(Number(a?.durability) || 6))),
        extras: clipText(a?.extras, 240),
      };
    });

  const projectiles = (Array.isArray(result.data?.projectiles) ? result.data.projectiles : [])
    .slice(0, 4)
    .map((p: any, idx: number) => {
      const slot = clampSlot(p?.slot, 'off_hand');
      return {
        id: `kit_p_${idx}_${ts}`,
        name: clipText(p?.name, 90) || 'Munição Comum',
        category: 'projectile' as const,
        equipped: false,
        slot,
        slots: [slot],
        stars: 3,
        rarity: 'Comum',
        quantity: Math.min(99, Math.max(1, Math.round(Number(p?.quantity) || 15))),
        weight: clampWeight(p?.weight, 40),
        mechanicalWeight: clampMechWeight(p?.mechanicalWeight),
        damage: clipText(p?.damage, 20) || '1d6',
        type: clipText(p?.type, 12) || 'per',
        ap: Math.min(12, Math.max(1, Math.round(Number(p?.ap) || 5))),
        precision: Math.min(5, Math.max(0, Math.round(Number(p?.precision) || 1))),
        extras: clipText(p?.extras, 200),
      };
    });

  const usedAccSlots = new Set<string>();
  const accessories = (Array.isArray(result.data?.accessories) ? result.data.accessories : [])
    .slice(0, 5)
    .map((acc: any, idx: number) => {
      const slot = clampSlot(acc?.slot, 'trinket');
      const canEquip = !usedAccSlots.has(slot);
      if (canEquip) usedAccSlots.add(slot);
      return {
        id: `kit_acc_${idx}_${ts}`,
        name: clipText(acc?.name, 90) || 'Acessório Comum',
        category: 'accessory' as const,
        equipped: canEquip,
        slot,
        slots: [slot],
        stars: 3,
        rarity: 'Comum',
        weight: clampWeight(acc?.weight, 150),
        mechanicalWeight: clampMechWeight(acc?.mechanicalWeight),
        effects: clipText(acc?.effects, 260) || 'Item comum pessoal.',
      };
    });

  const validItemTypes = new Set(['consumable', 'tool', 'supply', 'valuable', 'misc']);
  const generalItems = (Array.isArray(result.data?.generalItems) ? result.data.generalItems : [])
    .slice(0, 8)
    .map((g: any, idx: number) => {
      const slot = clampSlot(g?.slot, 'etc_1');
      const itemType = validItemTypes.has(String(g?.itemType)) ? g.itemType : 'misc';
      return {
        id: `kit_g_${idx}_${ts}`,
        name: clipText(g?.name, 90) || 'Suprimento Comum',
        category: 'general' as const,
        itemType,
        equipped: false,
        slot,
        slots: [slot],
        stars: 3,
        rarity: 'Comum',
        quantity: Math.min(99, Math.max(1, Math.round(Number(g?.quantity) || 1))),
        weight: clampWeight(g?.weight, 400),
        mechanicalWeight: clampMechWeight(g?.mechanicalWeight),
        effects: clipText(g?.effects, 260) || 'Equipamento utilitário comum.',
      };
    });

  return {
    status: 200,
    payload: {
      success: true,
      model: result.model,
      inventory: {
        weapons,
        armors,
        projectiles,
        accessories,
        generalItems,
      },
    },
  };
}
