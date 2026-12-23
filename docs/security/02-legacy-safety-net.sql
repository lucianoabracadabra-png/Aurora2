-- Non-destructive, one-time internal snapshot and effective administrative-privilege reduction.
-- This does not replace a downloadable encrypted/offsite backup; no passwords are copied.
BEGIN;
LOCK TABLE public.characters,public.gamemaster,public.battle IN SHARE MODE;
CREATE SCHEMA aurora_recovery;
REVOKE ALL ON SCHEMA aurora_recovery FROM PUBLIC,anon,authenticated;
CREATE TABLE aurora_recovery.characters AS SELECT username,name,color,character,created_at,updated_at FROM public.characters;
CREATE TABLE aurora_recovery.gamemaster AS SELECT id,name,connected_characters,campaign_notes,updated_at FROM public.gamemaster;
CREATE TABLE aurora_recovery.battle AS SELECT id,data,version,updated_at FROM public.battle;
ALTER TABLE aurora_recovery.characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE aurora_recovery.gamemaster ENABLE ROW LEVEL SECURITY;
ALTER TABLE aurora_recovery.battle ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON ALL TABLES IN SCHEMA aurora_recovery FROM PUBLIC,anon,authenticated;
REVOKE TRUNCATE,REFERENCES,TRIGGER ON public.characters,public.gamemaster,public.battle FROM PUBLIC,anon,authenticated;
COMMIT;
