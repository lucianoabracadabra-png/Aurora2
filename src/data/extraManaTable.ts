/**
 * Tabela de Conferência de Mana Extra para a mesa (AURORA2 • BRUXO Correção V2).
 *
 * REGRAS DE SEGURANÇA & INDEPENDÊNCIA:
 *  - Armazenada exclusivamente como texto de referência, sem efeitos executáveis.
 *  - Não calcula dano, não altera fórmula, não concede vantagem e não altera reservas/ficha.
 */

export type ExtraManaTablePool = 'Vigor' | 'Foco' | 'Graça' | 'Alma';

export type ExtraManaAttrCode =
  | 'FOR'
  | 'DES'
  | 'AGI'
  | 'CON'
  | 'INT'
  | 'PER'
  | 'RAC'
  | 'SAB'
  | 'EMP'
  | 'MAN'
  | 'EXP'
  | 'RES'
  | 'FLUX'
  | 'PATR';

export type ExtraManaUseCategory =
  | 'Ataque/Dano'
  | 'Defesa/Posição'
  | 'Magia/Passos'
  | 'Ritual'
  | 'Percepção/Tática'
  | 'Social';

export interface ExtraManaReferenceEntry {
  readonly id: string;
  readonly pool: ExtraManaTablePool;
  readonly poolSubtitle: string;
  readonly attrCode: ExtraManaAttrCode;
  readonly attrName: string;
  readonly cost: 1 | 2 | 3;
  readonly useCategory: ExtraManaUseCategory;
  readonly benefit: string;
  readonly conditionLimit: string;
}

export const EXTRA_MANA_TABLE_BADGE = 'Proposta em teste • resolução manual' as const;

export const EXTRA_MANA_READING_GUIDE =
  'A hipótese de trabalho é gastar 2 de Vigor por meio de Força (“2 de Força”) ou 2 de Foco por meio de Inteligência (“2 de Inteligência”). O atributo indica a origem do esforço e não perde pontos. Vigor, Foco e Graça são as reservas; Fluxo e Patrono aparecem como possibilidades opcionais de Alma, sujeitas à ficha e à decisão do mestre.';

export const EXTRA_MANA_TEST_CRITERIA: readonly string[] = Object.freeze([
  '1 ponto compra um ajuste pequeno de posição, informação ou controle.',
  '2 pontos compram uma melhoria relevante em uma ação ou efeito.',
  '3 pontos protegem trabalho acumulado ou permitem uma intervenção excepcional com condição clara.',
  'Um benefício por personagem por ação, declarado antes da rolagem afetada. Intervenções após falha só são permitidas quando a linha disser isso explicitamente.',
  'Não combinar com outra compra de vantagem por Mana na mesma ação. Não repetir o mesmo benefício no mesmo efeito por meio de participantes diferentes.',
  'O personagem precisa explicar como emprega o atributo. O gasto não cria conhecimento, matéria, alcance, acesso a um Domínio ou consentimento.',
  'Para dano, uma única parcela, um alvo e uma ocorrência. Nunca ampliar todos os alvos de uma área ou todos os pulsos de um efeito sustentado pelo mesmo preço.',
  'Nenhuma linha concede sucesso automático, ação gratuita, regeneração de Mana ou eliminação de Rachaduras.',
  'As regras abaixo são para arbitragem humana. O app não fiscaliza nem executa os gastos.',
]);

export const EXTRA_MANA_MANUAL_DAMAGE_EXAMPLES: readonly string[] = Object.freeze([
  'Exemplo físico — espada com 1d8+3: a mesa autoriza 2 de Vigor por Força. Um estágio acima na tabela existente resulta em 1d10+3 (média 7,5 → 8,5).',
  'Exemplo mágico — lança com 1d10+2: a mesa autoriza 2 de Foco por Inteligência. O próximo estágio permite 2d6+2 (média 9) ou 1d12+2 (média 8,5) contra 7,5 na base.',
  'Exemplo de controle — a mesma conjuradora pode preferir gastar 2 de Foco para abrir uma lacuna na explosão e poupar alguém; não recebe também o aumento de dano.',
  'Exemplo de limite — o teto 24 permite 4d6 ou 2d12 na tabela de crescimento (não inventar 3d8 como variante; no rolador genérico, 3d8 é válido). Se estiver fora da tabela ou no teto, o mestre define alternativa antes do gasto.',
]);

