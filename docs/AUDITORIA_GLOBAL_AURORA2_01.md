# Aurora2 — auditoria global 01
Escopo: inventário da árvore Git e inspeção seletiva de componentes, serviços, schema, manifesto/lockfile e contratos compartilhados. Não constitui inspeção linha a linha de todos os arquivos ou QA em navegador. Preservar regras, lore, fichas e dados. Branch atlas-mereen-cycle-06; PR #6 draft.

## Diagnóstico arquitetural
- App.tsx ~2.127 linhas concentra sessão, ficha ativa, persistência, navegação, modais e ambiente; InventoryManager ~5.662 linhas, DiceRollerModal ~1.774, BattleTrackerEnvironment ~2.057, AtlasModal ~1.182. Dividir por responsabilidade gradualmente, após testes de comportamento. Evitar mover tudo em um commit.
- Camadas existentes: componentes/atlas e inventory, componentes/ui, data, utils, services, server.ts e SQL. Extrair features e serviços por contrato; manter tipos e engines canônicos. ArsenalSpreadsheetData ~514 KB fonte e atlasRegionalGeometry ~118 KB; medir chunks antes de modularizar dados.
- Contrato Cosmic UI já existe (tokens, Button, Card, controles); há modais legados com markup próprio e pilha parcial. Não reintroduzir Arsenal V2 revertido; considerar backlog seletivamente.
- Dependências: bun.lock existe; manifesto referia faixa divergente de @google/genai embora resolução fosse 2.30.0. Faixa alinhada, não houve instalação. Não remover dependências só por ausência de uso em amostra.
- Dados: topografia e cronologia JSON importadas no cliente, não tratar como mecanismo de proteção de lore; separar conteúdo de mestre se exigido.

## Priorização (impacto / complexidade)
| ID | Prioridade | Achado | Impacto | Complexidade | Situação |
|---|---|---|---|---|---|
| SEC-01 | P0 | SQL contém 10 políticas públicas irrestritas (TO public + true) e senhas legadas | crítico | alta | bloqueio; ambiente real não verificado |
| SEC-02 | P0 | sessão/roles e credenciais legadas em cliente/cache, validações locais não autorizam servidor | crítico | alta | prefill removido; migrar Supabase Auth + RLS por identidade/mesa e rotacionar senhas |
| SEC-03 | P0 | endpoints Express e acesso direto Supabase exigem autorização uniforme; chaves de IA em localStorage | alto | alta | auditar autenticação servidor, segredos, CSP e fallback; sem alterar contas |
| DATA-01 | P0 | gravação de ficha/combate reportava sucesso mesmo com falha remota | alto | média | retorno corrigido, alerta/retry de combate; revisar demais mutações, conflito e offline |
| DATA-02 | P0 | debounces e gravações concorrentes podem sobrescrever dados; atualização granular de HP é read-modify-write | alto | alta | versionamento/CAS, fila de gravação, proteção de troca de ficha e teste concorrente pendentes |
| REL-01 | P0 | build/teste não executados; lock drift | alto | média | manifesto/lock alinhados, audit:release; validar instalação congelada |
| UI-01 | P1 | foco/scroll/stack de modais heterogêneos | alto | média | foco opt-in em Modal/Confirm/Auth/Atlas; scroll preservado; demais legados pendentes |
| UI-02 | P1 | menu inferior pode exceder viewport móvel | alto | baixa | safe-area, limite de altura, scroll |
| UI-03 | P1 | feedback heterogêneo, erro de render sem fallback | alto | baixa | FeedbackState, boundary, skeleton no carregamento real, guia/balde vazios |
| UI-04 | P1 | Atlas preload sem limite e status dentro de aria-hidden | médio | baixa | timeout 15s e status/error acessíveis |
| UI-05 | P1 | animação de fundo não reage à mudança de preferência; seções iniciais invisíveis | médio | baixa | reduced-motion dinâmico, pausa em aba oculta, conteúdo visível |
| UI-06 | P1 | botões compartilhados podem submeter formulário por padrão; entrada infinita em NumericInput | médio | baixa | type button por padrão, Number.isFinite; QA forms |
| PERF-01 | P1 | Battle Tracker importado estaticamente mesmo na ficha | médio | média | React.lazy/Suspense; medir redução do bundle e latência real |
| PERF-02 | P2 | canvas, ícones, grandes catálogos/atlas, renderizações e sincronização | médio | média | medir Lighthouse/Performance e bundle; perfis antes de otimizar |
| ARCH-01 | P2 | componentes muito grandes e estado central acoplado | alto | alta | extrair hooks/feature slices com testes, depois de gate |
| UI-07 | P2 | saída de modal, tabelas densas, scroll/teclado, contraste e feedback em legados | médio | média | roteiro visual; preservar desmontagem imediata |
| WORLD-01 | P2 | topografia V2 ainda não recalibra rotas V1; demais mapas sem registro | médio | média | manter propostas e escala explícita |

