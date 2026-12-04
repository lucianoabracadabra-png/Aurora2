-- Run only after staging candidate installed in disposable synthetic database.
INSERT INTO public.aurora_memberships VALUES
 ('00000000-0000-0000-0000-000000000001','main','alice','player'),
 ('00000000-0000-0000-0000-000000000002','main','bob','player'),
 ('00000000-0000-0000-0000-000000000003','main','gm','gamemaster');
CREATE FUNCTION public.test_assert(ok boolean,label text) RETURNS void LANGUAGE plpgsql AS $$ BEGIN IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %',label; END IF; RAISE NOTICE 'PASS: %',label; END $$;
SET ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM username FROM public.characters; RAISE EXCEPTION 'anonymous read permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: anonymous read denied'; END;
 BEGIN PERFORM public.aurora_patch_health('player-alice',now(),'{}'); RAISE EXCEPTION 'anonymous RPC permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: anonymous RPC denied'; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
SELECT test_assert((SELECT count(username) FROM characters)=0,'unlinked user cannot read campaign');
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT test_assert((SELECT count(username) FROM characters)=2,'member reads campaign sheets');
SELECT test_assert((SELECT count(id) FROM gamemaster)=0,'player cannot read GM notes');
DO $$ DECLARE n integer; old_revision timestamptz; new_revision timestamptz; r jsonb; health jsonb;
BEGIN
 BEGIN PERFORM password FROM characters; RAISE EXCEPTION 'password exposed'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: password column denied'; END;
 BEGIN UPDATE aurora_memberships SET role='gamemaster'; RAISE EXCEPTION 'role escalated'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: role escalation denied'; END;
 UPDATE characters SET name='Denied' WHERE username='bob'; GET DIAGNOSTICS n=ROW_COUNT; PERFORM test_assert(n=0,'player cannot write another sheet');
 SELECT updated_at INTO old_revision FROM characters WHERE username='alice';
 UPDATE characters SET name='Updated',updated_at='2000-01-01' WHERE username='alice' AND updated_at=old_revision RETURNING updated_at INTO new_revision;
 PERFORM test_assert(new_revision>old_revision,'own sheet update; server monotonic revision');
 UPDATE characters SET name='Stale' WHERE username='alice' AND updated_at=old_revision; GET DIAGNOSTICS n=ROW_COUNT; PERFORM test_assert(n=0,'stale CAS denied');
 UPDATE battle SET data='{}' WHERE id='main'; GET DIAGNOSTICS n=ROW_COUNT; PERFORM test_assert(n=0,'player cannot replace battle JSON');
 SELECT updated_at,data#>'{entities,0,health}' INTO old_revision,health FROM battle WHERE id='main';
 health:=jsonb_set(health,'{head,0}','"simple"');
 BEGIN PERFORM aurora_patch_health('player-bob',old_revision,health); RAISE EXCEPTION 'foreign HP write permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign HP denied'; END;
 BEGIN PERFORM aurora_patch_health('player-alice',old_revision,'{}'); RAISE EXCEPTION 'malformed HP accepted'; EXCEPTION WHEN invalid_parameter_value THEN RAISE NOTICE 'PASS: malformed HP denied'; END;
 r:=aurora_patch_health('player-alice',old_revision,health); PERFORM test_assert((r->>'success')::boolean,'own health RPC succeeds');
 PERFORM test_assert((SELECT data->>'currentTick' FROM battle)='7','health preserves current tick');
 PERFORM test_assert((SELECT data#>>'{entities,1,health,head,0}' FROM battle)='none','health preserves other entity');
 r:=aurora_patch_health('player-alice',old_revision,health); PERFORM test_assert((r->>'conflict')::boolean,'stale health RPC conflicts');
 SELECT updated_at INTO new_revision FROM battle;
 r:=aurora_submit_initiative('player-alice',new_revision,'obsolete',12); PERFORM test_assert((r->>'conflict')::boolean,'obsolete initiative request conflicts');
 r:=aurora_submit_initiative('player-alice',new_revision,'fixture-1',12); PERFORM test_assert((r->>'success')::boolean,'own initiative RPC succeeds');
 PERFORM test_assert((SELECT data#>>'{entities,0,initiative}' FROM battle)='12','initiative stored');
 SELECT updated_at INTO new_revision FROM battle;
 r:=aurora_submit_initiative('player-alice',new_revision,'fixture-1',15); PERFORM test_assert((r->>'conflict')::boolean,'duplicate initiative conflicts');
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$ DECLARE n integer; BEGIN UPDATE characters SET name='Denied' WHERE username='alice'; GET DIAGNOSTICS n=ROW_COUNT; PERFORM test_assert(n=0,'second player cannot write first sheet'); END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
SELECT test_assert((SELECT count(id) FROM gamemaster)=1,'GM reads GM notes');
DO $$ DECLARE n integer; before_version bigint; after_version bigint; BEGIN UPDATE characters SET name='GM edit' WHERE username='bob'; GET DIAGNOSTICS n=ROW_COUNT; PERFORM test_assert(n=1,'GM edits another sheet'); SELECT version INTO before_version FROM battle; UPDATE battle SET data=jsonb_set(data,'{currentTick}','8'),version=0 WHERE id='main' RETURNING version INTO after_version; PERFORM test_assert(after_version=before_version+1,'server ignores client battle version'); END $$;
RESET ROLE;
DELETE FROM aurora_memberships WHERE username='alice';
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT test_assert((SELECT count(username) FROM characters)=0,'revoked membership loses access');
RESET ROLE;
