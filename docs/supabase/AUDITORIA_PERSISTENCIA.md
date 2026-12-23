# Aurora2 — persistência e segurança
Revisão do código de main em 23/12/2026. Não é inventário do banco vivo. Sem alteração de produção nesta rodada.

## Mapa
| Informação | Destino atual | Estado |
|---|---|---|
| Ficha: identidade, atributos, perícias, saúde, recursos, equipamentos, itens, dinheiro, notas, EXP, notificações | characters.character JSON, revisão updated_at | escrita confirmada no Supabase (fila/rascunho local em caso de falha) |
| Locais efetivamente atribuídos a itens | characters.character.inventory | já persistidos; lista de sugestões antes era global/local, agora novos locais são salvos na ficha junto com o item |
| Kit de perícias de combate | characters.character.combatSkillKit | antes local por login; alteração confirmada agora segue a fila da ficha; preferência antiga continua como fallback do próprio login, não de outras fichas |
| Saldo e histórico monetário do personagem e QG | characters.character.inventory.currency, gamemaster.campaign_notes envelope headquarters | já persistidos; abolido descarte dos históricos monetários em 30/200 novas entradas; a normalização carrega moedas sem perda de valor |
| Campanhas, distribuição de EXP, QG, ocupações, instalações, inventário do QG, cofre, EXP e relógio | gamemaster.campaign_notes (envelope) | gravação CAS versionada; QG/relógio inicial sem registro são apenas defaults, mestre publica explicitamente |
| Cronologia | workspace.clocks[campaignId] | já salva; passa a registrar histórico de publicação com revisão, dia anterior e atual, datas de calendários e timestamp UTC do cliente |
| Battle Tracker | battle.data + version/updated_at | fila e revisão, cache não é confirmação |
| Balde de rolagens e sua configuração | localStorage + broadcast; Express local grava em arquivo | NÃO persistidos no Supabase em hospedagem; janela visível/cache de 80 não é arquivo histórico |
| Aurora: conversas por conta/ficha/provedor, modelos, escolha de provedor | localStorage (até 80 mensagens por provedor) | não sincronizados; conversas privadas exigem tabelas por auth.uid() e retenção |
| Ordem de apps/pastas, preferências de interface, nota fixada e posição do widget, seleção de ficha | localStorage; alguns filtros/scroll/Atlas em memória | preferências, não estado canônico; migrar preferencias estáveis por usuário/dispositivo |
| Rascunhos de formulários e filas offline, alterações de level-up/QG/relógio não publicadas | armazenamento local/memória | explicitamente não confirmados; não sobrescrever remoto; backup/reconciliação por autor após Auth |
| Sessão/login legado | cache de sessão + credenciais legadas em tabelas/arquivos | inseguro: migrar Auth; nunca replicar credenciais/tokens como dados de jogo |
| Chaves Gemini/Groq | localStorage do navegador ou variáveis de ambiente no servidor | segredo: nunca salvar em tabela pública, nem sincronizar valores sem cofre/proxy autenticado |
| Atlas, catálogos, regras e dados autorais estáticos | Git, assets | versionados; só migrar o que virar estado editável de campanha |

Existem limites históricos adicionais (EXP e log do QG até 200, notificações/combate e histórico recente); separar ledger completo de janela UI em vez de depender de JSON de tamanho crescente. Registros já descartados pelo código antigo não são recuperados por mudar o limite. Cache compartilhado legado não deve ser importado automaticamente para uma conta/ficha; nomes antigos de locais permanecem no navegador e podem ser escolhidos/recriados explicitamente. Preservar histórico recente de rolagens dos navegadores até haver importação com procedência verificada.

## Cronologia
O eixo neutro é elapsedDay (um inteiro da campanha); cada calendário publica uma âncora {date,elapsedDay}. translateCalendarDate converte através desse eixo. Acordo é o rótulo de gameplay; o minuto legado não é apresentado nem editado na interface, fica apenas para preservar registros e semântica de virada antiga das Lágrimas. O horário real de publicação é timestamp ISO UTC, diferente do dia fictício; na futura migração Auth o servidor deve gerar esse instante. Nenhum calendário é avançado pelo relógio de parede. Acordo 537 é ano canônico; data intra-anual inicial é referência até publicação do mestre. Corpus 1537 é ruptura do T3, NÃO a equivalência ao Acordo 537; Luz possui referência anual, não âncora diária. Não inventar equivalências de calendário não publicado.

## Ordem de implantação
1. Executar [auditoria.READONLY.sql](auditoria.READONLY.sql) no SQL Editor do projeto, sem expor resultados privados. Verificar backup/exportação/restauração. Conferir security advisor e grants efetivos, inclusive RPC.
2. Rotacionar senhas de mestre e fichas que tenham sido reutilizadas a partir de valores legados públicos. Código contém sementes/credenciais antigas no server.ts, arquivos data e schema; histórico Git é separado. Considerar tornar repo privado; auditar histórico, tokens e deploys. .env está ignorado exceto .env.example; chave publishable do frontend é pública por design. Não colocar service role, sb_secret, Gemini/Groq ou senha DB em Git/browser. Revisar servidor Express e endpoint de IA antes de permitir secrets de servidor: autenticação e autorização são obrigatórias.
3. Em staging sintético: [rls-cutover.STAGING.sql](../security/rls-cutover.STAGING.sql), guard e ROLLBACK preservados; CI aplica apenas ao PostgreSQL descartável. Inclui RPC atômica aurora_deposit_hq, leitura de projeção de campanha e ledger de rolagens/config. Sem grants anônimos novos. O ledger registra autor e hora no servidor e mantém eventos, embora a UI mostre só últimos 80.
4. Provisionar contas Auth e vínculo administrado. Adaptador verifiedAuth ganha contratos para projeção, depósito, rolagens e configuração, mas produção ainda usa login legado. Completar CRUD/QG/ocupação, relógio/relógio-história, registro e exclusão, permissões por campanha e realtime privado. Não usar RPC como atalho para ignorar RLS.
5. Homologar cliente completo no projeto separado; testar anon, jogadores A/B, GM, revogação, perda de rede, conflito/concorrência, idempotência, rollback, backups e migração de rascunhos. Só depois ativar corte real em produção, mediante autorização. Não executar supabase_schema.sql (destrutivo). Não substituir ROLLBACK por COMMIT em produção.
6. Após Auth: conversas privadas, prefs, importação consentida de histórico/recovery, log de recursos/EXP, notificação e eventos de batalha append-only. Metadados de sessão continuam locais, segredos ficam em ambiente seguro; não prometer sincronização de dados não salvos.
