-- AUDITORIA SOMENTE LEITURA: copiar para SQL Editor do projeto correto.
-- Não seleciona senhas, fichas, chaves ou conteúdo privado; não altera estruturas nem dados.
BEGIN READ ONLY;
SELECT current_database() AS database, now() AS checked_at;
SELECT c.relname AS table_name,c.relrowsecurity AS rls_enabled,c.relforcerowsecurity AS force_rls
FROM pg_class c JOIN pg_namespace n ON n.oid=c.relnamespace
WHERE n.nspname='public' AND c.relkind IN ('r','p') ORDER BY c.relname;
SELECT schemaname,tablename,policyname,roles,cmd,qual,with_check
FROM pg_policies WHERE schemaname='public' ORDER BY tablename,policyname;
SELECT table_name,column_name,data_type,is_nullable
FROM information_schema.columns WHERE table_schema='public' ORDER BY table_name,ordinal_position;
SELECT n.nspname AS schema_name,p.proname AS function_name,
 pg_get_function_identity_arguments(p.oid) AS arguments,p.prosecdef AS security_definer,
 has_function_privilege('anon',p.oid,'EXECUTE') AS anon_can_execute,
 has_function_privilege('authenticated',p.oid,'EXECUTE') AS authenticated_can_execute
FROM pg_proc p JOIN pg_namespace n ON n.oid=p.pronamespace
WHERE n.nspname='public' AND p.proname LIKE 'aurora_%' ORDER BY p.proname;
SELECT table_name,grantee,privilege_type FROM information_schema.role_table_grants
WHERE table_schema='public' AND grantee IN ('anon','authenticated','PUBLIC') ORDER BY table_name,grantee,privilege_type;
SELECT table_name,column_name,grantee,privilege_type FROM information_schema.role_column_grants
WHERE table_schema='public' AND grantee IN ('anon','authenticated','PUBLIC') ORDER BY table_name,column_name,grantee,privilege_type;
SELECT pubname,schemaname,tablename FROM pg_publication_tables WHERE schemaname='public' ORDER BY pubname,tablename;
SELECT count(*) AS auth_user_count FROM auth.users;
SELECT to_regclass('public.aurora_memberships') AS membership_table,
 to_regclass('public.aurora_hq_deposits') AS deposit_table,
 to_regclass('public.aurora_roll_events') AS roll_ledger,
 to_regclass('public.aurora_roll_config') AS roll_config;
ROLLBACK;
