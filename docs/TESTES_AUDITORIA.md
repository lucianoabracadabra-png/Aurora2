# Auditoria Completa & Matriz de Testes — Ficha Arcana / RPG Bruxo

Este documento registra os critérios de auditoria técnica, unificação de regras e testes automatizados exigidos para validação integral do sistema.

---

## Critérios Auditados

### 1. Conexão Ficha ↔ Modais ↔ Battle Tracker
- **Objetivo**: Garantir que todos os valores exibidos em modais e no Battle Tracker reflitam diretamente o `CharacterData` alimentado pela ficha, incluindo `gmModifiers`, e que alterações no modal de HP do Battle Tracker atualizem bidirecionalmente a ficha principal (`data.health`).
- **Verificações**:
  - `extractCombatProfile(data)` lê `attributes`, `skills` e `gmModifiers`, calculando `velocidade = Agilidade + Expressão + Raciocínio` e `baseInitiative = Math.floor(velocidade / 3)`.
  - `MiniCharacterSheetModal` lê `identity?.archetype`, `identity?.origin`, `spiritus`, `domains`, `naturezaSpent`, `personality`, `attributes` (inicial + valor), `skills` (abreviação de **3 letras maiúsculas** via `abbreviateSkillName3`, ex.: `ARM`, `BRI`, `CON`), e expõe **Saúde** como botão interativo (`onOpenHealthModal`) conectado ao `<HealthTracker />` real da ficha.
  - `BattleTrackerEnvironment` sincroniza edições de saúde corporal bidirecionalmente via `onUpdateCharacterHealth` e `realtimeSync.broadcastEntityHealth`.

### 2. Unicidade de Funções (Regra Única por Responsabilidade)
- **Objetivo**: Eliminar funções paralelas fazendo o mesmo cálculo ou normalização em arquivos diferentes.
- **Consolidações aplicadas**:
  - `src/utils/healthEvolution.ts`: fonte única para `BODY_PART_LIMITS`, `createDefaultBodyHealth()`, `DEFAULT_BODY_HEALTH` e `getBodyHealthStats()`.
  - `src/utils/arcanaLookup.ts`: fonte única para `normalizeArcanaKey()`, `ARCANA_ATTRIBUTE_LOOKUP`, `ARCANA_SKILL_LOOKUP`, `resolveArcanaAttribute()` e `resolveArcanaSkill()`.
  - `src/utils/combatTrackerHelpers.ts`: fonte única para `normalizeEntityHandle()`, `getEffectiveStatValue()`, `abbreviateSkillName3()`, `summarizeBodyHealth()` (reutiliza `getBodyHealthStats`).

### 3. Unicidade de Ferramentas (`AURORA_TOOL_DEFINITIONS` ↔ `executeAuroraTool`)
- **Objetivo**: Garantir 100% de correspondência 1:1 entre declarações de ferramentas e executores, sem duas ferramentas fazendo a mesma operação.
- **Verificações**:
  - Todas as 24 ferramentas possuem `name` único e esquema JSON válido.
  - Todos os `name` possuem `case '<name>':` correspondente em `executeAuroraTool`.
  - Testes funcionais ao vivo em `executeAuroraTool` (`query_character_sheet`, `modify_attribute`, `modify_skill`, `manage_health`, `roll_skill_check` universal & iniciativa, `request_battle_initiative`).

### 4. Ausência de Duplicidade Estrutural no Código
- **Verificações**:
  - Zero definições locais duplicadas de `DEFAULT_BODY_HEALTH` / `DEFAULT_SHEET_BODY_HEALTH`.
  - Zero declarações paralelas `normalizeHandle` / `normalizeCombatHandle` / `normStr`.
  - Zero mapas duplicados `attrMap`/`skillMap` inline em `auroraTools.ts` ou `auroraParser.ts`.
  - Zero usos residuais de `rollResult.rolls` ou `identity?.concept`.

