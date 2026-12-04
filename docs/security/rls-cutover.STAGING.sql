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
DO $$ BEGIN
 IF EXISTS(SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename IN ('characters','gamemaster','battle')) THEN RAISE EXCEPTION 'Unexpected existing policy; inventory before cutover'; END IF;
END $$;
ALTER TABLE public.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamemaster ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.battle ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.characters,public.gamemaster,public.battle FROM PUBLIC,anon,authenticated;
-- Column grants exclude legacy password columns. Legacy select('*') will intentionally fail.
GRANT SELECT(username,name,color,character,created_at,updated_at) ON public.characters TO authenticated;
GRANT SELECT(id,name,connected_characters,campaign_notes,updated_at) ON public.gamemaster TO authenticated;
GRANT SELECT(id,data,version,updated_at) ON public.battle TO authenticated;
CREATE POLICY aurora_sheet_read ON public.characters FOR SELECT TO authenticated USING(public.aurora_is_member());
CREATE POLICY aurora_gm_read ON public.gamemaster FOR SELECT TO authenticated USING(public.aurora_is_gm());
CREATE POLICY aurora_battle_read ON public.battle FOR SELECT TO authenticated USING(public.aurora_is_member());
-- Server-managed monotonic revisions; ignore timestamps supplied by clients.
CREATE OR REPLACE FUNCTION public.aurora_revision() RETURNS trigger
 LANGUAGE plpgsql SET search_path=pg_catalog AS $$
BEGIN
 NEW.updated_at:=greatest(clock_timestamp(),coalesce(OLD.updated_at,'-infinity'::timestamptz)+interval '1 microsecond');
 IF TG_TABLE_NAME='battle' THEN NEW.version:=coalesce(OLD.version,0)+1; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER aurora_sheet_revision BEFORE UPDATE ON public.characters FOR EACH ROW EXECUTE FUNCTION public.aurora_revision();
CREATE TRIGGER aurora_battle_revision BEFORE UPDATE ON public.battle FOR EACH ROW EXECUTE FUNCTION public.aurora_revision();
CREATE TRIGGER aurora_gm_revision BEFORE UPDATE ON public.gamemaster FOR EACH ROW EXECUTE FUNCTION public.aurora_revision();

