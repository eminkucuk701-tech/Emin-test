#!/bin/sh
# Spielt schema.sql in eine frische lokale Postgres-Datenbank (mit Supabase-Ersatzrollen) und prüft die Sicherheitsregeln.
# Aufruf: PGHOST=/pfad/zum/socket PGPORT=5432 sh tests/run_sql_test.sh
set -e
cd "$(dirname "$0")/.."
DB=${SU_TEST_DB:-stempeluhr_test}
psql -U postgres -d postgres -qc "drop database if exists $DB" -c "create database $DB" >/dev/null
PGDATABASE=$DB psql -U postgres -q -v ON_ERROR_STOP=1 -f tests/supabase_stub.sql -f supabase/schema.sql >/dev/null
PGDATABASE=$DB python3 tests/sql_test.py
