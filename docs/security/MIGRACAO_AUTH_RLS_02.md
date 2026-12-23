# Migração Auth/RLS — plano de corte, rodada 02
Estado: preparação, não ativado. Não executar no banco de produção. O SQL de instalação legado permanece intacto; contém permissões públicas e credenciais legadas. O novo adapter verifiedAuth não substitui login atual até haver homologação. O arquivo rls-cutover.STAGING.sql exige sinal explícito de staging e termina em ROLLBACK. Não alterar isso sem autorização e backup.

## Sequência
1. Criar projeto de homologação com fixtures sintéticas, inventariar políticas, grants, funções, canais e endpoints reais. Backup/exportação autorizado; não copiar senhas nem dados pessoais desnecessários.
2. Provisionar contas Supabase Auth e associação administrada aurora_memberships (uma mesa main, role no servidor). Rotacionar credenciais legadas; excluir senhas em texto do banco/cache/histórico apenas com plano aprovado.
3. Migrar SELECT explícito sem password, login por Auth e getUser, logout e expiração. Não confiar em role/username do cache local. Reautorizar cada API por JWT verificado e cada RPC por auth.uid(); proteger registro/exclusão e notas do GM. Revogar acesso anônimo.
4. RLS: membros leem fichas da mesa; jogador atualiza a própria; GM atualiza fichas e estado global. Grant por coluna exclui password. Operações do jogador sobre HP/iniciativa requerem RPC transacional com entidade e identidade validadas, não update de JSON global; versão gerada no servidor. O SQL candidato bloqueia essas operações até RPCs existirem. Insert/delete devem ser operações administrativas verificadas.
5. Realtime: migrar de canal compartilhado público para canal privado autorizado da mesa; BroadcastChannel local não constitui autenticação. Peer é invalidação, não autoridade. Testar revogação e expiração. Proteger chaves de IA fora do cache persistente, CSP e logs. Express local não é atalho de autorização.
6. Testar matriz: anon negado; jogador A lê mesa e edita apenas A; jogador B não edita A; GM edita autorizado; sessão revogada negada; senha nunca retornada; conflito e erro de rede sem fallback indevido. Testar acesso cross-campaign antes de ampliar modelo.
7. Homologar preview separado, preservar ids/dados canônicos, aprovar janela de migração, backup e rollback documentado. Não aplicar RLS de produção nesta rodada.

Limites: nenhuma conta criada, credencial rotacionada, consulta de produção, SQL aplicado ou política real verificada. O adapter e a SQL são candidatos; faltam RPCs, migração do cliente/Express/realtime e testes de integração reais. A autorização legada permanece insegura; CAS é integridade, não autorização.


## Rodada 02.2
Candidato SQL agora contém revisões monotônicas e RPCs HP/iniciativa de combatente existente, 26 assertions aprovadas em PostgreSQL 16 sintético. Adaptador createStagingAuth usa cliente independente e exige config; não conectado ao login legado. Faltam Auth real/PostgREST/Realtime privado, onboarding, cadastro/exclusão e migração do cliente/API; nenhuma execução em produção. Relatório ../ESTABILIZACAO_RODADA_02_2.md.


## Rodada 02.3
O SQL candidato revoga UPDATE direto das três tabelas e exige RPCs aurora_save_sheet, aurora_save_battle e aurora_save_gm com revisão, papel e locks de registro. gmModifiers protegido contra jogador. createStagingAuth expõe os novos contratos. PostgreSQL sintético aprovado (34 verificações); nenhum rollout real, falta migração cliente/API e staging Auth/PostgREST/Realtime. Ver ../ESTABILIZACAO_RODADA_02_3.md.


## Rodada 02.4
RPC candidata aurora_combat_action cobre avanço AP, undo e condição com revisão e ownership; tipo player obrigatório nas operações de jogador. 45 assertions em PostgreSQL descartável, adapter staging não ativado. Identidade de combatente legado exige associação explícita. Migração de Auth/API/Realtime ainda pendente, sem banco de produção alterado.

## Rodada 02.5 — auditoria de persistência
A candidata inclui leitura restrita de projeção HQ/calendários (sem notas GM, sem calendários privados publicados para jogador), aurora_record_roll e aurora_set_roll_config com identidade verificada e horário do servidor. O depósito mantém trilhas de transações e verifica Auth no cliente. O adapter staging expõe contratos, não está ativado no login legado. Ver [auditoria de persistência](../supabase/AUDITORIA_PERSISTENCIA.md). Não executar o schema legado nem a candidata em produção.
