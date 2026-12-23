BEGIN;
INSERT INTO public.aurora_memberships VALUES ('00000000-0000-0000-0000-000000000001','main','alice','player'),('00000000-0000-0000-0000-000000000002','main','bob','player'),('00000000-0000-0000-0000-000000000003','main','gm','gamemaster'),('00000000-0000-0000-0000-000000000005','main','unconfirmed','player');
SET ROLE anon;
DO $$ BEGIN
 BEGIN PERFORM public.aurora_record_roll('main','one','{"testTitle":"Test"}'); RAISE EXCEPTION 'Anonymous roll succeeded'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
RESET ROLE;
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000005',false);
DO $$ BEGIN
 BEGIN PERFORM public.aurora_record_roll('main','one','{"testTitle":"Test"}'); RAISE EXCEPTION 'Unconfirmed account roll succeeded'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ DECLARE a jsonb;b jsonb;
BEGIN
 a:=public.aurora_record_roll('main','one','{"testTitle":"Test","rollerUsername":"gm","isGm":true,"persistence":"local"}');
 b:=public.aurora_record_roll('main','one','{"testTitle":"Duplicate"}');
 IF a IS DISTINCT FROM b OR a->>'rollerUsername'<>'alice' OR a->>'isGm'<>'false' OR a->>'persistence'<>'confirmed' THEN RAISE EXCEPTION 'Roll identity or idempotency failed'; END IF;
 BEGIN PERFORM public.aurora_set_roll_config('main','[]'); RAISE EXCEPTION 'Player sets config'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000002',false);
DO $$ BEGIN
 BEGIN PERFORM public.aurora_record_roll('main','one','{"testTitle":"Hijack"}'); RAISE EXCEPTION 'Roll identifier hijacked'; EXCEPTION WHEN insufficient_privilege THEN NULL; END;
 IF (SELECT count(event_id) FROM public.aurora_roll_events)<>1 THEN RAISE EXCEPTION 'Durable read missing'; END IF;
END $$;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000003',false);
SELECT public.aurora_set_roll_config('main','["alice"]');
DO $$ BEGIN IF (SELECT visible_sheet_keys FROM public.aurora_roll_config WHERE campaign_id='main') IS DISTINCT FROM '["alice"]'::jsonb THEN RAISE EXCEPTION 'GM config missing'; END IF; END $$;
RESET ROLE;
ROLLBACK;
