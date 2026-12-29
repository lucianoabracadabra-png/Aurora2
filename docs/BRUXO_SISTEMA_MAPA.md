# AURORA2 | SISTEMA BRUXO — Mapa de Implementação (Especificação V5 Consolidada)

> **Origem da especificação:** `/public/assets/aistudio/Bruxo_Aurora2_Antigravity_V5_8d0c8399.txt` (29/12/2026)  
> **Escopo:** Consolidação completa da Spec V5 (iniciativa integral, DIF de acerto sem `+3`, faixas de acerto pós-deflexão, proteção/penetração/cobertura/desgaste, dispensa inata, `P_estrutural` vs `P_pago`, taxa auxiliar mental, conversão `1 Alma = 3 Atma`, refinamento 2:1 pré-acerto, DAG de passos com desfazer, 4 Fundamentos estruturados, preparo integral de rituais, armazenamento/sabotagem/ativação, dissipação e interrupção), preservando Dice Growth exclusivamente manual e Tabela de Mana Extra somente leitura.  
> **Restrições preservadas:** Nenhuma migration de SQL, nenhuma alteração de RLS, nenhum simulador autônomo de duelos, sem `eval()` ou `new Function()`, sem `window.alert`/`open`/`confirm`/`prompt`.

---

## Separação Estrita de Parâmetros

1. **Regras Consolidadas V5 (em `bruxoConfig.ts` & motores):**
   - **Iniciativa:** Velocidade integral (`AGI + EXP + RAC`) e linha de AP por diferença para a maior iniciativa (`AP_inicio = maxInit - minhaInit`).
   - **Dificuldade de Acerto (`computeHitDifficulty`):** `Velocidade_alvo + Combate_alvo + ajuste_porte + M` (removido o antigo `+3`).
   - **Faixas de Acerto pós-deflexão (`classifyCombatHitTier`):** `<= 0` sem impacto; `1` defensor escolhe membro (mínimo físico / normal mágico); `2` normal defensor escolhe; `3` normal atacante escolhe; `4` `+1 Precisão`; `5` subdivisão `+2 Precisão`; `6` ponto específico `+3 Precisão + 1 estágio`; `7+` preserva 6 + arbitragem do Mestre.
   - **Armadura & Cobertura (`resolveArmorProtection`):** penetração em degraus `/2 -> /3 -> /4 -> /5 -> 0`; abertura por Precisão Total `>= Cobertura` exige `hasRealOpening`; desgaste compara `floor(danoBruto * rompimento)` com Resistência (igualdade `===` resulta em `0` desgaste).
   - **Magia (`spellCalculator.ts`):** `DIF = 3 + 2P + M`, `Tempo = 3 + P AP`, `Atma = P` (livres) + específicos (`+1 Foco` por perícia auxiliar mental); `1d6` ofensivo em `P >= 3`, `+1 estágio` por `Amplificar`, `+1 estágio` a cada `2` sucessos de execução no pré-acerto.
   - **Ritual (`ritualCalculator.ts`):** `DIF = 3 + P + faltas + M`, `Tempo = 3 + 2L`, `Atma = ⌈P/2⌉` (sem taxa de perícia auxiliar), bônus de preparo entra integralmente no atributo uma única vez (sem `/2` e sem teto `+3`), 4 Fundamentos com estado/responsável/materiais/risco nunca somam passos em `P`.
   - **Rolador Genérico (`genericDiceEngine.ts`):** 7 tipos simultâneos (`d4..d100`), modificador assinado, parser seguro sem `eval()`.
   - **Consulta de Mana Extra (`extraManaTable.ts` & `ExtraManaReferenceModal.tsx`):** 100% somente leitura, sem botões de compra/aplicação e com `extraManaConsultiveStages = 0`.
   - **Dice Growth (`damageManaGrowth.ts` & `DamageManaGrowthPanel.tsx`):** ajuste manual de estágios sem cobrança automática de Mana.

