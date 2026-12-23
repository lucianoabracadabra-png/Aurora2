-- Install after onboarding/ledger. No balance changes; remains closed until verified cutover grants and triggers.
BEGIN;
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


COMMIT;
