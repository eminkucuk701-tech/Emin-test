-- Stempeluhr Pro – Datenbank für Supabase (Postgres). Einmal im SQL-Editor des Projekts ausführen.
-- Sicherheitsmodell:
--   * Alle Tabellen haben Row Level Security ohne Policies: niemand liest oder schreibt direkt.
--   * Das Terminal (Tablet im Laden) ruft nur t_* Funktionen auf, mit Geräte-Token und Mitarbeiter-PIN.
--   * Der Chef ist mit Supabase Auth angemeldet und ruft m_* Funktionen auf; sie prüfen die Firmenzugehörigkeit.
--   * PINs liegen nur als bcrypt-Hash vor, Geräte-Token als SHA-256. Nach 5 falschen PINs ist der Mitarbeiter 5 Minuten gesperrt.
--   * Jede Änderung durch den Chef landet mit Grund im Änderungsprotokoll (audit_log).

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  settings jsonb not null default '{"land":"NW","autoBreak":true,"night":{"from":"20:00","to":"06:00"},"minijobLimit":603}'::jsonb,
  created_at timestamptz not null default now()
);
create table if not exists public.memberships (
  company_id uuid not null references public.companies on delete cascade,
  user_id uuid not null,
  role text not null default 'owner',
  primary key (company_id, user_id)
);
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  name text not null
);
create table if not exists public.employees (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  name text not null,
  pin_hash text not null,
  employment text not null default 'teilzeit',
  weekly numeric(5,2) not null default 0,
  workdays smallint[] not null default '{1,2,3,4,5}',
  wage numeric(7,2),
  vacation_days numeric(4,1) not null default 0,
  start_date date not null default current_date,
  start_balance integer not null default 0,
  color text,
  active boolean not null default true,
  sort integer not null default 0,
  created_at timestamptz not null default now()
);
create table if not exists public.devices (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  location_id uuid references public.locations on delete set null,
  name text not null,
  token_hash text not null unique,
  revoked boolean not null default false,
  created_at timestamptz not null default now(),
  last_seen timestamptz
);
create table if not exists public.shifts (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  employee_id uuid not null references public.employees on delete cascade,
  location_id uuid references public.locations on delete set null,
  start_at timestamptz not null,
  end_at timestamptz,
  breaks jsonb not null default '[]'::jsonb,   -- [{"s": epoch-ms, "e": epoch-ms | null}]
  source text not null default 'terminal',     -- terminal | chef | antrag
  offline boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_at is null or end_at >= start_at)
);
create index if not exists shifts_emp_start on public.shifts (employee_id, start_at);
create index if not exists shifts_company_start on public.shifts (company_id, start_at);
create table if not exists public.absences (
  company_id uuid not null references public.companies on delete cascade,
  employee_id uuid not null references public.employees on delete cascade,
  day date not null,
  type text not null,
  primary key (employee_id, day)
);
create table if not exists public.requests (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references public.companies on delete cascade,
  employee_id uuid not null references public.employees on delete cascade,
  day date not null,
  start_time time,
  end_time time,
  note text,
  status text not null default 'offen',
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);
create table if not exists public.audit_log (
  id bigserial primary key,
  company_id uuid not null references public.companies on delete cascade,
  at timestamptz not null default now(),
  actor text not null,
  action text not null,
  employee_id uuid,
  detail jsonb,
  reason text
);
create table if not exists public.pin_attempts (
  employee_id uuid primary key references public.employees on delete cascade,
  fails integer not null default 0,
  locked_until timestamptz
);