## Gate de segurança (sem alteração de produção)
O schema versionado não prova configuração efetiva do banco. Confirmar políticas com acesso autorizado; não executar schema legado em produção. Backup e ambiente de homologação; inventariar contas/mesa; migrar para Supabase Auth (identidade verificada, perfis/roles de servidor), RLS restrita à própria ficha e à mesa autorizada, hash/gestão por provedor; testar matriz jogador/mestre/não autenticado, revogar políticas públicas permissivas; remover defaults e cache de senhas, rotacionar credenciais existentes; verificar endpoints e canais realtime. Não enviar valores de segredos a logs. Nenhuma credencial ou schema foi alterado nesta rodada; prefill visual não resolve segurança.

## Matriz de aceitação manual (360, 390, 768, 1440px)
| Fluxo | Cenários mínimos | Estado |
|---|---|---|
| Login e conta | entrar/cancelar, senha incorreta, troca, logout, teclado virtual, foco, roles e RLS | código inspecionado; browser pendente |
| Ficha | identidade, atributos, perícias, focos/EXP, domínio, natureza, Spiritus, traços, saúde, readonly, salvar e voltar | inventário e integração; regressão pendente |
| Inventário/Arsenal | criar/editar/inspecionar, equipar, carga, moedas, armazém, busca, filtros, PA, dice growth, imagens, nested dialogs | inspeção seletiva; regressão pendente |
| Combate | iniciativa, tick, HP, rolagem, troca de ambiente, cache, retry, concorrência | feedback e lazy implementados; regressão pendente |
| Rolagens | d10, vantagem/desvantagem, dano, animação, balde, teclado | preservar engine; regressão pendente |
| Atlas | mapa/verbete/explorar/cronologia, zoom, pan, camadas, escala, bacias, propostas, erro de imagem e retry | foco e timeout implementados; browser pendente |
| Assistente | chave/provider, mensagens, erro/timeout, consentimento, voz, leitura/escrita de ficha | inspeção seletiva; segurança e QA pendentes |
| Notas, descanso, guia, mod GM | edição/readonly, filtros, notas fixadas, confirmação, cancelamento, vazios | guia/balde e Modal compartilhado; demais QA pendentes |
| Global | modo reduzido, foco/Tab/Shift+Tab/Escape em camadas, retorno ao acionador, safe areas, 200% zoom, contraste, tela horizontal, offline e recuperação | correções base; validação visual pendente |

## Gate de execução
`bun install --frozen-lockfile` (Bun autorizado); `npm run check` (tsc, suíte, vite build); `npm run audit:release` (falha intencional enquanto SQL público). Em ambiente de teste sem dados de produção, repetir matriz acima, usar fixtures de rede e capturas 4 viewports; medir bundle e performance pre/post. Ação de release deve exigir revisão explícita; nenhuma integração automática.

## Evidências desta rodada
Leitura pós-commit: 17 checks de código/execução isolada (8 de pilha/overflow com DOM simulado + 9 de inspeção de contratos; não equivale a React/browser), zero divergências manifesto/lock, 10 políticas bloqueadoras; releaseReady=false. DNS de github.com indisponível no container; não executados lint/build/teste integral e QA visual. Sem dependências novas, sem mudanças em dados canônicos, engine ou schema. Não afirmar segurança, sincronização completa, ou melhoria medida de performance. As operações de login, gravação e lazy import precisam de homologação. Próximo: migração de segurança em homologação e execução do gate técnico antes de expandir escopo.
