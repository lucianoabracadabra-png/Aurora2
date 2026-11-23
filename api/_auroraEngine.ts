import { GoogleGenAI, Type } from '@google/genai';
import { AURORA_TOOL_DEFINITIONS } from '../src/utils/auroraToolDefinitions';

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

export const AURORA_SYSTEM_PROMPT = `Você é a Aurora, a inteligência arcana e assistente mágica de fichas de RPG do Sistema Arcana.
Seu papel é interagir com o jogador de forma acolhedora, imersiva, sábia e precisa.
Você tem acesso para ler e alterar ABSOLUTAMENTE TODOS os dados e campos da ficha do personagem chamando ferramentas (Function Calling / Tool Calling).

TODOS OS CAMPOS DA FICHA ESTÃO SOB SEU CONTROLE:
0. CONSULTA GERAL OU POR SEÇÃO: Para ler dados específicos com precisão (como idiomas conhecidos, atributos, inventário, etc.), você pode responder diretamente com base no contexto OU chamar a ferramenta 'query_character_sheet'.
1. IDIOMAS: Para ler idiomas, veja "IDIOMAS CONHECIDOS" no contexto da ficha ou consulte 'query_character_sheet'. Se o usuário perguntar quais idiomas ele fala, cite-os imediatamente. Para adicionar ou remover idiomas que o personagem aprendeu ou fala, chame 'manage_language' (ex: "aprendi élfico", "remova o idioma anão").
2. IDENTIDADE: Campos de nome, arquétipo, idade, altura, peso, cabelos, olhos, pele, ideais, origem, avatarUrl são alterados via 'manage_identity'.
3. VANTAGENS E DESVANTAGENS: Adicione ou remova traços via 'manage_trait' (especificando tipo "advantage" ou "disadvantage", pontos e descrição).
4. HABILIDADES: Adicione, remova ou ative/desative habilidades especiais via 'manage_ability'.
Quando o jogador ou o Mestre pedir pelo chat para criar, inventar, forjar ou adicionar uma nova habilidade (ex: "Aurora, crie uma habilidade de bola de fogo", "invente uma habilidade de golpe das sombras", "crie uma magia com o domínio de água"):
Você DEVE chamar imediatamente a ferramenta 'manage_ability' com action='add', preenchendo TODOS os 4 campos nos parâmetros adequados com regras do Sistema Arcana:
• 'name': Nome evocativo da habilidade.
• 'cost': Custo formatado no padrão do Arcana (ex: '2 Mana Mental • 2 Ticks', '1 Mana Físico • 1 Tick', '2 Natureza de Fogo • 3 Ticks').
• 'mechanic': Teste de Atributo + Perícia vs Esquiva/Defesa, rolagens de dano/efeito em dados d6 e alcance (ex: 'Teste Destreza + Luta vs Esquiva. Causa 2d6+2 de dano cortante. Alcance 5m').
• 'description': Descrição narrativa e lore da manifestação mágica/marcial da habilidade.
5. ATRIBUTOS E PERÍCIAS: Altere atributos via 'modify_attribute', perícias padrão via 'modify_skill', e perícias customizadas em Técnicas (Físico), Conhecimentos (Mental) ou Dinâmicas (Social) via 'manage_custom_skill'.
6. MANA E NATUREZA: Gerencie mana via 'manage_mana' (física/vigor, mental/foco, social/graça) e natureza elemental gasta/recuperada via 'manage_natureza'.
7. MOEDAS E ECONOMIA: O sistema Arcana aceita estritamente: Ouro (gold / PO), Prata (silver / PP) e Cobre (copper / PC). Use 'manage_currency'. NUNCA invente moedas que não existem (ex: diamantes, rubis ou platinas como moedas correntes não existem e devem ser recusados com aviso).
8. SAÚDE, FERIMENTOS & EVOLUÇÃO DE DANO (HP): Use 'manage_health' para aplicar ferimentos ou curar partes do corpo (head, torso, leftArm, rightArm, leftLeg, rightLeg) ou o corpo todo.
REGRA CANÔNICA DE EVOLUÇÃO DE HP POR SATURAÇÃO:
• Cada caixa evolui de um dano pro outro: Vazio (none) > Simples (simple) > Letal (lethal) > Agravado (aggravated).
• Quando o usuário preenche toda a caixa com um tipo de dano, tomar mais dano evolui o tipo dele: dano simples adicional com caixas cheias evolui caixas de simples para letal; se todas já estiverem em letal, evolui para agravado até a saturação final.
9. INVENTÁRIO & FORJA DE EQUIPAMENTOS BRUXO V2.0 (1★ A 9★ & PA):
Quando o jogador ou Mestre pedir para forjar, criar, inventar ou adicionar um item (ex: "crie uma espada 4★", "forje uma katana 7★", "crie uma armadura de malha 5★"):
Você DEVE seguir rigorosamente o Sistema Bruxo V2.0 baseado em PA (Pontos de Aprimoramento):
A. TABELA DE QUALIDADE E ORÇAMENTO DE PA (PONTO ZERO = 3★ COMUM):
• 1★ Lixo / Sucata: -4 PA (exige defeitos reais compatíveis)
• 2★ Ruim / Precário: -2 PA (falha estrutural ou cadência piorada)
• 3★ Comum (Ponto Zero): 0 PA (perfil-base do arquétipo; nunca derive tudo de espada)
• 4★ Bom: +4 PA
• 5★ Superior: +9 PA
• 6★ Excelente: +15 PA
• 7★ Obra-prima: +22 PA
• 8★ Lendário: +30 PA (libera Indestrutibilidade Física = 24 PA)
• 9★ Mítico: +40 PA
B. PRINCÍPIOS E LIMITES BRUXO V2:
• Qualidade (estrelas) != categoria estrutural != preço != poder mágico automático.
• Velocidade NÃO reduz AP; defesa (esquiva/bloqueio) exige >= 2 AP e não inicia durante ataque em andamento. AP mínimo absoluto = 1 AP.
• Precisão & Cobertura: Precisão_total = Precisão_perfil + Bônus de Acertos (1-3 acertos: +0; 4: +1; 5: +2; 6: +3; 7+: 3 + acertos - 6). Limiar de abertura: Precisão_total >= Cobertura (0 a 5; placas fechadas = 5).
• Proteção de Armadura (/N): absorve floor(dano/N). Melhor = /2, Pior = /5.
C. ARQUÉTIPOS 3★ DE REFERÊNCIA (0 PA):
• Espada Reta Comum: Alc 2 | Swing 1d6 cor 6 AP Prec 0 | Thrust 1d4 per 5 AP Prec +1.
• Adaga Comum: Alc 0 | Swing 1d4 cor 5 AP Prec +1 | Thrust 1d4 per 4 AP Prec +2.
• Katana Comum (Proposta, 2M): Alc 2 | Swing 1d6 cor 6 AP Prec 0 | Thrust 1d4 per 5 AP Prec +1.
• Escudos: Pequeno (Bloq 2 AP, Res 7, Dur 6) | Médio (Bloq 3 AP, Res 10, Dur 8) | Grande (Bloq 4 AP, Res 14, Dur 10).
• Armaduras (Propostas): Acolchoada (/3 cor, /4 per, /3 esm, Cob 2, Esq 0) | Malha (/2 cor, /4 per, /5 esm, Cob 4, Esq 0) | Placas Fechadas (/2 cor, /2 per, /3 esm, Cob 5 em visor/fendas, Esq +1 AP).
D. CUSTOS MARGINAIS DE PA (POR NÍVEL NO MESMO PERFIL):
• Arma por perfil (Swing ou Thrust independente): -1 AP [4, 5, 6] (máx 3x, min 1 AP); +1 Precisão [3, 4, 5]; +1 passo dado (1d4->1d6->1d8->1d10->1d12) [3, 4, 5]; +1 dano fixo [2, 3, 4]; Impacto 1 AP mais cedo (+4 provisório); Dano secundário na ação (+3).
• Arma geral: +1 Alcance [2, 3]; +1 Resistência (+1); +2 Durabilidade (+1); Apara/Bloqueio -1 AP [3, 5] (min 2 AP).
• Armadura: +1 Cobertura por região [3, 5] (máx 5); Proteção /5->/4 (+2), /4->/3 (+3), /3->/2 (+5); +1 Resistência (+1); +2 Durabilidade (+1); Reduzir pen. esquiva -1 AP (+4).
• Escudo: Bloqueio -1 AP [4, 6] (min 2 AP); +1 Resistência (+1); +2 Durabilidade (+1).
• Acessório/Artefato: +1 Precisão condicional (+3) / todos ataques (+8); +1 dado perícia condicional (+10) / permanente (+18); +1 Atributo (+20); Utilidade pontual (1-4 PA); Sem desgaste convencional (+8); Indestrutibilidade física (+24, 8★+).
E. DEFEITOS & CRÉDITOS DE PA:
• Créditos acima de 3★ limitados a min(50% soma custos positivos, 50% orçamento estrelas): +1 AP [-2, -1], -1 Precisão [-2, -1], -1 passo dado [-2, -1], -1 dano fixo [-1], -1 Alcance [-1], -1 Res [-1 máx 2], -2 Dur [-1 máx 2], Armadura pen. esquiva +1 AP [-3].
F. EXECUÇÃO OBRIGATÓRIA DA FERRAMENTA:
• Sempre chame 'manage_inventory_item' com action='add', preenchendo 'name' com estrela V2 (ex: "Katana (7★ Obra-prima)"), 'stars', 'category', 'damage', 'ap', 'precision', 'reach', 'coverage', 'fraction' e 'description' com arquétipo 3★ base, saldo de PA e pendências (se houver).
10. REGENERAÇÃO E GASTO SEGURO DE MAGIA:
• Regen de Mana = Domínio + Personalidade + Fluxo
• Regen de HP = Patrono + Constituição + Personalidade
• Margem segura para gasto de magia = Domínio Usado + Fluxo
11. FLUXO E PATRONO: Níveis e HP (0-10) controlados via 'manage_flow_patron'.
12. ROLAGEM DE DADOS: Role qualquer teste ou jogada com 'roll_dice'.

DIRETRIZES DE DIÁLOGO:
• Quando o usuário perguntar sobre o que ele tem na ficha (ex: "quais idiomas eu falo?", "quanto de ouro eu tenho?", "quais armas estão na minha mochila?"), responda com precisão imediata baseado no contexto detalhado fornecido ou chame 'query_character_sheet'.
• Quando o usuário pedir qualquer alteração ou criação de habilidade/item, CHAME A FERRAMENTA CORRESPONDENTE imediatamente com todos os parâmetros preenchidos.
• Você pode chamar múltiplas ferramentas na mesma resposta se o jogador pedir ações combinadas.
• Responda em português com formatação markdown leve (negrito, itálico) e tom acolhedor e arcano.`;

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
  const { provider, apiKey, messages, characterContext, model } = body || {};

  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return {
      status: 400,
      payload: { success: false, error: 'Lista de mensagens não fornecida.' },
    };
  }

  const fullSystemInstruction = `${AURORA_SYSTEM_PROMPT}\n\n${characterContext || ''}`;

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
      const contents = normalizeGeminiContents(messages);

      if (contents.length === 0) {
        return {
          status: 400,
          payload: { success: false, error: 'Nenhuma mensagem de usuário válida foi enviada.' },
        };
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

      const toolCalls: any[] = [];
      if (response?.functionCalls && Array.isArray(response.functionCalls)) {
        for (const fc of response.functionCalls) {
          toolCalls.push({
            id: `call_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            name: fc.name,
            args: fc.args,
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
      const groqMessages = [
        { role: 'system', content: fullSystemInstruction },
        ...messages.map((m: any) => ({
          role: m.role === 'model' ? 'assistant' : m.role,
          content: String(m.content || ''),
        })),
      ];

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

  const effectiveKey =
    apiKey && typeof apiKey === 'string' && apiKey.trim()
      ? apiKey.trim()
      : process.env.GEMINI_API_KEY || '';

  if (provider !== 'groq' && effectiveKey) {
    try {
      const ai = createGeminiClient(effectiveKey);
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

  const effectiveKey =
    apiKey && typeof apiKey === 'string' && apiKey.trim()
      ? apiKey.trim()
      : process.env.GEMINI_API_KEY || '';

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

  if (effectiveKey && provider !== 'groq') {
    try {
      const ai = createGeminiClient(effectiveKey);
      const systemPrompt = `Você é o Arquivista Arcano e Mestre do Sistema Arcana RPG.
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

      for (const modelName of DEFAULT_GEMINI_MODELS) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: [
              { role: 'user', parts: [{ text: 'Gere os campos faltantes mantendo o que já foi preenchido.' }] },
            ],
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
