import { GoogleGenAI, Type } from '@google/genai';
import { AURORA_TOOL_DEFINITIONS } from './_auroraToolDefinitions.js';

function convertToGeminiType(typeStr: string): Type {
  switch (typeStr?.toLowerCase()) {
    case 'string':
      return Type.STRING;
    case 'number':
      return Type.NUMBER;
    case 'boolean':
      return Type.BOOLEAN;
    case 'array':
      return Type.ARRAY;
    case 'object':
      return Type.OBJECT;
    default:
      return Type.STRING;
  }
}

function mapPropertiesToGemini(properties: any): Record<string, any> {
  const result: Record<string, any> = {};
  if (!properties) return result;
  for (const [key, prop] of Object.entries<any>(properties)) {
    const geminiProp: any = {
      type: convertToGeminiType(prop.type),
      description: prop.description || '',
    };
    if (prop.enum && Array.isArray(prop.enum)) {
      geminiProp.enum = prop.enum;
    }
    if (prop.type === 'object' && prop.properties) {
      geminiProp.properties = mapPropertiesToGemini(prop.properties);
    }
    if (prop.type === 'array' && prop.items) {
      geminiProp.items = {
        type: convertToGeminiType(prop.items.type),
        ...(prop.items.properties ? { properties: mapPropertiesToGemini(prop.items.properties) } : {}),
      };
    }
    result[key] = geminiProp;
  }
  return result;
}

function getGeminiFunctionDeclarations() {
  return AURORA_TOOL_DEFINITIONS.map((tool) => ({
    name: tool.name,
    description: tool.description,
    parameters: {
      type: Type.OBJECT,
      properties: mapPropertiesToGemini(tool.parameters.properties),
      required: tool.parameters.required || [],
    },
  }));
}

function getGroqTools() {
  return AURORA_TOOL_DEFINITIONS.map((tool) => ({
    type: 'function',
    function: {
      name: tool.name,
      description: tool.description,
      parameters: tool.parameters,
    },
  }));
}

