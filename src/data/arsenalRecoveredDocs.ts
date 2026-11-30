/* Generated from the checked-in Arsenal V2 CSV and PA documentation. Do not treat proposals as canonical. */
export const RESTORED_SHEETS = [
  {
    "name": "Visao Geral",
    "rows": [
      {
        "line": 1,
        "cells": [
          "PROJETO BRUXO | ARSENAL V2"
        ]
      },
      {
        "line": 2,
        "cells": []
      },
      {
        "line": 3,
        "cells": [
          "Catálogo referencial 3★ + construção híbrida de equipamentos | 29.11.2026 | PROPOSTA AUDITÁVEL"
        ]
      },
      {
        "line": 4,
        "cells": []
      },
      {
        "line": 5,
        "cells": [
          "Indicador",
          "Valor",
          "",
          "COMO USAR ESTA BASE"
        ]
      },
      {
        "line": 6,
        "cells": [
          "Armas únicas",
          "162",
          "",
          "Consulta rápida",
          "CAC Resumo, Lançadores, Munições, Armaduras e Escudos."
        ]
      },
      {
        "line": 7,
        "cells": [
          "Armas corpo a corpo",
          "136",
          "",
          "Perfis calculados",
          "Perfis CAC calcula dano médio e dano/AP com Força editável em B9."
        ]
      },
      {
        "line": 8,
        "cells": [
          "Perfis Swing/Thrust",
          "272",
          "",
          "Proteção regional",
          "Mapa 15 Regiões e Proteção Regional descrevem onde cada peça atua."
        ]
      },
      {
        "line": 9,
        "cells": [
          "Força de referência (editável)",
          "3",
          "",
          "Construção",
          "Forja Exemplo simula alterações sobre uma espada comum 3★."
        ]
      },
      {
        "line": 10,
        "cells": [
          "Perfis de distância/arremesso",
          "47",
          "",
          "Desgaste",
          "Simulador aplica resistência, rompimento em multiplicador e penetração."
        ]
      },
      {
        "line": 11,
        "cells": [
          "Munições",
          "20",
          "",
          "Status",
          "Custos PA ainda não homologados ficam marcados PROPOSTA."
        ]
      },
      {
        "line": 12,
        "cells": [
          "Armaduras e peças",
          "27",
          "",
          "Treinamento",
          "Exótico = exige treinamento específico. Não significa maior PA."
        ]
      },
      {
        "line": 13,
        "cells": [
          "Escudos",
          "6",
          "",
          "Tecnologia",
          "Fantástico/tecnológico fica opcional, preservado fora do default mundano."
        ]
      },
      {
        "line": 14,
        "cells": []
      },
      {
        "line": 15,
        "cells": []
      },
      {
        "line": 16,
        "cells": [
          "CONVENÇÕES"
        ]
      },
      {
        "line": 17,
        "cells": [
          "Qualidade",
          "3★ comum; 0 PA do arquétipo. 2★ = -2; 1★ = -4."
        ]
      },
      {
        "line": 18,
        "cells": [
          "Tipo de dano",
          "Cortante, Perfurante e Esmagamento (NÃO são precisão ou penetração)."
        ]
      },
      {
        "line": 19,
        "cells": [
          "Precisão",
          "Encontra abertura real; não transforma material sólido em abertura."
        ]
      },
      {
        "line": 20,
        "cells": [
          "Penetração",
          "/2→/3→/4→/5→sem absorção; sem bônus ao dado quando zera."
        ]
      },
      {
        "line": 21,
        "cells": [
          "Rompimento",
          "Dano estrutural multiplicado; desgaste = múltiplos de Resistência."
        ]
      },
      {
        "line": 22,
        "cells": [
          "Projéteis",
          "Munição define dado/tipo e Penetração/Rompimento; lançador fornece propulsão."
        ]
      },
      {
        "line": 23,
        "cells": [
          "Regiões",
          "15: cabeça, peito, abdome/pelve, 3 por braço e 3 por perna."
        ]
      }
    ]
  },
  {
    "name": "Auditoria",
    "rows": [
      {
        "line": 1,
        "cells": [
          "Teste",
          "Cenário",
          "Resultado esperado",
          "Verificação"
        ]
      },
      {
        "line": 2,
        "cells": [
          "Espada base Swing",
          "1d6, 6 AP",
          "Âncora confirmada",
          "OK"
        ]
      },
      {
        "line": 3,
        "cells": [
          "Espada base Thrust",
          "1d4, 5 AP",
          "Âncora confirmada",
          "OK"
        ]
      },
      {
        "line": 4,
        "cells": [
          "Adaga Swing",
          "1d4, 5 AP",
          "Âncora confirmada",
          "OK"
        ]
      },
      {
        "line": 5,
        "cells": [
          "Adaga Thrust",
          "1d4, 4 AP, +2 Prec.",
          "Âncora confirmada",
          "OK"
        ]
      },
      {
        "line": 6,
        "cells": [
          "Adaga 6 acertos / elmo",
          "2+3=5 Precisão versus cobertura 5",
          "Pode atingir uma abertura real; chapa sólida permanece",
          "OK"
        ]
      },
      {
        "line": 7,
        "cells": [
          "Romp. 24, R15, ×1",
          "floor(24/15)",
          "1",
          "OK"
        ]
      },
      {
        "line": 8,
        "cells": [
          "Romp. 24, R15, ×1.25",
          "floor(30/15)",
          "2",
          "OK"
        ]
      },
      {
        "line": 9,
        "cells": [
          "Romp. 24, R15, ×1.5",
          "floor(36/15)",
          "2",
          "OK"
        ]
      },
      {
        "line": 10,
        "cells": [
          "Romp. 150, R15, ×1",
          "floor(150/15)",
          "10",
          "OK"
        ]
      },
      {
        "line": 11,
        "cells": [
          "Penetração /2 + 4",
          "4 degraus: /2→/3→/4→/5→sem",
          "Proteção 0 sem bônus de dado",
          "OK"
        ]
      },
      {
        "line": 12,
        "cells": [
          "Qualidade exótica",
          "Treino específico e 3★",
          "Exótica não é sinônimo de item mágico ou aprimorado",
          "OK"
        ]
      },
      {
        "line": 13,
        "cells": [
          "Ataque a uma abertura",
          "Não impacta a peça",
          "Sem desgaste daquela peça",
          "OK"
        ]
      }
    ]
  },
  {
    "name": "Forja Exemplo",
    "rows": [
      {
        "line": 1,
        "cells": [
          "FORJA — CUSTOMIZAÇÃO DE UMA ESPADA COMUM 3★"
        ]
      },
      {
        "line": 2,
        "cells": []
      },
      {
        "line": 3,
        "cells": []
      },
      {
        "line": 4,
        "cells": [
          "ARQUÉTIPO BASE",
          "VALOR",
          "",
          "ALTERAÇÃO (Swing)",
          "QUANTIDADE",
          "PA"
        ]
      },
      {
        "line": 5,
        "cells": [
          "Arma",
          "Espada longa",
          "",
          "Redução AP (0–3)",
          "0",
          "0"
        ]
      },
      {
        "line": 6,
        "cells": [
          "Dano Swing",
          "1d6",
          "",
          "Precisão adicional",
          "0",
          "0"
        ]
      },
      {
        "line": 7,
        "cells": [
          "AP Swing",
          "6",
          "",
          "Aumento de estágios do dado",
          "0",
          "0"
        ]
      },
      {
        "line": 8,
        "cells": [
          "Precisão Swing",
          "0",
          "",
          "Dano fixo adicional",
          "0",
          "0"
        ]
      },
      {
        "line": 9,
        "cells": [
          "Penetração Swing",
          "0",
          "",
          "Penetração adicional",
          "0",
          "0"
        ]
      },
      {
        "line": 10,
        "cells": [
          "Rompimento Swing ×",
          "1",
          "",
          "Multiplicador Rompimento",
          "1",
          "0"
        ]
      },
      {
        "line": 11,
        "cells": []
      },
      {
        "line": 12,
        "cells": [
          "",
          "",
          "",
          "Total PA",
          "",
          "0"
        ]
      },
      {
        "line": 13,
        "cells": [
          "",
          "",
          "",
          "Saldo 3★ sem contrapartidas",
          "",
          "0"
        ]
      },
      {
        "line": 14,
        "cells": [
          "RESULTADO EDITÁVEL",
          "VALOR"
        ]
      },
      {
        "line": 15,
        "cells": [
          "AP Swing",
          "6"
        ]
      },
      {
        "line": 16,
        "cells": [
          "Precisão",
          "0"
        ]
      },
      {
        "line": 17,
        "cells": [
          "Dado de dano",
          "1d6"
        ]
      },
      {
        "line": 18,
        "cells": [
          "Dano fixo",
          "0"
        ]
      },
      {
        "line": 19,
        "cells": [
          "Penetração",
          "0"
        ]
      },
      {
        "line": 20,
        "cells": [
          "Rompimento ×",
          "1"
        ]
      },
      {
        "line": 21,
        "cells": []
      },
      {
        "line": 22,
        "cells": []
      },
      {
        "line": 23,
        "cells": [
          "ATENÇÃO: valores de PA são parâmetros de oficina, não homologação final. O perfil Thrust não é alterado neste exemplo."
        ]
      }
    ]
  },
  {
    "name": "Simulador",
    "rows": [
      {
        "line": 1,
        "cells": [
          "SIMULADOR — PENETRAÇÃO E ROMPIMENTO"
        ]
      },
      {
        "line": 2,
        "cells": []
      },
      {
        "line": 3,
        "cells": []
      },
      {
        "line": 4,
        "cells": [
          "Dado de entrada",
          "Valor",
          "",
          "Parâmetro adicional",
          "Valor"
        ]
      },
      {
        "line": 5,
        "cells": [
          "Dano bruto",
          "24",
          "",
          "Acertou abertura real?",
          "Não"
        ]
      },
      {
        "line": 6,
        "cells": [
          "Resistência da peça",
          "15",
          "",
          "Considerações",
          "Sim ignora absorção neste ponto e não danifica a peça"
        ]
      },
      {
        "line": 7,
        "cells": [
          "Multiplicador Rompimento",
          "1.5",
          "",
          "Penetração",
          "/2→/3→/4→/5→sem; não há dado bônus"
        ]
      },
      {
        "line": 8,
        "cells": [
          "Divisor inicial da armadura (/N)",
          "2",
          "",
          "Impacto estrutural",
          "Somente contra a peça atingida"
        ]
      },
      {
        "line": 9,
        "cells": [
          "Penetração aplicada",
          "0",
          "",
          "Regra de igualdade",
          "Impacto = Resistência não causa perda"
        ]
      },
      {
        "line": 10,
        "cells": []
      },
      {
        "line": 11,
        "cells": []
      },
      {
        "line": 12,
        "cells": [
          "Cálculo",
          "Resultado"
        ]
      },
      {
        "line": 13,
        "cells": [
          "Impacto estrutural",
          "36"
        ]
      },
      {
        "line": 14,
        "cells": [
          "Divisor efetivo (0 = sem proteção)",
          "2"
        ]
      },
      {
        "line": 15,
        "cells": [
          "Absorção de dano",
          "12"
        ]
      },
      {
        "line": 16,
        "cells": [
          "Dano recebido no corpo",
          "12"
        ]
      },
      {
        "line": 17,
        "cells": [
          "Durabilidade perdida",
          "2"
        ]
      },
      {
        "line": 18,
        "cells": []
      },
      {
        "line": 19,
        "cells": []
      },
      {
        "line": 20,
        "cells": [
          "SEM LIMITE MÁXIMO DE DESGASTE. O MULTIPLICADOR DE ROMPIMENTO NÃO AUMENTA O DANO NO CORPO."
        ]
      }
    ]
  },
  {
    "name": "Fontes",
    "rows": [
      {
        "line": 1,
        "cells": [
          "Fonte",
          "Categoria",
          "Escopo",
          "Link"
        ]
      },
      {
        "line": 2,
        "cells": [
          "Tormenta20 Edição Jogo do Ano",
          "Referência primária",
          "Equipamentos, armas, vestuário e esotéricos",
          "https://jamboeditora.com.br/produto/tormenta20-edicao-jogo-do-ano/"
        ]
      },
      {
        "line": 3,
        "cells": [
          "Tormenta20 TSRD",
          "Referência secundária",
          "Armas e propriedades de edição histórica",
          "https://tsrd.fandom.com/pt-br/wiki/Armas"
        ]
      },
      {
        "line": 4,
        "cells": [
          "Forja TRPG",
          "Referência histórica",
          "Armas, materiais e aprimoramentos, não tabela de PA Bruxo",
          "https://trpg.orcnroll.com/forjadearmas/"
        ]
      },
      {
        "line": 5,
        "cells": [
          "D&D 5e SRD",
          "Referência primária",
          "Armas, armaduras e equipamentos",
          "https://5thsrd.org/adventuring/equipment/weapons/"
        ]
      },
      {
        "line": 6,
        "cells": [
          "D&D 5e Roll20",
          "Referência secundária",
          "Inventário e propriedades",
          "https://roll20.net/compendium/dnd5e/Weapons#content"
        ]
      },
      {
        "line": 7,
        "cells": [
          "Pathfinder 2e SRD",
          "Referência primária",
          "Arquétipos de armas e traços",
          "https://www.pf2.d20pfsrd.com/rules/equipment/"
        ]
      },
      {
        "line": 8,
        "cells": [
          "Paizo — Weapon Training",
          "Fonte de nomes e famílias",
          "Variedade de armas Pathfinder",
          "https://paizo.com/blog/weapon-training-mdash-and-so-many-weapons"
        ]
      },
      {
        "line": 9,
        "cells": [
          "Planilha do usuário",
          "Fonte privada de referência",
          "74 armas corpo a corpo, 21 distância, peças e tabelas originais",
          "itens_default_DnD_Tormenta.xlsx"
        ]
      },
      {
        "line": 10,
        "cells": [
          "Arsenal Bruxo V1",
          "Base anterior",
          "125 armas e listas de acessórios",
          "bruxo_arsenal_referencia_v1.xlsx"
        ]
      },
      {
        "line": 11,
        "cells": [
          "Compêndio Bruxo",
          "Documento histórico interno",
          "Regras mais antigas e divergências preservadas",
          "Compendio_Completo_Sistema_de_Combate.md"
        ]
      }
    ]
  },
  {
    "name": "Questões Abertas",
    "rows": [
      {
        "line": 1,
        "cells": [
          "Área",
          "Parâmetro",
          "Situação",
          "Próximo teste"
        ]
      },
      {
        "line": 2,
        "cells": [
          "Acertos",
          "Precisão→dano",
          "Proposta 1:1",
          "Simular +3 dano fixo versus +3 precisão, principalmente 6 acertos"
        ]
      },
      {
        "line": 3,
        "cells": [
          "Força",
          "Multiplicadores por perfil",
          "Proposta V2",
          "Testar ×1, ×1,5, ×2 com Força 3, 6, 9"
        ]
      },
      {
        "line": 4,
        "cells": [
          "PA",
          "Custos Rompimento / Penetração",
          "Proposta V2",
          "Testar sobre chapas, malha, escudos e objetos pequenos"
        ]
      },
      {
        "line": 5,
        "cells": [
          "Regiões",
          "Camadas secundárias",
          "Circunstancial",
          "Definir casos em que a roupa interna protege após romper placa"
        ]
      },
      {
        "line": 6,
        "cells": [
          "Defesa",
          "AP de bloqueio ativo",
          "Piso 2 provisório",
          "Confirmar custo por tipo e defesa consecutiva"
        ]
      },
      {
        "line": 7,
        "cells": [
          "Treinamento",
          "Armas exóticas",
          "Treino específico aprovado",
          "Definir desvantagem para usuário destreinado"
        ]
      },
      {
        "line": 8,
        "cells": [
          "Projéteis",
          "Dados e bônus de propulsão",
          "Proposta V2",
          "Testar arco curto/longos, bestas e arremessos em alvos 3★"
        ]
      }
    ]
  },
  {
    "name": "Forja do Zero",
    "rows": [
      {
        "line": 1,
        "cells": [
          "FORJA DO ZERO — FICHA DE CONSTRUÇÃO 3★"
        ]
      },
      {
        "line": 2,
        "cells": []
      },
      {
        "line": 3,
        "cells": [
          "Escolha geometria e uso; atribua perfis Swing e Thrust; depois contabilize somente melhorias fora do arquétipo comum."
        ]
      },
      {
        "line": 4,
        "cells": []
      },
      {
        "line": 5,
        "cells": [
          "Componente / conceito",
          "Definição editável"
        ]
      },
      {
        "line": 6,
        "cells": [
          "Nome do item",
          "Nova arma"
        ]
      },
      {
        "line": 7,
        "cells": [
          "Família / forma",
          "Espada"
        ]
      },
      {
        "line": 8,
        "cells": [
          "Geometria / construção",
          "Lâmina longa, gume duplo"
        ]
      },
      {
        "line": 9,
        "cells": [
          "Mãos usuais",
          "1 mão / 2 mãos"
        ]
      },
      {
        "line": 10,
        "cells": [
          "Treinamento",
          "Comum"
        ]
      },
      {
        "line": 11,
        "cells": [
          "Material principal",
          "Ferro ou aço comum"
        ]
      },
      {
        "line": 12,
        "cells": [
          "Peso (kg)",
          "1.3"
        ]
      },
      {
        "line": 13,
        "cells": [
          "Traços inerentes",
          "Adaptável; gume duplo"
        ]
      },
      {
        "line": 14,
        "cells": []
      },
      {
        "line": 15,
        "cells": []
      },
      {
        "line": 16,
        "cells": [
          "Perfil",
          "Dado",
          "Tipo",
          "AP",
          "Precisão",
          "Força ×",
          "Alcance m",
          "Penetração",
          "Rompimento ×",
          "Notas"
        ]
      },
      {
        "line": 17,
        "cells": [
          "Swing",
          "1d6",
          "Cortante",
          "6",
          "0",
          "1",
          "1",
          "0",
          "1",
          "Referência preenchida, substitua"
        ]
      },
      {
        "line": 18,
        "cells": [
          "Thrust",
          "1d4",
          "Perfurante",
          "5",
          "1",
          "1",
          "1",
          "0",
          "1",
          "Referência preenchida, substitua"
        ]
      },
      {
        "line": 19,
        "cells": []
      },
      {
        "line": 20,
        "cells": []
      },
      {
        "line": 21,
        "cells": [
          "Modificação pós-arquétipo",
          "Crédito PA",
          "Custo PA",
          "Saldo líquido",
          "",
          "VERIFICAÇÃO",
          "Resultado"
        ]
      },
      {
        "line": 22,
        "cells": [
          "Mudar empunhadura",
          "0",
          "0",
          "0",
          "",
          "Perfil Swing",
          "PREENCHIDO"
        ]
      },
      {
        "line": 23,
        "cells": [
          "Alterar geometria",
          "0",
          "0",
          "0",
          "",
          "Perfil Thrust",
          "PREENCHIDO"
        ]
      },
      {
        "line": 24,
        "cells": [
          "Aumento do dado",
          "0",
          "0",
          "0",
          "",
          "PA de melhorias",
          "0"
        ]
      },
      {
        "line": 25,
        "cells": [
          "Aumento precisão",
          "0",
          "0",
          "0"
        ]
      },
      {
        "line": 26,
        "cells": [
          "Redução AP",
          "0",
          "0",
          "0"
        ]
      },
      {
        "line": 27,
        "cells": [
          "Penetração especial",
          "0",
          "0",
          "0"
        ]
      },
      {
        "line": 28,
        "cells": [
          "Rompimento superior",
          "0",
          "0",
          "0"
        ]
      },
      {
        "line": 29,
        "cells": [
          "Traço adicional",
          "0",
          "0",
          "0"
        ]
      },
      {
        "line": 30,
        "cells": [
          "Restrição mensurável",
          "0",
          "0",
          "0"
        ]
      },
      {
        "line": 31,
        "cells": [
          "Outra melhoria",
          "0",
          "0",
          "0"
        ]
      },
      {
        "line": 32,
        "cells": []
      },
      {
        "line": 33,
        "cells": [
          "SALDO TOTAL",
          "",
          "",
          "0"
        ]
      },
      {
        "line": 34,
        "cells": []
      },
      {
        "line": 35,
        "cells": []
      },
      {
        "line": 36,
        "cells": [
          "A PRÓPRIA GEOMETRIA NÃO GERA PA GRATUITO. AVALIE A COERÊNCIA DO 3★ EM COMPARAÇÃO AOS ARQUÉTIPOS DE REFERÊNCIA."
        ]
      }
    ]
  }
];
export const PA_SOURCE: unknown = {
  "schema": "bruxo.equipment-builder.v2.0",
  "idioma": "pt-BR",
  "status": "proposta_de_precificacao_para_simulacao",
  "principios": [
    "Qualidade (estrelas) != categoria estrutural != preco em moeda != raridade != origem magica.",
    "Todo arquetipo novo possui um perfil 3 estrelas proprio, com 0 PA; nunca derive automaticamente todas as armas da espada.",
    "Pontos de aprimoramento (PA) cobram mudancas MECANICAS relativas ao arquetipo 3 estrelas; variacoes meramente esteticas nao custam PA.",
    "Cada modo de ataque tem dano, tipo, Precisao, AP e instante de impacto proprios; modos nao existentes nao devem ser inventados como obrigatorios.",
    "Um efeito que nao tem resolucao mecanica definida nao recebe preco fechado sem indicar provisionalidade.",
    "Velocidade determina iniciativa e reacoes, nao reduz AP de ataques; defesa exige AP e nao pode ser iniciada durante ataque em andamento.",
    "Somente efeitos reais podem devolver PA, com limites de compensacao; categorias estruturais nao sao fragilidades automaticamente reembolsaveis."
  ],
  "fonte_precedencia": [
    "decisoes_explicitas_mais_recentes_usuario",
    "decisoes_confirmadas_anteriores_compativeis",
    "documentos_antigos_apenas_como_referencia",
    "propostas_de_custo_versao_atual"
  ],
  "qualidade_estrelas": {
    "status": "PA_por_estrela_propostos_nao_confirmados",
    "orçamento_pa": {
      "1": -4,
      "2": -2,
      "3": 0,
      "4": 4,
      "5": 9,
      "6": 15,
      "7": 22,
      "8": 30,
      "9": 40
    },
    "rotulos": {
      "1": "lixo_sucata",
      "2": "ruim_precario",
      "3": "comum",
      "4": "bom",
      "5": "superior",
      "6": "excelente",
      "7": "obra_prima",
      "8": "lendario",
      "9": "mitico"
    },
    "ponto_zero": "3 estrelas, item comum",
    "regra_orcamento": "soma dos custos positivos e creditos negativos <= orcamento da qualidade; 1 e 2 estrelas devem resultar em saldo negativo compativel; 3 estrelas eh perfil-base 0 PA",
    "limite_creditos_defeitos_acima_3_estrelas": "min(50% da soma dos custos positivos, 50% do orcamento de estrelas)",
    "limite_reducoes_ap_propostas_por_perfil_comum": 3,
    "ap_minimo_absoluto": 1,
    "limites_criticos": "Nao comprar bonus repetidos ilimitados, nao repetir mesmo defeito, nao combinar efeitos mutuamente exclusivos; excecoes extraordinarias exigem Extra descrito."
  },
  "mecanicas_confirmadas": {
    "tempo": {
      "tipo": "linha_continua_sem_turnos",
      "ap_minimo": 1,
      "segundos_por_ap": "aprox_0_5_a_1_5_narrativo",
      "velocidade": "Agilidade + Expressao + Raciocinio",
      "iniciativa": "floor(velocidade/3) + 2*sucessos_prontidao",
      "prontidao_dados": "pericia_d10",
      "prontidao_sucesso_dado": ">=7",
      "velocidade_reduz_ap": false,
      "simultaneidade": "acoes simultaneas resolvidas simultaneamente",
      "impacto_e_recuperacao": "partes do custo total, valores por perfil pendentes"
    },
    "ataque": {
      "fases": [
        "inicio",
        "arco",
        "impacto",
        "respiro"
      ],
      "modo_comum_swing": "tende a mais dano e AP, menos Precisao",
      "modo_comum_thrust": "tende a menos dano e AP, mais Precisao",
      "nao_pode_abandonar_para_defender": true,
      "interrupcao_por_dano_peso": "existe, formula ainda indefinida"
    },
    "defesa": {
      "tipo": "teste_oposto",
      "cancelamento": "1 sucesso defensivo cancela 1 sucesso ofensivo",
      "esquiva_ap_minimo": 2,
      "bloqueio_ap_minimo": 2,
      "defesas_consecutivas_adicional_por_defesa": 1,
      "ataque_em_andamento_impede_defesa": true,
      "reinicio_penalidade": "nao_definido"
    },
    "precisao_cobertura": {
      "formula": "Precisao_total = Precisao_do_perfil + bonus_de_acertos + modificadores_validos",
      "bonus_acertos_1_a_6": {
        "1": 0,
        "2": 0,
        "3": 0,
        "4": 1,
        "5": 2,
        "6": 3
      },
      "bonus_acertos_7_mais": "3 + (acertos - 6), progressao de referencia para teste",
      "limiar_abertura": "Precisao_total >= Cobertura da localizacao atingida; igualdade conta",
      "cobertura_escala_sugerida": {
        "min": 0,
        "max": 5
      },
      "placas_fechadas": {
        "cobertura": 5,
        "status": "referencia_consolidada_para_ponto_fechado_com_fenda_muito_pequena"
      },
      "adaga_thrust": {
        "precisao_perfil": 2,
        "acertos_necessarios": 6,
        "bonus_acertos": 3,
        "precisao_total": 5,
        "abertura": "viseira/fenda de placas fechadas",
        "resultado": "atinge falha compativel com localizacao; o material nao protege naquela abertura"
      },
      "excedente_sobre_cobertura": "Se ainda incidir em material protegido, cada ponto excedente pode degradar temporariamente /2 -> /3 -> /4 -> /5 -> 0 conforme documento anterior; regra sujeita a revisao da ordem de resolucao",
      "penetracao": "Extra opcional, nao atributo universal"
    },
    "protecao_armadura": {
      "formato": "/N",
      "absorcao": "floor(dano_bruto/N)",
      "dano_recebido": "dano_bruto - absorcao",
      "melhor": "/2",
      "pior": "/5",
      "protecao_zero": "nenhuma absorcao; abertura real igualmente ignora a materia daquela peca",
      "localizacao": "calcular Cobertura e protecao da regiao atingida, nunca uma Cobertura global nao aplicavel"
    },
    "desgaste_escudo": {
      "condicao": "dano do impacto > resistencia do escudo",
      "durabilidade_perdida_por_ataque": 1,
      "se_bloqueio_bem_sucedido": "dano ao corpo evitado"
    }
  },
  "modelo_universal": {
    "familias": [
      "arma_corpo_a_corpo",
      "arma_distancia",
      "arma_arremesso",
      "armadura",
      "escudo",
      "acessorio",
      "ferramenta",
      "municao",
      "consumivel",
      "foco_magico",
      "artefato",
      "equipamento_montaria",
      "arma_cerco",
      "objeto_utilitario"
    ],
    "identidade_item_campos": [
      "id",
      "nome",
      "familia",
      "subtipo",
      "estrelas",
      "pa_disponivel",
      "forma_geometrica",
      "materiais",
      "comprimento_cm",
      "massa_g",
      "categoria_peso_mecanico",
      "empunhadura",
      "ocupacao_maos",
      "slots_ocupados",
      "zonas_cobertas",
      "alcance",
      "perfis_acao",
      "protecoes_por_tipo",
      "cobertura_por_regiao",
      "resistencia",
      "durabilidade",
      "extras",
      "requisitos",
      "restricoes",
      "custo_pontos",
      "custo_monetario",
      "status_campos"
    ],
    "distinguir": [
      "formato_da_arma",
      "empunhadura",
      "massa_fisica",
      "peso_mecanico",
      "alcance",
      "modo_de_ataque",
      "material",
      "qualidade",
      "poder_magico"
    ],
    "tipos_dano": [
      "cortante",
      "perfurante",
      "esmagamento",
      "agravado",
      "elemental_especificado"
    ],
    "tipos_acao": [
      "swing",
      "thrust",
      "disparo",
      "arremesso",
      "golpe_escudo",
      "cabo",
      "gancho",
      "apara",
      "bloqueio",
      "ativacao",
      "recarga",
      "preparacao"
    ],
    "slots_acessorios_propostos": [
      "cabeca",
      "pescoco",
      "ombros",
      "manto",
      "torso",
      "cintura",
      "bracos",
      "punhos",
      "maos",
      "anel_esquerdo",
      "anel_direito",
      "pernas",
      "pes",
      "amuleto",
      "implemento",
      "bolsa",
      "sem_slot"
    ],
    "ocupacao_maos": "A exigencia de 2 maos nao eh por si so +PA ou -PA; avalie junto aos beneficios reais de empunhadura e a base do arquetipo.",
    "peso_mecanico": "Massa fisica != categoria de peso mecanico; multiplicadores antigos x1/x1.5/x2 existem como referencia, mas nao sao automaticamente oficiais na V1 atual.",
    "dados_dano_permitidos_base": [
      "1d4",
      "1d6",
      "1d8",
      "1d10",
      "1d12"
    ],
    "dados_compostos": "2d4, 2d6, 2d8 etc requerem custeio por media, dispersao e efeitos nos limiares, nao +1 estagio cego"
  },
  "tabela_pa_proposta": {
    "convencao": "valores positivos sao custos; creditos negativos sao rebates por desvantagem efetiva",
    "arma_acao": {
      "ap_menos_1_por_perfil": {
        "custos_marginais": [
          4,
          5,
          6
        ],
        "custos_acumulados": [
          4,
          9,
          15
        ],
        "max_niveis_regulares": 3,
        "min_ap_final": 1,
        "nota": "reduz cadencia real, nao reduzir por Velocidade"
      },
      "ap_mais_1_por_perfil": {
        "creditos_marginais": [
          -2,
          -1
        ],
        "max_niveis": 2
      },
      "precisao_mais_1_por_perfil": {
        "custos_marginais": [
          3,
          4,
          5
        ],
        "max_niveis_regulares": 3
      },
      "precisao_menos_1_por_perfil": {
        "creditos_marginais": [
          -2,
          -1
        ],
        "max_niveis": 2
      },
      "dado_mais_1_estagio_por_perfil": {
        "custos_marginais": [
          3,
          4,
          5
        ],
        "ordem": [
          "1d4",
          "1d6",
          "1d8",
          "1d10",
          "1d12"
        ],
        "max_niveis_regulares": 3
      },
      "dado_menos_1_estagio_por_perfil": {
        "creditos_marginais": [
          -2,
          -1
        ],
        "ordem": [
          "1d12",
          "1d10",
          "1d8",
          "1d6",
          "1d4"
        ],
        "max_niveis": 2
      },
      "dano_fixo_mais_1_por_perfil": {
        "custos_marginais": [
          2,
          3,
          4
        ],
        "max_niveis_regulares": 3
      },
      "dano_fixo_menos_1_por_perfil": {
        "creditos_marginais": [
          -1
        ],
        "max_niveis": 1,
        "sem_dano_negativo": true
      },
      "impacto_1_ap_mais_cedo_mesmo_ap_total": {
        "custo": 4,
        "max_niveis": 1,
        "status": "PROVISORIO_demanda_fases_e_regras_de_interrupcao"
      },
      "tipo_de_dano_secundario_na_mesma_acao": {
        "custo": 3,
        "exige_justificativa_fisica": true
      },
      "novo_perfil_de_ataque": {
        "custo": null,
        "status": "avaliar_perfil_inteiro_e_versatilidade_nao_dar_de_graca"
      }
    },
    "arma_geral": {
      "alcance_mais_1": {
        "custos_marginais": [
          2,
          3
        ],
        "max_niveis_regulares": 2,
        "exige_formato_compativel": true
      },
      "alcance_menos_1": {
        "creditos_marginais": [
          -1
        ],
        "max_niveis": 1,
        "somente_se_limitar_uso_real": true
      },
      "resistencia_mais_1": {
        "custo_por_ponto": 1
      },
      "resistencia_menos_1": {
        "credito_por_ponto": -1,
        "max_niveis": 2
      },
      "durabilidade_mais_2": {
        "custo": 1
      },
      "durabilidade_menos_2": {
        "credito": -1,
        "max_niveis": 2
      },
      "apara_ou_bloqueio_menos_1_ap": {
        "custos_marginais": [
          3,
          5
        ],
        "min_ap": 2
      },
      "apara_ou_bloqueio_mais_1_ap": {
        "creditos_marginais": [
          -2
        ],
        "max_niveis": 1
      },
      "peso_em_gramas": {
        "custo": null,
        "regra": "nao atribuir PA ao numero em gramas sem efeito de jogo"
      },
      "aumento_impacto_interrupcao": {
        "custo": null,
        "status": "formula_interrupcao_ainda_indefinida"
      },
      "multiplicador_forca": {
        "custo": null,
        "status": "precisa_validar_regras_atuais_de_empunhadura_e_forca"
      },
      "empunhadura_1_ou_2_maos": {
        "custo": null,
        "status": "troca_estrutural_do_arquetipo_nao_bonus_automatico"
      }
    },
    "armadura": {
      "cobertura_mais_1_por_regiao": {
        "custos_marginais": [
          3,
          5
        ],
        "max_cobertura": 5
      },
      "cobertura_menos_1_por_regiao": {
        "credito_por_ponto": -2,
        "max_niveis": 1,
        "nao_se_repetir_por_membros_irrelevantes": true
      },
      "melhoria_protecao_por_tipo_e_regiao": {
        "transicoes": {
          "5_para_4": 2,
          "4_para_3": 3,
          "3_para_2": 5
        },
        "sentido": "denominador /N menor = protecao maior",
        "min_normal": 2
      },
      "piora_protecao_por_tipo_e_regiao": {
        "transicoes": {
          "2_para_3": -3,
          "3_para_4": -2,
          "4_para_5": -1
        },
        "nao_aplicar_se_regiao_ja_exposta": true
      },
      "aumentar_area_protegida": {
        "custo": null,
        "status": "custo_depende_da_regiao_e_do_ganho_de_cobertura"
      },
      "resistencia_mais_1": {
        "custo": 1
      },
      "durabilidade_mais_2": {
        "custo": 1
      },
      "penalidade_esquiva_mais_1_ap": {
        "credito": -3,
        "max_niveis": 1,
        "exige_uso_efetivo": true
      },
      "reduzir_penalidade_esquiva_1_ap": {
        "custo": 4,
        "so_se_existir_penalidade_previa": true
      },
      "reducao_custo_de_folego": {
        "custo": null,
        "status": "formula_atual_de_fadiga_nao_consolidada"
      },
      "camadas_sobrepostas": {
        "custo": null,
        "status": "formula_de_empilhamento_nao_consolidada"
      }
    },
    "escudo": {
      "bloqueio_menos_1_ap": {
        "custos_marginais": [
          4,
          6
        ],
        "min_ap": 2,
        "nao_gratuito": true
      },
      "bloqueio_mais_1_ap": {
        "credito_por_nivel": -2,
        "max_niveis": 2
      },
      "resistencia_mais_1": {
        "custo": 1
      },
      "durabilidade_mais_2": {
        "custo": 1
      },
      "cobertura_passiva_mais_1": {
        "custo": null,
        "status": "requer_regra_de_cobertura_passiva_do_escudo"
      },
      "golpe_com_escudo": {
        "custo": null,
        "status": "precisa_perfil_de_ataque_separado"
      }
    },
    "acessorio_ferramenta_artefato": {
      "bonus_mais_1_precisao_em_1_acao_condicional": {
        "custo": 3,
        "requer_gatilho_especifico": true
      },
      "bonus_mais_1_precisao_em_todos_ataques": {
        "custo": 8,
        "max_niveis": 1
      },
      "bonus_mais_1_dado_em_1_pericia_em_condicao": {
        "custo": 10,
        "max_niveis": 1,
        "status": "PRECO_EXPERIMENTAL_afeta_explosoes_e_6_7_acertos"
      },
      "bonus_mais_1_dado_em_1_pericia_sem_condicao": {
        "custo": 18,
        "max_niveis": 1,
        "status": "PRECO_EXPERIMENTAL"
      },
      "bonus_mais_1_atributo": {
        "custo": 20,
        "max_niveis": 1,
        "status": "PRECO_EXPERIMENTAL_altera_todos_os_dados_do_teste"
      },
      "propriedade_utilitaria_pontual": {
        "custo_sugerido_min": 1,
        "custo_sugerido_max": 4,
        "exige_efeito_mecanico": true
      },
      "resistencia_elemental_condicional": {
        "custo": null,
        "status": "depende_tipo_de_dano_mecanica_e_frequencia"
      },
      "teleporte_invisibilidade_regeneracao_controle_mental": {
        "custo": null,
        "status": "NAO_PRECIFICAR_automaticamente_sem_subsistema_magico"
      },
      "indestrutibilidade_fisica": {
        "custo": 24,
        "qualidade_minima_sugerida": 8,
        "nao_acumula_com": "nao_sofre_desgaste_convencional",
        "nota": "somente integridade do objeto; nao protege o portador nem impede destruicao sobrenatural especifica"
      },
      "nao_sofre_desgaste_convencional": {
        "custo": 8,
        "nao_impede_destruicao_por_impacto_extremo": true
      },
      "recarga_limitada_ou_uso_unico": {
        "multiplicador_pa": null,
        "status": "calibrar_por_oportunidade_de_uso_e_duracao"
      }
    }
  },
  "modelos_3_estrelas": {
    "status": "armas_espada_adaga_mais_consolidadas; demais_exemplos_propostos_para_gerador",
    "espada_comum": {
      "familia": "arma_corpo_a_corpo",
      "subtipo": "espada_reta",
      "qualidade": 3,
      "alcance_proposto": 2,
      "perfis": {
        "swing": {
          "dado": "1d6",
          "tipo": "cortante",
          "ap": 6,
          "precisao_proposta": 0
        },
        "thrust": {
          "dado": null,
          "regra_dano": "menor que 1d6; 1d4 eh candidato, nao oficial",
          "tipo": "perfurante",
          "ap": 5,
          "precisao_proposta": 1
        }
      }
    },
    "adaga_comum": {
      "familia": "arma_corpo_a_corpo",
      "subtipo": "adaga",
      "qualidade": 3,
      "alcance_proposto": 0,
      "perfis": {
        "swing": {
          "dado": "1d4",
          "tipo": "cortante",
          "ap": 5,
          "precisao_proposta": 1
        },
        "thrust": {
          "dado": "1d4",
          "tipo": "perfurante",
          "ap": 4,
          "precisao": 2
        }
      }
    },
    "katana_comum_proposta": {
      "familia": "arma_corpo_a_corpo",
      "subtipo": "espada_curva_um_gume",
      "qualidade": 3,
      "uso_primario": "duas_maos",
      "uso_alternativo": "uma_mao_com_restricoes_pendentes",
      "massa": "leve_a_media_fisica_sem_bonus_automatico",
      "alcance_proposto": 2,
      "perfis_propostos": {
        "swing": {
          "dado": "1d6",
          "tipo": "cortante",
          "ap": 6,
          "precisao": 0
        },
        "thrust": {
          "dado": "1d4",
          "tipo": "perfurante",
          "ap": 5,
          "precisao": 1
        }
      },
      "nota": "E um arquetipo de espada e nao uma espada generica com upgrade gratuito de dano; eventuais vantagens de duas maos devem ser compensadas ou precificadas depois da formula de Forca."
    },
    "armadura_acolchoada_proposta": {
      "familia": "armadura",
      "qualidade": 3,
      "protecoes_propostas": {
        "cortante": 3,
        "perfurante": 4,
        "esmagamento": 3
      },
      "cobertura_por_regiao": "proposta 2 nas regioes cobertas",
      "regioes": "precisa_definir_modelo_roupa",
      "penalidade_esquiva_ap": 0
    },
    "armadura_malha_proposta": {
      "familia": "armadura",
      "qualidade": 3,
      "protecoes_propostas": {
        "cortante": 2,
        "perfurante": 4,
        "esmagamento": 5
      },
      "cobertura_por_regiao": "proposta 4 nas regioes cobertas",
      "regioes": "precisa_definir_modelo_malha",
      "penalidade_esquiva_ap": 0
    },
    "placas_fechadas_proposta": {
      "familia": "armadura",
      "qualidade": 3,
      "protecoes_propostas": {
        "cortante": 2,
        "perfurante": 2,
        "esmagamento": 3
      },
      "cobertura_5_confirmada_para": "aberturas_minimas_de_regiao_fechada_elmo_viseira",
      "cobertura_outras_regioes": "definir_por_peca_e_juntas",
      "penalidade_esquiva_ap": "proposta +1",
      "regra_comprovacao": "adaga Thrust +2 base +3 por 6 acertos = 5"
    },
    "escudo_pequeno_proposta": {
      "familia": "escudo",
      "qualidade": 3,
      "bloqueio_ap": 2,
      "resistencia_proposta": 7,
      "durabilidade_proposta": 6,
      "ocupacao_maos": 1
    },
    "escudo_medio_proposta": {
      "familia": "escudo",
      "qualidade": 3,
      "bloqueio_ap": 3,
      "resistencia_proposta": 10,
      "durabilidade_proposta": 8,
      "ocupacao_maos": 1
    },
    "escudo_grande_proposta": {
      "familia": "escudo",
      "qualidade": 3,
      "bloqueio_ap": 4,
      "resistencia_proposta": 14,
      "durabilidade_proposta": 10,
      "ocupacao_maos": 1
    },
    "anel_comum": {
      "familia": "acessorio",
      "qualidade": 3,
      "slots": [
        "anel_esquerdo",
        "anel_direito"
      ],
      "perfis": {},
      "bonus": [],
      "pa": 0
    },
    "arco_comum": {
      "familia": "arma_distancia",
      "qualidade": 3,
      "perfis": {
        "disparo": {
          "dado": null,
          "ap": null,
          "precisao": null
        },
        "recarga": {
          "ap": null
        }
      },
      "status": "pendente_ancoras_de_dano_tempo_alcance_para_arquearia"
    }
  },
  "fabricacao_arquetipos": {
    "workflow": [
      "1 interpretar pedido e escolher familia, subtipo, geometria, material, tamanho, maos e contexto de uso",
      "2 buscar arquetipo 3 estrelas mais proximo; se nao existir criar ficha-base PROPOSTA com contrapartidas e sem custo de PA",
      "3 definir perfis de acoes existentes para o item: nao impor swing/thrust a arco, anel ou ferramenta",
      "4 estabelecer zonas de cobertura, protecoes ou atributos utilitarios quando a familia exigir",
      "5 confirmar referencias mecanicas: tipo de dano, precisao e cobertura, AP e bloqueio, resistencia e durabilidade",
      "6 aplicar qualidade (estrelas) para obter PA disponivel",
      "7 comprar melhorias conforme custos marginais e limites; desvantagens somente quando reais e com credito limitado",
      "8 verificar requisitos de empunhadura, slots, massa e efeitos narrativos; nada de bonuses gratuitos por nome exotico",
      "9 verificar consistencia com armadura fechada: adaga Thrust +2 e 6 acertos = Precisao 5 versus Cobertura 5",
      "10 calcular saldo e entregar item, base 3 estrelas, diferencial, historico de custos e pendencias"
    ],
    "regra_nao_aprovado": "Se algum atributo essencial estiver indefinido, gerar estimativa marcada proposta e nao declarar que eh oficial.",
    "esquema_saida_item": {
      "nome": "string",
      "familia": "enum",
      "subtipo": "string",
      "estrelas": "1..9",
      "origem_base_3_estrelas": "id_or_description",
      "status": "confirmado|proposto|incompleto",
      "caracteristicas": {
        "maos": "1|2|versatil|0",
        "peso_fisico_g": "number|null",
        "peso_mecanico": "leve|medio|pesado|null",
        "alcance": "number|null",
        "zonas_cobertas": "array",
        "materiais": "array"
      },
      "perfis_acao": {
        "swing|thrust|disparo|bloqueio|...": {
          "dado": "string|null",
          "tipo_dano": "string|null",
          "precisao": "int|null",
          "ap_total": "int|null",
          "ap_ate_impacto": "int|null",
          "ap_recuperacao": "int|null"
        }
      },
      "protecao": {
        "cortante": "N|null",
        "perfurante": "N|null",
        "esmagamento": "N|null",
        "cobertura_por_regiao": "object"
      },
      "integridade": {
        "resistencia": "number|null",
        "durabilidade": "number|null",
        "indestrutivel": "bool"
      },
      "extras": "array",
      "modificacoes_pa": [
        {
          "regra": "id",
          "alvo": "perfil|item|regiao|slot",
          "niveis": "int",
          "custo_pa": "int"
        }
      ],
      "pa_disponivel": "int",
      "pa_gasto_liquido": "int",
      "pa_restante": "int",
      "pendencias": "array"
    }
  },
  "pendencias_prioritarias": [
    "Dano exato de Thrust da espada comum: inferior ao Swing 1d6 mas nao aprovado.",
    "Precisao oficial Swing adaga, Swing/Thrust espada e demais arquetipos, exceto Thrust da adaga +2.",
    "Divisores de protecao e Cobertura por zona de cada tipo de armadura comum; somente Cobertura 5 da fenda fechada esta ancorada.",
    "Resistencia e Durabilidade-base por material e categoria, incluindo definicao de desgaste de armas e armaduras.",
    "Momento do Impacto e Respiro por modo de ataque; AP de bloqueio por item.",
    "Formula de interrupcao por dano e massa e pesos de empunhadura sobre Forca.",
    "Empilhamento de camadas de armadura, custo de fadiga e regra de posicionamento do escudo.",
    "Custos de extras magicos, afinidade, raridade e precificacao em moeda: separar do PA.",
    "Validacao por simulacao de todos os custos e orcamentos de estrelas.",
    "Definir se o numero de acertos da escala ofensiva considera os sucessos antes ou depois de cancelamentos pela defesa oposta."
  ],
  "exemplos_de_construcao": {
    "katana_7_estrelas_proposta": {
      "base": "katana_comum_proposta",
      "estrelas": 7,
      "pa_disponivel": 22,
      "mudancas": [
        {
          "alvo": "swing",
          "modificacao": "dado_mais_1_estagio",
          "de": "1d6",
          "para": "1d8",
          "pa": 3
        },
        {
          "alvo": "swing",
          "modificacao": "precisao_mais_1",
          "de": 0,
          "para": 1,
          "pa": 3
        },
        {
          "alvo": "swing",
          "modificacao": "ap_menos_1",
          "de": 6,
          "para": 5,
          "pa": 4
        },
        {
          "alvo": "thrust",
          "modificacao": "precisao_mais_1",
          "de": 1,
          "para": 2,
          "pa": 3
        },
        {
          "alvo": "thrust",
          "modificacao": "ap_menos_1",
          "de": 5,
          "para": 4,
          "pa": 4
        },
        {
          "alvo": "item",
          "modificacao": "resistencia_mais_3",
          "pa": 3
        },
        {
          "alvo": "item",
          "modificacao": "durabilidade_mais_4",
          "pa": 2
        }
      ],
      "pa_gasto_liquido": 22,
      "pa_restante": 0,
      "status": "ilustrativo: perfil-base de katana nao foi homologado; incrementos de Resistencia e Durabilidade dependem de valores-base"
    },
    "escudo_medio_5_estrelas_proposta": {
      "base": "escudo_medio_proposta",
      "estrelas": 5,
      "pa_disponivel": 9,
      "mudancas": [
        {
          "alvo": "bloqueio",
          "modificacao": "ap_menos_1",
          "de": 3,
          "para": 2,
          "pa": 4
        },
        {
          "alvo": "item",
          "modificacao": "resistencia_mais_3",
          "de": 10,
          "para": 13,
          "pa": 3
        },
        {
          "alvo": "item",
          "modificacao": "durabilidade_mais_4",
          "de": 8,
          "para": 12,
          "pa": 2
        }
      ],
      "pa_gasto_liquido": 9,
      "pa_restante": 0,
      "status": "proposto"
    },
    "armadura_malha_5_estrelas_proposta": {
      "base": "armadura_malha_proposta",
      "estrelas": 5,
      "pa_disponivel": 9,
      "mudancas": [
        {
          "alvo": "cobertura_torso",
          "modificacao": "mais_1",
          "de": 4,
          "para": 5,
          "pa": 3
        },
        {
          "alvo": "protecao_perfurante_torso",
          "modificacao": "/4_para_/3",
          "pa": 3
        },
        {
          "alvo": "item",
          "modificacao": "resistencia_mais_3",
          "pa": 3
        }
      ],
      "pa_gasto_liquido": 9,
      "pa_restante": 0,
      "status": "proposto; protecoes e cobertura originais nao homologadas"
    }
  }
};
export const PA_MANUAL = "# 📜 Diretrizes para Geração de Equipamentos & Orçamento de PA — Bruxo V2.0\n## Sistema Arcana RPG\n\n---\n\n## 1. Princípios Fundamentais\n\n1. **Qualidade (Estrelas) ≠ Categoria ≠ Preço ≠ Poder Mágico**: As estrelas representam exclusivamente o orçamento mecânico de Pontos de Aprimoramento (**PA**) em relação ao perfil-base comum.\n2. **Ponto Zero = 3★ Comum (0 PA)**: Todo arquétipo próprio possui uma ficha-base **3★ Comum** equilibrada com **0 PA**; nunca derive automaticamente todas as armas de uma espada. Variações meramente estéticas não custam PA.\n3. **Ataques Independentes**: Cada modo de ataque (`Swing`, `Thrust`, `Disparo`, `Bloqueio`, etc.) tem dano, tipo, Precisão, AP total e instante de impacto próprios. Melhorias em um perfil não se estendem gratuitamente ao outro.\n4. **Velocidade ≠ Redução de AP**: Velocidade determina iniciativa (`floor(velocidade/3) + 2*sucessos_prontidão`) e reações, nunca reduz o AP dos ataques. Defesa (`esquiva` / `bloqueio`) exige no mínimo **2 AP** e não pode ser iniciada durante um ataque em andamento.\n5. **Compensações Reais**: Defeitos só concedem crédito quando limitam o uso real do item. Acima de 3★, créditos são limitados a $\\min(50\\%\\text{ soma dos custos positivos},\\; 50\\%\\text{ orçamento das estrelas})$.\n\n---\n\n## 2. Escala de Qualidade & Orçamento de PA (1★ a 9★)\n\n| Estrelas | Rótulo Canônico | Orçamento (PA) | Referência |\n| :---: | :---: | :---: | :--- |\n| **1★** | **Lixo / Sucata** | **-4 PA** | Defeituoso / precário abaixo do comum |\n| **2★** | **Ruim / Precário** | **-2 PA** | Fabricação falha ou desgastada |\n| **3★** | **Comum** | **0 PA** | **Ponto Zero de referência (perfil-base)** |\n| **4★** | **Bom** | **+4 PA** | Fabricação aprimorada |\n| **5★** | **Superior** | **+9 PA** | Equipamento superior |\n| **6★** | **Excelente** | **+15 PA** | Excelente qualidade artesanal |\n| **7★** | **Obra-prima** | **+22 PA** | Obra-prima forjada com maestria |\n| **8★** | **Lendário** | **+30 PA** | Relíquia lendária (libera Indestrutibilidade Física) |\n| **9★** | **Mítico** | **+40 PA** | Ápice mítico |\n\n---\n\n## 3. Mecânicas Confirmadas & Limites\n\n* **AP Mínimo Absoluto**: `1 AP` para ataques; `2 AP` para `esquiva` e `bloqueio`.\n* **Limite de Reduções de AP por Perfil**: Máximo `3` reduções regulares (`[4, 5, 6]` marginais -> acumulado `4, 9, 15`).\n* **Precisão vs. Cobertura**:\n  $$\\text{Precisão Total} = \\text{Precisão do Perfil} + \\text{Bônus de Acertos} + \\text{Modificadores}$$\n  * Bônus por Acertos: `1–3 acertos: +0`, `4 acertos: +1`, `5 acertos: +2`, `6 acertos: +3`, `7+: 3 + (acertos - 6)`.\n  * Limiar de Abertura: $\\text{Precisão Total} \\ge \\text{Cobertura (0 a 5)}$ (igualdade conta; placas fechadas = `5`).\n* **Proteção de Armadura (`/N`)**: Absorção $=\\lfloor \\text{dano bruto} / N \\rfloor$. Melhor `/2`, pior `/5` (ou `0` sem proteção).\n* **Desgaste de Escudo**: Dano do impacto $>$ Resistência do escudo consome `1` de Durabilidade.\n\n---\n\n## 4. Tabelas Marginais de PA (V2.0)\n\n### 4.1. Armas — Por Perfil de Ação (`Swing`, `Thrust`, `Disparo`)\n| Modificação | Custos / Créditos Marginais (por nível) | Limite |\n| :--- | :---: | :---: |\n| **-1 AP no perfil** | `+4, +5, +6 PA` (acumulado: 4 / 9 / 15) | Máx 3 níveis (AP mín. 1) |\n| **+1 Precisão no perfil** | `+3, +4, +5 PA` | Máx 3 níveis |\n| **+1 Passo de Dado** (`1d4→1d6→1d8→1d10→1d12`) | `+3, +4, +5 PA` | Máx 3 níveis |\n| **+1 Dano Fixo no perfil** | `+2, +3, +4 PA` | Máx 3 níveis |\n| **Impacto 1 AP mais cedo** | `+4 PA` *(provisório)* | Máx 1 |\n| **Tipo de dano secundário na mesma ação** | `+3 PA` (exige justificativa física) | — |\n| **+1 AP no perfil (defeito)** | `-2, -1 PA` | Máx 2 |\n| **-1 Precisão no perfil (defeito)** | `-2, -1 PA` | Máx 2 |\n| **-1 Passo de Dado (defeito)** | `-2, -1 PA` | Máx 2 |\n| **-1 Dano Fixo (defeito)** | `-1 PA` (sem dano negativo) | Máx 1 |\n\n### 4.2. Armas — Propriedades Gerais\n* **+1 Alcance**: `+2, +3 PA` (máx 2) | **-1 Alcance**: `-1 PA` (máx 1)\n* **+1 Resistência**: `+1 PA` | **-1 Resistência**: `-1 PA` (máx 2)\n* **+2 Durabilidade**: `+1 PA` | **-2 Durabilidade**: `-1 PA` (máx 2)\n* **Apara / Bloqueio -1 AP**: `+3, +5 PA` (mín 2 AP) | **+1 AP**: `-2 PA` (máx 1)\n\n### 4.3. Armaduras & Escudos\n* **Armadura — +1 Cobertura por região (máx 5)**: `+3, +5 PA` | **-1 Cobertura**: `-2 PA` (máx 1)\n* **Armadura — Melhoria de Proteção (`/N` por tipo e região)**: `/5 → /4 (+2 PA)`, `/4 → /3 (+3 PA)`, `/3 → /2 (+5 PA)`\n* **Armadura — Piora de Proteção**: `/2 → /3 (-3 PA)`, `/3 → /4 (-2 PA)`, `/4 → /5 (-1 PA)`\n* **Armadura — Reduzir penalidade de esquiva (-1 AP)**: `+4 PA` | **Aumentar penalidade (+1 AP)**: `-3 PA`\n* **Escudo — Bloqueio -1 AP**: `+4, +6 PA` (mín 2 AP) | **Bloqueio +1 AP**: `-2 PA` (máx 2)\n* **Integridade (Armadura/Escudo)**: `+1 Resistência (+1 PA)`, `+2 Durabilidade (+1 PA)`\n\n### 4.4. Acessórios, Ferramentas & Artefatos\n* **+1 Precisão condicional (1 ação com gatilho)**: `+3 PA`\n* **+1 Precisão em todos os ataques**: `+8 PA` (máx 1)\n* **+1 Dado de perícia condicional**: `+10 PA` *(experimental)*\n* **+1 Dado de perícia permanente**: `+18 PA` *(experimental)*\n* **+1 Atributo**: `+20 PA` *(experimental)*\n* **Utilidade pontual**: `+1 a +4 PA`\n* **Sem desgaste convencional**: `+8 PA`\n* **Indestrutibilidade física**: `+24 PA` (8★+ recomendada; não acumula com sem desgaste)\n\n---\n\n## 5. Arquétipos 3★ Comuns de Referência (0 PA)\n\n* **Espada Reta Comum**: Alcance `2` | Swing `1d6` cortante, `6 AP`, Precisão `0` | Thrust `1d4` perfurante, `5 AP`, Precisão `+1`\n* **Adaga Comum**: Alcance `0` | Swing `1d4` cortante, `5 AP`, Precisão `+1` | Thrust `1d4` perfurante, `4 AP`, Precisão `+2`\n* **Katana Comum (Proposta, 2M)**: Alcance `2` | Swing `1d6` cortante, `6 AP`, Precisão `0` | Thrust `1d4` perfurante, `5 AP`, Precisão `+1`\n* **Escudo Pequeno / Médio / Grande**: `Bloqueio 2 AP, Res 7, Dur 6` / `Bloqueio 3 AP, Res 10, Dur 8` / `Bloqueio 4 AP, Res 14, Dur 10`\n* **Armadura Acolchoada / Malha / Placas Fechadas**: `/3 cor, /4 per, /3 esm, Cob 2, Esq 0` | `/2 cor, /4 per, /5 esm, Cob 4, Esq 0` | `/2 cor, /2 per, /3 esm, Cob 5 (aberturas), Esq +1 AP`\n";