### 5. Reusabilidade Estética & Portal Stacking
- **Verificações**:
  - `Modal.tsx` renderiza via `createPortal(..., document.body)` com `z-[80]` (acima do `HeaderBar` / barras fixas) e `placement="center"` (`items-center py-4`, `max-h-[90dvh]`) exibindo todos os pop-ups centralizados na tela.
  - `ConfirmModal.tsx` renderiza via portal (`z-[95]`) centralizado (`items-center justify-center p-4`).
  - Zero overlays `fixed inset-0` inline dentro de `BattleTrackerEnvironment.tsx`, `MiniCharacterSheetModal.tsx` e `InitiativePromptModal.tsx` — todos usam `<Modal>`.
  - `Domains.tsx`, `NaturezaTracker.tsx` e `HealthTracker.tsx` marcam os cards internos com `data-glow-card="true"`, e `smoothScroll.ts` ilumina diretamente esses cards sem criar caixas externas em `#dominios`, `#natureza` e `#hp`.

### 6. Padrões Estéticos Internos & Coerência Visual
- **Verificações**:
  - Controles primários interativos nos modais de combate respeitam alvos táteis móveis (`min-h-[44px]` / `min-h-[48px]`).
  - Uso consistente de `tabular-nums`, tema espacial translúcido (`bg-[#06040f]`), e zero chamadas bloqueantes (`window.alert`, `window.open`).

### 7. Navegação, Rolagem, Arsenal V2, Crescimento de Dado & Kit de Perícias
- **Verificações**:
  - `BottomNav` exclui `inv-armazem` e `hab-grimorio` dos stops, exibe a barra compacta `[conta] [edit] [Sair]` e restringe `Modo Mestre` exclusivamente ao login mestre.
  - `DiceRollerModal` exibe dificuldade compacta em linha única (`grid-cols-6`) sem rótulos verbosos nem `(+1d)`.
  - `diceGrowth.ts` implementa os 100 níveis não-lineares de crescimento de dados e `arsenalCatalogV2.ts` alimenta o catálogo expandido em `InventoryManager` com abas reais, `Local de Uso`, `Todos`/`Padrão`, `WeaponCombatEditor`, `DiceGrowthModal`, duplo-clique para equipar e segurar para editar.
  - `BattleTrackerEnvironment` + `PlayerSummaryBox` + `PlayerWeaponsBox` posicionam `Desfazer` junto ao bloco de AP manual e oferecem configuração persistente do `Kit de Perícias` para ataques com qualquer perícia da ficha.

### 8. Balde de Rolagem por Fichas, Camadas de Modal, Catálogo de Armas & Faixas de Dado
- **Verificações**:
  - `arsenalCatalogV2.ts` inclui todos os equipamentos do CSV referencial (`TOTAL_ARSENAL_PRESET_COUNT >= 330`) e as 53 linhas da aba `Materiais Extras` (`ARSENAL_V2_MATERIALS_EXTRAS`) com `paCost` numérico, agrupados por `Material`, `Aprimoramento` e `Encantamento` e ordenados por custo de PA.
  - `InventoryManager` exibe botões e modal de **"Catálogo de Armas"** (`showWeaponsCatalog`) sem exibir contagens numéricas de modelos na UI, utiliza títulos `"Novo Item"` / `"Editar Item"`, abas `BASE`, `STATS`, `PA`, `EXTRAS` sem borda interna redundante, `<Modal>` centralizado para `showCategoryPicker` e seletores ON/OFF em tags (sem `+`) para extras e propriedades utilitárias.
  - `WeaponCombatEditor` exibe exclusivamente `"Tipo de Dano"` com interruptores compactos `COR` / `PER` / `ESM` revelando o nome completo ao passar o mouse ou clicar, além de seletor oculto sem borda. `ItemCustomValuesEditor` omite o parágrafo explicativo verboso.
  - `DiceGrowthModal` apresenta os 100 níveis em grade clara dividida por faixas (`1–20`, `21–40`, `41–60`, `61–80`, `81–100`), busca rápida, navegação `-1`/`+1` e combinações equivalentes.
  - `DiceRollerModal` opera em 2 etapas (`Configuração > Rolar`) com corpo rolável (`overflow-y-auto`), botão `+ ATRIBUTO`, resumo `Total a rolar:`, zero auto-rolagem ao trocar Vantagem/Desvantagem e botão `"Girar Dados"`.
  - `modalStack.ts` (`useModalLayer`) controla a pilha de modais em `Modal.tsx`, `ConfirmModal.tsx`, `DiceRollerModal.tsx` e portais do `InventoryManager.tsx`, fechando apenas a camada superior ao clicar fora ou pressionar `Escape`.
  - **Balde de Rolagem** (`RollBucketModal`, `/api/rolls`, `/api/rolls-config`, `realtimeSync`, `storageApi`, `BottomNav`, `BattleTrackerEnvironment` e `App`) funciona como lista simples sem botão de limpar, filtrada exclusivamente por tags liga/desliga das fichas da mesa e com controle de visibilidade pelo Mestre (`isGmView`).

