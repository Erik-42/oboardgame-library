#!/usr/bin/env bash
# Sauvegarde de la base PostgreSQL O'Boardgame Library.
#
# Usage :
#   PGDATABASE=oboardgame PGUSER=oboardgame PGPASSWORD=xxx \
#     bash scripts/db-backup.sh [fichier.sql]
#
# Si aucun fichier n'est donné, un fichier horodaté est créé dans backups/.
# Nécessite psql/pg_dump (hôte) ou un conteneur Docker nommé pong-ai-postgres.

set -euo pipefail

ROOT_DIR="$(dirname "$(dirname "$(realpath "${BASH_SOURCE[0]}")")")"

if [[ -f "$ROOT_DIR/.env" ]]; then
  set -a
  source "$ROOT_DIR/.env"
  set +a
fi

PGHOST="${PGHOST:-localhost}"
PGPORT="${PGPORT:-5433}"
PGUSER="${PGUSER:-oboardgame}"
PGPASSWORD="${PGPASSWORD:-}"
PGDATABASE="${PGDATABASE:-oboardgame}"

export PGPASSWORD

BACKUP_DIR="$ROOT_DIR/backups"
mkdir -p "$BACKUP_DIR"

OUTPUT_FILE="${1:-$BACKUP_DIR/oboardgame_$(date +%Y%m%d_%H%M%S).sql}"

echo "[db-backup] Sauvegarde de la base $PGDATABASE vers $OUTPUT_FILE ..."

if command -v pg_dump >/dev/null 2>&1; then
  pg_dump -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" > "$OUTPUT_FILE"
elif docker ps --format '{{.Names}}' | grep -q '^pong-ai-postgres$'; then
  docker exec -i pong-ai-postgres \
    pg_dump -U "$PGUSER" -d "$PGDATABASE" > "$OUTPUT_FILE"
else
  echo "[db-backup] ERREUR : ni pg_dump ni le conteneur pong-ai-postgres ne sont disponibles." >&2
  exit 1
fi

if [[ ! -s "$OUTPUT_FILE" ]]; then
  echo "[db-backup] ERREUR : le fichier de sauvegarde est vide." >&2
  exit 1
fi

echo "[db-backup] Sauvegarde terminée : $OUTPUT_FILE ($(wc -c < "$OUTPUT_FILE") octets)"
