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
DROP POLICY IF EXISTS aurora_membership_self ON public.aurora_memberships;
CREATE POLICY aurora_membership_self ON public.aurora_memberships FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));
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

-- Atomic wallet -> HQ transfer; no anon execution or caller-provided balance.
CREATE TABLE IF NOT EXISTS public.aurora_hq_deposits(
 request_id uuid PRIMARY KEY, user_id uuid NOT NULL REFERENCES auth.users(id), campaign_id text NOT NULL,
 username text NOT NULL, amount_copper bigint NOT NULL CHECK(amount_copper>0)
);
ALTER TABLE public.aurora_hq_deposits ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aurora_hq_deposits FROM PUBLIC,anon,authenticated;
CREATE OR REPLACE FUNCTION public.aurora_deposit_hq(campaign text,target text,expected_hq bigint,expected_sheet timestamptz,amount_copper bigint,reason_text text,request_id uuid)
 RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE g public.gamemaster%ROWTYPE; c public.characters%ROWTYPE; prior public.aurora_hq_deposits%ROWTYPE;
 marker constant text:=E'\n\n---AURORA_CAMPAIGNS_V1---\n'; marker_at integer;
 ws jsonb; hq jsonb; purse jsonb; hist jsonb; tx jsonb; debit jsonb; reason_clean text;
 wallet_total numeric; hq_total numeric; wallet_after bigint; hq_after bigint; now_ms bigint;
BEGIN
 IF campaign IS DISTINCT FROM 'main' OR NOT public.aurora_owns_sheet(target) THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 -- Fail closed until the legacy grants are gone and both revision triggers are installed.
 IF EXISTS(SELECT 1 FROM unnest(ARRAY['anon','authenticated']) AS r
  CROSS JOIN unnest(ARRAY['public.characters','public.gamemaster','public.battle']) AS t
  WHERE has_any_column_privilege(r,t,'INSERT,UPDATE') OR has_table_privilege(r,t,'DELETE,TRUNCATE'))
  OR EXISTS(SELECT 1 FROM unnest(ARRAY['public.characters','public.gamemaster','public.battle']) AS t WHERE has_any_column_privilege('anon',t,'SELECT'))
  OR has_column_privilege('authenticated','public.characters','password','SELECT')
  OR has_column_privilege('authenticated','public.gamemaster','password','SELECT')
  OR NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.characters'::regclass AND tgname='aurora_sheet_revision' AND tgenabled IN ('O','A'))
  OR NOT EXISTS(SELECT 1 FROM pg_trigger WHERE tgrelid='public.gamemaster'::regclass AND tgname='aurora_gm_revision' AND tgenabled IN ('O','A')) THEN
  RAISE EXCEPTION 'A transferência está bloqueada até a migração segura da mesa' USING ERRCODE='42501';
 END IF;
 IF expected_hq IS NULL OR expected_hq<0 OR expected_sheet IS NULL OR amount_copper IS NULL OR amount_copper<1 OR amount_copper>9007199254740991 OR request_id IS NULL OR reason_text IS NULL OR length(reason_text)>200 THEN RAISE EXCEPTION 'Invalid transfer' USING ERRCODE='22023'; END IF;
 -- One locking order for all transfers: shared HQ first, then wallet.
 SELECT * INTO g FROM public.gamemaster WHERE id='gm' FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'QG indisponível' USING ERRCODE='22023'; END IF;
 marker_at:=strpos(coalesce(g.campaign_notes,''),marker);
 IF marker_at=0 THEN RAISE EXCEPTION 'QG não ativado' USING ERRCODE='22023'; END IF;
 ws:=substr(g.campaign_notes,marker_at+length(marker))::jsonb;
 IF NOT EXISTS(SELECT 1 FROM jsonb_array_elements(ws->'campaigns') AS a(item) WHERE item->>'id'=campaign AND coalesce(item->'characterUsernames','[]'::jsonb) ? target) THEN RAISE EXCEPTION 'Not a campaign member' USING ERRCODE='42501'; END IF;
 hq:=ws#>ARRAY['headquarters',campaign];
 IF jsonb_typeof(hq) IS DISTINCT FROM 'object' OR hq->>'schemaVersion' IS DISTINCT FROM '1' THEN RAISE EXCEPTION 'QG não ativado' USING ERRCODE='22023'; END IF;
 SELECT * INTO prior FROM public.aurora_hq_deposits d WHERE d.request_id=aurora_deposit_hq.request_id;
 IF FOUND THEN
  IF prior.user_id IS DISTINCT FROM auth.uid() OR prior.campaign_id IS DISTINCT FROM campaign OR prior.username IS DISTINCT FROM target OR prior.amount_copper IS DISTINCT FROM aurora_deposit_hq.amount_copper THEN RAISE EXCEPTION 'Transfer identifier reused' USING ERRCODE='22023'; END IF;
  RETURN jsonb_build_object('success',true,'headquarters',hq,'duplicate',true);
 END IF;
 IF (hq->>'revision')::bigint IS DISTINCT FROM expected_hq THEN RETURN jsonb_build_object('success',false,'message','O QG mudou; recarregue.'); END IF;
 SELECT * INTO c FROM public.characters WHERE username=target FOR UPDATE;
 IF NOT FOUND OR c.updated_at IS DISTINCT FROM expected_sheet THEN RETURN jsonb_build_object('success',false,'message','A bolsa mudou; recarregue.'); END IF;
 purse:=c.character#>'{inventory,currency}';
 IF jsonb_typeof(purse) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Bolsa inválida' USING ERRCODE='22023'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(ARRAY['gold','silver','copper']) AS k WHERE coalesce(purse->>k,'0') !~ '^[0-9]+$') OR coalesce(hq->>'gold','0') !~ '^[0-9]+$' OR coalesce(hq->>'treasuryRemainder','0') !~ '^[0-9]+$' THEN RAISE EXCEPTION 'Saldo inválido' USING ERRCODE='22023'; END IF;
 wallet_total:=coalesce((purse->>'gold')::numeric,0)*10000+coalesce((purse->>'silver')::numeric,0)*100+coalesce((purse->>'copper')::numeric,0);
 hq_total:=coalesce((hq->>'gold')::numeric,0)*10000+coalesce((hq->>'treasuryRemainder')::numeric,0);
 IF wallet_total>9007199254740991 OR hq_total+amount_copper>9007199254740991 OR wallet_total<amount_copper OR coalesce((hq->>'treasuryRemainder')::numeric,0)>9999 THEN RETURN jsonb_build_object('success',false,'message','Saldo insuficiente ou inválido.'); END IF;
 wallet_after:=(wallet_total-amount_copper)::bigint; hq_after:=(hq_total+amount_copper)::bigint;
 reason_clean:=coalesce(nullif(btrim(reason_text),''),'Depósito no QG'); now_ms:=floor(extract(epoch FROM clock_timestamp())*1000)::bigint;
 tx:=jsonb_build_object('id',request_id::text,'timestamp',now_ms,'type','income','coin','copper','amount',amount_copper,'requestedCopper',amount_copper,'actualCopper',amount_copper,'reason',reason_clean,'actorName',coalesce(nullif(c.name,''),target),'actorUsername',target);
 debit:=tx||jsonb_build_object('type','expense','reason','Depósito no QG — '||reason_clean);
 hist:=jsonb_build_array(debit)||coalesce(purse->'history','[]'::jsonb);
 purse:=purse||jsonb_build_object('gold',wallet_after/10000,'silver',(wallet_after%10000)/100,'copper',wallet_after%100,'history',hist);
 hist:=jsonb_build_array(tx)||coalesce(hq->'treasuryHistory','[]'::jsonb);
 hq:=hq||jsonb_build_object('gold',hq_after/10000,'treasuryRemainder',hq_after%10000,'treasuryHistory',hist,'revision',expected_hq+1);
 ws:=jsonb_set(ws,ARRAY['headquarters',campaign],hq,false)||jsonb_build_object('updatedAt',clock_timestamp()::text);
 -- If either write fails PostgreSQL rolls back the entire function, including the idempotency record.
 UPDATE public.characters SET character=jsonb_set(c.character,'{inventory,currency}',purse,false) WHERE username=target;
 UPDATE public.gamemaster SET campaign_notes=substr(g.campaign_notes,1,marker_at-1)||marker||ws::text WHERE id='gm';
 INSERT INTO public.aurora_hq_deposits VALUES(request_id,auth.uid(),campaign,target,amount_copper);
 RETURN jsonb_build_object('success',true,'headquarters',hq);
