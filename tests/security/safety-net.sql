DO $$ BEGIN
 IF (SELECT count(*) FROM aurora_recovery.characters)<>(SELECT count(*) FROM public.characters)
  OR (SELECT count(*) FROM aurora_recovery.gamemaster)<>(SELECT count(*) FROM public.gamemaster)
  OR (SELECT count(*) FROM aurora_recovery.battle)<>(SELECT count(*) FROM public.battle) THEN RAISE EXCEPTION 'Missing backup rows'; END IF;
 IF EXISTS(SELECT 1 FROM information_schema.columns WHERE table_schema='aurora_recovery' AND column_name='password') THEN RAISE EXCEPTION 'Password copied'; END IF;
 IF has_schema_privilege('anon','aurora_recovery','USAGE') OR has_schema_privilege('authenticated','aurora_recovery','USAGE') THEN RAISE EXCEPTION 'Recovery schema exposed'; END IF;
 IF EXISTS(SELECT 1 FROM unnest(ARRAY['anon','authenticated']) r
 CROSS JOIN unnest(ARRAY['public.characters','public.gamemaster','public.battle']) t
 CROSS JOIN unnest(ARRAY['TRUNCATE','REFERENCES','TRIGGER']) p WHERE has_table_privilege(r,t,p)) THEN RAISE EXCEPTION 'Extra table privilege retained'; END IF;
END $$;
