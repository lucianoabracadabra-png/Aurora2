/**
 * Universal Tool Declarations (Function declarations for Gemini and OpenAI/Groq)
 * Pure JSON-Schema definitions with zero browser/DOM or external dependencies so it runs
 * cleanly in Vite client, Express server, and Vercel Serverless Functions (Node ESM).
 */
export const AURORA_TOOL_DEFINITIONS = [
  // 0. CONSULTAR DADOS DA FICHA (QUERY / READ ALL FIELDS)
  {
    name: 'query_character_sheet',
    description:
      'Consulta e lê dados atuais da ficha do personagem por seção ou completa (ex: "languages" para ver idiomas conhecidos, "identity" para dados cadastrais, "currency" para moedas, "attributes", "skills", "inventory", "health", "mana", "natureza", "traits", "abilities", "flowAndPatron", "all"). Use quando o jogador perguntar informações sobre o que tem na ficha.',
    parameters: {
      type: 'object',
      properties: {
        section: {
          type: 'string',
          enum: [
            'languages',
            'identity',
            'currency',
            'mana',
            'natureza',
            'attributes',
            'skills',
            'customSkills',
            'traits',
            'abilities',
            'personality',
            'alignment',
            'domains',
            'health',
            'inventory',
            'flowAndPatron',
            'all',
          ],
          description: 'Seção da ficha a ser consultada.',
        },
      },
      required: ['section'],
    },
  },

  // 1. IDIOMAS
  {
    name: 'manage_language',
    description:
      'Adiciona, remove ou substitui idiomas conhecidos pelo personagem (ex: Comum, Élfico, Anão, Dracônico, Infernal, etc).',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['add', 'remove', 'set_list'],
          description:
            '"add" para aprender um novo idioma, "remove" para remover, "set_list" para definir a lista completa.',
        },
        language: {
          type: 'string',
          description: 'Nome do idioma a adicionar ou remover (ex: "Élfico", "Dracônico", "Comum").',
        },
        languages: {
          type: 'array',
          items: { type: 'string' },
          description: 'Lista de idiomas quando action for "set_list".',
        },
      },
      required: ['action'],
    },
  },

  // 2. IDENTIDADE
  {
    name: 'manage_identity',
    description:
      'Atualiza informações cadastrais do personagem: nome, arquétipo, idade, altura, peso, cabelos, olhos, pele, ideais, origem, avatarUrl.',
    parameters: {
      type: 'object',
      properties: {
        field: {
          type: 'string',
          enum: [
            'name',
            'archetype',
            'age',
            'height',
            'weight',
            'hair',
            'eyes',
            'skin',
            'ideals',
            'origin',
            'avatarUrl',
          ],
          description: 'Campo da identidade a alterar.',
        },
        value: {
          type: 'string',
          description: 'Novo valor textual.',
        },
      },
      required: ['field', 'value'],
    },
  },

  // 3. MOEDAS (CURRENCY)
  {
    name: 'manage_currency',
    description:
      'Adiciona, gasta ou define moedas (ouro, prata, cobre) ou gemas. OBRIGATÓRIO validar moeda: apenas gold, silver e copper são aceitos.',
    parameters: {
      type: 'object',
      properties: {
        coin: {
          type: 'string',
          enum: ['gold', 'silver', 'copper'],
          description: 'Tipo de moeda: "gold" (Ouro/PO), "silver" (Prata/PP) ou "copper" (Cobre/PC).',
        },
        action: {
          type: 'string',
          enum: ['add', 'spend', 'set'],
          description: '"add" para ganhar moedas, "spend" para gastar moedas, ou "set" para definir o total.',
        },
        amount: {
          type: 'number',
          description: 'Quantidade de moedas (número inteiro maior ou igual a 0).',
        },
        reason: {
          type: 'string',
          description: 'Motivo da transação para o histórico.',
        },
        gems: {
          type: 'string',
          description: 'Texto descritivo de gemas ou pedras preciosas guardadas.',
        },
      },
      required: ['action'],
    },
  },

  // 4. MANA
  {
    name: 'manage_mana',
    description:
      'Controla as reservas de mana (física/vigor, mental/foco, social/graça) gastando, recuperando ou restaurando tudo.',
    parameters: {
      type: 'object',
      properties: {
        pool: {
          type: 'string',
          enum: ['physical', 'mental', 'social', 'all'],
          description: 'Reserva de mana: "physical" (vigor), "mental" (foco), "social" (graça) ou "all" (todas).',
        },
        action: {
          type: 'string',
          enum: ['spend', 'recover', 'restore_all', 'set_available'],
          description:
            '"spend" para gastar mana, "recover" para recuperar mana gasta, "restore_all" para restaurar totalmente, "set_available" para fixar valor.',
        },
        amount: {
          type: 'number',
          description: 'Quantidade de pontos.',
        },
      },
      required: ['pool', 'action'],
    },
  },

  // 5. NATUREZA ELEMENTAL
  {
    name: 'manage_natureza',
    description:
      'Controla os pontos de Natureza Elemental gastos ou recuperados nos 5 domínios (água, ar, ânima, fogo, terra).',
    parameters: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          enum: ['water', 'air', 'anima', 'fire', 'earth', 'all'],
          description: 'Elemento da natureza.',
        },
        action: {
          type: 'string',
          enum: ['spend', 'recover', 'restore_all'],
          description: '"spend" para gastar, "recover" para recuperar, "restore_all" para zerar gastos.',
        },
        amount: {
          type: 'number',
          description: 'Quantidade de pontos.',
        },
      },
      required: ['domain', 'action'],
    },
  },

  // 6. ATRIBUTOS
  {
    name: 'modify_attribute',
    description: 'Altera um atributo físico, mental ou social do personagem.',
    parameters: {
      type: 'object',
      properties: {
        group: {
          type: 'string',
          enum: ['physical', 'mental', 'social'],
          description: 'Grupo do atributo.',
        },
        name: {
          type: 'string',
          description:
            'Nome do atributo (forca/strength, destreza/dexterity, agilidade/agility, constituicao/constitution, inteligencia/intelligence, percepcao/perception, raciocinio/reasoning, sabedoria/wisdom, empatia/empathy, manipulacao/manipulation, expressao/expression, resiliencia/resilience).',
        },
        action: {
          type: 'string',
          enum: ['increase', 'decrease', 'set'],
          description: '"increase", "decrease" ou "set".',
        },
        value: {
          type: 'number',
          description: 'Valor.',
        },
      },
      required: ['group', 'name', 'action', 'value'],
    },
  },

  // 7. PERÍCIAS
  {
    name: 'modify_skill',
    description: 'Altera uma das 24 perícias padrão (nível de 0 a 5 pontos).',
    parameters: {
      type: 'object',
      properties: {
        group: {
          type: 'string',
          enum: ['physical', 'mental', 'social'],
          description: 'Grupo da perícia.',
        },
        name: {
          type: 'string',
          description:
            'Nome da perícia (armas brancas, atletismo, briga, combate, conducao, furtividade, pontaria, prontidao, academicos, intuicao, investigacao, mecanismos, medicina, ocultismo, seguranca, sobrevivencia, adestramento, etiqueta, intimidacao, lideranca, performance, persuasao, sagacidade, tradicoes).',
        },
        action: {
          type: 'string',
          enum: ['increase', 'decrease', 'set'],
          description: '"increase", "decrease" ou "set".',
        },
        value: {
          type: 'number',
          description: 'Pontos (0 a 5).',
        },
      },
      required: ['group', 'name', 'action', 'value'],
    },
  },

  // 8. PERÍCIAS CUSTOMIZADAS
  {
    name: 'manage_custom_skill',
    description: 'Adiciona, atualiza ou remove perícias customizadas nas abas Técnicas, Conhecimentos ou Dinâmicas.',
    parameters: {
      type: 'object',
      properties: {
        category: {
          type: 'string',
          enum: ['tecnicas', 'conhecimentos', 'dinamicas', 'treinamentos', 'ciencias', 'artes'],
          description: 'Categoria da perícia (tecnicas, conhecimentos ou dinamicas).',
        },
        action: {
          type: 'string',
          enum: ['add', 'update', 'remove'],
          description: '"add", "update" ou "remove".',
        },
        name: {
          type: 'string',
          description: 'Nome da perícia.',
        },
        value: {
          type: 'number',
          description: 'Pontuação de 0 a 5.',
        },
      },
      required: ['category', 'action', 'name'],
    },
  },

  // 9. VANTAGENS & DESVANTAGENS (TRAITS)
  {
    name: 'manage_trait',
    description: 'Adiciona ou remove Vantagens ou Desvantagens na ficha.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['add', 'remove'],
          description: '"add" para criar vantagem/desvantagem, "remove" para excluir.',
        },
        name: {
          type: 'string',
          description: 'Nome do traço (ex: "Sentidos Aguçados", "Inimigo Jurado").',
        },
        trait_type: {
          type: 'string',
          enum: ['advantage', 'disadvantage'],
          description: '"advantage" (Vantagem) ou "disadvantage" (Desvantagem).',
        },
        value: {
          type: 'number',
          description: 'Custo ou valor em pontos do traço.',
        },
        description: {
          type: 'string',
          description: 'Descrição e efeitos do traço.',
        },
      },
      required: ['action', 'name'],
    },
  },

  // 10. HABILIDADES (ABILITIES)
  {
    name: 'manage_ability',
    description: 'Adiciona, remove ou ativa/desativa Habilidades arcanas, de classe ou de combate.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['add', 'remove', 'toggle'],
          description: '"add" para criar, "remove" para excluir, "toggle" para alternar status selecionada/ativa.',
        },
        name: {
          type: 'string',
          description: 'Nome da habilidade (ex: "Golpe Arcano", "Escudo Etéreo").',
        },
        description: {
          type: 'string',
          description: 'Descrição narrativa da habilidade.',
        },
        mechanic: {
          type: 'string',
          description: 'Mecânica de jogo ou regra aplicada.',
        },
        cost: {
          type: 'string',
          description: 'Custo de mana ou recursos (ex: "2 Mana Mental", "1 Vigor").',
        },
      },
      required: ['action', 'name'],
    },
  },

  // 11. PERSONALIDADE
  {
    name: 'modify_personality',
    description: 'Altera os valores da tríade de Personalidade: Coragem, Convicção ou Serenidade (escala 1 a 5).',
    parameters: {
      type: 'object',
      properties: {
        trait: {
          type: 'string',
          enum: ['courage', 'conviction', 'serenity'],
          description: '"courage" (Coragem), "conviction" (Convicção) ou "serenity" (Serenidade).',
        },
        action: {
          type: 'string',
          enum: ['increase', 'decrease', 'set'],
          description: '"increase", "decrease" ou "set".',
        },
        value: {
          type: 'number',
          description: 'Valor.',
        },
      },
      required: ['trait', 'action', 'value'],
    },
  },

  // 12. ALINHAMENTO
  {
    name: 'modify_alignment',
    description:
      'Ajusta as barras de Alinhamento: Social (individualismo vs altruísmo), Racional (emoção vs lógica), Moral (resultados vs princípios), Ordem (autonomia vs hierarquia), Crença (ceticismo vs fé), Mudança (transformação vs preservação) (0 ou 100%).',
    parameters: {
      type: 'object',
      properties: {
        field: {
          type: 'string',
          enum: ['social', 'rational', 'moral', 'order', 'belief', 'change', 'altruism', 'logic', 'integrity'],
          description: '"social", "rational", "moral", "order", "belief" ou "change".',
        },
        value: {
          type: 'number',
          description:
            '0 para o polo superior (ex: Individualismo, Emoção, Resultados, Autonomia, Ceticismo, Transformação) ou 100 para o polo inferior (ex: Altruísmo, Lógica, Princípios, Hierarquia, Fé, Preservação).',
        },
      },
      required: ['field', 'value'],
    },
  },

  // 13. DOMÍNIOS DE MAGIA
  {
    name: 'modify_domain',
    description: 'Altera o nível de um Domínio Elemental de Magia (Água, Ar, Ânima, Fogo, Terra, escala de 0 a 5).',
    parameters: {
      type: 'object',
      properties: {
        domain: {
          type: 'string',
          enum: ['water', 'air', 'anima', 'fire', 'earth'],
          description: 'Elemento do Domínio.',
        },
        action: {
          type: 'string',
          enum: ['increase', 'decrease', 'set'],
          description: '"increase", "decrease" ou "set".',
        },
        value: {
          type: 'number',
          description: 'Nível de 0 a 5.',
        },
      },
      required: ['domain', 'action', 'value'],
    },
  },

  // 14. SAÚDE & FERIMENTOS
  {
    name: 'manage_health',
    description:
      'Aplica ferimentos ou cura partes do corpo (head/cabeça, torso/peitoral, leftArm/braço esquerdo, rightArm/braço direito, leftLeg/perna esquerda, rightLeg/perna direita). O sistema de HP obedece à regra estrita de saturação e evolução de dano: cada caixa evolui de vazio (none) > simples (simple) > letal (lethal) > agravado (aggravated). Quando todas as caixas de uma região são preenchidas por um tipo de dano, sofrer mais dano evolui o tipo de dano mais leve para o próximo nível até chegar ao agravado final.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['heal_all', 'heal_part', 'apply_damage'],
          description:
            '"heal_all" para curar tudo, "heal_part" para curar parte específica, "apply_damage" para aplicar ferimento.',
        },
        body_part: {
          type: 'string',
          enum: ['head', 'torso', 'leftArm', 'rightArm', 'leftLeg', 'rightLeg'],
          description: 'Parte do corpo.',
        },
        damage_type: {
          type: 'string',
          enum: ['none', 'simple', 'lethal', 'aggravated'],
          description: 'Tipo de ferimento: "simple" (simples), "lethal" (letal), "aggravated" (agravado) ou "none".',
        },
        slots_count: {
          type: 'number',
          description: 'Quantidade de caixas afetadas.',
        },
      },
      required: ['action'],
    },
  },

  // 15. INVENTÁRIO (ARMAS, ARMADURAS, ITENS)
  {
    name: 'manage_inventory_item',
    description:
      'Adiciona, remove, equipa/desequipa, ajusta quantidade ou atualiza valores customizados (ex: Movimento, Cansaço, Carga) de armas, armaduras, projéteis, acessórios ou itens gerais/ETC. Para criação de novos equipamentos, siga estritamente o sistema Bruxo V2.0 (1★=-4 PA, 2★=-2 PA, 3★ Comum=0 PA base, 4★=+4 PA ... 9★ Mítico=+40 PA). Nunca envie texto como "Alcance 2" em campos numéricos.',
    parameters: {
      type: 'object',
      properties: {
        action: {
          type: 'string',
          enum: ['add', 'remove', 'equip', 'unequip', 'update_quantity', 'update_custom_values'],
          description: 'Ação a executar.',
        },
        category: {
          type: 'string',
          enum: ['weapon', 'armor', 'projectile', 'accessory', 'general'],
          description: 'Categoria do item.',
        },
        name: {
          type: 'string',
          description: 'Nome do item (ex: "Katana (7★ Obra-prima)").',
        },
        stars: {
          type: 'number',
          description: 'Qualidade numérica em estrelas (1 a 9; 3★ é o padrão comum com 0 PA).',
        },
        quantity: {
          type: 'number',
          description: 'Quantidade numérica do item.',
        },
        weight: {
          type: 'number',
          description: 'Peso narrativo numérico em gramas (ex: 1500 para 1,5 kg).',
        },
        mechanicalWeight: {
          type: 'string',
          enum: ['leve', 'medio', 'pesado'],
          description: 'Peso mecânico de regras: "leve", "medio" ou "pesado".',
        },
        description: {
          type: 'string',
          description: 'Descrição completa, notas de lore e extrato dos PA gastos/chassi.',
        },
        customValues: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string', description: 'Nome do valor/atributo (ex: Movimento, Cansaço, Carga).' },
              value: { type: 'string', description: 'Valor referente (ex: 12, 4/4, 60 kg).' },
            },
            required: ['name', 'value'],
          },
          description: 'Lista de atributos/valores customizados automatizados do item (ex: montaria com Movimento, Cansaço, Carga).',
        },
        slot: {
          type: 'string',
          description:
            'Slot principal de equipamento (main_hand, off_hand, head, shoulders, chest, wrist, hands, waist, legs, feet, neck, back, finger, trinket, etc_1, etc_2, etc_3, etc_4).',
        },
        slots: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Lista de múltiplos slots ocupados ao equipar (ex: ["legs", "feet"] para grevas, ["main_hand", "off_hand"] para arma de 2 mãos).',
        },
        magicalEffect: {
          type: 'string',
          description: 'Efeito mágico, encantamento rúnico ou propriedade sobrenatural do item (opcional).',
        },
        damage: {
          type: 'string',
          description: 'Fórmula de dano genérica se usar ataque único ou projétil (ex: "1d8+1", "1d6").',
        },
        ap: {
          type: 'number',
          description:
            'Custo numérico de AP do ataque (ex: 5 para leve, 6 para médio, 7 para pesado; mínimo 1).',
        },
        precision: {
          type: 'number',
          description: 'Bônus numérico de precisão da arma ou projétil (ex: 0, 1, 2).',
        },
        thrustDamage: {
          type: 'string',
          description: 'Fórmula de dano exclusiva do modo Estocada (ex: "1d6").',
        },
        thrustType: {
          type: 'string',
          enum: ['per', 'cor', 'esm'],
          description: 'Tipo de dano da Estocada ("per", "cor" ou "esm").',
        },
        thrustAp: {
          type: 'number',
          description: 'AP numérico da Estocada.',
        },
        thrustPrecision: {
          type: 'number',
          description: 'Precisão numérica da Estocada.',
        },
        swingDamage: {
          type: 'string',
          description: 'Fórmula de dano exclusiva do modo Balanço (ex: "1d8+1").',
        },
        swingType: {
          type: 'string',
          enum: ['per', 'cor', 'esm'],
          description: 'Tipo de dano do Balanço ("cor", "esm" ou "per").',
        },
        swingAp: {
          type: 'number',
          description: 'AP numérico do Balanço.',
        },
        swingPrecision: {
          type: 'number',
          description: 'Precisão numérica do Balanço.',
        },
        reach: {
          type: 'number',
          description:
            'Alcance estritamente numérico em unidades/metros (ex: 0 para adagas, 2 para espadas, 25 para arcos). NÃO envie texto como "Alcance 2".',
        },
        range: {
          type: 'number',
          description: 'Alias numérico opcional de alcance em metros/níveis.',
        },
        coverage: {
          type: 'number',
          description: 'Nível numérico de cobertura da armadura de 0 a 5 (ex: 2 acolchoada, 4 malha, 5 placas fechadas).',
        },
        resistance: {
          type: 'number',
          description: 'Resistência estrutural numérica do item/armadura.',
        },
        durability: {
          type: 'number',
          description: 'Durabilidade numérica máxima e atual da peça.',
        },
        fraction: {
          type: 'string',
          description: 'Fração padrão de absorção de dano da armadura (ex: "/5", "/4", "/3", "/2", "Sem Proteção").',
        },
        slashing: {
          type: 'string',
          description: 'Absorção cortante da armadura (ex: "/2", "/3", "/4", "/5").',
        },
        bludgeoning: {
          type: 'string',
          description: 'Absorção por esmagamento da armadura (ex: "/3", "/4", "/5").',
        },
        piercing: {
          type: 'string',
          description: 'Absorção perfurante da armadura (ex: "/2", "/4", "/5").',
        },
      },
      required: ['action', 'name'],
    },
  },

  // 16. FLUXO & PATRONO
  {
    name: 'manage_flow_patron',
    description: 'Ajusta nível, pontos de vida (HP 0-10), nome ou notas do Fluxo e do Patrono.',
    parameters: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          enum: ['fluxo', 'patrono'],
          description: '"fluxo" ou "patrono".',
        },
        action: {
          type: 'string',
          enum: ['set_hp', 'adjust_hp', 'set_level', 'adjust_level', 'update_info'],
          description: 'Ação a executar.',
        },
        value: {
          type: 'number',
          description: 'Valor numérico ou delta.',
        },
        name: {
          type: 'string',
          description: 'Nome da entidade invocada.',
        },
        notes: {
          type: 'string',
          description: 'Anotações sobre a entidade.',
        },
      },
      required: ['target', 'action'],
    },
  },

  // 17. ROLAGEM DE DADOS
  {
    name: 'roll_dice',
    description:
      'Rola uma expressão de dados de RPG (ex: "1d20+5", "2d10-2", "3d6+4") e calcula o resultado detalhado com somatório.',
    parameters: {
      type: 'object',
      properties: {
        formula: {
          type: 'string',
          description: 'Fórmula de dados (ex: "1d20+5", "2d10", "4d6+2").',
        },
        reason: {
          type: 'string',
          description: 'Motivo ou teste sendo realizado.',
        },
      },
      required: ['formula'],
    },
  },

  // 18. TESTE UNIVERSAL E INICIATIVA — RPG BRUXO (23/11/2026)
  {
    name: 'roll_skill_check',
    description:
      'Executa um Teste Universal oficial do RPG Bruxo (Versão consolidada 23/11/2026) ou Rolagem de Iniciativa lendo automaticamente Atributo e Perícia da ficha. No Teste Universal, rola-se a quantidade de d10 igual à Perícia (1 a 7), soma-se o Atributo (1 a 15) a CADA dado individualmente e compara-se com a Dificuldade (10 é apenas referência de calibração). Natural 10 explode sem limite; 1 natural nos dados-base cancela 1 sucesso (1 em dados explosivos não cancela). Vantagem/Desvantagem adicionam dados e descartam os menores/maiores. Em rollType="initiative", calcula floor((Agilidade+Expressão+Raciocínio)/3) + 2×sucessos(Prontidão d10 >= 7).',
    parameters: {
      type: 'object',
      properties: {
        rollType: {
          type: 'string',
          enum: ['universal', 'initiative'],
          description: '"universal" (padrão) para Perícia d10 + Atributo >= Dificuldade; "initiative" para calcular Iniciativa completa pela ficha.',
        },
        attribute: {
          type: 'string',
          description: 'Nome do atributo somado a cada dado (ex: "Destreza", "Força", "Inteligência", "Percepção", "Empatia"). Obrigatório para rollType="universal".',
        },
        skill: {
          type: 'string',
          description: 'Nome da perícia padrão ou customizada cujo valor define a quantidade de d10 (ex: "Armas Brancas", "Furtividade", "Ocultismo", "Pontaria"). Obrigatório para rollType="universal".',
        },
        difficulty: {
          type: 'number',
          description: 'Dificuldade definida pelo narrador para cada dado ajustado igualar ou superar (padrão de calibração: 10).',
        },
        advantageDice: {
          type: 'number',
          description: 'Quantidade de Vantagens (positivo: adiciona +N d10 e descarta os N menores) ou Desvantagens (negativo: adiciona +|N| d10 e descarta os |N| maiores).',
        },
        bonusDice: {
          type: 'number',
          description: 'Alias opcional para advantageDice (positivo = vantagem, negativo = desvantagem).',
        },
        weaponPrecision: {
          type: 'number',
          description: 'Precisão base da arma ou ataque (opcional, padrão 0).',
        },
        targetCoverage: {
          type: 'number',
          description: 'Cobertura do alvo (0 a 5) para verificar se Precisão Total >= Cobertura abre a guarda (opcional).',
        },
        reason: {
          type: 'string',
          description: 'Descrição curta da ação testada.',
        },
      },
      required: [],
    },
  },

  // 19. CONSULTAR REGRAS DO RPG BRUXO (VERSÃO CONSOLIDADA 23/11/2026)
  {
    name: 'consult_system_rules',
    description:
      'Consulta o compêndio oficial de regras do RPG Bruxo (Versão consolidada — 23/11/2026) e Forja V2.0, separando explicitamente Regras Definidas, Referências de Trabalho e Mecânicas Pendentes. Use sempre que o jogador perguntar sobre regras.',
    parameters: {
      type: 'object',
      properties: {
        topic: {
          type: 'string',
          enum: [
            'all',
            'teste_universal',
            'iniciativa_ap',
            'defesa',
            'acertos',
            'cobertura_precisao',
            'armaduras',
            'dano_ferimentos',
            'desgaste',
            'folego',
            'pendentes',
            'hp_dano',
            'mana_magia',
            'combate_ap',
            'peso',
            'economia',
            'forja_pa',
            'pericias_atributos',
          ],
          description: 'Tópico de regra a consultar.',
        },
      },
      required: ['topic'],
    },
  },

  // 20. ATIVAR CÉREBRO / MÓDULO ESPECIALIZADO
  {
    name: 'activate_brain_module',
    description:
      'Ativa sob demanda um módulo especializado de instruções e fórmulas da Aurora ("forja_itens", "forja_habilidades", "narrativa_cenas", "regras_combate", "regras_pendentes", "economia_riquezas") antes de executar tarefas complexas.',
    parameters: {
      type: 'object',
      properties: {
        module: {
          type: 'string',
          enum: [
            'forja_itens',
            'forja_habilidades',
            'narrativa_cenas',
            'regras_combate',
            'regras_pendentes',
            'economia_riquezas',
          ],
          description: 'Módulo de conhecimento especializado a carregar.',
        },
      },
      required: ['module'],
    },
  },

  // 21. COMPOSIÇÃO DE CENA, NPC OU CONCEITO DE PERSONAGEM (APENAS SOB PEDIDO)
  {
    name: 'compose_scene_or_character',
    description:
      'Estrutura uma cena, NPC ou conceito de personagem SOMENTE quando o usuário pedir explicitamente para criar/descrever um NPC, cena ou ficha. Nunca use para avançar turnos de campanha por conta própria.',
    parameters: {
      type: 'object',
      properties: {
        kind: {
          type: 'string',
          enum: ['scene', 'npc', 'character_concept'],
          description: 'Tipo de criação solicitada.',
        },
        title: {
          type: 'string',
          description: 'Título ou nome da cena, NPC ou personagem.',
        },
        summary: {
          type: 'string',
          description: 'Descrição estruturada com atmosfera, traços ou gancho solicitado.',
        },
        keyStats: {
          type: 'string',
          description: 'Atributos, perícias, equipamentos ou métricas sugeridas no Sistema Arcana (opcional).',
        },
        hooks: {
          type: 'string',
          description: 'Ganchos opcionais ou motivações (sem avançar turno narrativo automático).',
        },
      },
      required: ['kind', 'title', 'summary'],
    },
  },

  // 22. RESETAR / ZERAR FICHA LIMPA
  {
    name: 'reset_character_sheet',
    description: 'Zera e limpa todos os campos da ficha de personagem, retornando a um estado limpo inicial.',
    parameters: {
      type: 'object',
      properties: {
        confirm: {
          type: 'boolean',
          description: 'Confirmação obrigatória como true para zerar a ficha.',
        },
      },
      required: ['confirm'],
    },
  },

  // 23. SOLICITAR INICIATIVA NO BATTLE TRACKER (MESTRE)
  {
    name: 'request_battle_initiative',
    description:
      'Envia uma chamada em tempo real para todos os jogadores rolarem Iniciativa uma única vez no pop-up do Battle Tracker. Exclusivo para uso do Mestre (Game Master).',
    parameters: {
      type: 'object',
      properties: {
        note: {
          type: 'string',
          description: 'Mensagem ou contexto curto da cena (ex: "Emboscada na taverna").',
        },
      },
    },
  },
];
