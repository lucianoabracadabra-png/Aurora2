-- PROPOSTA DE HOMOLOGAÇÃO, NÃO EXECUTAR NO BANCO DE PRODUÇÃO.
-- This is deliberately gated; no existing legacy data or passwords are deleted.
-- Requires verified Auth users and a client/API cutover; seed memberships through an administrator before enabling.
BEGIN;
DO $$ BEGIN
 IF current_setting('aurora.staging_cutover',true) IS DISTINCT FROM 'approved-staging-only' THEN
  RAISE EXCEPTION 'Cutover blocked: explicit staging approval required';
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS public.aurora_memberships(
 user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
 campaign_id text NOT NULL CHECK (campaign_id='main'),
 username text NOT NULL,
 role text NOT NULL CHECK(role IN ('player','gamemaster')),
 PRIMARY KEY(user_id,campaign_id),
 UNIQUE(campaign_id,username)
);
ALTER TABLE public.aurora_memberships ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aurora_memberships FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.aurora_memberships TO authenticated;
CREATE POLICY aurora_membership_self ON public.aurora_memberships FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
CREATE OR REPLACE FUNCTION public.aurora_is_member() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM public.aurora_memberships m WHERE m.user_id=auth.uid() AND m.campaign_id='main')
$$;
CREATE OR REPLACE FUNCTION public.aurora_is_gm() RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM public.aurora_memberships m WHERE m.user_id=auth.uid() AND m.campaign_id='main' AND m.role='gamemaster')
$$;
CREATE OR REPLACE FUNCTION public.aurora_owns_sheet(target text) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
 SELECT EXISTS(SELECT 1 FROM public.aurora_memberships m WHERE m.user_id=auth.uid() AND m.campaign_id='main' AND m.username=target AND m.role='player')
$$;
REVOKE ALL ON FUNCTION public.aurora_is_member(),public.aurora_is_gm(),public.aurora_owns_sheet(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_is_member(),public.aurora_is_gm(),public.aurora_owns_sheet(text) TO authenticated;
-- Explicitly remove the known permissive legacy policies. Inventory ALL live policies separately.
DROP POLICY IF EXISTS "Public select characters" ON public.characters;
DROP POLICY IF EXISTS "Public insert characters" ON public.characters;
DROP POLICY IF EXISTS "Public update characters" ON public.characters;
DROP POLICY IF EXISTS "Public delete characters" ON public.characters;
DROP POLICY IF EXISTS "Public select gamemaster" ON public.gamemaster;
DROP POLICY IF EXISTS "Public insert gamemaster" ON public.gamemaster;
DROP POLICY IF EXISTS "Public update gamemaster" ON public.gamemaster;
DROP POLICY IF EXISTS "Public select battle" ON public.battle;
DROP POLICY IF EXISTS "Public insert battle" ON public.battle;
DROP POLICY IF EXISTS "Public update battle" ON public.battle;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamemaster ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.battle ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.characters,public.gamemaster,public.battle FROM PUBLIC,anon,authenticated;
-- Column grants exclude legacy password columns. Legacy select('*') will intentionally fail.
GRANT SELECT(username,name,color,character,created_at,updated_at),UPDATE(name,color,character,updated_at) ON public.characters TO authenticated;
GRANT SELECT(id,name,connected_characters,campaign_notes,updated_at),UPDATE(name,connected_characters,campaign_notes,updated_at) ON public.gamemaster TO authenticated;
GRANT SELECT(id,data,version,updated_at),UPDATE(data,version,updated_at) ON public.battle TO authenticated;
CREATE POLICY aurora_sheet_read ON public.characters FOR SELECT TO authenticated USING(public.aurora_is_member());
CREATE POLICY aurora_sheet_update ON public.characters FOR UPDATE TO authenticated USING(public.aurora_is_gm() OR public.aurora_owns_sheet(username)) WITH CHECK(public.aurora_is_gm() OR public.aurora_owns_sheet(username));
CREATE POLICY aurora_gm_read ON public.gamemaster FOR SELECT TO authenticated USING(public.aurora_is_gm());
CREATE POLICY aurora_gm_update ON public.gamemaster FOR UPDATE TO authenticated USING(public.aurora_is_gm()) WITH CHECK(public.aurora_is_gm());
CREATE POLICY aurora_battle_read ON public.battle FOR SELECT TO authenticated USING(public.aurora_is_member());
CREATE POLICY aurora_battle_update ON public.battle FOR UPDATE TO authenticated USING(public.aurora_is_gm()) WITH CHECK(public.aurora_is_gm());
-- Registration/deletion, player HP/initiative, private broadcasts and membership provisioning need server RPCs.
-- No commit by default: review, test and build verified clients/API first.
ROLLBACK;
