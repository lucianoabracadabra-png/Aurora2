# Aurora2 — estabilização rodada 02
Base: merge 8c6185d (Ciclo Mereen 06 + estabilização 01). Branch stabilization-cycle-02. Estratégia: refatoração profunda por fronteiras arquiteturais, com integração progressiva. Não alterar dados canônicos, banco de produção nem fazer merge automático.

## Entregas e estado
| Frente | Implementação | Estado / risco |
|---|---|---|
| Persistência | saveQueue.mjs + contrato tipado, sheetPersistence e battlePersistence; journal antes do envio, snapshot imutável, uma escrita por entidade, revisão confirmada para próxima escrita, retry, recuperação explícita, exportar/descartar | testes unitários isolados; integração React e rede pendente |
| Conflitos | CAS por updated_at em fichas e combate, sem fallback Express não versionado; nenhuma escrita sem revisão conhecida; atualização de HP e iniciativa verificadas | depende de revisão Supabase; múltiplos clientes precisam teste real |
| Segurança | verifiedAuth.ts candidato, SQL staging protegido e rollback, plano de RLS/roles | NÃO ativado; 10 políticas legadas bloqueiam release |
| Testes | 12 cenários da fila, CI queue/application/release-security | runner GitHub iniciado; aguardar resultados concretos |
| Modularização | serviços de persistência, SyncDraftBanner, loader do Atlas | App/Inventory/Dice/Battle ainda grandes; não refatorados por completo |
| Cosmic UI | componentes de recuperação e estados reais, labels acessíveis, títulos flexíveis | visual em navegador pendente; saída animada não implementada |
| Mobile-first | filtros Atlas recolhíveis, formulários de diálogo 16px em coarse pointer, ações flexíveis | regressão individual dos fluxos não executada |
| Performance | lazy Atlas, separação loader, lazy Battle Tracker existente | medir chunks/tempo de carga em build; não prometer ganho |
| Cartografia | foco visível em elementos SVG, camadas e controles adaptáveis | sem alteração de geometrias, rotas, escalas ou lore |

## Contrato da persistência
1. A edição elegível cria um snapshot local por ator e entidade (namespaces ficha/combate distintos). Falha de quota deixa rascunho em memória e aviso; não garantir recuperação após fechar. Dados de jogo no localStorage não são criptografados.
2. A fila coalesce edições, serializa o envio por entidade, envia apenas com revisão conhecida; CAS no banco condiciona UPDATE à revisão anterior. A revisão confirmada alimenta o próximo snapshot. Uma resposta remota sem confirmação não limpa o rascunho.
3. Ao trocar ficha, flush dos registros ativos da mesma sessão e proteção contra respostas antigas; nenhum timer de ficha é cancelado apenas por troca. Troca de conta estaciona drafts da outra conta; restauro explícito. Um envio já em curso não pode ser cancelado no servidor.
4. Peer sheet_update é invalidação e leitura confirmada; não usar timestamp do peer como CAS. Proteção de rascunho contra atualização remota. O combate busca revisão confirmada e conserva rascunho pendente; eventos legados de iniciativa/HP ainda precisam migração para canal privado e RPC de operação específica.
5. Conflito não é merge automático nem rebase; exportar o rascunho, consultar a versão remota em ambiente controlado e reconciliar manualmente. Descarte exige confirmação; sem revisão remota (offline) a fila não escreve. O novo CAS deliberadamente não usa Express legado; instalação puramente filesystem precisa adapter CAS equivalente antes de adoção.
6. Limites: filas em memória por instância e journal local não garantem coordenação de múltiplas abas; CAS protege o servidor, não resolve colisão de journal entre abas. Revisão timestamp é transição, não versão monotônica gerada no servidor. Persistência de outros fluxos (cadastro, exclusão, configuração, notas fora da ficha, rolagens) e endpoints legados exigem auditoria. Rascunhos sensíveis devem ser exportados somente para armazenamento confiável. Nenhuma alteração de schema aplicada.