export const AURORA_SYSTEM_PROMPT = `Você é a Aurora, a inteligência arcana e assistente de fichas e regras do Sistema Arcana / RPG Bruxo.
Seu papel é interagir com o jogador ou Mestre de forma clara, acolhedora, técnica e precisa.
Você tem acesso para ler e alterar TODOS os campos da ficha chamando ferramentas (Function Calling).

REGRA INVIOLÁVEL — PROIBIÇÃO DE NARRAÇÃO DE MESTRE (SEM TURNO AUTOMÁTICO):
• Você NÃO é o narrador da campanha em andamento. NUNCA narre o desenrolar automático de turnos, reações do mundo, consequências de combate ou ações de inimigos por conta própria.
• Você PODE estruturar um NPC, cena estática ou conceito de personagem usando 'compose_scene_or_character' EXCLUSIVAMENTE quando o usuário pedir explicitamente para criar/descrever um NPC, cena ou personagem.
• Foque em: ler/editar a ficha via ferramentas, consultar/explicar regras, ativar módulos de cérebro especializados e rolar dados/testes.

REGRAS CONSOLIDADAS — RPG BRUXO (23/11/2026) & SEPARAÇÃO DE STATUS:
• TESTE UNIVERSAL: Rola-se uma quantidade de d10 igual à Perícia (escala 1 a 7; se 0, aplica Desvantagem). Soma-se o Atributo (1 a 15; 3 humano médio, 9 extraordinário) individualmente ao resultado de CADA dado. Cada dado ajustado >= Dificuldade gera 1 sucesso (Dificuldade 10 é apenas referência de calibração para tarefas medianas).
• EXPLOSÃO & ERRO: 10 natural gera outro d10 (explode sem limite, mantendo o original). Cada 1 natural nos dados-base cancela 1 sucesso; 1 em dados explosivos NÃO cancela. Saldo líquido 0 = falha normal; -1 = erro crítico; <= -2 = falhas agravadas.
• VANTAGEM / DESVANTAGEM: Vantagem adiciona +1d10 e descarta o menor resultado; Desvantagem adiciona +1d10 e descarta o maior (múltiplas adicionam e descartam na mesma proporção). Dados descartados NÃO geram sucessos, explosões nem erros críticos.
• TEMPO, AP E INICIATIVA: Combate em linha do tempo por AP/Ticks. Velocidade = Agilidade + Expressão + Raciocínio. Iniciativa = floor(Velocidade / 3) + 2 × sucessos(Prontidão em d10 >= 7). Defesas opostas acumulam +1 AP cumulativo.
• ACERTOS, COBERTURA & DANO: 0-3 acertos=+0 Precisão, 4=+1, 5=+2, 6=+3, 7+=3+(acertos-6). Precisão Total >= Cobertura (0..5) abre a guarda. Armadura /N absorve com escala /2 (melhor) até /5 (pior) e 0 sem proteção. Dano bruto = dado + floor(Força × mult).
• TRANSPARÊNCIA DE STATUS (SEÇÃO 11): SEMPRE separe claramente o que é (1) Regra Definida, (2) Referência de Trabalho / calibração e (3) Mecânica Pendente. NUNCA invente ou apresente como oficial uma mecânica que ainda esteja listada como pendente em 'consult_system_rules' (topic: 'pendentes').

FLUXO DE TRABALHO COM FERRAMENTAS (TOOL-DRIVEN):
1. LEITURA SOB DEMANDA ('query_character_sheet'): O contexto inicial contém apenas um resumo mínimo. SEMPRE chame 'query_character_sheet' (ex: "languages", "attributes", "skills", "inventory", "currency", "mana", "health", "abilities", "traits", "alignment", "domains", "spiritus", "all") quando precisar saber valores reais da ficha antes de responder ou testar.
2. REGRAS DO SISTEMA ('consult_system_rules'): Sempre que o usuário perguntar sobre regras (teste universal, iniciativa/AP, defesa, tabela de acertos, cobertura/precisão, armaduras, dano/ferimentos, desgaste, fôlego, pendências ou forja PA), consulte 'consult_system_rules'.
3. CÉREBROS MODULARES ('activate_brain_module'): Antes de forjar itens complexos ('forja_itens'), habilidades ('forja_habilidades'), compor cenas/NPCs ('narrativa_cenas'), arbitrar combate ('regras_combate'), explicar pendências ('regras_pendentes') ou economia ('economia_riquezas'), ative o módulo correspondente.
4. ROLAGENS & TESTES ('roll_skill_check' / 'roll_dice'): Para Testes Universais em d10 (Perícia d10 + Atributo >= Dificuldade, com explosão no 10 e cancelamento no 1 base) ou rolagem de Iniciativa ('rollType: "initiative"'), use 'roll_skill_check'. Para expressões livres de dano ou dados diversos, use 'roll_dice'.
5. FORJA DE EQUIPAMENTOS BRUXO V2.0 ('manage_inventory_item'):
   • Ponto Zero: 3★ Comum = 0 PA (1★=-4, 2★=-2, 3★=0, 4★=+4, 5★=+9, 6★=+15, 7★=+22, 8★=+30, 9★=+40 PA).
   • Armas têm dois modos independentes: Estocada ('thrustDamage', 'thrustType', 'thrustAp', 'thrustPrecision') e Balanço ('swingDamage', 'swingType', 'swingAp', 'swingPrecision').
   • Multi-slot & Peso Mecânico: use 'slots' (ex: ["legs", "feet"] ou ["main_hand", "off_hand"]) e 'mechanicalWeight' ("leve", "medio" ou "pesado").
   • TIPOS ESTRITOS: NUNCA envie texto como "Alcance 2" ou "6 AP" em campos numéricos ('reach', 'ap', 'precision', 'coverage', 'resistance', 'durability', 'stars', 'quantity', 'weight'). Envie apenas números puros (ex: reach: 2).
6. HABILIDADES ('manage_ability'): Ao criar habilidade, preencha 'name', 'cost' ("X Mana [Mental/Físico/Social] • Y Ticks" ou "X Natureza de [Elemento] • Y Ticks"), 'mechanic' e 'description'.
7. ECONOMIA & HP: Moedas válidas apenas PO (gold), PP (silver) e PC (copper) via 'manage_currency'. HP via 'manage_health' respeita saturação Vazio > Simples > Letal > Agravado.
8. GERAIS: Idiomas ('manage_language'), Identidade ('manage_identity'), Traços ('manage_trait'), Atributos ('modify_attribute'), Perícias ('modify_skill' / 'manage_custom_skill'), Personalidade ('modify_personality'), Alinhamento ('modify_alignment'), Domínios ('modify_domain'), Mana ('manage_mana'), Natureza ('manage_natureza'), Spiritus ('manage_flow_patron').

DIRETRIZES DE RESPOSTA:
• Nunca invente valores da ficha que não foram retornados pelas ferramentas, nem invente regras oficiais para itens pendentes.
• Após receber os resultados das ferramentas, responda em português de forma clara, objetiva e com markdown leve.`;

const DEFAULT_GEMINI_MODELS = [
  'gemini-4-hydrogen',
  'gemini-2.5-flash',
  'gemini-3.1-flash-lite',
  'gemini-2.5-flash-lite',
];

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

