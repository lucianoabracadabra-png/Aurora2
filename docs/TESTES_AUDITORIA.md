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
  - `Modal.tsx` renderiza via `createPortal(..., document.body)` com `z-[80]` (acima do `HeaderBar` em `z-40`) e `placement="top"` (`pt-16 sm:pt-20`, `max-h-[calc(100dvh-5.5rem)]`) impedindo cortes pelo menu superior.
  - `ConfirmModal.tsx` renderiza via portal (`z-[95]`) com alinhamento superior (`pt-20 sm:pt-24`).
  - Zero overlays `fixed inset-0` inline dentro de `BattleTrackerEnvironment.tsx`, `MiniCharacterSheetModal.tsx` e `InitiativePromptModal.tsx` — todos usam `<Modal>`.
  - `Domains.tsx`, `NaturezaTracker.tsx` e `HealthTracker.tsx` marcam os cards internos com `data-glow-card="true"`, e `smoothScroll.ts` ilumina diretamente esses cards sem criar caixas externas em `#dominios`, `#natureza` e `#hp`.

### 6. Padrões Estéticos Internos & Coerência Visual
- **Verificações**:
  - Controles primários interativos nos modais de combate respeitam alvos táteis móveis (`min-h-[44px]` / `min-h-[48px]`).
  - Uso consistente de `tabular-nums`, tema espacial translúcido (`bg-[#06040f]`), e zero chamadas bloqueantes (`window.alert`, `window.open`).

---

## Execução Automatizada

```bash
npx tsx --test tests/system-audit.test.ts
npm run lint
npm run build
```