do $$ declare t text; begin
  foreach t in array array['companies','memberships','locations','employees','devices','shifts','absences','requests','audit_log','pin_attempts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
  end loop;
end $$;

-- ---------------------------------------------------------------- helpers (not callable from outside)
create or replace function public._ms(t timestamptz) returns bigint language sql immutable as $$ select (extract(epoch from t) * 1000)::bigint $$;
create or replace function public._ts(ms bigint) returns timestamptz language sql immutable as $$ select to_timestamp(ms / 1000.0) $$;

create or replace function public._shift_json(s public.shifts) returns jsonb language sql stable as $$
  select jsonb_build_object('id', s.id, 'employeeId', s.employee_id, 'locationId', s.location_id, 'start', public._ms(s.start_at),
    'end', case when s.end_at is null then null else public._ms(s.end_at) end, 'breaks', s.breaks, 'source', s.source, 'offline', s.offline)
$$;
create or replace function public._emp_json(e public.employees) returns jsonb language sql stable as $$
  select jsonb_build_object('id', e.id, 'name', e.name, 'employment', e.employment, 'weekly', e.weekly, 'workdays', to_jsonb(e.workdays), 'wage', e.wage,
    'vacationDays', e.vacation_days, 'start', to_char(e.start_date, 'YYYY-MM-DD'), 'startBalance', e.start_balance, 'color', e.color, 'active', e.active, 'sort', e.sort)
$$;
create or replace function public._close_breaks(b jsonb, t timestamptz) returns jsonb language sql immutable as $$
  select coalesce(jsonb_agg(case when x->>'e' is null then jsonb_set(x, '{e}', to_jsonb(public._ms(t))) else x end), '[]'::jsonb) from jsonb_array_elements(b) x
$$;
create or replace function public._device(p_token text) returns public.devices language sql stable security definer set search_path = public, extensions as $$
  select * from public.devices where token_hash = encode(extensions.digest(p_token, 'sha256'), 'hex') and not revoked
$$;
create or replace function public._my_company() returns uuid language plpgsql stable security definer set search_path = public as $$
declare c uuid;
begin
  select company_id into c from public.memberships where user_id = auth.uid() limit 1;
  if c is null then raise exception 'no_company' using errcode = 'P0001'; end if;
  return c;
end $$;
create or replace function public._check_pin(p_emp uuid, p_pin text) returns text language plpgsql security definer set search_path = public, extensions as $$
declare a public.pin_attempts; ok boolean;
begin
  select * into a from public.pin_attempts where employee_id = p_emp;
  if a.locked_until is not null and a.locked_until > now() then
    return 'locked:' || ceil(extract(epoch from a.locked_until - now()))::int;
  end if;
  select (pin_hash = extensions.crypt(coalesce(p_pin, ''), pin_hash)) into ok from public.employees where id = p_emp;
  if coalesce(ok, false) then delete from public.pin_attempts where employee_id = p_emp; return null; end if;
  insert into public.pin_attempts as pa (employee_id, fails) values (p_emp, 1)
    on conflict (employee_id) do update set fails = case when pa.locked_until is not null then 1 else pa.fails + 1 end, locked_until = null;
  update public.pin_attempts set locked_until = now() + interval '5 minutes', fails = 0 where employee_id = p_emp and fails >= 5;
  return 'pin';
end $$;
create or replace function public._pin_taken(p_company uuid, p_pin text, p_except uuid) returns boolean language sql stable security definer set search_path = public, extensions as $$
  select exists (select 1 from public.employees where company_id = p_company and active and id is distinct from p_except and pin_hash = extensions.crypt(p_pin, pin_hash))
$$;
create or replace function public._audit(p_company uuid, p_action text, p_emp uuid, p_detail jsonb, p_reason text) returns void language sql security definer set search_path = public as $$
  insert into public.audit_log (company_id, actor, action, employee_id, detail, reason)
  values (p_company, coalesce((select coalesce(email, id::text) from auth.users where id = auth.uid()), 'Chef'), p_action, p_emp, p_detail, nullif(trim(coalesce(p_reason, '')), ''))
$$;

-- ---------------------------------------------------------------- terminal (anon): device token + PIN
create or replace function public.t_info(p_token text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare d public.devices; c public.companies;
begin
  d := public._device(p_token); if d.id is null then return jsonb_build_object('error', 'device'); end if;
  update public.devices set last_seen = now() where id = d.id;
  select * into c from public.companies where id = d.company_id;
  return jsonb_build_object(
    'company', jsonb_build_object('name', c.name, 'settings', c.settings),
    'location', (select jsonb_build_object('id', l.id, 'name', l.name) from public.locations l where l.id = d.location_id),
    'employees', coalesce((select jsonb_agg(x order by (x->>'sort')::int, x->>'name') from (
      select jsonb_build_object('id', e.id, 'name', e.name, 'color', e.color, 'sort', e.sort,
        'status', coalesce((select case when exists (select 1 from jsonb_array_elements(s.breaks) b where b->>'e' is null) then 'break' else 'in' end
                            from public.shifts s where s.employee_id = e.id and s.end_at is null and s.start_at > now() - interval '16 hours' order by s.start_at desc limit 1), 'out'),
        'since', (select case when exists (select 1 from jsonb_array_elements(s.breaks) b where b->>'e' is null)
                              then (select max((b->>'s')::bigint) from jsonb_array_elements(s.breaks) b where b->>'e' is null) else public._ms(s.start_at) end
                  from public.shifts s where s.employee_id = e.id and s.end_at is null and s.start_at > now() - interval '16 hours' order by s.start_at desc limit 1)) x
      from public.employees e where e.company_id = d.company_id and e.active) q), '[]'::jsonb));
end $$;

create or replace function public.t_identify(p_token text, p_emp uuid, p_pin text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare d public.devices; e public.employees; chk text;
begin
  d := public._device(p_token); if d.id is null then return jsonb_build_object('error', 'device'); end if;
  select * into e from public.employees where id = p_emp and company_id = d.company_id and active;
  if e.id is null then return jsonb_build_object('error', 'employee'); end if;
  chk := public._check_pin(p_emp, p_pin);
  if chk is not null then return jsonb_build_object('error', split_part(chk, ':', 1), 'wait', nullif(split_part(chk, ':', 2), '')::int); end if;
  return jsonb_build_object('ok', true, 'employee', public._emp_json(e),
    'settings', (select settings from public.companies where id = d.company_id),
    'shifts', coalesce((select jsonb_agg(public._shift_json(s) order by s.start_at) from public.shifts s where s.employee_id = e.id and (s.start_at > now() - interval '400 days' or s.end_at is null)), '[]'::jsonb),
    'absences', coalesce((select jsonb_object_agg(to_char(a.day, 'YYYY-MM-DD'), a.type) from public.absences a where a.employee_id = e.id and a.day > current_date - 400), '{}'::jsonb),
    'requests', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'day', to_char(r.day, 'YYYY-MM-DD'), 'status', r.status, 'note', r.note) order by r.created_at desc)
                          from public.requests r where r.employee_id = e.id and r.created_at > now() - interval '60 days'), '[]'::jsonb));
