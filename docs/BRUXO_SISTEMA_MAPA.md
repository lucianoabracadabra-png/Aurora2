# AURORA2 | SISTEMA BRUXO — Mapa de Implementação & Progresso

> **Origem da especificação:** `/public/assets/aistudio/Bruxo_Aurora2_AI_Studio_8605d2ff.txt`
> **Escopo:** Calculadora de Magias, Calculadora de Rituais, Resolução de Dano com Mana Extra (Dice Growth) e Rolador Genérico.
> **Restrições preservadas:** Sem alteração de RLS, sem migrations destrutivas de banco em produção, sem `eval()`, separação estrita entre **Regras Oficiais**, **Parâmetros Provisórios Configuráveis** e **Ajustes Manuais do Mestre**.

---

## Checkpoint Atual

- **Último item concluído:** **Fases 1 a 5 concluídas integralmente** (Rolador Genérico, Dano com Mana Extra + Dice Growth, Calculadora de Magias, Calculadora de Rituais com QG/Inventário, integração no App Docker / Ficha / Combate e suíte automatizada).
- **Próximo ponto de início:** Nenhum item pendente do escopo atual. Próximos ajustes futuros de calibração de parâmetros provisórios podem ser feitos centralizadamente em `src/utils/bruxoConfig.ts`.

---

## Fases e Checklist de Implementação

### Fase 1 — Configuração Central Provisória & Rolador Genérico + Histórico Misto
- [x] `src/utils/bruxoConfig.ts`: parâmetros provisórios e oficiais editáveis centralizados:
  - `manaPerGrowthStage = 1` (**PROVISÓRIO**: `1 Mana extra = +1 estágio`)
  - `defaultCastDifficulty = 10` (**PROVISÓRIO/EDITÁVEL**: Dificuldade sugerida quando marcada como `"Pendente"`)
  - `ritualFractionalConversionRate = 0` (**OFICIAL**: sem conversão automática de frações residuais)
  - `enableSafeMarginWarning = true` (**PROVISÓRIO**: aviso visual sem penalidade automática)
  - `maxDiceGrowthStage = 100` (**OFICIAL**: teto da tabela em `src/data/diceGrowth.ts`)
- [x] `src/utils/genericDiceEngine.ts`: parser seguro sem `eval()` (`d4`, `d6`, `d8`, `d10`, `d12`, `d20`, `d100`, múltiplos tipos simultâneos, modificador fixo `+/-`, mínimo/médio/máximo e destaques naturais).
- [x] `src/types.ts`: `RollBucketEntry` expandido (`rollKind` incluindo `'generic'`, `diceFaces` com `sides`/`dieType`/`isNaturalMin`/`isNaturalMax`, `dieGroups`, `manaAdvantageSpent`, `manaDamageGrowthSpent`).
- [x] `src/components/dice/GenericRollPanel.tsx`, `src/components/RollBucketModal.tsx` & `src/components/DiceRollerModal.tsx`: modo `"Genérico"` integrado sem violar auditorias de `tests/system-audit.test.ts`.
- [x] Testes unitários da Fase 1 em `tests/bruxo-sistema.test.ts`.

### Fase 2 — Resolução de Dano com Mana Extra e Dice Growth
- [x] `src/utils/manaPools.ts`: leitores e mutação imutável de `Vigor`, `Foco`, `Graça`, `Alma` e `Natureza` (`Água`, `Ar`, `Anima`, `Fogo`, `Terra`), além do cálculo da Margem Segura (`Domínio utilizado + Fluxo`).
- [x] `src/utils/damageManaGrowth.ts`:
  - Integração estrita com `DICE_GROWTH_LEVELS` (`src/data/diceGrowth.ts`, 100 estágios, sem `3d8`).
  - Fórmula `Estágio final = estágio original + estágios por Mana + outros ajustes de estágio`.
  - Validação e confirmação manual para fórmulas fora da tabela oficial; bloqueio acima do estágio 100; restauração ao retornar Mana para 0; proteção contra duplo clique e suporte a `prepaidManaGrowth`.
