-- Additive durable ledger after 01-auth-onboarding.sql; no access for legacy anonymous sessions.
BEGIN;
CREATE OR REPLACE FUNCTION public.aurora_is_member() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM public.aurora_memberships m JOIN auth.users u ON u.id=m.user_id WHERE u.email_confirmed_at IS NOT NULL AND m.user_id=auth.uid() AND m.campaign_id='main')
$$;
CREATE OR REPLACE FUNCTION public.aurora_is_gm() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM public.aurora_memberships m JOIN auth.users u ON u.id=m.user_id WHERE u.email_confirmed_at IS NOT NULL AND m.user_id=auth.uid() AND m.campaign_id='main' AND m.role='gamemaster')
$$;
CREATE OR REPLACE FUNCTION public.aurora_owns_sheet(target text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM public.aurora_memberships m JOIN auth.users u ON u.id=m.user_id WHERE u.email_confirmed_at IS NOT NULL AND m.user_id=auth.uid() AND m.campaign_id='main' AND m.username=target AND m.role='player')
$$;
REVOKE ALL ON FUNCTION public.aurora_is_member(),public.aurora_is_gm(),public.aurora_owns_sheet(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_is_member(),public.aurora_is_gm(),public.aurora_owns_sheet(text) TO authenticated;
-- Durable roll ledger and shared visibility config. No legacy anonymous access or client-provided identity/time.
CREATE TABLE IF NOT EXISTS public.aurora_roll_events (
 campaign_id text NOT NULL CHECK(campaign_id='main'),
 event_id text NOT NULL CHECK(length(event_id) BETWEEN 1 AND 128),
 user_id uuid NOT NULL REFERENCES auth.users(id),
 created_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 payload jsonb NOT NULL CHECK(jsonb_typeof(payload)='object'),
 PRIMARY KEY(campaign_id,event_id)
);
CREATE INDEX IF NOT EXISTS aurora_roll_events_time ON public.aurora_roll_events(campaign_id,created_at DESC,event_id);
CREATE TABLE IF NOT EXISTS public.aurora_roll_config (
 campaign_id text PRIMARY KEY CHECK(campaign_id='main'),
 visible_sheet_keys jsonb NOT NULL CHECK(jsonb_typeof(visible_sheet_keys) IN ('array','null')),
 updated_at timestamptz NOT NULL DEFAULT clock_timestamp()
);
ALTER TABLE public.aurora_roll_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.aurora_roll_config ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aurora_roll_events,public.aurora_roll_config FROM PUBLIC,anon,authenticated;
-- Read projections can be paginated later; clients never INSERT/UPDATE/DELETE straight into the ledger.
GRANT SELECT(campaign_id,event_id,created_at,payload) ON public.aurora_roll_events TO authenticated;
GRANT SELECT(campaign_id,visible_sheet_keys,updated_at) ON public.aurora_roll_config TO authenticated;
DROP POLICY IF EXISTS aurora_roll_read ON public.aurora_roll_events;
CREATE POLICY aurora_roll_read ON public.aurora_roll_events FOR SELECT TO authenticated USING(public.aurora_is_member() AND campaign_id='main');
DROP POLICY IF EXISTS aurora_roll_config_read ON public.aurora_roll_config;
CREATE POLICY aurora_roll_config_read ON public.aurora_roll_config FOR SELECT TO authenticated USING(public.aurora_is_member() AND campaign_id='main');
CREATE OR REPLACE FUNCTION public.aurora_record_roll(campaign text,event_id text,entry jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE who text; gm boolean; display_name text; existing public.aurora_roll_events%ROWTYPE; stamp timestamptz:=clock_timestamp(); safe_entry jsonb;
BEGIN
 IF campaign IS DISTINCT FROM 'main' OR NOT public.aurora_is_member() THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 IF event_id IS NULL OR length(event_id) NOT BETWEEN 1 AND 128 OR jsonb_typeof(entry) IS DISTINCT FROM 'object' OR octet_length(entry::text)>65536 OR jsonb_typeof(entry->'testTitle') IS DISTINCT FROM 'string' THEN RAISE EXCEPTION 'Invalid roll' USING ERRCODE='22023'; END IF;
 SELECT m.username,(m.role='gamemaster') INTO who,gm FROM public.aurora_memberships m WHERE m.user_id=auth.uid() AND m.campaign_id=campaign;
 SELECT name INTO display_name FROM public.characters WHERE username=who;
 safe_entry:=entry||jsonb_build_object('id',event_id,'rollerUsername',who,'rollerName',coalesce(nullif(display_name,''),who),'isGm',gm,'createdAt',stamp,'persistence','confirmed');
 INSERT INTO public.aurora_roll_events(campaign_id,event_id,user_id,created_at,payload)
 VALUES(campaign,event_id,auth.uid(),stamp,safe_entry) ON CONFLICT ON CONSTRAINT aurora_roll_events_pkey DO NOTHING;
 SELECT * INTO existing FROM public.aurora_roll_events r WHERE r.campaign_id=campaign AND r.event_id=aurora_record_roll.event_id;
 IF existing.user_id IS DISTINCT FROM auth.uid() THEN RAISE EXCEPTION 'Roll identifier reused' USING ERRCODE='42501'; END IF;
 RETURN existing.payload;
END $$;
CREATE OR REPLACE FUNCTION public.aurora_set_roll_config(campaign text,keys jsonb)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF campaign IS DISTINCT FROM 'main' OR NOT public.aurora_is_gm() THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 keys:=coalesce(keys,'null'::jsonb);
 IF jsonb_typeof(keys) NOT IN ('array','null') THEN RAISE EXCEPTION 'Invalid roll configuration' USING ERRCODE='22023'; END IF;
 IF jsonb_typeof(keys)='array' THEN
  IF jsonb_array_length(keys)>256 OR EXISTS(SELECT 1 FROM jsonb_array_elements(keys) AS a(item) WHERE jsonb_typeof(item)<>'string' OR length(item#>>'{}')>128) THEN RAISE EXCEPTION 'Invalid roll configuration' USING ERRCODE='22023'; END IF;
 END IF;
 INSERT INTO public.aurora_roll_config(campaign_id,visible_sheet_keys) VALUES(campaign,keys)
 ON CONFLICT(campaign_id) DO UPDATE SET visible_sheet_keys=excluded.visible_sheet_keys,updated_at=clock_timestamp();
END $$;
REVOKE ALL ON FUNCTION public.aurora_record_roll(text,text,jsonb),public.aurora_set_roll_config(text,jsonb) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_record_roll(text,text,jsonb),public.aurora_set_roll_config(text,jsonb) TO authenticated;

COMMIT;
