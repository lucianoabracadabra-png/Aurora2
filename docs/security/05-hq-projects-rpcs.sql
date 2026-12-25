-- Proposal only — additive GM-only RPC boundaries for headquarters collective projects.
-- Do NOT execute directly against production without staging review and auth cutover verification.
BEGIN;

CREATE TABLE IF NOT EXISTS public.aurora_hq_project_completions(
 request_id uuid PRIMARY KEY,
 user_id uuid NOT NULL REFERENCES auth.users(id),
 campaign_id text NOT NULL,
 project_id text NOT NULL,
 granted_xp numeric(12,2) NOT NULL CHECK(granted_xp >= 0),
 completed_at timestamptz NOT NULL DEFAULT clock_timestamp()
);

ALTER TABLE public.aurora_hq_project_completions ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aurora_hq_project_completions FROM PUBLIC, anon, authenticated;

-- Atomic GM-only project completion with idempotency and revision guard.
CREATE OR REPLACE FUNCTION public.aurora_complete_hq_project(
 campaign text,
 project_id text,
 expected_hq bigint,
 request_id uuid,
 completion_report jsonb,
 granted_xp numeric(12,2),
 log_description text
)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = pg_catalog
AS $$
DECLARE
 actor uuid := auth.uid();
 g public.gamemaster%ROWTYPE;
 prior public.aurora_hq_project_completions%ROWTYPE;
 marker constant text := E'\n\n---AURORA_CAMPAIGNS_V1---\n';
 marker_at integer;
 ws jsonb;
 hq jsonb;
 projects jsonb;
 target_proj jsonb;
 target_idx integer;
 next_projects jsonb := '[]'::jsonb;
 item jsonb;
 next_xp numeric(12,2);
 log_entry jsonb;
 i integer := 0;
 n integer;