- [x] `src/components/dice/DamageManaGrowthPanel.tsx`, `DamageRollPanel.tsx`, `DiceRollerModal.tsx`, `BattleTrackerEnvironment.tsx` & `App.tsx`:
  - Investimento pré-rolagem na Ficha e no Combate, mantendo rolagem rápida sem gasto, validação de permissão/saldo e desconto atômico apenas ao confirmar.
- [x] Testes unitários da Fase 2 em `tests/bruxo-sistema.test.ts` (`1d8+3` para Mana 0..5, teto 24 sem `3d8`, saldo insuficiente, teto 100, retorno a 0, fórmula fora da tabela).

### Fase 3 — Calculadora de Magias
- [x] `src/utils/spellCalculator.ts` & `src/components/bruxo/SpellCalculatorModal.tsx`:
  - Tabela Arquiteto Arcano (Potência, Alvos/Área, Duração, Alcance, Natureza + ajuste separado do Mestre).
  - Campos independentes editáveis (`Mana`, `Dificuldade`, `Ticks` = `"Pendente"` quando nulos).
  - Reservas reais, Margem Segura informativa, resolução seletiva de etapas, importação não destrutiva de habilidades, persistência local (`localStorage`) e handoff sem dupla cobrança para o rolador de dano.
- [x] Exposta no App Docker (`BottomNav.tsx` / `DockReturn.tsx`), na seção `Abilities.tsx` (barra superior, detalhes da habilidade e Grimório) e em `App.tsx`.
- [x] Testes unitários da Fase 3 em `tests/bruxo-sistema.test.ts`.

### Fase 4 — Calculadora de Rituais
- [x] `src/utils/ritualCalculator.ts` & `src/components/bruxo/RitualCalculatorModal.tsx`:
  - Condutor + participantes (função, atributo, perícia, nível, dificuldade, sucessos líquidos, multiplicador, bônus, Mana investida/descontada).
  - **Tabela de Preparo 29/10/2026** (`1–3 => ×0.5`, `4–5 => ×1`, `6 => ×2`, `7 => ×4`), preservando frações exatas (`20.5`).
  - Separação entre Bônus Bruto e Bônus Aplicado Manualmente pelo Mestre.
  - Componentes e catalisadores integrados ao inventário da ficha (`consumeCharacterInventoryItem`) e ao depósito do QG (`readHeadquarters` / `saveHeadquarters` no Modo Mestre).
  - Assistência institucional do QG isolada dos multiplicadores rituais.
  - Salvar e retomar rituais em andamento (`localStorage`) sem repetir rolagens ou descontos já confirmados.
- [x] Exposta no App Docker (`BottomNav.tsx` / `DockReturn.tsx`), em `Abilities.tsx`, no atalho da Calculadora de Magias e em `App.tsx`.
- [x] Testes unitários da Fase 4 em `tests/bruxo-sistema.test.ts`.

---

## Notas de Persistência & Parâmetros Provisórios

- **Remoto (Supabase / Express):**
  - Dedução real de Mana/Natureza/Itens gerais na ficha do personagem ativo (`applySheetMutation` -> `saveCharacter`).
  - Dedução de estoque do QG quando em Modo Mestre ativo (`saveHeadquarters` com checagem de revisão).
  - Histórico compartilhado de rolagens (`StorageApi.addRollToBucket`), separando `manaAdvantageSpent` vs `manaDamageGrowthSpent`, `rollKind` e `diceFaces`/`dieGroups`.
- **Local (`localStorage` apenas — sem criação de novas tabelas nem alteração de RLS):**
  - `aurora.bruxo.spellConfigs.v1` — Configurações salvas da Calculadora de Magias.
  - `aurora.bruxo.rituals.v1` — Rascunhos e rituais em andamento/retomáveis da Calculadora de Rituais.
  - `aurora.bruxo.genericFavorites.v1` / `aurora.bruxo.genericAnimDisabled.v1` — Favoritos e preferência de animação do Rolador Genérico.
  - `aurora.bruxo.config.v1` — Eventuais ajustes locais aos parâmetros de `src/utils/bruxoConfig.ts`.