export const EXTRA_MANA_ENTRIES: readonly ExtraManaReferenceEntry[] = Object.freeze([
  // TABELA A — VIGOR | FÍSICO
  {
    id: 'for-golpe-reforcado',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'FOR',
    attrName: 'Força',
    cost: 2,
    useCategory: 'Ataque/Dano',
    benefit: 'Golpe reforçado',
    conditionLimit:
      'Suba um estágio na tabela de Dice Growth para o dano de um golpe movido por força muscular. Declare antes do dano. Preserve o bônus fixo.',
  },
  {
    id: 'for-abrir-espaco',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'FOR',
    attrName: 'Força',
    cost: 1,
    useCategory: 'Ataque/Dano',
    benefit: 'Abrir espaço',
    conditionLimit:
      'Após um acerto, empurre o alvo de porte semelhante por um passo se houver espaço livre. Escolha esse efeito antes do ataque. Se houver oposição relevante, use a disputa normal.',
  },
  {
    id: 'des-ponta-lamina',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'DES',
    attrName: 'Destreza',
    cost: 2,
    useCategory: 'Ataque/Dano',
    benefit: 'Ponta da lâmina',
    conditionLimit:
      'Receba +1 de Precisão para verificar cobertura em um ataque dirigido. Não acrescente sucessos nem ignore resistência.',
  },
  {
    id: 'des-mao-firme',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'DES',
    attrName: 'Destreza',
    cost: 1,
    useCategory: 'Percepção/Tática',
    benefit: 'Mão firme',
    conditionLimit:
      'Ignore uma penalidade circunstancial de até −1 causada por tremor, vibração ou superfície em movimento em uma tarefa de precisão.',
  },
  {
    id: 'agi-acompanhar-golpe',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'AGI',
    attrName: 'Agilidade',
    cost: 2,
    useCategory: 'Defesa/Posição',
    benefit: 'Acompanhar o golpe',
    conditionLimit:
      'Ao concluir uma defesa bem-sucedida, reposicione-se um passo em espaço livre ao alcance. Preserve o custo da defesa e as regras de ameaças e reações.',
  },
  {
    id: 'agi-recuperar-eixo',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'AGI',
    attrName: 'Agilidade',
    cost: 1,
    useCategory: 'Defesa/Posição',
    benefit: 'Recuperar o eixo',
    conditionLimit:
      'Ignore até −1 por desequilíbrio na próxima ação imediata. Não permite levantar gratuitamente ou escapar de imobilização.',
  },
  {
    id: 'con-sustentar-esforco',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'CON',
    attrName: 'Constituição',
    cost: 2,
    useCategory: 'Defesa/Posição',
    benefit: 'Sustentar o esforço',
    conditionLimit:
      'Suprima até −1 de penalidade física de dor ou fadiga por uma ação. A lesão e a fadiga continuam.',
  },
  {
    id: 'con-manter-conducao',
    pool: 'Vigor',
    poolSubtitle: 'Físico',
    attrCode: 'CON',
    attrName: 'Constituição',
    cost: 3,
    useCategory: 'Magia/Passos',
    benefit: 'Manter a condução',
    conditionLimit:
      'Após sofrer dano durante uma canalização, repita uma única vez o teste de concentração perdido. Aceite o segundo resultado. O dano permanece.',
  },

  // TABELA B — FOCO | MENTAL
  {
    id: 'int-concentracao-potencia',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'INT',
    attrName: 'Inteligência',
    cost: 2,
    useCategory: 'Ataque/Dano',
    benefit: 'Concentração de potência',
    conditionLimit:
      'Suba um estágio no dano de uma manifestação cuja forma você compreende. Escolha um alvo e uma ocorrência antes de rolar o dano. Preserve o bônus fixo.',
  },
  {
    id: 'int-geometria-seletiva',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'INT',
    attrName: 'Inteligência',
    cost: 2,
    useCategory: 'Magia/Passos',
    benefit: 'Geometria seletiva',
    conditionLimit:
      'Deixe uma pequena abertura fixa em uma área moldável para poupar um aliado identificado. A abertura não acompanha o aliado. Exige domínio da forma e não atravessa obstáculos.',
  },
  {
    id: 'per-ler-trajetoria',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'PER',
    attrName: 'Percepção',
    cost: 1,
    useCategory: 'Percepção/Tática',
    benefit: 'Ler a trajetória',
    conditionLimit:
      'Antes de disparar, identifique qual obstáculo visível interfere na trajetória ou qual cobertura aparente protege o alvo. Não revela atributos ocultos.',
  },
  {
    id: 'per-isolar-sinal',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'PER',
    attrName: 'Percepção',
    cost: 2,
    useCategory: 'Percepção/Tática',
    benefit: 'Isolar o sinal',
    conditionLimit:
      'Ignore até −2 de interferência sensorial de uma única fonte ao rastrear algo que já seria perceptível. Não concede um sentido novo.',
  },
  {
    id: 'rac-reordenar-comandos',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'RAC',
    attrName: 'Raciocínio',
    cost: 2,
    useCategory: 'Magia/Passos',
    benefit: 'Reordenar comandos',
    conditionLimit:
      'Antes do teste, troque a ordem de duas operações ainda não executadas para reagir à cena. Preserve dependências, quantidade de passos, custo e tempo já gasto.',
  },
  {
    id: 'rac-plano-contingencia',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'RAC',
    attrName: 'Raciocínio',
    cost: 1,
    useCategory: 'Magia/Passos',
    benefit: 'Plano de contingência',
    conditionLimit:
      'Antes do lançamento, nomeie um segundo destino válido e visível. Se o primeiro ficar indisponível antes da rolagem, use o segundo, recalculando a dificuldade. Não permite trocar após errar.',
  },
  {
    id: 'sab-conferir-fundamento',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'SAB',
    attrName: 'Sabedoria',
    cost: 1,
    useCategory: 'Ritual',
    benefit: 'Conferir o fundamento',
    conditionLimit:
      'Antes de iniciar um rito, o mestre aponta um dos quatro fundamentos com risco perceptível, se houver. Descobrir a correção ainda exige investigação.',
  },
  {
    id: 'sab-dissipacao-dirigida',
    pool: 'Foco',
    poolSubtitle: 'Mental',
    attrCode: 'SAB',
    attrName: 'Sabedoria',
    cost: 3,
    useCategory: 'Ritual',
    benefit: 'Dissipação dirigida',
    conditionLimit:
      'Após uma falha intermediária comum, encerre o efeito e descarregue o retorno em um canalizador preparado e compatível, que se perde. Não salva o ritual, não devolve custos e não neutraliza falha crítica.',
  },

  // TABELA C — GRAÇA | SOCIAL
  {
    id: 'emp-ajustar-tom',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'EMP',
    attrName: 'Empatia',
    cost: 1,
    useCategory: 'Social',
    benefit: 'Ajustar o tom',
    conditionLimit:
      'Antes de uma abordagem, descubra se a reação emocional predominante e observável é medo, hostilidade, dúvida ou receptividade. O mestre pode informar que a leitura é inconclusiva.',
  },
  {
    id: 'emp-entrar-compasso',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'EMP',
    attrName: 'Empatia',
    cost: 2,
    useCategory: 'Social',
    benefit: 'Entrar no compasso',
    conditionLimit:
      'Em uma ação coordenada, remova até −2 de penalidade provocada exclusivamente por falta de sintonia com um aliado voluntário. Vale para um teste.',
  },
  {
    id: 'man-desviar-atencao',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'MAN',
    attrName: 'Manipulação',
    cost: 2,
    useCategory: 'Social',
    benefit: 'Desviar a atenção',
    conditionLimit:
      'Ao criar uma distração plausível, imponha −1 à observação de um detalhe específico por um observador, em uma disputa. Não produz invisibilidade nem apaga memória.',
  },
  {
    id: 'man-testar-oferta',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'MAN',
    attrName: 'Manipulação',
    cost: 1,
    useCategory: 'Social',
    benefit: 'Testar uma oferta',
    conditionLimit:
      'Antes de fechar uma negociação, identifique qual de duas contrapartidas apresentadas desperta maior interesse aparente. O interlocutor conserva liberdade para recusar.',
  },
  {
    id: 'exp-marcar-entrada',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'EXP',
    attrName: 'Expressão',
    cost: 2,
    useCategory: 'Percepção/Tática',
    benefit: 'Marcar a entrada',
    conditionLimit:
      'Uma frase, batida ou gesto aprendido permite coordenar uma entrada simultânea apesar de até −2 de interferência de comunicação. Todos precisam perceber o sinal e conhecer sua função.',
  },
  {
    id: 'exp-projetar-voz',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'EXP',
    attrName: 'Expressão',
    cost: 1,
    useCategory: 'Social',
    benefit: 'Projetar a voz',
    conditionLimit:
      'Faça uma instrução curta chegar a um aliado específico em ambiente ruidoso dentro do alcance plausível. Outros também podem ouvir.',
  },
  {
    id: 'res-preservar-intencao',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'RES',
    attrName: 'Resiliência',
    cost: 2,
    useCategory: 'Ritual',
    benefit: 'Preservar a intenção',
    conditionLimit:
      'Ignore até −2 de pressão emocional externa em uma única negociação ou na condução de um rito. Não remove condições permanentes.',
  },
  {
    id: 'res-sustentar-palavra',
    pool: 'Graça',
    poolSubtitle: 'Social',
    attrCode: 'RES',
    attrName: 'Resiliência',
    cost: 3,
    useCategory: 'Ritual',
    benefit: 'Sustentar a palavra',
    conditionLimit:
      'Após falhar por pressão social em manter um compromisso ritual, repita o teste uma vez e aceite o segundo resultado. A oferta continua devida. Não altera a vontade da contraparte.',
  },

  // TABELA D — ALMA | OPCIONAL, SUJEITA À APROVAÇÃO DO MESTRE
  {
    id: 'flux-desviar-curso',
    pool: 'Alma',
    poolSubtitle: 'Opcional (Mestre)',
    attrCode: 'FLUX',
    attrName: 'Fluxo',
    cost: 2,
    useCategory: 'Magia/Passos',
    benefit: 'Desviar o curso',
    conditionLimit:
      'Antes de liberar a manifestação, redirecione a energia para outro canalizador previamente vinculado e compatível. Preserve potência, distância permitida e custo.',
  },
  {
    id: 'patr-guardar-vinculo',
    pool: 'Alma',
    poolSubtitle: 'Opcional (Mestre)',
    attrCode: 'PATR',
    attrName: 'Patrono',
    cost: 3,
    useCategory: 'Ritual',
    benefit: 'Guardar o vínculo',
    conditionLimit:
      'Após a ruptura comum de uma conexão ritual, mantenha uma única ligação até a próxima ação do condutor. Ela precisa ser reparada nessa ação ou se rompe. Não recupera etapas perdidas nem cura Rachaduras.',
  },
]);

