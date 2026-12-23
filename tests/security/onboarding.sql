-- Synthetic tests, after 01-auth-onboarding.sql. Never run in production.
BEGIN;
INSERT INTO public.aurora_memberships VALUES ('00000000-0000-0000-0000-000000000003','main','gm','gamemaster');
SET ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM public.aurora_request_link('alice'); RAISE EXCEPTION 'anonymous request permitted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM username FROM public.aurora_link_requests; RAISE EXCEPTION 'anonymous read permitted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000005',false);
DO $$ BEGIN
 BEGIN PERFORM public.aurora_request_link('alice'); RAISE EXCEPTION 'unconfirmed request permitted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
SELECT public.aurora_request_link('alice');
SELECT set_config('aurora.test_link_one',(SELECT request_id::text FROM public.aurora_link_requests),false);
DO $$ BEGIN
 BEGIN INSERT INTO public.aurora_memberships VALUES(auth.uid(),'main','gm','gamemaster'); RAISE EXCEPTION 'self grant permitted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.aurora_link_admin_list(); RAISE EXCEPTION 'player list permitted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 BEGIN PERFORM public.aurora_decide_link(auth.uid(),'alice',now(),true); RAISE EXCEPTION 'self approval permitted'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM public.aurora_link_requests) THEN RAISE EXCEPTION 'foreign claim exposed'; END IF;
END $$;
SELECT public.aurora_request_link('alice');
SELECT set_config('aurora.test_link_two',(SELECT request_id::text FROM public.aurora_link_requests),false);
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
DO $$ DECLARE r record;
BEGIN
 SELECT * INTO r FROM public.aurora_link_admin_list() WHERE request_id=current_setting('aurora.test_link_one')::uuid;
 IF r.username IS DISTINCT FROM 'alice' THEN RAISE EXCEPTION 'GM cannot see request'; END IF;
 BEGIN PERFORM public.aurora_decide_link(r.request_id,'bob',r.requested_at,true); RAISE EXCEPTION 'stale target approved'; EXCEPTION WHEN invalid_parameter_value THEN NULL; END;
 PERFORM public.aurora_decide_link(r.request_id,r.username,r.requested_at,true);
 SELECT * INTO r FROM public.aurora_link_admin_list() WHERE request_id=current_setting('aurora.test_link_two')::uuid;
 BEGIN PERFORM public.aurora_decide_link(r.request_id,r.username,r.requested_at,true); RAISE EXCEPTION 'duplicate character approved'; EXCEPTION WHEN unique_violation THEN NULL; END;
 PERFORM public.aurora_decide_link(r.request_id,r.username,r.requested_at,false);
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.aurora_memberships WHERE username='alice' AND role='player') THEN RAISE EXCEPTION 'approved link missing'; END IF;
 IF (SELECT count(*) FROM public.aurora_memberships)<>1 THEN RAISE EXCEPTION 'foreign membership exposed'; END IF;
END $$;
RESET ROLE;
ROLLBACK;
