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
-- Confirmed atomic deposit in the disposable staging database.
UPDATE public.characters SET character='{"identity":{"name":"Alice"},"inventory":{"currency":{"gold":2,"silver":3,"copper":4,"history":[]}}}'::jsonb WHERE username='alice';
UPDATE public.gamemaster SET campaign_notes='fixture private note'||E'\n\n---AURORA_CAMPAIGNS_V1---\n'||'{"campaigns":[{"id":"main","characterUsernames":["alice","bob"]}],"headquarters":{"main":{"schemaVersion":1,"revision":4,"gold":1,"treasuryRemainder":25}}}' WHERE id='gm';
SET ROLE anon;
DO $$ BEGIN BEGIN PERFORM aurora_deposit_hq('main','alice',4,now(),100,'','10000000-0000-0000-0000-000000000001'); RAISE EXCEPTION 'anonymous deposit'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: anonymous deposit denied'; END; END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ DECLARE rev timestamptz; r jsonb;
BEGIN
 SELECT updated_at INTO rev FROM characters WHERE username='alice';
 BEGIN PERFORM aurora_deposit_hq('main','bob',4,rev,100,'','10000000-0000-0000-0000-000000000002'); RAISE EXCEPTION 'foreign deposit'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign wallet deposit denied'; END;
 r:=aurora_deposit_hq('main','alice',4,rev,999999,'','10000000-0000-0000-0000-000000000003'); PERFORM test_assert(NOT (r->>'success')::boolean,'insufficient funds do not credit HQ');
 r:=aurora_deposit_hq('main','alice',4,rev,12345,'Contribuição','10000000-0000-0000-0000-000000000001'); PERFORM test_assert((r->>'success')::boolean AND r#>>'{headquarters,gold}'='2' AND r#>>'{headquarters,treasuryRemainder}'='2370','deposit credits exact copper');
 PERFORM test_assert((SELECT character#>>'{inventory,currency,gold}' FROM characters WHERE username='alice')='0' AND (SELECT character#>>'{inventory,currency,silver}' FROM characters WHERE username='alice')='79' AND (SELECT character#>>'{inventory,currency,copper}' FROM characters WHERE username='alice')='59','deposit debits exact copper');
 r:=aurora_deposit_hq('main','alice',4,rev,12345,'Contribuição','10000000-0000-0000-0000-000000000001'); PERFORM test_assert((r->>'duplicate')::boolean,'retry does not debit twice');
 r:=aurora_deposit_hq('main','alice',4,rev,1,'','10000000-0000-0000-0000-000000000004'); PERFORM test_assert(NOT (r->>'success')::boolean,'stale HQ revision denied');
END $$;
RESET ROLE;
SELECT test_assert((SELECT campaign_notes LIKE 'fixture private note%' FROM gamemaster WHERE id='gm'),'deposit preserves private GM notes');
SELECT test_assert((SELECT count(*) FROM aurora_hq_deposits)=1,'single idempotency record committed');
CREATE FUNCTION public.test_reject_hq_write() RETURNS trigger LANGUAGE plpgsql AS $$ BEGIN RAISE EXCEPTION 'fixture rejection' USING ERRCODE='23514'; END $$;
CREATE TRIGGER fixture_reject_hq_write BEFORE UPDATE ON public.gamemaster FOR EACH ROW EXECUTE FUNCTION public.test_reject_hq_write();
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ DECLARE rev timestamptz; BEGIN
 SELECT updated_at INTO rev FROM characters WHERE username='alice';
 BEGIN PERFORM aurora_deposit_hq('main','alice',5,rev,100,'Rollback','10000000-0000-0000-0000-000000000005'); RAISE EXCEPTION 'expected rejected HQ write'; EXCEPTION WHEN check_violation THEN RAISE NOTICE 'PASS: forced HQ write failure'; END;
 PERFORM test_assert((SELECT character#>>'{inventory,currency,silver}' FROM characters WHERE username='alice')='79','wallet debit rolled back when HQ write fails');
END $$;
RESET ROLE;
DROP TRIGGER fixture_reject_hq_write ON public.gamemaster;
DROP FUNCTION public.test_reject_hq_write();
SELECT test_assert((SELECT count(*) FROM aurora_hq_deposits)=1,'failed transfer did not create a request record');


-- Scoped campaign data is separate from the private GM envelope.
UPDATE public.gamemaster SET campaign_notes=campaign_notes::text WHERE id='gm';
UPDATE public.gamemaster SET campaign_notes='private fixture'||E'\n\n---AURORA_CAMPAIGNS_V1---\n'||'{"campaigns":[{"id":"main","characterUsernames":["alice","bob"]}],"headquarters":{"main":{"schemaVersion":1,"revision":5,"gold":2}},"clocks":{"main":{"schemaVersion":3,"revision":1,"elapsedDay":3,"minute":480,"calendars":[{"id":"tormenta","visible":true},{"id":"universal","visible":false}],"history":[{"recordedAt":"private"}]}}}' WHERE id='gm';
SET ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM aurora_read_campaign_context('main'); RAISE EXCEPTION 'anon context permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: anonymous context denied'; END;
 BEGIN PERFORM aurora_record_roll('main','fixture-1','{"testTitle":"Test"}'); RAISE EXCEPTION 'anon roll permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: anonymous roll denied'; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ DECLARE r jsonb; BEGIN
 r:=aurora_read_campaign_context('main');
 PERFORM test_assert(r#>>'{headquarters,gold}'='2' AND NOT (r::text LIKE '%private fixture%'),'player gets HQ without private notes');
 PERFORM test_assert(jsonb_array_length(r#>'{clock,calendars}')=1 AND NOT ((r->'clock') ? 'history'),'player gets only visible calendars');
 r:=aurora_record_roll('main','fixture-1','{"testTitle":"Test","rollerUsername":"bob","isGm":true,"createdAt":"fake"}');
 PERFORM test_assert(r->>'rollerUsername'='alice' AND r->>'isGm'='false' AND r->>'createdAt'<>'fake','roll identity and time are server controlled');
 r:=aurora_record_roll('main','fixture-1','{"testTitle":"Retry"}');
 PERFORM test_assert(r->>'testTitle'='Test','roll retries idempotent');
 BEGIN PERFORM aurora_set_roll_config('main','["alice"]'); RAISE EXCEPTION 'player config permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: player config denied'; END;
 BEGIN DELETE FROM aurora_roll_events; RAISE EXCEPTION 'roll deletion permitted'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: direct roll deletion denied'; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
SELECT test_assert((SELECT count(event_id) FROM aurora_roll_events)=1,'other campaign member reads durable roll');
DO $$ BEGIN BEGIN PERFORM aurora_record_roll('main','fixture-1','{"testTitle":"Spoof"}'); RAISE EXCEPTION 'roll id hijack'; EXCEPTION WHEN insufficient_privilege THEN RAISE NOTICE 'PASS: foreign roll id denied'; END; END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
SELECT aurora_set_roll_config('main','["alice"]');
SELECT test_assert((SELECT visible_sheet_keys FROM aurora_roll_config)='["alice"]'::jsonb,'GM roll config durable');
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000004',false);
SELECT test_assert((SELECT count(event_id) FROM aurora_roll_events)=0,'unlinked user cannot read rolls');
RESET ROLE;
DELETE FROM aurora_memberships WHERE username='alice';
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT test_assert((SELECT count(username) FROM characters)=0,'revoked membership loses access');
RESET ROLE;
