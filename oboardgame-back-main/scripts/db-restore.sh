#!/usr/bin/env bash
# Restauration d'une sauvegarde PostgreSQL O'Boardgame Library.
#
# Usage :
#   PGDATABASE=oboardgame PGUSER=oboardgame PGPASSWORD=xxx \
#     bash scripts/db-restore.sh fichier.sql
#
# Attention : cette opération écrase la base de destination.
# Nécessite psql (hôte) ou un conteneur Docker nommé pong-ai-postgres.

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

BACKUP_FILE="${1:-}"
if [[ -z "$BACKUP_FILE" ]]; then
  echo "Usage : bash scripts/db-restore.sh <fichier.sql>" >&2
  exit 2
fi

if [[ ! -f "$BACKUP_FILE" ]]; then
  echo "[db-restore] ERREUR : fichier introuvable : $BACKUP_FILE" >&2
  exit 1
fi

echo "[db-restore] Restauration de $BACKUP_FILE vers la base $PGDATABASE ..."

if command -v psql >/dev/null 2>&1; then
  psql -h "$PGHOST" -p "$PGPORT" -U "$PGUSER" -d "$PGDATABASE" -f "$BACKUP_FILE"
elif docker ps --format '{{.Names}}' | grep -q '^pong-ai-postgres$'; then
  docker exec -i pong-ai-postgres \
    psql -U "$PGUSER" -d "$PGDATABASE" -f - < "$BACKUP_FILE"
else
  echo "[db-restore] ERREUR : ni psql ni le conteneur pong-ai-postgres ne sont disponibles." >&2
  exit 1
fi

echo "[db-restore] Restauration terminée."