---

## Execução Automatizada

```bash
npx tsx --test tests/system-audit.test.ts
npm run lint
npm run build
```

## Estabilização global — rodada 01
`npm run audit:release`: divergências de manifesto/lockfile e políticas SQL públicas irrestritas, sem expor valores de credenciais. Resultado da leitura dos arquivos da branch: 0 divergências, 10 políticas públicas irrestritas, release bloqueado. 17 verificações isoladas/estáticas concluídas, incluindo pilha com objeto document simulado, restauração do overflow original, z-index, remoção fora de ordem e duplicação, confirmação remota e lazy loading. Teste de pilha adicionado à suíte. Não confundir com execução de npm test. git ls-remote falhou por DNS; sem build, lint, suíte completa ou navegador. Ver AUDITORIA_GLOBAL_AURORA2_01.md para matriz manual.

## Rodada 02
12 cenários reais da lógica de fila, executáveis com node --test tests/save-queue.test.mjs. Código recuperado e rodado em JavaScript com relógio simulado e assertions no ambiente do conector: 12/12 passaram; detectado timer residual em edição concorrente, corrigido. Automação GitHub Actions adicionada (queue, application, release-security); primeira execução observada queued. Segurança SQL candidata termina em rollback e não foi aplicada. Lint/build/browser não executados localmente por DNS. Ver ESTABILIZACAO_RODADA_02.md para riscos e matriz.

CI run 47329996613: queue passou 12/12 no Node, security falhou como esperado (10 políticas), application bloqueado pelo Bun 1.3.5 e lockfile v2. Atualizado para Bun 1.4.4 (formato v2 introduzido em 1.4), sem modificar dependências. Novo teste de namespaces. Não declarar build verde sem resultado do novo run.


## Rodada 02.2
Run 47368827263 (b3a338b): 16/16 queue, 56/56 suíte total, lint/build, 26/26 PostgreSQL e 11/11 browser aprovados; security gate reprovado intencionalmente. Ver relatório ESTABILIZACAO_RODADA_02_2.md. Não houve acesso a dados reais.


## Rodada 02.3
Run 47380645530 (679600e): queue 18/18, suíte 65/65, lint/build aprovado, PostgreSQL 34/34, Chromium 12/12. Run PR 47380654446 também aprovou os quatro jobs técnicos. Security gate permanece vermelho. Relatório ESTABILIZACAO_RODADA_02_3.md.


## Rodada 02.4
Run 47399637375 (2e882c6): 18 queue, 79 suíte, 45 SQL, 17 Chromium; lint/build aprovados. Novos cenários dos motores, moeda, dados, transição de modal e navegação durante autosave de combate. Security gate falha intencionalmente. Relatório ESTABILIZACAO_RODADA_02_4.md.


## Rodada 02.5
Run 47876316655 (5f5ece8): 18 queue, 83 suíte, 45 SQL, 19 Chromium; lint/build aprovados. Novos cenários de catálogo e retorno de navegação, dados sintéticos. Security gate falha. Relatório ESTABILIZACAO_RODADA_02_5.md.