end $$;

create or replace function public.t_punch(p_token text, p_emp uuid, p_pin text, p_action text, p_at bigint default null) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare d public.devices; e public.employees; chk text; t timestamptz := now(); s public.shifts; off boolean := false; on_break boolean;
begin
  d := public._device(p_token); if d.id is null then return jsonb_build_object('error', 'device'); end if;
  select * into e from public.employees where id = p_emp and company_id = d.company_id and active;
  if e.id is null then return jsonb_build_object('error', 'employee'); end if;
  chk := public._check_pin(p_emp, p_pin);
  if chk is not null then return jsonb_build_object('error', split_part(chk, ':', 1), 'wait', nullif(split_part(chk, ':', 2), '')::int); end if;
  if p_at is not null then
    t := public._ts(p_at);
    if t > now() + interval '2 minutes' then return jsonb_build_object('error', 'future'); end if;
    if t < now() - interval '72 hours' then return jsonb_build_object('error', 'too_old'); end if;
    off := abs(extract(epoch from now() - t)) > 120;
  end if;
  -- an open shift older than 16 h was forgotten: it no longer blocks clocking in and stays open for the chef to correct
  select * into s from public.shifts where employee_id = p_emp and end_at is null and start_at > t - interval '16 hours' order by start_at desc limit 1 for update;
  on_break := s.id is not null and exists (select 1 from jsonb_array_elements(s.breaks) b where b->>'e' is null);
  if p_action = 'in' then
    if s.id is not null then return jsonb_build_object('error', 'state', 'status', case when on_break then 'break' else 'in' end); end if;
    insert into public.shifts (company_id, employee_id, location_id, start_at, source, offline) values (d.company_id, p_emp, d.location_id, t, 'terminal', off);
  elsif p_action = 'break_start' then
    if s.id is null or on_break then return jsonb_build_object('error', 'state', 'status', case when s.id is null then 'out' else 'break' end); end if;
    if t < s.start_at then return jsonb_build_object('error', 'order'); end if;
    update public.shifts set breaks = breaks || jsonb_build_array(jsonb_build_object('s', public._ms(t), 'e', null)), updated_at = now(), offline = offline or off where id = s.id;
  elsif p_action = 'break_end' then
    if s.id is null or not on_break then return jsonb_build_object('error', 'state', 'status', case when s.id is null then 'out' else 'in' end); end if;
    update public.shifts set breaks = public._close_breaks(breaks, t), updated_at = now(), offline = offline or off where id = s.id;
  elsif p_action = 'out' then
    if s.id is null then return jsonb_build_object('error', 'state', 'status', 'out'); end if;
    if t < s.start_at then return jsonb_build_object('error', 'order'); end if;
    update public.shifts set breaks = public._close_breaks(breaks, t), end_at = t, updated_at = now(), offline = offline or off where id = s.id;
  else
    return jsonb_build_object('error', 'action');
  end if;
  return jsonb_build_object('ok', true, 'at', public._ms(t), 'action', p_action, 'offline', off);
