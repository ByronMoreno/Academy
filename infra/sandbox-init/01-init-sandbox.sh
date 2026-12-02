#!/bin/sh
set -e

RUNNER_USER="${SANDBOX_RUNNER_USER:-sandbox_runner}"
RUNNER_PASS="${SANDBOX_RUNNER_PASSWORD:-sandbox_runner_pass_dev}"
TARGET_DB="${POSTGRES_DB:-plpgsql_sandbox}"

psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$TARGET_DB" \
  -v runner_user="$RUNNER_USER" \
  -v runner_pass="$RUNNER_PASS" \
  -v target_db="$TARGET_DB" <<'EOSQL'
SELECT format(
    'CREATE ROLE %I LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOREPLICATION NOBYPASSRLS CONNECTION LIMIT 40',
    :'runner_user',
    :'runner_pass'
)
WHERE NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = :'runner_user')
\gexec

REVOKE CREATE ON SCHEMA public FROM PUBLIC;
SELECT format('REVOKE ALL ON SCHEMA public FROM %I', :'runner_user') \gexec

SELECT format('ALTER ROLE %I SET statement_timeout = ''3000ms''', :'runner_user') \gexec
SELECT format('ALTER ROLE %I SET lock_timeout = ''1000ms''', :'runner_user') \gexec
SELECT format('ALTER ROLE %I SET idle_in_transaction_session_timeout = ''5000ms''', :'runner_user') \gexec
SELECT format('ALTER ROLE %I SET work_mem = ''8MB''', :'runner_user') \gexec
SELECT format('ALTER ROLE %I SET temp_file_limit = ''16MB''', :'runner_user') \gexec
SELECT format('ALTER ROLE %I SET client_min_messages = ''notice''', :'runner_user') \gexec

REVOKE ALL ON FUNCTION pg_read_file(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_read_file(text, bigint, bigint) FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_read_file(text, bigint, bigint, boolean) FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_read_binary_file(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_ls_dir(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION pg_stat_file(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION lo_import(text) FROM PUBLIC;
REVOKE ALL ON FUNCTION lo_export(oid, text) FROM PUBLIC;

SELECT format('REVOKE ALL ON DATABASE %I FROM PUBLIC', :'target_db') \gexec
SELECT format('GRANT CONNECT ON DATABASE %I TO %I', :'target_db', :'runner_user') \gexec
EOSQL