END $$;
REVOKE ALL ON FUNCTION public.aurora_deposit_hq(text,text,bigint,timestamptz,bigint,text,uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_deposit_hq(text,text,bigint,timestamptz,bigint,text,uuid) TO authenticated;


-- Read only the authorized campaign projection; never return the GM notes/envelope to a player.
CREATE FUNCTION public.aurora_read_campaign_context(campaign text)
 RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE notes text; marker constant text:=E'\n\n---AURORA_CAMPAIGNS_V1---\n'; marker_at integer; ws jsonb; clk jsonb; who text; gm boolean;
BEGIN
 IF campaign IS DISTINCT FROM 'main' OR NOT public.aurora_is_member() THEN RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501'; END IF;
 SELECT m.username,(m.role='gamemaster') INTO who,gm FROM public.aurora_memberships m WHERE m.user_id=auth.uid() AND m.campaign_id=campaign;
 SELECT campaign_notes INTO notes FROM public.gamemaster WHERE id='gm';
 marker_at:=strpos(coalesce(notes,''),marker);
 IF marker_at=0 THEN RETURN jsonb_build_object('headquarters',NULL,'clock',NULL); END IF;
 ws:=substr(notes,marker_at+length(marker))::jsonb;
 IF NOT gm AND NOT EXISTS(SELECT 1 FROM jsonb_array_elements(ws->'campaigns') AS a(item) WHERE item->>'id'=campaign AND coalesce(item->'characterUsernames','[]'::jsonb) ? who) THEN RAISE EXCEPTION 'Not a campaign member' USING ERRCODE='42501'; END IF;
 clk:=ws#>ARRAY['clocks',campaign];
 IF NOT gm AND clk IS NOT NULL AND jsonb_typeof(clk)='object' THEN
  -- Allowlist fields; a player's projection omits internal publication history and hidden calendars.
  clk:=jsonb_build_object('schemaVersion',clk->'schemaVersion','revision',clk->'revision','elapsedDay',clk->'elapsedDay','minute',clk->'minute','calendars',
    coalesce((SELECT jsonb_agg(item ORDER BY ord) FROM jsonb_array_elements(clk->'calendars') WITH ORDINALITY AS a(item,ord) WHERE item->>'visible'='true'),'[]'::jsonb));
 END IF;
 RETURN jsonb_build_object('headquarters',ws#>ARRAY['headquarters',campaign],'clock',clk);
END $$;
REVOKE ALL ON FUNCTION public.aurora_read_campaign_context(text) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.aurora_read_campaign_context(text) TO authenticated;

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

-- No commit by default: review, test and build verified clients/API first.
ROLLBACK;
