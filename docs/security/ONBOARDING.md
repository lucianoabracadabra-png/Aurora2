# Migração de acesso em fases

1. **Proteção incremental**: executar `02-legacy-safety-net.sql` uma única vez depois do teste. Snapshot interno sem copiar a coluna de senha; acesso limitado ao administrador SQL. Guardar também backup externo seguro. Revoga TRUNCATE/REFERENCES/TRIGGER, mas mantêm-se as permissões públicas legadas de funcionamento. 
2. **Vínculos Auth**: executar `01-auth-onboarding.sql` (somente aditivo). Confirmar configuração de e-mail e redirect do projeto. A opção Conta segura não troca a sessão da ficha: cada jogador cria uma conta com senha exclusiva, confirma e solicita o vínculo. 
3. **Primeiro mestre**: somente via administrador SQL, depois de identificar por um canal confiável o usuário Auth confirmado do mestre. Não usar as senhas anteriores nem conceder papel com base em metadados editáveis. Modelo: 
```sql
INSERT INTO public.aurora_memberships(user_id,campaign_id,username,role)
SELECT id,'main','gm','gamemaster' FROM auth.users
WHERE id = 'UUID_CONFIRMADO_DO_MESTRE'::uuid AND email_confirmed_at IS NOT NULL;
```
Substituir o UUID com o valor conferido; confirmar exatamente uma linha inserida. O mestre aprova as solicitações no app conferindo o código aleatório que o jogador envia por um canal conhecido.
4. **Histórico de rolagens**: executar `03-roll-ledger.sql` após os vínculos. Novas rolagens de uma conta confirmada vinculada à ficha ativa são registradas no Supabase; a tela marca registros sem confirmação. Registros antigos/locais não são promovidos automaticamente a evidência autenticada. A configuração do mestre é persistida quando a conta está vinculada. O legado continua funcionando durante a transição.
5. **RPC de depósito com trava**: `04-deposit-gated.sql` instala a função e a tabela de idempotência sem movimentar fundos. A função recusa mesmo um jogador vinculado enquanto existirem permissões anônimas de leitura, permissões diretas de escrita ou ausência dos triggers de revisão. O teste confirma bloqueio no legado e a suíte de cutover confirma transações atômicas após as novas políticas. Não antecipar a liberação.
6. **Cutover**: só depois de testar o transporte autenticado para TODAS as operações e estabelecer vínculos suficientes. A versão `rls-cutover.STAGING.sql` continua exclusiva para homologação, com guard e rollback. Não executá-la em produção. O depósito atômico, escrita de ficha, dados do mestre e combate exigem as RPCs e o fim das permissões anônimas. Não liberar transferência parcial. 
7. **Migração final**: trocar RLS/grants, sincronização segura, auditar rollout e rotacionar/remover senhas antigas. O teste de segurança legado deve permanecer vermelho até a correção real.

A aprovação de vínculo não concede acesso de mestre. Não há alterações em dinheiro, ficha, QG ou relógios por esse fluxo. O e-mail Auth e o UUID do usuário não são expostos ao mestre na lista: somente ficha, código aleatório e horário do pedido. A sessão de pré-cadastro tem storage próprio, sem confiar em credenciais legadas. Não armazenar credenciais Auth no Git.
