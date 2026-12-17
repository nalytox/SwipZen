#!/usr/bin/env bash
# Deja Postgres en localhost:5432 con las bases swipzen y swipzen_test.
# Usa Docker si está disponible; si no, el Postgres del sistema (chats en la nube).
set -euo pipefail

if command -v docker >/dev/null 2>&1 && docker info >/dev/null 2>&1; then
  docker compose up -d --wait postgres
  echo "Postgres (Docker) listo en localhost:5432"
  exit 0
fi

BIN=$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1 || true)
if [ -z "$BIN" ]; then
  echo "No hay Docker ni Postgres del sistema. Instala Docker Desktop y vuelve a intentar." >&2
  exit 1
fi

PGROOT=${PGROOT:-/tmp/swipzen-pg}
mkdir -p "$PGROOT"
chown postgres:postgres "$PGROOT"

if [ ! -d "$PGROOT/data" ]; then
  runuser -u postgres -- "$BIN/initdb" -D "$PGROOT/data" -A trust -U postgres >/dev/null
fi

if ! runuser -u postgres -- "$BIN/pg_ctl" -D "$PGROOT/data" status >/dev/null 2>&1; then
  runuser -u postgres -- "$BIN/pg_ctl" -D "$PGROOT/data" -o "-p 5432 -k $PGROOT" -l "$PGROOT/log" -w start >/dev/null
fi

for db in swipzen swipzen_test; do
  exists=$(psql -h 127.0.0.1 -p 5432 -U postgres -tAc "SELECT 1 FROM pg_database WHERE datname = '$db'")
  [ "$exists" = "1" ] || createdb -h 127.0.0.1 -p 5432 -U postgres "$db"
done

echo "Postgres del sistema listo en localhost:5432 (swipzen y swipzen_test)"
