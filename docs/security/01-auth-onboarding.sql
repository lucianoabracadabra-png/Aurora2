-- Additive onboarding only. Does NOT cut over existing legacy policies or write character data.
-- Run after CI in a disposable database and inventory the live Auth settings.
BEGIN;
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
CREATE TABLE IF NOT EXISTS public.aurora_link_requests(
 user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
 request_id uuid NOT NULL UNIQUE DEFAULT gen_random_uuid(),
 username text NOT NULL CHECK(length(username) BETWEEN 1 AND 120),
 status text NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','approved','rejected')),
 requested_at timestamptz NOT NULL DEFAULT clock_timestamp(),
 decided_at timestamptz,
 decided_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);
ALTER TABLE public.aurora_link_requests ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.aurora_link_requests FROM PUBLIC,anon,authenticated;
GRANT SELECT ON public.aurora_link_requests TO authenticated;
DROP POLICY IF EXISTS aurora_link_self ON public.aurora_link_requests;
CREATE POLICY aurora_link_self ON public.aurora_link_requests FOR SELECT TO authenticated USING(user_id=(SELECT auth.uid()));

CREATE OR REPLACE FUNCTION public.aurora_request_link(target text)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE actor uuid:=auth.uid();
BEGIN
 IF actor IS NULL OR NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=actor AND u.email_confirmed_at IS NOT NULL) THEN
  RAISE EXCEPTION 'Confirmed account required' USING ERRCODE='42501';
 END IF;
 IF target IS NULL OR length(target) NOT BETWEEN 1 AND 120 OR target='gm' OR NOT EXISTS(SELECT 1 FROM public.characters c WHERE c.username=target) THEN
  RAISE EXCEPTION 'Invalid character' USING ERRCODE='22023';
 END IF;
 IF EXISTS(SELECT 1 FROM public.aurora_memberships m WHERE m.user_id=actor OR (m.campaign_id='main' AND m.username=target)) THEN
  RAISE EXCEPTION 'Account or character already linked' USING ERRCODE='23505';
 END IF;
 INSERT INTO public.aurora_link_requests(user_id,username)
 VALUES(actor,target)
 ON CONFLICT(user_id) DO UPDATE SET request_id=gen_random_uuid(),username=excluded.username,status='pending',requested_at=clock_timestamp(),decided_at=NULL,decided_by=NULL
 WHERE public.aurora_link_requests.status<>'approved';
 IF NOT FOUND THEN RAISE EXCEPTION 'Already approved' USING ERRCODE='42501'; END IF;
END $$;
CREATE OR REPLACE FUNCTION public.aurora_link_admin_list()
 RETURNS TABLE(request_id uuid,username text,requested_at timestamptz)
 LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path=pg_catalog AS $$
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.aurora_memberships m JOIN auth.users u ON u.id=m.user_id
 WHERE m.user_id=auth.uid() AND m.campaign_id='main' AND m.role='gamemaster' AND u.email_confirmed_at IS NOT NULL) THEN
  RAISE EXCEPTION 'Master required' USING ERRCODE='42501';
 END IF;
 RETURN QUERY SELECT r.request_id,r.username,r.requested_at
 FROM public.aurora_link_requests r JOIN auth.users u ON u.id=r.user_id
 WHERE r.status='pending' AND u.email_confirmed_at IS NOT NULL ORDER BY r.requested_at;
END $$;
CREATE OR REPLACE FUNCTION public.aurora_decide_link(link_id uuid,expected_username text,expected_requested_at timestamptz,approve boolean)
 RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path=pg_catalog AS $$
DECLARE actor uuid:=auth.uid(); claim public.aurora_link_requests%ROWTYPE;
BEGIN
 IF NOT EXISTS(SELECT 1 FROM public.aurora_memberships m JOIN auth.users u ON u.id=m.user_id
 WHERE m.user_id=actor AND m.campaign_id='main' AND m.role='gamemaster' AND u.email_confirmed_at IS NOT NULL) THEN
  RAISE EXCEPTION 'Master required' USING ERRCODE='42501';
 END IF;
 SELECT * INTO claim FROM public.aurora_link_requests WHERE request_id=link_id FOR UPDATE;
 IF NOT FOUND OR claim.status<>'pending' OR claim.username IS DISTINCT FROM expected_username OR claim.requested_at IS DISTINCT FROM expected_requested_at OR approve IS NULL THEN
  RAISE EXCEPTION 'Request not current' USING ERRCODE='22023';
 END IF;
 IF approve THEN
  IF claim.username='gm' OR NOT EXISTS(SELECT 1 FROM public.characters c WHERE c.username=claim.username)
    OR NOT EXISTS(SELECT 1 FROM auth.users u WHERE u.id=claim.user_id AND u.email_confirmed_at IS NOT NULL) THEN
   RAISE EXCEPTION 'Invalid account or character' USING ERRCODE='22023';
  END IF;
  INSERT INTO public.aurora_memberships(user_id,campaign_id,username,role) VALUES(claim.user_id,'main',claim.username,'player');
 END IF;
 UPDATE public.aurora_link_requests SET status=CASE WHEN approve THEN 'approved' ELSE 'rejected' END,
 decided_at=clock_timestamp(),decided_by=actor WHERE request_id=link_id;
END $$;
REVOKE ALL ON FUNCTION public.aurora_request_link(text),public.aurora_link_admin_list(),public.aurora_decide_link(uuid,text,timestamptz,boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.aurora_request_link(text),public.aurora_link_admin_list(),public.aurora_decide_link(uuid,text,timestamptz,boolean) TO authenticated;
COMMIT;
