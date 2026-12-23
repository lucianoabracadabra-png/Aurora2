-- Verify a confirmed and linked player still cannot transfer while any legacy write path remains open.
BEGIN;
INSERT INTO public.aurora_memberships VALUES('00000000-0000-0000-0000-000000000001','main','alice','player');
SET ROLE authenticated;
SELECT set_config('request.jwt.claim.sub','00000000-0000-0000-0000-000000000001',false);
DO $$ BEGIN
 BEGIN
  PERFORM public.aurora_deposit_hq('main','alice',0,now(),100,'fixture','00000000-0000-0000-0000-000000000010');
  RAISE EXCEPTION 'Deposit before cutover permitted';
 EXCEPTION WHEN insufficient_privilege THEN
  IF SQLERRM NOT LIKE '%bloqueada%' THEN RAISE EXCEPTION 'Unexpected denial: %',SQLERRM; END IF;
 END;
END $$;
RESET ROLE;
DO $$ BEGIN IF EXISTS(SELECT 1 FROM public.aurora_hq_deposits) THEN RAISE EXCEPTION 'Blocked attempt wrote a deposit'; END IF; END $$;
ROLLBACK;
