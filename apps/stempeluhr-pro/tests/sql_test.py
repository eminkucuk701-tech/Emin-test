"""Integration test of supabase/schema.sql against a local Postgres with Supabase-like roles.
Usage: PGHOST=... PGPORT=... sh tests/run_sql_test.sh  (creates a fresh DB with tests/supabase_stub.sql + supabase/schema.sql)"""
import json, os, subprocess, sys, time
CHEF, FREMD = "11111111-1111-1111-1111-111111111111", "22222222-2222-2222-2222-222222222222"
fails = 0
def sql(q, role="postgres", sub=None):
    pre = f"set role {role};" if role != "postgres" else ""
    if sub: pre += f"set request.jwt.claim.sub = '{sub}';"
    r = subprocess.run(["psql", "-U", "postgres", "-tA", "-q", "-c", pre + q], capture_output=True, text=True)
    return r.stdout.strip(), r.stderr.strip()
def j(q, role="postgres", sub=None):
    out, err = sql(q, role, sub)
    if err and not out: return {"__error": err}
    return json.loads(out) if out.startswith(("{", "[")) else out
def check(name, cond, info=""):
    global fails
    print(("ok   " if cond else "FAIL ") + name + ("" if cond else f"  -> {info}")); fails += 0 if cond else 1
lit = lambda o: "'" + json.dumps(o).replace("'", "''") + "'::jsonb"

boot = j("select m_bootstrap('Bäckerei Test', 'NW')", "authenticated", CHEF); check("bootstrap", "companyId" in boot, boot)
murat = j(f"select m_save_employee({lit({'name': 'Murat', 'weekly': 40, 'workdays': [1,2,3,4,5], 'start': '2026-11-01', 'vacationDays': 24, 'employment': 'vollzeit'})}, '1234')", "authenticated", CHEF)
check("employee created", len(str(murat)) == 36, murat)
dup = j(f"select m_save_employee({lit({'name': 'Kopie', 'weekly': 10, 'workdays': [6]})}, '1234')", "authenticated", CHEF); check("duplicate PIN refused", "pin_taken" in str(dup), dup)
six = j(f"select m_save_employee({lit({'name': 'Sechs', 'weekly': 10, 'workdays': [6]})}, '123456')", "authenticated", CHEF); check("PIN must have exactly 4 digits", "pin_format" in str(six), six)
anna = j(f"select m_save_employee({lit({'name': 'Anna', 'weekly': 10, 'workdays': [6], 'wage': 13.9, 'employment': 'minijob'})}, '2222')", "authenticated", CHEF)
tok = j("select m_create_device('Theke', null)", "authenticated", CHEF); check("device token", len(str(tok)) == 48, tok)

info = j(f"select t_info('{tok}')", "anon"); check("terminal info lists 2 employees, both out", len(info.get("employees", [])) == 2 and all(e["status"] == "out" for e in info["employees"]), info)
check("terminal with wrong token refused", j("select t_info('falsch')", "anon").get("error") == "device")
res = [j(f"select t_identify('{tok}', '{murat}', '0000')", "anon").get("error") for _ in range(6)]
check("5 wrong PINs lock the employee", res[:5] == ["pin"] * 5 and res[5] == "locked", res)
check("correct PIN while locked is still refused", j(f"select t_identify('{tok}', '{murat}', '1234')", "anon").get("error") == "locked")
sql("update pin_attempts set locked_until = now() - interval '1 second'")
ide = j(f"select t_identify('{tok}', '{murat}', '1234')", "anon"); check("identify after lock expired", ide.get("ok") and ide["employee"]["name"] == "Murat", ide)

