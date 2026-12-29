#!/usr/bin/env bash
set -euo pipefail
# Run only against a private cluster with a private Unix socket.
root=$PWD
if ss -ltnH | grep -Eq ":(15491|15492) "; then echo "Test ports busy"; exit 1; fi
source_dir=${CRM_SOURCE:-$HOME/crm2.0}
tmp=$(mktemp -d /tmp/control-test.XXXXXXXX)
function cleanup(){
 if [[ -n ${web:-} ]]; then kill "$web" 2>/dev/null || true; fi
 if [[ -n ${server:-} ]]; then kill "$server" 2>/dev/null || true; fi
 pg_ctl -D "$tmp/db" -m immediate stop >/dev/null || true
 if [[ "$tmp" == /tmp/control-test.???????? ]]; then rm -rf -- "$tmp"; fi
}
trap cleanup EXIT
initdb -D "$tmp/db" -A trust --no-locale -E UTF8 >/dev/null
pg_ctl -D "$tmp/db" -o "-k $tmp -c listen_addresses=''" -l "$tmp/postgres.log" start
mkdir "$tmp/backend"
cd "$tmp/backend"
cp -r "$source_dir"/{config,controllers,database,middlewares,routes,utils,server.js,package.json} .
ln -s "$source_dir/node_modules" node_modules
# Replace only delivery in the temporary copy.
echo 'import {writeFileSync} from "node:fs";export async function send_otp_email({otp}){writeFileSync("otp",otp,{mode:0o600})}' > utils/send_otp_email.js
sed -i 's/app.listen(PORT, /app.listen(PORT, "127.0.0.1", /' server.js
export DB_HOST="$tmp" DB_NAME=postgres DB_USER="$(whoami)" DB_PORT=5432 SALT_ROUNDS=4 JWT_SECRET="$(openssl rand -hex 32)" PORT=15491 RESEND_API_KEY=fixture FRONTEND_URL=http://localhost:3001
node server.js &
server=$!
for i in {1..60}; do if curl -sf http://127.0.0.1:15491/api/health >/dev/null; then break; fi; sleep .25; done
kill -0 "$server"
node --input-type=module <<'JS'
import pool from "./config/db.js"
import bcrypt from "bcryptjs"
await pool.query("INSERT INTO super_admins(email,password_hash) VALUES ($1,$2)",["control@example.test",await bcrypt.hash("Fixture123!",4)])
await pool.end()
JS
cd "$root"
export CRM_API_URL=http://127.0.0.1:15491
node node_modules/next/dist/bin/next start -H 127.0.0.1 -p 15492 &
web=$!
for i in {1..60}; do if curl -sf http://127.0.0.1:15492/login >/dev/null; then break; fi; sleep .25; done
kill -0 "$web"
FIXTURE="$tmp/backend" node tests/browser.mjs