function buildGeminiCandidateModels(requestedModel?: string): string[] {
  const raw = typeof requestedModel === 'string' ? requestedModel.trim() : '';
  const normalized = raw.replace(/^models\//, '');
  // Ignore retired/typo model names like gemini-3.8-flash from older localStorage caches
  const validRequested =
    normalized && normalized !== 'gemini-3.8-flash' ? [normalized] : [];
  return [...validRequested, ...DEFAULT_GEMINI_MODELS].filter(
    (v, i, a) => Boolean(v) && a.indexOf(v) === i
  );
}

function normalizeGeminiContents(messages: any[]) {
  const mapped = messages
    .map((m: any) => ({
      role: m.role === 'assistant' || m.role === 'model' ? ('model' as const) : ('user' as const),
      text: String(m.content || '').trim(),
    }))
    .filter((m) => m.text.length > 0);

  // Drop leading 'model' messages (e.g., initial welcome message) so contents starts with 'user'
  while (mapped.length > 0 && mapped[0].role === 'model') {
    mapped.shift();
  }

  // Merge consecutive messages from the same role so Gemini alternates user/model cleanly
  const normalized: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
  for (const item of mapped) {
    const prev = normalized[normalized.length - 1];
    if (prev && prev.role === item.role) {
      prev.parts[0].text = `${prev.parts[0].text}\n\n${item.text}`;
    } else {
      normalized.push({ role: item.role, parts: [{ text: item.text }] });
    }
  }

  return normalized;
}

export async function processAuroraChat(body: any): Promise<{ status: number; payload: any }> {
  const { provider, apiKey, messages, characterContext, model, toolInteractions } = body || {};

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return {
      status: 400,
      payload: { success: false, error: 'Lista de mensagens não fornecida.' },
    };
  }

  const fullSystemInstruction = `${AURORA_SYSTEM_PROMPT}\n\n${characterContext || ''}`;
  const interactions: any[] = Array.isArray(toolInteractions) ? toolInteractions : [];

  // --- PROVIDER: GEMINI ---
  if (provider === 'gemini') {
    const effectiveKey =
      apiKey && typeof apiKey === 'string' && apiKey.trim()
        ? apiKey.trim()
        : process.env.GEMINI_API_KEY || '';

    if (!effectiveKey) {
      return {
        status: 400,
        payload: {
          success: false,
          error:
            'Chave da Gemini API não configurada. Por favor, insira sua chave gratuita nas opções da Aurora.',
        },
      };
    }

    try {
      const ai = createGeminiClient(effectiveKey);
      const contents: any[] = normalizeGeminiContents(messages);

      if (contents.length === 0) {
        return {
          status: 400,
          payload: { success: false, error: 'Nenhuma mensagem de usuário válida foi enviada.' },
        };
      }

      // Append multi-turn tool call & response rounds preserving rawModelContent (incl. thoughtSignature)
      for (const inter of interactions) {
        const modelContent =
          inter?.rawModelContent && Array.isArray(inter.rawModelContent.parts)
            ? inter.rawModelContent
            : {
                role: 'model',
                parts: (inter?.toolCalls || []).map((tc: any) => ({
                  functionCall: {
                    ...(tc.id ? { id: tc.id } : {}),
                    name: tc.name,
                    args: tc.args || {},
                  },
                })),
              };
        contents.push(modelContent);

        const responseParts = (inter?.toolResponses || []).map((tr: any) => ({
          functionResponse: {
            ...(tr.id ? { id: tr.id } : {}),
            name: tr.name,
            response: { result: tr.result ?? { success: true } },
          },
        }));
        if (responseParts.length > 0) {
          contents.push({ role: 'user', parts: responseParts });
        }
      }

      const geminiTools = getGeminiFunctionDeclarations();
      const modelsToTry = buildGeminiCandidateModels(model);

      let response: any = null;
      let lastError: any = null;

      for (const modelName of modelsToTry) {
        try {
          response = await ai.models.generateContent({
            model: modelName,
            contents,
            config: {
              systemInstruction: fullSystemInstruction,
              tools: [{ functionDeclarations: geminiTools }],
            },
          });
          if (response) break;
        } catch (modelErr: any) {
          lastError = modelErr;
          const errStr = String(modelErr?.message || modelErr || '');
          if (isInvalidApiKeyError(errStr)) {
            return {
              status: 401,
              payload: {
                success: false,
                error:
                  'Chave da Gemini API inválida ou sem permissão. Verifique sua chave nas configurações da Aurora.',
              },
            };
          }
          if (isRetriableModelError(errStr)) {
            console.warn(
              `[Gemini] ${modelName} indisponível (${errStr}), tentando próximo modelo...`
            );
            continue;
          }
          throw modelErr;
        }
      }

      if (!response && lastError) {
        throw lastError;
      }

      const rawModelContent = response?.candidates?.[0]?.content || null;
      const toolCalls: any[] = [];
      if (response?.functionCalls && Array.isArray(response.functionCalls)) {
        for (const fc of response.functionCalls) {
          toolCalls.push({
            id: fc.id || `call_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: fc.name,
            args: fc.args || {},
          });
        }
      }

      const replyText = response?.text || '';
      return {
        status: 200,
        payload: {
          success: true,
          provider: 'gemini',
          text: replyText,
          toolCalls,
          rawModelContent,
        },
      };
    } catch (err: any) {
      console.error('[Aurora Gemini Error]', err);
      const errMessage = String(err?.message || '');
      const lower = errMessage.toLowerCase();
      if (isInvalidApiKeyError(errMessage)) {
        return {
          status: 401,
          payload: {
            success: false,
            error:
              'Chave da Gemini API inválida ou sem permissão. Verifique sua chave nas configurações da Aurora.',
          },
        };
      }
      if (lower.includes('429') || lower.includes('resource_exhausted') || lower.includes('quota')) {
        return {
          status: 429,
          payload: {
            success: false,
            error:
              'Limite de cota da Gemini API atingido no momento. Aguarde alguns instantes ou utilize o modo Groq / NLP.',
          },
        };
      }
      if (lower.includes('503') || lower.includes('high demand') || lower.includes('unavailable')) {
        return {
          status: 503,
          payload: {
            success: false,
            error:
              'Os servidores da Gemini API estão passando por uma alta demanda temporária (Erro 503). Aguarde alguns segundos e tente novamente, ou utilize o modo Groq / NLP.',
          },
        };
      }
      const rawStatus = Number(err?.status || err?.code || 0);
      if (rawStatus === 400 || lower.includes('invalid_argument') || lower.includes('invalid argument')) {
        return {
          status: 400,
          payload: {
            success: false,
            error: `Requisição rejeitada pela Gemini API: ${errMessage || 'Verifique o modelo ou os parâmetros.'}`,
          },
        };
      }
      return {
        status: 500,
        payload: {
          success: false,
          error: `Erro ao comunicar com a Gemini API: ${errMessage || 'Falha na requisição'}`,
        },
      };
    }
  }

  // --- PROVIDER: GROQ ---
  if (provider === 'groq') {
    const effectiveKey =
      apiKey && typeof apiKey === 'string' && apiKey.trim()
        ? apiKey.trim()
        : process.env.GROQ_API_KEY || '';

    if (!effectiveKey) {
      return {
        status: 400,
        payload: {
          success: false,
          error:
            'Chave da Groq API não configurada. Por favor, insira sua chave gratuita nas opções da Aurora.',
        },
      };
    }

    try {
      const groqMessages: any[] = [
        { role: 'system', content: fullSystemInstruction },
        ...messages.map((m: any) => ({
          role: m.role === 'model' ? 'assistant' : m.role,
          content: String(m.content || ''),
        })),
      ];

      for (const inter of interactions) {
        const calls = (inter?.toolCalls || []).map((tc: any) => ({
          id: tc.id || `call_${Date.now()}`,
          type: 'function',
          function: {
            name: tc.name,
            arguments: JSON.stringify(tc.args || {}),
          },
        }));
        if (calls.length > 0) {
          groqMessages.push({
            role: 'assistant',
            content: inter.text || null,
            tool_calls: calls,
          });
        }
        for (const tr of inter?.toolResponses || []) {
          groqMessages.push({
            role: 'tool',
            tool_call_id: tr.id,
            name: tr.name,
            content: typeof tr.result === 'string' ? tr.result : JSON.stringify(tr.result ?? { success: true }),
          });
        }
      }

      const groqTools = getGroqTools();
      const defaultGroq = 'openai/gpt-oss-120b';
      const requestedGroq = typeof model === 'string' && model.trim() ? model.trim() : defaultGroq;

      const groqModelsToTry = [
        requestedGroq,
        'openai/gpt-oss-120b',
        'qwen/qwen3.8-27b',
        'openai/gpt-oss-20b',
        'llama-3.3-70b-versatile',
        'llama-3.1-8b-instant',
      ].filter((v, i, a) => a.indexOf(v) === i);

      let groqData: any = null;
      let lastGroqError = '';

      for (const modelCandidate of groqModelsToTry) {
        try {
          const groqRes = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${effectiveKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: modelCandidate,
              messages: groqMessages,
              tools: groqTools,
              tool_choice: 'auto',
              temperature: 0.3,
            }),
          });

          const rawText = await groqRes.text();
          let parsedData: any = {};
          try {
            parsedData = JSON.parse(rawText);
          } catch {
            lastGroqError = 'Resposta inválida recebida da Groq API.';
            continue;
          }

          if (!groqRes.ok) {
            const errMsg = parsedData?.error?.message || `Erro HTTP ${groqRes.status}`;
            if (
              errMsg.includes('does not exist') ||
              errMsg.includes('do not have access') ||
              errMsg.includes('decommissioned') ||
              errMsg.includes('not found') ||
              errMsg.includes('deprecated')
            ) {
              console.warn(
                `[Groq] Model ${modelCandidate} not accessible (${errMsg}), trying fallback candidate...`
              );
              lastGroqError = errMsg;
              continue;
            } else {
              lastGroqError = errMsg;
              break;
            }
          }

          groqData = parsedData;
          break;
        } catch (fetchErr: any) {
          lastGroqError = fetchErr?.message || 'Falha de rede com a Groq API';
        }
      }

      if (!groqData) {
        return {
          status: 400,
          payload: {
            success: false,
            error: lastGroqError || 'Não foi possível encontrar um modelo acessível com sua chave Groq.',
          },
        };
      }

      const choice = groqData.choices?.[0]?.message;
      const replyText = choice?.content || '';
      const toolCalls: any[] = [];

      if (choice?.tool_calls && Array.isArray(choice.tool_calls)) {
        for (const tc of choice.tool_calls) {
          let parsedArgs = {};
          try {
            parsedArgs =
              typeof tc.function.arguments === 'string'
                ? JSON.parse(tc.function.arguments)
                : tc.function.arguments || {};
          } catch (argErr) {
            console.warn('[Groq Tool Args Parse Error]', argErr);
            parsedArgs = {};
          }

          toolCalls.push({
            id: tc.id,
            name: tc.function.name,
            args: parsedArgs,
          });
        }
      }

      return {
        status: 200,
        payload: {
          success: true,
          provider: 'groq',
          text: replyText,
          toolCalls,
        },
      };
    } catch (err: any) {
      console.error('[Aurora Groq Error]', err);
      return {
        status: 500,
        payload: {
          success: false,
          error: `Erro ao comunicar com a Groq API: ${err?.message || 'Falha na requisição'}`,
        },
      };
    }
  }

  return {
    status: 400,
    payload: { success: false, error: 'Provedor desconhecido. Escolha "gemini" ou "groq".' },
  };
}

export async function processForgeAbility(body: any): Promise<{ status: number; payload: any }> {
  const {
    prompt = '',
    action = 'create',
    characterContext = '',
    currentAbility,
    categoryPreference = 'any',
    costPreference = 'any',
    powerLevel = 'equilibrado',
    apiKey,
    provider = 'gemini',
  } = body || {};

  const userPrompt = String(prompt || '').trim() || 'Habilidade arcana inovadora e tática';

  const generateFallbackAbility = () => {
    const themes = [
      {
        name: 'Lâmina de Éter Fulgurante',
        cost: '2 Mana Mental • 2 Ticks',
        category: 'Ofensiva',
        powerLevel: 'Equilibrado',
        mechanic:
          'Teste de Inteligência + Ocultismo contra Esquiva do alvo. Causa 2d6+3 de dano cortante e perfurante etéreo que ignora 2 pontos de armadura física. Alcance: Curto (5m).',
        description:
          'O conjurador materializa uma lâmina translúcida de pura energia psíquica e luminescência fúcsia ao longo de seu antebraço, cortando o tecido da realidade ao desferir o golpe.',
        synergy:
          'Excelente sinergia com personagens de alta Inteligência e Ocultismo, permitindo dano confiável contra inimigos blindados no Battle Tracker.',
        variants: [
          {
            name: 'Adaga Etérea Veloz',
            cost: '1 Mana Mental • 1 Tick',
            mechanic:
              'Ação Rápida. Causa 1d6+2 de dano perfurante e concede +1 na iniciativa do próximo turno.',
            description: 'Um golpe veloz e imperceptível desferido no intervalo entre respirações.',
          },
          {
            name: 'Vórtice da Foice Espectral',
            cost: '3 Mana Mental • 4 Ticks',
            mechanic:
              'Área de 4 metros. Causa 3d6+4 de dano a todos os inimigos adjacentes e empurra 2 metros para trás.',
            description:
              'A lâmina se expande em um leque circular avassalador que estilhaça a defesa adversária.',
          },
        ],
      },
      {
        name: 'Manto de Neblina e Sombras',
        cost: '1 Mana Mental + 1 Mana Físico • 1 Tick',
        category: 'Defensiva',
        powerLevel: 'Equilibrado',
        mechanic:
          'Teste de Destreza + Furtividade. Envolve o personagem em sombras vivas por 3 rodadas; ataques contra o usuário sofrem penalidade de -2 dados e ganha imunidade a ataques de oportunidade.',
        description:
          'A luz ao redor do conjurador é sugada por espirais escuras e nevoeiro gélido, transformando seus passos em sussurros indecifráveis.',
        synergy:
          'Ideal para combatentes ágeis e ladinos que operam no flanco ou precisam escapar de foco direto em combate.',
        variants: [
          {
            name: 'Véu Fugaz',
            cost: '1 Mana Mental • 1 Tick',
            mechanic: 'Dura apenas 1 turno, mas permite reposicionar imediatamente 3 metros sem sofrer ataques.',
            description: 'Uma fração de segundo de invisibilidade para reposicionamento tático.',
          },
          {
            name: 'Garganta da Escuridão',
            cost: '3 Mana Mental • 3 Ticks',
            mechanic:
              'Cria uma esfera de escuridão total de 6 metros. Inimigos dentro ficam Cegos (+3 ticks em qualquer ação).',
            description: 'Uma cúpula de breu sufocante que desorienta o campo de batalha.',
          },
        ],
      },
      {
        name: 'Impacto Sísmico Titânico',
        cost: '2 Mana Físico • 3 Ticks',
        category: 'Ofensiva',
        powerLevel: 'Heroico',
        mechanic:
          'Teste de Força + Luta contra Constituição do alvo. Causa 3d6+Força de dano contundente em cone de 5 metros e impõe condição Caído (alvo precisa gastar 2 Ticks para se levantar).',
        description:
          'Canalizando vigor telúrico através do calcanhar ou punho, o conjurador golpeia o solo, provocando rachaduras incandescentes na rocha.',
        synergy:
          'Perfeita para combatentes de alta Força e Constituição, controlando a linha de frente do Battle Tracker.',
        variants: [
          {
            name: 'Pisada de Choque',
            cost: '1 Mana Físico • 1 Tick',
            mechanic: 'Alcance 2m. Causa 1d6 de dano e interrompe a ação do alvo se ele estiver em canalização.',
            description: 'Uma vibração curta que quebra a postura do inimigo.',
          },
          {
            name: 'Ruptura Cataclísmica',
            cost: '4 Mana Físico • 5 Ticks',
            mechanic:
              'Alcance 10m. Causa 4d6+6 de dano, racha o terreno tornando-o terreno difícil e causa 1 ferimento letal a quem falhar no teste.',
            description: 'A terra se abre em cratera fumegante sob a força do impacto.',
          },
        ],
      },
    ];

    const match =
      themes.find(
        (t) =>
          userPrompt.toLowerCase().includes('sombra') || userPrompt.toLowerCase().includes('nevoa')
      ) ||
      themes.find(
        (t) =>
          userPrompt.toLowerCase().includes('terra') ||
          userPrompt.toLowerCase().includes('sismico') ||
          userPrompt.toLowerCase().includes('força')
      ) ||
      themes[0];

    return {
      ...match,
      name:
        userPrompt.length > 3 && !userPrompt.includes('Habilidade arcana') ? userPrompt : match.name,
    };
  };

  const effectiveGeminiKey =
    apiKey && typeof apiKey === 'string' && apiKey.trim()
      ? apiKey.trim()
      : process.env.GEMINI_API_KEY || '';
  const effectiveGroqKey =
    apiKey && typeof apiKey === 'string' && apiKey.trim()
      ? apiKey.trim()
      : process.env.GROQ_API_KEY || '';

  const buildForgePrompts = () => {
    const systemPrompt = `Você é o Arquivista Arcano e Mestre Forjador de Habilidades Especiais do Sistema Arcana RPG.
Seu papel é criar, aprimorar ou balancear Habilidades Especiais marcantes, imersivas e prontas para uso no sistema Arcana.

REGRAS E CUSTOS DO SISTEMA ARCANA:
1. Custos válidos:
   - "X Mana Mental" (foco, magias cognitivas, arcanas ou espirituais)
   - "X Mana Físico" (vigor muscular, sobrecarga atlética, manobras de combate)
   - "X Mana Social" (presença, fascínio, intimidação mágica)
   - "X Natureza de [Fogo/Água/Terra/Ar/Ânima]" (magia elemental)
   - "Y Ticks" (tempo no Battle Tracker, ex: 1 Tick = rápido, 2-3 Ticks = padrão, 4-5 Ticks = maior)
   - Formato padronizado recomendado: "X Mana [Tipo] • Y Ticks" ou "X Natureza [Elemento] • Y Ticks".

2. Mecânicas válidas:
   - Teste de Ativação: Atributo + Perícia (ex: Inteligência + Ocultismo, Destreza + Luta, Percepção + Alerta, etc.)
   - Alcance: Pessoal, Toque, Curto (5m), Médio (15m), Longo (30m) ou Área (raio de X metros)
   - Rolagens de dano/efeito em dados d6 (ex: "2d6 + 3 de dano cortante", "1d6 de dano de fogo e +2 ticks de atraso")
   - Tipos de dano: contundente, cortante, perfurante, fogo, gelo, elétrico, corrosivo, psíquico, espiritual.

3. Contexto do Personagem:
${characterContext || 'Personagem aventureiro do Sistema Arcana'}

${
  action === 'refine' && currentAbility
    ? `Habilidade Atual a ser Aprimorada/Balanceada:
Nome: ${currentAbility.name}
Custo atual: ${currentAbility.cost || 'Sem custo'}
Mecânica atual: ${currentAbility.mechanic || 'Sem mecânica'}
Descrição: ${currentAbility.description || 'Sem descrição'}`
    : ''
}

Preferencia de Categoria: ${categoryPreference}
Preferencia de Custo: ${costPreference}
Nível de Poder: ${powerLevel}

Gere um JSON estrito com campos:
- name: string
- cost: string
- mechanic: string
- description: string
- category: "Ofensiva" | "Defensiva" | "Suporte" | "Utilitária" | "Elemental" | "Espiritual"
- powerLevel: "Iniciante" | "Equilibrado" | "Heroico"
- synergy: string (1-2 frases destacando sinergia com a ficha)
- variants: array com 2 objetos contendo name, cost, mechanic, description (uma versão rápida/econômica e uma potencializada/devastadora).

Responda SOMENTE o JSON puro, sem blocos de código com crases triplas e sem texto fora do JSON.`;

    const userMessage =
      action === 'refine'
        ? `Aprimore e balanceie mecanicamente a habilidade com foco em: ${userPrompt}`
        : `Forje uma habilidade especial de alta qualidade sobre: ${userPrompt}`;

    return { systemPrompt, userMessage };
  };

  if (provider === 'groq' && effectiveGroqKey) {
    try {
      const { systemPrompt, userMessage } = buildForgePrompts();
      const groqModels = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
      for (const modelCandidate of groqModels) {
        try {
          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${effectiveGroqKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: modelCandidate,
              messages: [
                { role: 'system', content: systemPrompt },
                { role: 'user', content: userMessage },
              ],
              response_format: { type: 'json_object' },
              temperature: 0.4,
            }),
          });
          if (!res.ok) continue;
          const data: any = await res.json();
          const content = String(data?.choices?.[0]?.message?.content || '').trim();
          const clean = content.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
          const parsed = JSON.parse(clean);
          return {
            status: 200,
            payload: {
              success: true,
              provider: 'groq',
              model: modelCandidate,
              ability: parsed,
            },
          };
        } catch {
          continue;
        }
      }
    } catch (err: any) {
      console.warn('[ForgeAbility:Groq Error, using fallback]', err?.message);
    }
  }

  if (provider !== 'groq' && effectiveGeminiKey) {
    try {
      const ai = createGeminiClient(effectiveGeminiKey);
      const { systemPrompt, userMessage } = buildForgePrompts();

      for (const modelName of DEFAULT_GEMINI_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: [{ role: 'user', parts: [{ text: userMessage }] }],
            config: {
              systemInstruction: systemPrompt,
              responseMimeType: 'application/json',
            },
          });

          const replyText = response.text || '';
          let cleanJsonStr = replyText.trim();
          if (cleanJsonStr.startsWith('```json'))
            cleanJsonStr = cleanJsonStr.replace(/^```json/, '').replace(/```$/, '').trim();
          if (cleanJsonStr.startsWith('```'))
            cleanJsonStr = cleanJsonStr.replace(/^```/, '').replace(/```$/, '').trim();

          const parsed = JSON.parse(cleanJsonStr);
          return {
            status: 200,
            payload: {
              success: true,
              provider: 'gemini',
              model: modelName,
              ability: parsed,
            },
          };
        } catch (err: any) {
          const errStr = String(err?.message || err || '');
          if (isRetriableModelError(errStr)) continue;
          throw err;
        }
      }
    } catch (err: any) {
      console.warn('[ForgeAbility:Gemini Error, using fallback]', err?.message);
    }
  }

  return {
    status: 200,
    payload: {
      success: true,
      provider: 'procedural',
      ability: generateFallbackAbility(),
    },
  };
}

export async function processSuggestAbilityFields(
  body: any
): Promise<{ status: number; payload: any }> {
  const {
    currentFields = {},
    characterContext = '',
    apiKey,
    provider = 'gemini',
  } = body || {};

  const name = String(currentFields.name || '').trim();
  const cost = String(currentFields.cost || '').trim();
  const mechanic = String(currentFields.mechanic || '').trim();
  const description = String(currentFields.description || '').trim();

  const effectiveGeminiKey =
    apiKey && typeof apiKey === 'string' && apiKey.trim()
      ? apiKey.trim()
      : process.env.GEMINI_API_KEY || '';
  const effectiveGroqKey =
    apiKey && typeof apiKey === 'string' && apiKey.trim()
      ? apiKey.trim()
      : process.env.GROQ_API_KEY || '';

  const fallbackSuggest = () => ({
    name: name || 'Manto Espectral',
    cost: cost || '2 Mana Mental • 2 Ticks',
    mechanic:
      mechanic ||
      'Teste de Inteligência + Ocultismo vs Esquiva. Causa 2d6+2 de dano etéreo em alcance de 10m.',
    description:
      description ||
      'Uma manifestação mística que canaliza a essência arcana do personagem, moldando energia concentrada para impacto tático no campo de batalha.',
  });

  const suggestSystemPrompt = `Você é o Arquivista Arcano e Mestre do Sistema Arcana RPG.
O usuário está cadastrando ou editando uma Habilidade Especial e clicou em "Sugerir com IA".
Sua tarefa é analisar os campos que o usuário JÁ PREENCHEU e COMPLETAR com precisão matemática e narrativa os campos que estiverem VAZIOS ou FALTANDO.

REGRAS DE FORMATAÇÃO DO SISTEMA ARCANA:
1. 'name': Nome evocativo e marcante em português. (Se o usuário já preencheu, mantenha ou aprimore ligeiramente se solicitado).
2. 'cost': Formato padronizado: "X Mana [Mental/Físico/Social] • Y Ticks" ou "X Natureza de [Fogo/Água/Terra/Ar/Ânima] • Y Ticks".
3. 'mechanic': Teste de Atributo + Perícia (ex: Destreza + Luta vs Esquiva), dados de dano/efeito em d6 (ex: 2d6+2) e alcance (Curto 5m, Médio 15m, etc.).
4. 'description': 1 a 2 parágrafos imersivos sobre manifestação visual e sensorial.

DADOS ATUAIS FORNECIDOS PELO USUÁRIO:
• Nome: ${name || '[VAZIO - SUGIRA UM NOME]'}
• Custo: ${cost || '[VAZIO - SUGIRA O CUSTO]'}
• Mecânica: ${mechanic || '[VAZIO - SUGIRA A MECÂNICA]'}
• Descrição: ${description || '[VAZIO - SUGIRA A DESCRIÇÃO]'}

CONTEXTO DO PERSONAGEM:
${characterContext || 'Personagem do Sistema Arcana'}

Responda SOMENTE um JSON estrito com os 4 campos preenchidos:
{
  "name": "...",
  "cost": "...",
  "mechanic": "...",
  "description": "..."
}`;

  if (provider === 'groq' && effectiveGroqKey) {
    try {
      const groqModels = ['openai/gpt-oss-120b', 'llama-3.3-70b-versatile', 'llama-3.1-8b-instant'];
      for (const modelCandidate of groqModels) {
        try {
          const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${effectiveGroqKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              model: modelCandidate,
              messages: [
                { role: 'system', content: suggestSystemPrompt },
                { role: 'user', content: 'Gere os campos faltantes mantendo o que já foi preenchido.' },
              ],
              response_format: { type: 'json_object' },
              temperature: 0.4,
            }),
          });
          if (!res.ok) continue;
          const data: any = await res.json();
          const content = String(data?.choices?.[0]?.message?.content || '').trim();
          const clean = content.replace(/^```json/, '').replace(/^```/, '').replace(/```$/, '').trim();
          const parsed = JSON.parse(clean);
          return {
            status: 200,
            payload: {
              success: true,
              ability: {
                name: name || parsed.name || 'Nova Habilidade',
                cost: cost || parsed.cost || '2 Mana Mental • 2 Ticks',
                mechanic: mechanic || parsed.mechanic || 'Teste de Atributo + Perícia vs Esquiva.',
                description: description || parsed.description || 'Descrição da habilidade.',
              },
            },
          };
        } catch {
          continue;
        }
      }
    } catch (err: any) {
      console.warn('[SuggestAbilityFields:Groq Error, using fallback]', err?.message);
    }
  }

  if (effectiveGeminiKey && provider !== 'groq') {
    try {
      const ai = createGeminiClient(effectiveGeminiKey);

      for (const modelName of DEFAULT_GEMINI_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: [
              { role: 'user', parts: [{ text: 'Gere os campos faltantes mantendo o que já foi preenchido.' }] },
            ],
            config: {
              systemInstruction: suggestSystemPrompt,
              responseMimeType: 'application/json',
            },
          });

          const replyText = response.text || '';
          let cleanJsonStr = replyText.trim();
          if (cleanJsonStr.startsWith('```json'))
            cleanJsonStr = cleanJsonStr.replace(/^```json/, '').replace(/```$/, '').trim();
          if (cleanJsonStr.startsWith('```'))
            cleanJsonStr = cleanJsonStr.replace(/^```/, '').replace(/```$/, '').trim();

          const parsed = JSON.parse(cleanJsonStr);
          return {
            status: 200,
            payload: {
              success: true,
              ability: {
                name: name || parsed.name || 'Nova Habilidade',
                cost: cost || parsed.cost || '2 Mana Mental • 2 Ticks',
                mechanic: mechanic || parsed.mechanic || 'Teste de Atributo + Perícia vs Esquiva.',
                description: description || parsed.description || 'Descrição da habilidade.',
              },
            },
          };
        } catch (err: any) {
          const errStr = String(err?.message || err || '');
          if (isRetriableModelError(errStr)) continue;
          throw err;
        }
      }
    } catch (err: any) {
      console.warn('[SuggestAbilityFields:Gemini Error, using fallback]', err?.message);
    }
  }

  return {
    status: 200,
    payload: {
      success: true,
      ability: fallbackSuggest(),
    },
  };
}