BEGIN
 IF actor IS NULL OR NOT EXISTS (
  SELECT 1
  FROM public.aurora_memberships m
  JOIN auth.users u ON u.id = m.user_id
  WHERE m.user_id = actor
    AND m.campaign_id = campaign
    AND m.role = 'gamemaster'
    AND u.email_confirmed_at IS NOT NULL
 ) THEN
  RAISE EXCEPTION 'Master required' USING ERRCODE = '42501';
 END IF;

 IF expected_hq IS NULL OR expected_hq < 0 OR request_id IS NULL OR granted_xp IS NULL OR granted_xp < 0
   OR jsonb_typeof(completion_report) IS DISTINCT FROM 'object' THEN
  RAISE EXCEPTION 'Invalid project completion payload' USING ERRCODE = '22023';
 END IF;

 SELECT * INTO prior FROM public.aurora_hq_project_completions c WHERE c.request_id = aurora_complete_hq_project.request_id;
 IF FOUND THEN
  IF prior.user_id IS DISTINCT FROM actor OR prior.campaign_id IS DISTINCT FROM campaign OR prior.project_id IS DISTINCT FROM aurora_complete_hq_project.project_id THEN
   RAISE EXCEPTION 'Completion identifier reused' USING ERRCODE = '22023';
  END IF;
  SELECT * INTO g FROM public.gamemaster WHERE id = 'gm';
  marker_at := strpos(coalesce(g.campaign_notes, ''), marker);
  IF marker_at > 0 THEN
   ws := substr(g.campaign_notes, marker_at + length(marker))::jsonb;
   RETURN jsonb_build_object('success', true, 'headquarters', ws #> ARRAY['headquarters', campaign], 'duplicate', true);
  END IF;
 END IF;

 SELECT * INTO g FROM public.gamemaster WHERE id = 'gm' FOR UPDATE;
 IF NOT FOUND THEN
  RAISE EXCEPTION 'QG indisponível' USING ERRCODE = '22023';
 END IF;
 marker_at := strpos(coalesce(g.campaign_notes, ''), marker);
 IF marker_at = 0 THEN
  RAISE EXCEPTION 'QG não ativado' USING ERRCODE = '22023';
 END IF;

 ws := substr(g.campaign_notes, marker_at + length(marker))::jsonb;
 hq := ws #> ARRAY['headquarters', campaign];
 IF jsonb_typeof(hq) IS DISTINCT FROM 'object' OR hq->>'schemaVersion' IS DISTINCT FROM '1' THEN
  RAISE EXCEPTION 'QG não ativado' USING ERRCODE = '22023';
 END IF;

 IF (hq->>'revision')::bigint IS DISTINCT FROM expected_hq THEN
  RETURN jsonb_build_object('success', false, 'message', 'O QG mudou; recarregue antes de concluir.');
 END IF;

 projects := coalesce(hq->'projects', '[]'::jsonb);
 n := jsonb_array_length(projects);
 WHILE i < n LOOP
  item := projects->i;
  IF item->>'id' = aurora_complete_hq_project.project_id THEN
   target_proj := item;
   target_idx := i;
  END IF;
  i := i + 1;
 END LOOP;

 IF target_proj IS NULL THEN
  RAISE EXCEPTION 'Projeto não encontrado' USING ERRCODE = '22023';
 END IF;

 IF target_proj->>'status' = 'concluído' AND target_proj ? 'completionReport' THEN
  RETURN jsonb_build_object('success', true, 'headquarters', hq, 'duplicate', true);
 END IF;

 target_proj := target_proj || jsonb_build_object(
  'status', 'concluído',
  'expAwarded', granted_xp,
  'expAwardedAt', clock_timestamp()::text,
  'completionReport', completion_report
 );

 i := 0;
 WHILE i < n LOOP
  IF i = target_idx THEN
   next_projects := next_projects || jsonb_build_array(target_proj);
  ELSE
   next_projects := next_projects || jsonb_build_array(projects->i);
  END IF;
  i := i + 1;
 END LOOP;

 next_xp := round(coalesce((hq->>'xp')::numeric, 0) + granted_xp, 2);
 log_entry := jsonb_build_object(
  'id', request_id::text,
  'at', clock_timestamp()::text,
  'description', coalesce(nullif(btrim(log_description), ''), 'Conclusão de projeto'),
  'xp', granted_xp,
  'gold', 0
 );

 hq := hq || jsonb_build_object(
  'xp', next_xp,
  'projects', next_projects,
  'log', (jsonb_build_array(log_entry) || coalesce(hq->'log', '[]'::jsonb)),
  'revision', expected_hq + 1
 );

 ws := jsonb_set(ws, ARRAY['headquarters', campaign], hq, false) || jsonb_build_object('updatedAt', clock_timestamp()::text);
 UPDATE public.gamemaster
 SET campaign_notes = substr(g.campaign_notes, 1, marker_at - 1) || marker || ws::text
 WHERE id = 'gm';

 INSERT INTO public.aurora_hq_project_completions(request_id, user_id, campaign_id, project_id, granted_xp)
 VALUES(request_id, actor, campaign, aurora_complete_hq_project.project_id, granted_xp);

 RETURN jsonb_build_object('success', true, 'headquarters', hq);
END $$;

-- GM-only update for global HQ project EXP divisor settings.
CREATE OR REPLACE FUNCTION public.aurora_update_hq_project_settings(
 campaign text,
 expected_hq bigint,
 exp_divisor numeric(10,2)
)
 RETURNS jsonb
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path = pg_catalog
AS $$
DECLARE
 actor uuid := auth.uid();
 g public.gamemaster%ROWTYPE;
 marker constant text := E'\n\n---AURORA_CAMPAIGNS_V1---\n';
 marker_at integer;
 ws jsonb;
 hq jsonb;
BEGIN
 IF actor IS NULL OR NOT EXISTS (
  SELECT 1
  FROM public.aurora_memberships m
  JOIN auth.users u ON u.id = m.user_id
  WHERE m.user_id = actor
    AND m.campaign_id = campaign
    AND m.role = 'gamemaster'
    AND u.email_confirmed_at IS NOT NULL
 ) THEN
  RAISE EXCEPTION 'Master required' USING ERRCODE = '42501';
 END IF;

 IF exp_divisor IS NULL OR exp_divisor < 1 OR exp_divisor > 1000 THEN
  RAISE EXCEPTION 'Divisor de EXP inválido (1..1000)' USING ERRCODE = '22023';
 END IF;

 SELECT * INTO g FROM public.gamemaster WHERE id = 'gm' FOR UPDATE;
 IF NOT FOUND THEN
  RAISE EXCEPTION 'QG indisponível' USING ERRCODE = '22023';
 END IF;
 marker_at := strpos(coalesce(g.campaign_notes, ''), marker);
 IF marker_at = 0 THEN
  RAISE EXCEPTION 'QG não ativado' USING ERRCODE = '22023';
 END IF;

 ws := substr(g.campaign_notes, marker_at + length(marker))::jsonb;
 hq := ws #> ARRAY['headquarters', campaign];
 IF (hq->>'revision')::bigint IS DISTINCT FROM expected_hq THEN
  RETURN jsonb_build_object('success', false, 'message', 'O QG mudou; recarregue.');
 END IF;

 hq := hq || jsonb_build_object(
  'projectSettings', jsonb_build_object('expDivisor', round(exp_divisor, 2)),
  'revision', expected_hq + 1
 );

 ws := jsonb_set(ws, ARRAY['headquarters', campaign], hq, false) || jsonb_build_object('updatedAt', clock_timestamp()::text);
 UPDATE public.gamemaster
 SET campaign_notes = substr(g.campaign_notes, 1, marker_at - 1) || marker || ws::text
 WHERE id = 'gm';

 RETURN jsonb_build_object('success', true, 'headquarters', hq);
END $$;

REVOKE ALL ON FUNCTION public.aurora_complete_hq_project(text, text, bigint, uuid, jsonb, numeric, text),
 public.aurora_update_hq_project_settings(text, bigint, numeric) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.aurora_complete_hq_project(text, text, bigint, uuid, jsonb, numeric, text),
 public.aurora_update_hq_project_settings(text, bigint, numeric) TO authenticated;

COMMIT;
