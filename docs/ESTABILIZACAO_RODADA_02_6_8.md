# 02.6.8 — Congelamento dos contratos pré-Cosmic UI 2.0

## Objetivo
A partir desta fronteira, o redesign deve compor os contratos existentes, sem alterar regras de jogo ou migrar dados como efeito colateral. Congelamento técnico proposto, não homologação de produção. A main e o banco real permanecem intocados.

| Contrato | Fonte | Regra invariável |
|---|---|---|
| Hidratação | StorageApi / App | resposta remota válida, identidade e revisão; jamais seed como ficha real |
| Mutação | useGuardedSheetMutation / sheetActions | conta, ficha, geração e permissão de edição; callbacks obsoletos rejeitados |
| Persistência | saveQueue / sheetPersistence / battlePersistence | outbox por ator e entidade, CAS, conflito e restauração explícita |
| Formulários | formDraftJournal / inventoryDraftJournal / abilityDraft | rascunho local separado de dados canônicos; ID estável para criação; exportação de versões |
| Assistente | useSheetSnapshotCommit / useRequestSlot | cancelamento, comparação de base e confirmação local, undo somente compatível |
| Combate | useBattleSync / battleEngine | hidratação confirmada e revisão; nenhuma entidade de demo em sessão real |
| Dados de ficha | sheetAxisDefinitions / diceEngine / inventoryOperations | chaves, ordem, cálculos e mecânica preservados |
| Navegação | useEnvironmentPosition / modalStack / useDialogFocus | âncoras existentes, posição por escopo, Escape/foco por camada |
| Atlas | useAtlasCamera / atlasImageLoader | geometria e escala canônicas, câmera, carregamento e falha recuperável |
| Desempenho | measureBuild.mjs / renderBudget | grafo inicial <=1.550.000 bytes raw / 440.000 gzip; canvas limitado; lazy tools |

## Critérios de passagem
1. Application (TS, testes, build e orçamento), queue, staging-database e browser aprovados no mesmo head; gate release-security NÃO é dispensado para publicar na main.
2. Preview Vercel: login sem cache como GM e jogador; fichas completas; testar navegação, rolagem, inventário, recuperação e combate sem editar fichas reais para testar. Usar fixture/staging para mutações destrutivas.
3. Homologar em 360/390/768/1440 px e teclado; testes existentes são Chromium sintético, não substituem Safari/iOS/Android físicos.
4. Security cutover Auth/RLS permanece uma etapa autônoma, apenas após backup, staging autorizado e mapeamento das identidades legadas. Não executar schema legado.
5. Redesign preserva contraste, nomes acessíveis, foco, estados de erro/carregamento, exportação e recuperação. Qualquer mudança de regra exige decisão explícita e testes separados.

## Escopo restante e limites
- Rascunhos de itens e habilidades são locais, não backup remoto; importação e reconciliação de versões de formulário não são automáticas. Imagens grandes podem exceder quota; exportação disponível.
- A auditoria funcional não implica cobertura exaustiva de todos os fluxos; ainda não houve medição real de CPU/memória em dispositivos, nem validação de API de IA e segurança de produção.
- Presets, catálogo, Atlas, fórmulas, estrutura dos dados e identidades existentes não foram migrados. Não executar merge nesta rodada.

## Próxima frente: Cosmic UI 2.0
Inventário de padrões visuais, tokens, hierarquia tipográfica, linguagem de estados, componentes interativos e composição mobile-first. Nenhum redesign nesta rodada. A arquitetura pode receber correções de regressões, mas novas funções sistêmicas ficam fora do escopo visual.

## Correção de bootstrap
c154000: build e testes unitários aprovados, fixture Vite não inicializou. As declarações lazy do inventário foram posicionadas depois dos imports runtime, prevenindo acesso a binding React antes da inicialização no modo dev; adicionados logs de exceção e HTTP no bootstrap da fixture. A causa será confirmada pela próxima execução, não presumida como resolvida.
