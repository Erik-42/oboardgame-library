#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(dirname "$(dirname "$(realpath "${BASH_SOURCE[0]}")")")"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  source "$ROOT_DIR/.env"
  set +a
fi

PSQL=(
  psql
  -h "${PGHOST:-localhost}"
  -p "${PGPORT:-5433}"
  -U "${PGUSER:-oboardgame}"
  -d "${PGDATABASE:-oboardgame}"
)

case "${1:-}" in
  reset)
    if [[ "${NODE_ENV:-development}" == "production" ]]; then
      echo "Reset refusé : NODE_ENV=production." >&2
      exit 1
    fi
    if [[ "${ALLOW_DB_RESET:-false}" != "true" ]]; then
      echo "Reset destructeur refusé : définissez ALLOW_DB_RESET=true explicitement." >&2
      exit 1
    fi
    "${PSQL[@]}" -f "$ROOT_DIR/data/create_table.sql"
    "${PSQL[@]}" -f "$ROOT_DIR/data/seeding.sql"
    ;;
  migrate_bgg)
    "${PSQL[@]}" -f "$ROOT_DIR/data/migrate_bgg.sql"
    ;;
  migrate_p0)
    "${PSQL[@]}" -f "$ROOT_DIR/data/migrate_p0.sql"
    ;;
  migrate)
    node "$ROOT_DIR/scripts/migrate.js"
    ;;
  migrate-status)
    node "$ROOT_DIR/scripts/migrate.js" --status
    ;;
  *)
    echo "Usage: bash scripts/db.sh {reset|migrate_bgg|migrate_p0|migrate|migrate-status}" >&2
    exit 2
    ;;
esac