end $$;

create or replace function public.t_request(p_token text, p_emp uuid, p_pin text, p_day date, p_start text, p_end text, p_note text) returns jsonb language plpgsql security definer set search_path = public, extensions as $$
declare d public.devices; chk text;
begin
  d := public._device(p_token); if d.id is null then return jsonb_build_object('error', 'device'); end if;
  if not exists (select 1 from public.employees where id = p_emp and company_id = d.company_id and active) then return jsonb_build_object('error', 'employee'); end if;
  chk := public._check_pin(p_emp, p_pin);
  if chk is not null then return jsonb_build_object('error', split_part(chk, ':', 1), 'wait', nullif(split_part(chk, ':', 2), '')::int); end if;
  if p_day > current_date or p_day < current_date - 62 then return jsonb_build_object('error', 'day'); end if;
  if (select count(*) from public.requests where employee_id = p_emp and status = 'offen') >= 10 then return jsonb_build_object('error', 'too_many'); end if;
  insert into public.requests (company_id, employee_id, day, start_time, end_time, note)
    values (d.company_id, p_emp, p_day, nullif(p_start, '')::time, nullif(p_end, '')::time, left(coalesce(p_note, ''), 300));
  return jsonb_build_object('ok', true);
end $$;

-- ---------------------------------------------------------------- management (authenticated)
create or replace function public.m_bootstrap(p_name text, p_land text) returns jsonb language plpgsql security definer set search_path = public as $$
declare c uuid;
begin
  if auth.uid() is null then raise exception 'not_signed_in'; end if;
  select company_id into c from public.memberships where user_id = auth.uid() limit 1;
  if c is null then
    insert into public.companies (name, settings) values (coalesce(nullif(trim(p_name), ''), 'Mein Betrieb'),
      jsonb_build_object('land', coalesce(nullif(p_land, ''), 'NW'), 'autoBreak', true, 'night', jsonb_build_object('from', '20:00', 'to', '06:00'), 'minijobLimit', 603)) returning id into c;
    insert into public.memberships (company_id, user_id, role) values (c, auth.uid(), 'owner');
    insert into public.locations (company_id, name) values (c, 'Hauptgeschäft');
  end if;
  return jsonb_build_object('companyId', c);