export interface ExtraManaFilterState {
  search?: string;
  pool?: ExtraManaTablePool | 'Todas';
  attrCode?: ExtraManaAttrCode | 'Todos';
  cost?: 1 | 2 | 3 | 'Todos';
  useCategory?: ExtraManaUseCategory | 'Todos';
}

export function filterExtraManaEntries(
  entries: readonly ExtraManaReferenceEntry[],
  filters: ExtraManaFilterState,
): readonly ExtraManaReferenceEntry[] {
  const term = String(filters.search || '').trim().toLowerCase();
  return entries.filter((item) => {
    if (filters.pool && filters.pool !== 'Todas' && item.pool !== filters.pool) return false;
    if (filters.attrCode && filters.attrCode !== 'Todos' && item.attrCode !== filters.attrCode) {
      return false;
    }
    if (filters.cost && filters.cost !== 'Todos' && item.cost !== filters.cost) return false;
    if (
      filters.useCategory &&
      filters.useCategory !== 'Todos' &&
      item.useCategory !== filters.useCategory
    ) {
      return false;
    }
    if (!term) return true;
    return (
      item.attrCode.toLowerCase().includes(term) ||
      item.attrName.toLowerCase().includes(term) ||
      item.pool.toLowerCase().includes(term) ||
      item.benefit.toLowerCase().includes(term) ||
      item.conditionLimit.toLowerCase().includes(term) ||
      item.useCategory.toLowerCase().includes(term)
    );
  });
}

export const EXTRA_MANA_ATTR_OPTIONS: readonly { code: ExtraManaAttrCode; name: string }[] = [
  { code: 'FOR', name: 'Força' },
  { code: 'DES', name: 'Destreza' },
  { code: 'AGI', name: 'Agilidade' },
  { code: 'CON', name: 'Constituição' },
  { code: 'INT', name: 'Inteligência' },
  { code: 'PER', name: 'Percepção' },
  { code: 'RAC', name: 'Raciocínio' },
  { code: 'SAB', name: 'Sabedoria' },
  { code: 'EMP', name: 'Empatia' },
  { code: 'MAN', name: 'Manipulação' },
  { code: 'EXP', name: 'Expressão' },
  { code: 'RES', name: 'Resiliência' },
  { code: 'FLUX', name: 'Fluxo' },
  { code: 'PATR', name: 'Patrono' },
];

export const EXTRA_MANA_USE_CATEGORIES: readonly ExtraManaUseCategory[] = [
  'Ataque/Dano',
  'Defesa/Posição',
  'Magia/Passos',
  'Ritual',
  'Percepção/Tática',
  'Social',
];
