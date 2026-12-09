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
 BEGIN UPDATE characters SET name='Denied' WHERE username='alice'; RAISE EXCEPTION 'direct sheet update permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: direct sheet write without CAS denied'; END;
 SELECT updated_at INTO old_revision FROM characters WHERE username='alice';
 BEGIN PERFORM aurora_save_sheet('bob',old_revision,'{}','Denied','#aaa'); RAISE EXCEPTION 'foreign sheet permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: player cannot write another sheet'; END;
 BEGIN PERFORM aurora_save_sheet('alice',old_revision,'{"gmModifiers":{"Força":1}}','Denied','#aaa'); RAISE EXCEPTION 'GM modifier write permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: player cannot change GM modifiers'; END;
 r:=aurora_save_sheet('alice',old_revision,'{"identity":{"name":"Updated"}}','Updated','#aaa'); new_revision:=(r->>'revision')::timestamptz;
 PERFORM test_assert((r->>'success')::boolean AND new_revision>old_revision,'own sheet RPC; server monotonic revision');
 r:=aurora_save_sheet('alice',old_revision,'{}','Stale','#aaa'); PERFORM test_assert((r->>'conflict')::boolean,'stale CAS denied');
 BEGIN UPDATE battle SET data='{}' WHERE id='main'; RAISE EXCEPTION 'direct battle update permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: direct battle write denied'; END;
 BEGIN PERFORM aurora_save_battle(now(),'{}'); RAISE EXCEPTION 'player replaced battle'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: player cannot replace battle JSON'; END;
 BEGIN PERFORM aurora_save_gm(now(),'Denied',ARRAY[]::text[],'Denied'); RAISE EXCEPTION 'player wrote GM notes'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: player cannot write GM notes'; END;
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
 -- Synthetic fixture's entity needs timeline keys to exercise real action semantics.
 BEGIN PERFORM aurora_combat_action('player-bob',new_revision,'advance',3); RAISE EXCEPTION 'foreign AP permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign action denied'; END;
 BEGIN PERFORM aurora_combat_action('player-alice',new_revision,'advance',0); RAISE EXCEPTION 'invalid AP permitted'; EXCEPTION WHEN invalid_parameter_value THEN RAISE NOTICE 'PASS: zero delay denied'; END;
 r:=aurora_combat_action('player-alice',new_revision,'condition',NULL,false,false,'Lento'); PERFORM test_assert((r->>'success')::boolean,'own condition toggled');
 PERFORM test_assert((SELECT data#>'{entities,0,conditions}' FROM battle)='["Lento"]'::jsonb,'condition recorded on owned entity');
 r:=aurora_combat_action('player-alice',new_revision,'condition',NULL,false,false,'Lento'); PERFORM test_assert((r->>'conflict')::boolean,'stale condition operation conflicts');
 SELECT updated_at INTO new_revision FROM battle;
 r:=aurora_combat_action('player-alice',new_revision,'condition',NULL,false,false,'Lento'); PERFORM test_assert((r->>'success')::boolean AND (SELECT data#>'{entities,0,conditions}' FROM battle)='[]'::jsonb,'condition removal');
 SELECT updated_at INTO new_revision FROM battle;
 r:=aurora_combat_action('player-alice',new_revision,'advance',3,true,false); PERFORM test_assert((r->>'success')::boolean,'own AP action accepted');
 PERFORM test_assert((SELECT data#>>'{entities,0,currentTick}' FROM battle)='10','AP advances from global tick');
 PERFORM test_assert((SELECT data#>>'{entities,0,consecutiveDefenses}' FROM battle)='1','defense chain increments');
 SELECT updated_at INTO new_revision FROM battle;
 r:=aurora_combat_action('player-alice',new_revision,'undo'); PERFORM test_assert((r->>'success')::boolean AND (SELECT data#>>'{entities,0,currentTick}' FROM battle)='7','undo preserves legacy fromTick semantics');
 PERFORM test_assert((SELECT data->>'currentTick' FROM battle)='7','scoped action leaves global tick unchanged');
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$ BEGIN BEGIN PERFORM aurora_save_sheet('alice',now(),'{}','Denied','#aaa'); RAISE EXCEPTION 'foreign sheet permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: second player cannot write first sheet'; END; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
SELECT test_assert((SELECT count(id) FROM gamemaster)=1,'GM reads GM notes');
DO $$ DECLARE old_revision timestamptz; before_version bigint; r jsonb; snap jsonb;
BEGIN
 SELECT updated_at INTO old_revision FROM characters WHERE username='bob'; r:=aurora_save_sheet('bob',old_revision,'{"identity":{"name":"GM edit"}}','GM edit','#bbb'); PERFORM test_assert((r->>'success')::boolean,'GM edits another sheet');
 SELECT version,updated_at,data INTO before_version,old_revision,snap FROM battle WHERE id='main';
 BEGIN UPDATE battle SET version=0 WHERE id='main'; RAISE EXCEPTION 'GM bypassed revision'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: even GM cannot bypass CAS'; END;
 r:=aurora_save_battle(old_revision,jsonb_set(snap,'{currentTick}','8')); PERFORM test_assert((r->>'version')::bigint=before_version+1,'server increments battle version');
 r:=aurora_save_battle(old_revision,snap); PERFORM test_assert((r->>'conflict')::boolean,'GM stale battle snapshot conflicts');
 SELECT updated_at INTO old_revision FROM gamemaster WHERE id='gm'; r:=aurora_save_gm(old_revision,'GM',ARRAY['alice','bob'],'Updated notes'); PERFORM test_assert((r->>'success')::boolean,'GM notes versioned RPC');
 r:=aurora_save_gm(old_revision,'GM',ARRAY['alice'],'Stale notes'); PERFORM test_assert((r->>'conflict')::boolean,'GM stale notes conflict');
END $$;
RESET ROLE;
DELETE FROM aurora_memberships WHERE username='alice';
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT test_assert((SELECT count(username) FROM characters)=0,'revoked membership loses access');
RESET ROLE;