end $$;

create or replace function public.m_load(p_from date default null) returns jsonb language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company(); f date;
begin
  f := coalesce(p_from, (select coalesce(min(start_date), current_date) from public.employees where company_id = c));
  return jsonb_build_object(
    'company', (select jsonb_build_object('id', id, 'name', name, 'settings', settings) from public.companies where id = c),
    'employees', coalesce((select jsonb_agg(public._emp_json(e) order by e.sort, e.name) from public.employees e where e.company_id = c), '[]'::jsonb),
    'shifts', coalesce((select jsonb_agg(public._shift_json(s) order by s.start_at) from public.shifts s where s.company_id = c and (s.start_at >= f::timestamptz - interval '1 day' or s.end_at is null)), '[]'::jsonb),
    'absences', coalesce((select jsonb_agg(jsonb_build_object('employeeId', a.employee_id, 'day', to_char(a.day, 'YYYY-MM-DD'), 'type', a.type)) from public.absences a where a.company_id = c and a.day >= f - 366), '[]'::jsonb),
    'requests', coalesce((select jsonb_agg(jsonb_build_object('id', r.id, 'employeeId', r.employee_id, 'day', to_char(r.day, 'YYYY-MM-DD'), 'start', to_char(r.start_time, 'HH24:MI'), 'end', to_char(r.end_time, 'HH24:MI'),
                             'note', r.note, 'status', r.status, 'created', public._ms(r.created_at)) order by r.created_at desc)
                          from public.requests r where r.company_id = c and (r.status = 'offen' or r.created_at > now() - interval '90 days')), '[]'::jsonb),
    'devices', coalesce((select jsonb_agg(jsonb_build_object('id', v.id, 'name', v.name, 'locationId', v.location_id, 'lastSeen', case when v.last_seen is null then null else public._ms(v.last_seen) end) order by v.created_at)
                         from public.devices v where v.company_id = c and not v.revoked), '[]'::jsonb),
    'locations', coalesce((select jsonb_agg(jsonb_build_object('id', l.id, 'name', l.name) order by l.name) from public.locations l where l.company_id = c), '[]'::jsonb),
    'audit', coalesce((select jsonb_agg(jsonb_build_object('at', public._ms(x.at), 'actor', x.actor, 'action', x.action, 'employeeId', x.employee_id, 'detail', x.detail, 'reason', x.reason) order by x.at desc)
                       from (select * from public.audit_log where company_id = c order by at desc limit 300) x), '[]'::jsonb));
end $$;

create or replace function public.m_save_employee(p jsonb, p_pin text default null) returns uuid language plpgsql security definer set search_path = public, extensions as $$
declare c uuid := public._my_company(); v_id uuid := nullif(p->>'id', '')::uuid; wd smallint[];
begin
  wd := coalesce((select array_agg(x::smallint) from jsonb_array_elements_text(coalesce(p->'workdays', '[]'::jsonb)) x), '{}');
  if p_pin is not null and p_pin !~ '^[0-9]{4}$' then raise exception 'pin_format'; end if;
  if p_pin is not null and public._pin_taken(c, p_pin, v_id) then raise exception 'pin_taken'; end if;
  if v_id is null then
    if p_pin is null then raise exception 'pin_required'; end if;
    insert into public.employees (company_id, name, pin_hash, employment, weekly, workdays, wage, vacation_days, start_date, start_balance, color, sort)
      values (c, trim(p->>'name'), extensions.crypt(p_pin, extensions.gen_salt('bf', 8)), coalesce(p->>'employment', 'teilzeit'), coalesce((p->>'weekly')::numeric, 0), wd,
              nullif(p->>'wage', '')::numeric, coalesce((p->>'vacationDays')::numeric, 0), coalesce((p->>'start')::date, current_date), coalesce((p->>'startBalance')::int, 0),
              p->>'color', coalesce((p->>'sort')::int, (select count(*) from public.employees where company_id = c)::int))
      returning employees.id into v_id;
    perform public._audit(c, 'Mitarbeiter angelegt', v_id, jsonb_build_object('name', p->>'name'), null);
  else
    update public.employees set name = trim(p->>'name'), employment = coalesce(p->>'employment', employment), weekly = coalesce((p->>'weekly')::numeric, weekly), workdays = wd,
      wage = nullif(p->>'wage', '')::numeric, vacation_days = coalesce((p->>'vacationDays')::numeric, vacation_days), start_date = coalesce((p->>'start')::date, start_date),
      start_balance = coalesce((p->>'startBalance')::int, start_balance), color = p->>'color', active = coalesce((p->>'active')::boolean, active),
      pin_hash = case when p_pin is null then pin_hash else extensions.crypt(p_pin, extensions.gen_salt('bf', 8)) end
      where employees.id = (p->>'id')::uuid and company_id = c;
    if not found then raise exception 'not_found'; end if;
    perform public._audit(c, case when p_pin is null then 'Mitarbeiter geändert' else 'Mitarbeiter geändert (neue PIN)' end, v_id, jsonb_build_object('name', p->>'name'), null);
  end if;
  return v_id;