-- All mutations through authenticated, version-checked RPCs; no direct UPDATE grant.
CREATE OR REPLACE FUNCTION public.aurora_save_sheet(target text, expected timestamptz, sheet jsonb, display_name text, display_color text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE row_data public.characters%ROWTYPE;
BEGIN
 IF NOT (public.aurora_is_gm() OR public.aurora_owns_sheet(target)) THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 IF expected IS NULL OR jsonb_typeof(sheet) IS DISTINCT FROM 'object' OR display_name IS NULL OR display_color IS NULL THEN RAISE EXCEPTION 'Invalid sheet' USING ERRCODE='22023'; END IF;
 SELECT * INTO row_data FROM public.characters WHERE username=target FOR UPDATE;
 IF NOT FOUND OR row_data.updated_at IS DISTINCT FROM expected THEN RETURN jsonb_build_object('success',false,'conflict',true); END IF;
 -- The master-managed modifiers cannot be replaced by a player snapshot.
 IF NOT public.aurora_is_gm() AND coalesce(sheet->'gmModifiers','{}'::jsonb) IS DISTINCT FROM coalesce(row_data.character->'gmModifiers','{}'::jsonb) THEN RAISE EXCEPTION 'GM modifiers are protected' USING ERRCODE='42501'; END IF;
 UPDATE public.characters SET character=sheet,name=display_name,color=display_color WHERE username=target RETURNING * INTO row_data;
 RETURN jsonb_build_object('success',true,'revision',row_data.updated_at);
END $$;
CREATE OR REPLACE FUNCTION public.aurora_save_battle(expected timestamptz, snapshot jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE row_data public.battle%ROWTYPE;
BEGIN
 IF NOT public.aurora_is_gm() THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 IF expected IS NULL OR jsonb_typeof(snapshot) IS DISTINCT FROM 'object' OR jsonb_typeof(snapshot->'entities') IS DISTINCT FROM 'array' OR jsonb_typeof(snapshot->'currentTick') IS DISTINCT FROM 'number' THEN RAISE EXCEPTION 'Invalid battle' USING ERRCODE='22023'; END IF;
 SELECT * INTO row_data FROM public.battle WHERE id='main' FOR UPDATE;
 IF NOT FOUND OR row_data.updated_at IS DISTINCT FROM expected THEN RETURN jsonb_build_object('success',false,'conflict',true); END IF;
 UPDATE public.battle SET data=snapshot WHERE id='main' RETURNING * INTO row_data;
 RETURN jsonb_build_object('success',true,'revision',row_data.updated_at,'version',row_data.version);
END $$;
CREATE OR REPLACE FUNCTION public.aurora_save_gm(expected timestamptz, display_name text, connected text[], notes text)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE row_data public.gamemaster%ROWTYPE;
BEGIN
 IF NOT public.aurora_is_gm() THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 IF expected IS NULL OR display_name IS NULL OR connected IS NULL OR notes IS NULL THEN RAISE EXCEPTION 'Invalid GM data' USING ERRCODE='22023'; END IF;
 SELECT * INTO row_data FROM public.gamemaster WHERE id='gm' FOR UPDATE;
 IF NOT FOUND OR row_data.updated_at IS DISTINCT FROM expected THEN RETURN jsonb_build_object('success',false,'conflict',true); END IF;
 UPDATE public.gamemaster SET name=display_name,connected_characters=connected,campaign_notes=notes WHERE id='gm' RETURNING * INTO row_data;
 RETURN jsonb_build_object('success',true,'revision',row_data.updated_at);
END $$;
REVOKE ALL ON FUNCTION public.aurora_save_sheet(text,timestamptz,jsonb,text,text),public.aurora_save_battle(timestamptz,jsonb),public.aurora_save_gm(timestamptz,text,text[],text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_save_sheet(text,timestamptz,jsonb,text,text),public.aurora_save_battle(timestamptz,jsonb),public.aurora_save_gm(timestamptz,text,text[],text) TO authenticated;
-- Patch a single existing combatant; no whole-battle write access for players.
-- Both RPCs lock and compare the current revision; stale writes return conflict.
CREATE OR REPLACE FUNCTION public.aurora_patch_health(target text, expected timestamptz, health jsonb)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE current_row public.battle%ROWTYPE; idx integer; matches integer; part text; value jsonb;
BEGIN
 IF NOT (public.aurora_is_gm() OR (target LIKE 'player-%' AND public.aurora_owns_sheet(substr(target,8)))) THEN
  RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501';
 END IF;
 IF expected IS NULL OR jsonb_typeof(health) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid patch' USING ERRCODE='22023'; END IF;
 IF (SELECT count(*) FROM jsonb_object_keys(health))<>6 THEN RAISE EXCEPTION 'Invalid health keys' USING ERRCODE='22023'; END IF;
 FOREACH part IN ARRAY ARRAY['head','torso','leftArm','rightArm','leftLeg','rightLeg'] LOOP
  IF jsonb_typeof(health->part) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Invalid health part' USING ERRCODE='22023'; END IF;
  FOR value IN SELECT * FROM jsonb_array_elements(health->part) LOOP
   IF value NOT IN ('"none"'::jsonb,'"simple"'::jsonb,'"lethal"'::jsonb,'"aggravated"'::jsonb) THEN RAISE EXCEPTION 'Invalid damage type' USING ERRCODE='22023'; END IF;
  END LOOP;
 END LOOP;
 SELECT * INTO current_row FROM public.battle WHERE id='main' FOR UPDATE;
 IF NOT FOUND OR current_row.updated_at IS DISTINCT FROM expected THEN RETURN jsonb_build_object('success',false,'conflict',true); END IF;
 SELECT count(*),min(ord-1) INTO matches,idx FROM jsonb_array_elements(current_row.data->'entities') WITH ORDINALITY AS e(item,ord) WHERE item->>'id'=target;
 IF matches<>1 THEN RAISE EXCEPTION 'Entity not uniquely identified' USING ERRCODE='22023'; END IF;
 IF NOT public.aurora_is_gm() AND current_row.data#>>ARRAY['entities',idx::text,'type'] IS DISTINCT FROM 'player' THEN RAISE EXCEPTION 'Not a player combatant' USING ERRCODE='42501'; END IF;
 -- Retain the existing health track lengths; no rule mutation through this RPC.
 FOREACH part IN ARRAY ARRAY['head','torso','leftArm','rightArm','leftLeg','rightLeg'] LOOP
  IF jsonb_typeof(current_row.data#>ARRAY['entities',idx::text,'health',part]) IS DISTINCT FROM 'array'
    OR jsonb_array_length(current_row.data#>ARRAY['entities',idx::text,'health',part])<>jsonb_array_length(health->part) THEN
   RAISE EXCEPTION 'Health track shape changed' USING ERRCODE='22023';
  END IF;
 END LOOP;
 UPDATE public.battle SET data=jsonb_set(current_row.data,ARRAY['entities',idx::text,'health'],health,false) WHERE id='main' RETURNING * INTO current_row;
 RETURN jsonb_build_object('success',true,'revision',current_row.updated_at,'version',current_row.version);
END $$;
CREATE OR REPLACE FUNCTION public.aurora_submit_initiative(target text, expected timestamptz, request_id text, initiative integer)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE current_row public.battle%ROWTYPE; idx integer; matches integer; completed jsonb; next_data jsonb;
BEGIN
 IF NOT (target LIKE 'player-%' AND public.aurora_owns_sheet(substr(target,8))) THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 IF expected IS NULL OR request_id IS NULL OR initiative IS NULL THEN RAISE EXCEPTION 'Invalid initiative' USING ERRCODE='22023'; END IF;
 SELECT * INTO current_row FROM public.battle WHERE id='main' FOR UPDATE;
 IF NOT FOUND OR current_row.updated_at IS DISTINCT FROM expected OR current_row.data#>>'{initiativePrompt,requestId}' IS DISTINCT FROM request_id THEN
  RETURN jsonb_build_object('success',false,'conflict',true);
 END IF;
 completed:=coalesce(current_row.data#>'{initiativePrompt,completedEntityIds}','[]'::jsonb);
 IF jsonb_typeof(completed) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Invalid prompt' USING ERRCODE='22023'; END IF;
 IF completed ? target THEN RETURN jsonb_build_object('success',false,'conflict',true); END IF;
 SELECT count(*),min(ord-1) INTO matches,idx FROM jsonb_array_elements(current_row.data->'entities') WITH ORDINALITY AS e(item,ord) WHERE item->>'id'=target;
 IF matches<>1 THEN RAISE EXCEPTION 'Entity not uniquely identified' USING ERRCODE='22023'; END IF;
 IF NOT public.aurora_is_gm() AND current_row.data#>>ARRAY['entities',idx::text,'type'] IS DISTINCT FROM 'player' THEN RAISE EXCEPTION 'Not a player combatant' USING ERRCODE='42501'; END IF;
 next_data:=jsonb_set(current_row.data,ARRAY['entities',idx::text,'initiative'],to_jsonb(initiative),true);
 next_data:=jsonb_set(next_data,'{initiativePrompt,completedEntityIds}',completed||jsonb_build_array(target),true);
 UPDATE public.battle SET data=next_data WHERE id='main' RETURNING * INTO current_row;
 RETURN jsonb_build_object('success',true,'revision',current_row.updated_at,'version',current_row.version);
END $$;
REVOKE ALL ON FUNCTION public.aurora_patch_health(text,timestamptz,jsonb),public.aurora_submit_initiative(text,timestamptz,text,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_patch_health(text,timestamptz,jsonb),public.aurora_submit_initiative(text,timestamptz,text,integer) TO authenticated;
-- Registration/deletion, onboarding missing combatants, private broadcasts and membership provisioning remain administrative / pending.
-- Scoped combat mutations; preserve timeline and history semantics of battleOperations.ts.
CREATE OR REPLACE FUNCTION public.aurora_combat_action(target text, expected timestamptz, operation text, delay_ap numeric DEFAULT NULL, defense boolean DEFAULT false, reset_chain boolean DEFAULT false, condition_label text DEFAULT NULL)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE row_data public.battle%ROWTYPE; idx integer; matches integer; ent jsonb; steps jsonb; history jsonb; conditions jsonb; old_tick numeric; base_tick numeric; new_tick numeric; chain integer;
BEGIN
 IF NOT coalesce(public.aurora_is_gm() OR (target LIKE 'player-%' AND public.aurora_owns_sheet(substr(target,8))),false) THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 IF expected IS NULL OR operation IS NULL OR operation NOT IN ('advance','undo','condition') THEN RAISE EXCEPTION 'Invalid operation' USING ERRCODE='22023'; END IF;
 SELECT * INTO row_data FROM public.battle WHERE id='main' FOR UPDATE;
 IF NOT FOUND OR row_data.updated_at IS DISTINCT FROM expected THEN RETURN jsonb_build_object('success',false,'conflict',true); END IF;
 SELECT count(*),min(ord-1) INTO matches,idx FROM jsonb_array_elements(row_data.data->'entities') WITH ORDINALITY AS e(item,ord) WHERE item->>'id'=target;
 IF matches<>1 THEN RAISE EXCEPTION 'Entity not uniquely identified' USING ERRCODE='22023'; END IF;
 ent:=row_data.data#>ARRAY['entities',idx::text];
 IF NOT public.aurora_is_gm() AND ent->>'type' IS DISTINCT FROM 'player' THEN RAISE EXCEPTION 'Not a player combatant' USING ERRCODE='42501'; END IF;
 steps:=coalesce(ent->'steps','[]'::jsonb); history:=coalesce(ent->'history','[]'::jsonb);
 IF jsonb_typeof(steps) IS DISTINCT FROM 'array' OR jsonb_typeof(history) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Invalid timeline' USING ERRCODE='22023'; END IF;
 IF operation='advance' THEN
  IF delay_ap IS NULL OR delay_ap::text IN ('NaN','Infinity','-Infinity') OR delay_ap<=0 OR delay_ap>9007199254740991 THEN RAISE EXCEPTION 'Invalid action delay' USING ERRCODE='22023'; END IF;
  old_tick:=(ent->>'currentTick')::numeric; base_tick:=greatest(old_tick,(row_data.data->>'currentTick')::numeric); new_tick:=base_tick+delay_ap;
  IF old_tick IS NULL OR new_tick IS NULL OR new_tick>9007199254740991 THEN RAISE EXCEPTION 'Invalid tick' USING ERRCODE='22023'; END IF;
  chain:=coalesce((ent->>'consecutiveDefenses')::integer,0);
  IF defense THEN chain:=chain+1; ELSIF reset_chain THEN chain:=0; END IF;
  steps:=jsonb_build_array(jsonb_build_object('fromTick',base_tick,'toTick',new_tick))||CASE WHEN jsonb_array_length(steps)>0 THEN jsonb_build_array(steps->0) ELSE '[]'::jsonb END;
  history:=jsonb_build_array(old_tick)||CASE WHEN jsonb_array_length(history)>0 THEN jsonb_build_array(history->0) ELSE '[]'::jsonb END;
  ent:=ent||jsonb_build_object('currentTick',new_tick,'steps',steps,'history',history,'consecutiveDefenses',chain);
 ELSIF operation='undo' THEN
  IF jsonb_array_length(steps)=0 AND jsonb_array_length(history)=0 THEN RETURN jsonb_build_object('success',true,'revision',row_data.updated_at,'version',row_data.version); END IF;
  new_tick:=coalesce((steps->0->>'fromTick')::numeric,(history->>0)::numeric,(ent->>'currentTick')::numeric);
  ent:=ent||jsonb_build_object('currentTick',new_tick,'steps',steps-0,'history',history-0);
 ELSE
  IF condition_label IS NULL OR length(btrim(condition_label))=0 OR length(condition_label)>256 THEN RAISE EXCEPTION 'Invalid condition' USING ERRCODE='22023'; END IF;
  conditions:=coalesce(ent->'conditions','[]'::jsonb);
  IF jsonb_typeof(conditions) IS DISTINCT FROM 'array' THEN RAISE EXCEPTION 'Invalid conditions' USING ERRCODE='22023'; END IF;
  IF conditions ? condition_label THEN conditions:=conditions-condition_label; ELSE conditions:=conditions||jsonb_build_array(condition_label); END IF;
  ent:=ent||jsonb_build_object('conditions',conditions);
 END IF;
 UPDATE public.battle SET data=jsonb_set(row_data.data,ARRAY['entities',idx::text],ent,false) WHERE id='main' RETURNING * INTO row_data;
 RETURN jsonb_build_object('success',true,'revision',row_data.updated_at,'version',row_data.version);
END $$;
REVOKE ALL ON FUNCTION public.aurora_combat_action(text,timestamptz,text,numeric,boolean,boolean,text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_combat_action(text,timestamptz,text,numeric,boolean,boolean,text) TO authenticated;
-- No commit by default: review, test and build verified clients/API first.
ROLLBACK;