2. **Parâmetros "Em Teste" Configuráveis (em `src/utils/bruxoConfig.ts`, editáveis na aba de regras do Ritual sem reescrever histórico):**
   - `ritualCostDivisor` (`2`) e `ritualRoundCostUp` (`true` — arredondamento de `P/2` para cima).
   - `ritualPrepCapacityMode` (`skill_plus_fluxo` vs `unlimited` — limite de problemas distintos em preparo igual a `Perícia de Condução + Fluxo`).
   - `missingFoundationDiffPenalty` (`3` — penalidade padrão por fundamento ausente).
   - `dissipationFloorDiff` (`6` — piso mínimo da contramagia: `max(difPrópria, 3 + eficiênciaAtual)`).
   - `interruptionDefaultDiff` (`10` — DIF padrão de Serenidade + Patrono em interrupções por dano corporal).
   - `referencePersonalBarrierMaintenanceCost` (`1 Atma / 12 AP`) e `referenceConsciousActivationAp` (`4 AP`) exibidos como referência de mesa.

---

## Módulos e Pontos de Acesso na Interface

- `src/utils/bruxoConfig.ts`: constantes consolidadas e persistência local de overrides `"em teste"` (`aurora.bruxo.config.v1`).
- `src/utils/bruxoCombatEngine.ts`: cálculo V5 de acerto, porte, faixas, proteção/desgaste, interrupção, dissipação, offsets de iniciativa, conversão `Alma → Atma` (`1:3`) e gasto idempotente de Atma (`applyAtmaAllocationIdempotent`).
- `src/utils/diceEngine.ts` & `src/utils/combatTrackerHelpers.ts`: iniciativa integral e remoção do antigo `÷3`.
- `src/utils/spellCalculator.ts`, `src/components/bruxo/SpellStepEditor.tsx`, `src/components/bruxo/SpellCalculatorModal.tsx`: catálogo pesquisável de 11 famílias de verbos, desfazer, DAG de dependências, `"Repetir"` controlado, dispensa inata, `Amplificar`, pré-acerto, painel explícito de débito de Atma / conversão de Alma e leitura de rascunhos legados de PC (`isLegacyPcDraft`) com remoção de campos antigos de Mana extra automática.
- `src/utils/ritualCalculator.ts` & `src/components/bruxo/RitualCalculatorModal.tsx`: 4 Fundamentos estruturados, cálculo de cadeia crítica `L` por operadores disponíveis, capacidade de preparo, bônus integral, pagamento/validade/sabotagem/ativação idempotente de ritos armazenados e painel de parâmetros `"em teste"`.
- `src/components/battle/PlayerWeaponsBox.tsx` & `src/components/BattleTrackerEnvironment.tsx`: botão `"Calc. Alvo V5"` e bloco colapsável `"Resolução Tática V5 (Faixa, Proteção, Interrupção & Dissipação)"`.
- `src/App.tsx`: callbacks `spendCharacterAtma` e `recoverCharacterAlma` com `applyAtmaAllocationIdempotent` / `resolveAlmaRecovery` ligados ao `SpellCalculatorModal`.
- `src/data/auroraRulesCompendium.ts` & `src/utils/auroraTools.ts`: textos e ferramentas atualizados para V5.

---

## Persistência
- **Supabase / Express (sem migrations/RLS):** histórico de rolagens (`StorageApi.addRollToBucket`), grimório (`addAbility`), inventário pessoal (`consumeCharacterInventoryItem`), reservas de Atma/Alma da ficha (`applySheetMutation`) e sincronização de batalha preservados integralmente.
- **Local (`localStorage`):** `aurora.bruxo.spellConfigs.v2`, `aurora.bruxo.rituals.v2`, `aurora.bruxo.genericFavorites.v1`, `aurora.bruxo.genericAnimDisabled.v1`, `aurora.bruxo.config.v1`.