end $$;

create or replace function public.m_save_shift(p jsonb, p_reason text default null) returns uuid language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company(); v_id uuid := nullif(p->>'id', '')::uuid; v_old public.shifts; emp uuid := (p->>'employeeId')::uuid;
  st timestamptz := public._ts((p->>'start')::bigint); en timestamptz := case when p->>'end' is null then null else public._ts((p->>'end')::bigint) end;
begin
  if not exists (select 1 from public.employees where employees.id = emp and company_id = c) then raise exception 'not_found'; end if;
  if en is not null and en < st then raise exception 'order'; end if;
  if en is not null and en - st > interval '16 hours' then raise exception 'too_long'; end if;
  if v_id is null then
    insert into public.shifts (company_id, employee_id, location_id, start_at, end_at, breaks, source)
      values (c, emp, nullif(p->>'locationId', '')::uuid, st, en, coalesce(p->'breaks', '[]'::jsonb), coalesce(p->>'source', 'chef')) returning shifts.id into v_id;
    perform public._audit(c, 'Zeit nachgetragen', emp, jsonb_build_object('neu', public._shift_json((select s from public.shifts s where s.id = v_id))), coalesce(nullif(trim(p_reason), ''), 'nachgetragen'));
  else
    if nullif(trim(coalesce(p_reason, '')), '') is null then raise exception 'reason_required'; end if;
    select * into v_old from public.shifts where shifts.id = v_id and company_id = c for update;
    if v_old.id is null then raise exception 'not_found'; end if;
    update public.shifts set start_at = st, end_at = en, breaks = coalesce(p->'breaks', '[]'::jsonb), source = 'chef', updated_at = now() where shifts.id = v_id;
    perform public._audit(c, 'Zeit geändert', emp, jsonb_build_object('vorher', public._shift_json(v_old), 'nachher', public._shift_json((select s from public.shifts s where s.id = v_id))), p_reason);
  end if;
  return v_id;
end $$;

create or replace function public.m_delete_shift(p_id uuid, p_reason text) returns void language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company(); v_old public.shifts;
begin
  if nullif(trim(coalesce(p_reason, '')), '') is null then raise exception 'reason_required'; end if;
  select * into v_old from public.shifts where id = p_id and company_id = c;
  if v_old.id is null then raise exception 'not_found'; end if;
  delete from public.shifts where id = p_id;
  perform public._audit(c, 'Zeit gelöscht', v_old.employee_id, jsonb_build_object('vorher', public._shift_json(v_old)), p_reason);
end $$;