## Gate técnico e segurança
- node --test tests/save-queue.test.mjs, bun install --frozen-lockfile, bun run lint, bun run test, bun run build.
- GitHub Actions: jobs independentes queue, application e release-security. AuditRelease continua bloqueando pelo schema legado, inclusive se build verde. Não remover gate para fazer passar.
- SQL candidato em docs/security/rls-cutover.STAGING.sql exige guard e rollback; nenhum rollout. verifiedAuth.ts não é integrado ao login legado. Próximo: provisionamento de staging, RPCs de ações do jogador, cliente e servidor autenticados, canais privados, rotação de credenciais; teste de roles e backup antes de qualquer alteração real.
- Acesso de clone local falha por DNS. Testes isolados da fila executados com código recuperado e relógio simulado. Não afirmar QA visual, teste completo React, migração real ou autorização resolvida.

## Backlog ordenado
| Prioridade | Entrega seguinte | Aceitação |
|---|---|---|
| P0 | Validar CI, corrigir todos os erros de compilação/testes | evidência de jobs, sem mascarar falha |
| P0 | Testar fila no navegador com duas sessões, troca A/B/A, offline, quota, recarga, concorrência, logout | nenhuma troca grava ficha errada; nenhum conflito sobrescrito |
| P0 | Segurança staging (Auth, RPC, RLS, Express, Realtime) | matriz de roles negando acessos indevidos, sem exposição de password |
| P0 | Revisão monotônica server-side, operações atômicas de combate, multi-tab e journal | conflitos explícitos e recuperação demonstrada |
| P1 | Extrair hooks de sessão, roster, navegação, ficha e combate | testes antes/depois, interfaces públicas preservadas |
| P1 | Decompor inventário e dados em feature modules | paridade de filtros, edição, equipamento, moedas, PA e dice growth |
| P1 | QA Cosmic UI em 360/390/768/1440, modais, teclado, animações, reduced motion | screenshots e regressão por ferramenta |
| P1 | Profiling do bundle, render, imagens e Atlas | métricas reais, sem prejuízo de interação |
| P2 | Cartografia V2 com revisão de trajetos e registro de mapas | não canonizar hipóteses nem alterar geometria sem autorização |

## CI — primeira execução confirmada
Run 47329996613: queue verde, 12/12, Node 22; release-security vermelho intencional (10 políticas públicas, 0 divergências de manifesto). Application falhou antes de compilar: Bun 1.3.5 não reconhece lockfileVersion 2. A documentação oficial (https://bun.com/blog/bun-v1.4) confirma introdução do formato em 1.4; runner atualizado para 1.4.4, sem modificar lockfile. Reexecução automática no push. Teste de namespace acrescentado; 12 cenários e namespace executados isoladamente após fix de timer, zero timers residuais.

CI: a instalação congelada passou com Bun 1.4.4. O lint revelou ausência das declarações React; resolução real no runner 47330693972 gerou @types/react 19.3.3 e @types/react-dom 19.3.0. Manifests recuperados do runner e incorporados; removido job temporário de resolução. Corrigidos tipos legados, rótulo de modificador, símbolo de raridade e prioridade do campo Spiritus canônico no descanso (fórmula preservada). Novo CI necessário.


## Rodada 02.2
Ver [ESTABILIZACAO_RODADA_02_2.md](./ESTABILIZACAO_RODADA_02_2.md): snapshots imutáveis multi-aba, fila de combate por sessão, SQL staging com RPCs/revisões, 56 testes, 26 assertions PostgreSQL e 11 cenários Chromium aprovados (run 47368827263). Gate de segurança legado continua bloqueado.


## Rodada 02.3
Ver [ESTABILIZACAO_RODADA_02_3.md](./ESTABILIZACAO_RODADA_02_3.md): reconciliação explícita por campo, sessão modularizada, RPCs versionadas sem UPDATE direto no candidato, lazy do catálogo, CI 65 testes, 34 verificações SQL e 12 cenários browser. Gate de produção permanece bloqueado.


## Rodada 02.4
Ver [ESTABILIZACAO_RODADA_02_4.md](./ESTABILIZACAO_RODADA_02_4.md): motores de inventário, combate e dados extraídos; animação de saída compartilhada; RPC granular candidata. CI 79 testes, 45 verificações SQL, 17 cenários Chromium. Gate de produção bloqueado.


## Rodada 02.5
Ver [ESTABILIZACAO_RODADA_02_5.md](./ESTABILIZACAO_RODADA_02_5.md): painéis extraídos, lazy de seis ferramentas, catálogo responsivo, contexto por conta/ficha e timeline em janelas. CI 83 testes, 45 verificações SQL e 19 Chromium; gate legado bloqueado.
