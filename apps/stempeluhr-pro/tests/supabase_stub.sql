-- Ersatz für die Rollen und das auth-Schema, die Supabase mitbringt (nur für lokale Tests).
do $$ begin if not exists (select 1 from pg_roles where rolname = 'anon') then create role anon nologin; end if;
  if not exists (select 1 from pg_roles where rolname = 'authenticated') then create role authenticated nologin; end if; end $$;
grant usage on schema public to anon, authenticated;
create schema auth; create table auth.users (id uuid primary key, email text);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated; grant execute on function auth.uid() to anon, authenticated;
create schema extensions; grant usage on schema extensions to anon, authenticated;
insert into auth.users values ('11111111-1111-1111-1111-111111111111', 'chef@baeckerei.de'), ('22222222-2222-2222-2222-222222222222', 'fremd@andere.de');