p = lambda a, at="null": j(f"select t_punch('{tok}', '{murat}', '1234', '{a}', {at})", "anon")
check("clock in", p("in").get("ok")); check("clock in twice refused", p("in").get("error") == "state")
check("break start", p("break_start").get("ok"))
st = {e["name"]: e["status"] for e in j(f"select t_info('{tok}')", "anon")["employees"]}; check("status shows break", st["Murat"] == "break", st)
check("break end", p("break_end").get("ok")); check("clock out", p("out").get("ok")); check("clock out twice refused", p("out").get("error") == "state")
sh = j(f"select jsonb_agg(_shift_json(s)) from shifts s where employee_id = '{murat}'")
check("shift closed with one closed break", len(sh) == 1 and sh[0]["end"] and sh[0]["breaks"][0]["e"] is not None, sh)
hour_ago = int((time.time() - 3600) * 1000)
off = j(f"select t_punch('{tok}', '{anna}', '2222', 'in', {hour_ago})", "anon"); check("offline punch accepted and flagged", off.get("ok") and off.get("offline") is True, off)
check("punch in the future refused", j(f"select t_punch('{tok}', '{anna}', '2222', 'out', {int((time.time() + 900) * 1000)})", "anon").get("error") == "future")
check("anna out", j(f"select t_punch('{tok}', '{anna}', '2222', 'out', null)", "anon").get("ok"))
check("correction request", j(f"select t_request('{tok}', '{anna}', '2222', current_date - 1, '09:00', '13:00', 'Stempeln vergessen')", "anon").get("ok"))

load = j("select m_load(null)", "authenticated", CHEF)
check("chef sees 2 employees, 2 shifts, 1 request, 1 device", (len(load["employees"]), len(load["shifts"]), len(load["requests"]), len(load["devices"])) == (2, 2, 1, 1),
      {k: len(v) for k, v in load.items() if isinstance(v, list)})
s0 = next(s for s in load["shifts"] if s["employeeId"] == murat)
edit = dict(s0, start=s0["start"] - 600000)
check("edit without reason refused", "reason_required" in str(j(f"select m_save_shift({lit(edit)}, null)", "authenticated", CHEF)))
check("edit with reason", len(str(j(f"select m_save_shift({lit(edit)}, 'Kam 10 Min. früher, vergessen')", "authenticated", CHEF))) == 36)
check("absence set", j(f"select m_set_absence('{murat}', '2026-12-24', 'urlaub', null)", "authenticated", CHEF) == "")
reqid = load["requests"][0]["id"]; check("request resolved", j(f"select m_resolve_request('{reqid}', 'erledigt')", "authenticated", CHEF) == "")
aud = j("select m_load(null)", "authenticated", CHEF)["audit"]
check("audit log has edit with before/after and reason", any(a["action"] == "Zeit geändert" and a["reason"] and a["detail"]["vorher"] for a in aud), [a["action"] for a in aud])
check("audit actor is the chef's e-mail", aud[0]["actor"] == "chef@baeckerei.de", aud[0])

sql(f"insert into shifts (company_id, employee_id, start_at, source) select company_id, id, now() - interval '20 hours', 'terminal' from employees where id = '{murat}'")
st = {e["name"]: e["status"] for e in j(f"select t_info('{tok}')", "anon")["employees"]}; check("forgotten shift (20 h open) shows as out", st["Murat"] == "out", st)
check("clock in despite forgotten shift", p("in").get("ok")); check("clock out closes the new shift", p("out").get("ok"))
check("forgotten shift stays open for the chef", j(f"select count(*) from shifts where employee_id = '{murat}' and end_at is null") == "1")
fremd = j("select m_load(null)", "authenticated", FREMD); check("stranger without company is refused", "no_company" in str(fremd), fremd)
j("select m_bootstrap('Andere Firma', 'BY')", "authenticated", FREMD)
other = j("select m_load(null)", "authenticated", FREMD); check("other company sees none of our data", len(other["employees"]) == 0 and len(other["shifts"]) == 0, other)
check("other company cannot edit our shift", "not_found" in str(j(f"select m_save_shift({lit(edit)}, 'Hack')", "authenticated", FREMD)))
check("anon cannot read tables directly", "permission denied" in sql("select count(*) from shifts", "anon")[1])
check("anon cannot call manager functions", "permission denied" in sql("select m_load(null)", "anon")[1])
check("authenticated cannot read tables directly", "permission denied" in sql("select count(*) from employees", "authenticated", CHEF)[1])
check("helper functions are not callable", "permission denied" in sql("select _check_pin(gen_random_uuid(), '1')", "anon")[1])
dev = load["devices"][0]["id"]; j(f"select m_revoke_device('{dev}')", "authenticated", CHEF)
check("revoked terminal is refused", j(f"select t_info('{tok}')", "anon").get("error") == "device")
check("erase employee", j(f"select m_erase_employee('{anna}')", "authenticated", CHEF) == "" and j("select count(*) from shifts where employee_id = '" + anna + "'") == "0")
print("\n" + ("ALL PASSED" if not fails else f"{fails} FAILED")); sys.exit(1 if fails else 0)
