-- Synthetic database ONLY: local disposable CI service. Never import production data.
CREATE ROLE anon NOLOGIN;
CREATE ROLE authenticated NOLOGIN;
CREATE SCHEMA auth;
CREATE TABLE auth.users(id uuid PRIMARY KEY,email text,email_confirmed_at timestamptz);
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid $$;
GRANT USAGE ON SCHEMA auth TO authenticated,anon;
GRANT EXECUTE ON FUNCTION auth.uid() TO authenticated,anon;
INSERT INTO auth.users(id,email,email_confirmed_at)
 SELECT ('00000000-0000-0000-0000-00000000000'||n)::uuid,'fixture-'||n||'@example.test',CASE WHEN n<5 THEN now() ELSE NULL END FROM generate_series(1,5) n;
CREATE TABLE public.characters(username text PRIMARY KEY,name text,color text,character jsonb,password text,created_at timestamptz DEFAULT now(),updated_at timestamptz DEFAULT now());
CREATE TABLE public.gamemaster(id text PRIMARY KEY,name text,password text,connected_characters text[],campaign_notes text,updated_at timestamptz DEFAULT now());
CREATE TABLE public.battle(id text PRIMARY KEY,data jsonb,version bigint DEFAULT 1,updated_at timestamptz DEFAULT now());
INSERT INTO public.characters(username,name,color,character,password) VALUES ('alice','Alice','#aaa','{"identity":{"name":"Alice"}}','fixture-only'),('bob','Bob','#bbb','{"identity":{"name":"Bob"}}','fixture-only');
INSERT INTO public.gamemaster VALUES ('gm','GM','fixture-only',ARRAY['alice','bob'],'fixture note',now());
INSERT INTO public.battle(id,data) VALUES ('main',jsonb_build_object('currentTick',7,'entities',jsonb_build_array(
 jsonb_build_object('id','player-alice','type','player','currentTick',0,'health','{"head":["none"],"torso":["none"],"leftArm":["none"],"rightArm":["none"],"leftLeg":["none"],"rightLeg":["none"]}'::jsonb),
 jsonb_build_object('id','player-bob','type','player','currentTick',0,'health','{"head":["none"],"torso":["none"],"leftArm":["none"],"rightArm":["none"],"leftLeg":["none"],"rightLeg":["none"]}'::jsonb)),
 'initiativePrompt','{"requestId":"fixture-1","completedEntityIds":[]}'::jsonb));
ALTER TABLE characters ENABLE ROW LEVEL SECURITY;
ALTER TABLE gamemaster ENABLE ROW LEVEL SECURITY;
ALTER TABLE battle ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public select characters" ON characters FOR SELECT TO public USING(true);
CREATE POLICY "Public insert characters" ON characters FOR INSERT TO public WITH CHECK(true);
CREATE POLICY "Public update characters" ON characters FOR UPDATE TO public USING(true) WITH CHECK(true);
CREATE POLICY "Public delete characters" ON characters FOR DELETE TO public USING(true);
CREATE POLICY "Public select gamemaster" ON gamemaster FOR SELECT TO public USING(true);
CREATE POLICY "Public insert gamemaster" ON gamemaster FOR INSERT TO public WITH CHECK(true);
CREATE POLICY "Public update gamemaster" ON gamemaster FOR UPDATE TO public USING(true);
CREATE POLICY "Public select battle" ON battle FOR SELECT TO public USING(true);
CREATE POLICY "Public insert battle" ON battle FOR INSERT TO public WITH CHECK(true);
CREATE POLICY "Public update battle" ON battle FOR UPDATE TO public USING(true);
GRANT ALL ON characters,gamemaster,battle TO anon,authenticated;