create or replace function public.m_set_absence(p_emp uuid, p_day date, p_type text, p_reason text default null) returns void language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company(); prev text;
begin
  if not exists (select 1 from public.employees where id = p_emp and company_id = c) then raise exception 'not_found'; end if;
  select type into prev from public.absences where employee_id = p_emp and day = p_day;
  if coalesce(p_type, '') = '' then delete from public.absences where employee_id = p_emp and day = p_day;
  else insert into public.absences (company_id, employee_id, day, type) values (c, p_emp, p_day, p_type) on conflict (employee_id, day) do update set type = excluded.type; end if;
  if prev is distinct from nullif(p_type, '') then
    perform public._audit(c, 'Abwesenheit', p_emp, jsonb_build_object('tag', to_char(p_day, 'YYYY-MM-DD'), 'vorher', prev, 'nachher', nullif(p_type, '')), p_reason);
  end if;
end $$;

create or replace function public.m_resolve_request(p_id uuid, p_status text) returns void language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company();
begin
  if p_status not in ('erledigt', 'abgelehnt') then raise exception 'status'; end if;
  update public.requests set status = p_status, resolved_at = now() where id = p_id and company_id = c;
  if not found then raise exception 'not_found'; end if;
end $$;

create or replace function public.m_save_company(p_name text, p_settings jsonb) returns void language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company();
begin
  update public.companies set name = coalesce(nullif(trim(p_name), ''), name), settings = coalesce(p_settings, settings) where id = c;
end $$;

create or replace function public.m_save_location(p_id uuid, p_name text) returns uuid language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company(); v_id uuid := p_id;
begin
  if v_id is null then insert into public.locations (company_id, name) values (c, trim(p_name)) returning locations.id into v_id;
  else update public.locations set name = trim(p_name) where locations.id = p_id and company_id = c; end if;
  return v_id;
end $$;

create or replace function public.m_create_device(p_name text, p_location uuid default null) returns text language plpgsql security definer set search_path = public, extensions as $$
declare c uuid := public._my_company(); tok text := encode(extensions.gen_random_bytes(24), 'hex');
begin
  if p_location is not null and not exists (select 1 from public.locations where id = p_location and company_id = c) then raise exception 'not_found'; end if;
  insert into public.devices (company_id, location_id, name, token_hash) values (c, p_location, coalesce(nullif(trim(p_name), ''), 'Terminal'), encode(extensions.digest(tok, 'sha256'), 'hex'));
  perform public._audit(c, 'Terminal eingerichtet', null, jsonb_build_object('name', p_name), null);
  return tok;
end $$;

create or replace function public.m_revoke_device(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company();
begin
  update public.devices set revoked = true where id = p_id and company_id = c;
  perform public._audit(c, 'Terminal entfernt', null, jsonb_build_object('id', p_id), null);
end $$;

-- DSGVO: alle Daten einer Person endgültig löschen (nach Ablauf der Aufbewahrungsfristen)
create or replace function public.m_erase_employee(p_id uuid) returns void language plpgsql security definer set search_path = public as $$
declare c uuid := public._my_company();
begin
  delete from public.employees where id = p_id and company_id = c;
  if not found then raise exception 'not_found'; end if;
  update public.audit_log set detail = null where employee_id = p_id and company_id = c;
  perform public._audit(c, 'Person endgültig gelöscht', null, null, null);
end $$;

-- ---------------------------------------------------------------- who may call what
revoke execute on all functions in schema public from public, anon, authenticated;
grant execute on function public.t_info(text), public.t_identify(text, uuid, text), public.t_punch(text, uuid, text, text, bigint),
  public.t_request(text, uuid, text, date, text, text, text) to anon, authenticated;
grant execute on function public.m_bootstrap(text, text), public.m_load(date), public.m_save_employee(jsonb, text), public.m_save_shift(jsonb, text),
  public.m_delete_shift(uuid, text), public.m_set_absence(uuid, date, text, text), public.m_resolve_request(uuid, text), public.m_save_company(text, jsonb),
  public.m_save_location(uuid, text), public.m_create_device(text, uuid), public.m_revoke_device(uuid), public.m_erase_employee(uuid) to authenticated;
