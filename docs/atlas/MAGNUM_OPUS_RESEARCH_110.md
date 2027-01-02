# Magnum Opus — Varredura 110

13/12/2026 · lote manual. Retomada verificada: [Varredura 109](MAGNUM_OPUS_RESEARCH_109.md).

## Mechanica: o resumo global de armaduras não substitui proteção por região

A documentação calcula por peça e região atingida; o [agregador estático](https://github.com/lucianoabracadabra-png/Aurora2/blob/atlas-consolidation-cycle-07/src/utils/combatTrackerHelpers.ts#L184-L226) soma C/P/E e Resistência das peças equipadas e toma a maior Cobertura. Esses totais não são o denominador ou resistência de uma região. A função, por si, não revela onde a interface consome os totais ou se afetam dano; não afirmar bug em execução.

Fontes consultadas: [Bruxo — Proteções, Regiões e Desgaste](https://app.notion.com/p/427da6a3ee2b81a799d6c51308486ec0) · [Bruxo — Sistema de Combate | Referência atual (novembro 2026)](https://app.notion.com/p/427da6a3ee2b81268104f87909e7cfec).

## Consequência editorial

Sem edição no Notion: o resultado é uma distinção de fonte, uma proposta ou uma lacuna, não novo cânone.

Próxima pista: Rastrear consumidores de summarizeEquippedArmor em revisão de leitura separada.

Sem alterações em regras vigentes, código, main, produção ou agenda.
