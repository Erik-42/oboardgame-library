#!/usr/bin/env bash
# Validation smoke de la phase 1 (auth JWT + library réelle)
set -euo pipefail

API="${API_BASE:-http://localhost:8081/api}"
EMAIL="${TEST_EMAIL:-dev@example.com}"
PASSWORD="${TEST_PASSWORD:-Password1}"
JAR="$(mktemp)"
trap 'rm -f "$JAR"' EXIT

fail() { echo "FAIL: $*" >&2; exit 1; }
pass() { echo "OK: $*"; }

code="$(curl -s -o /tmp/p1_lib.json -w '%{http_code}' "$API/library")"
[[ "$code" == "401" ]] || fail "library sans auth devrait être 401 (got $code)"
pass "library protégée (401)"

code="$(curl -s -c "$JAR" -b "$JAR" -o /tmp/p1_login.json -w '%{http_code}' \
  -X POST "$API/login" -H 'Content-Type: application/json' \
  -d "{\"email\":\"$EMAIL\",\"password\":\"$PASSWORD\"}")"
[[ "$code" == "200" ]] || fail "login (got $code) $(cat /tmp/p1_login.json)"
grep -q '"password"' /tmp/p1_login.json && fail "login expose password" || true
pass "login JWT cookie"

code="$(curl -s -b "$JAR" -o /tmp/p1_user.json -w '%{http_code}' "$API/user")"
[[ "$code" == "200" ]] || fail "GET /user (got $code)"
pass "GET /user"

code="$(curl -s -b "$JAR" -o /tmp/p1_lib2.json -w '%{http_code}' "$API/library")"
[[ "$code" == "200" ]] || fail "GET /library (got $code)"
pass "GET /library authentifié"

code="$(curl -s -b "$JAR" -o /tmp/p1_users.json -w '%{http_code}' "$API/users")"
[[ "$code" == "200" ]] || fail "GET /users (got $code)"
grep -q '"password"' /tmp/p1_users.json && fail "GET /users expose password"
pass "GET /users sans password"

UNIQUE="Phase1Validate-$(date +%s)"
code="$(curl -s -b "$JAR" -o /tmp/p1_bg.json -w '%{http_code}' \
  -X POST "$API/boardgame/create" -H 'Content-Type: application/json' \
  -d "{\"name\":\"$UNIQUE\",\"player_min\":2,\"player_max\":4,\"time\":30,\"age\":8,\"type\":\"Cartes\"}")"
[[ "$code" == "201" ]] || fail "create boardgame (got $code) $(cat /tmp/p1_bg.json)"
BG_ID="$(node -e "const d=require('/tmp/p1_bg.json'); process.stdout.write(String(d.newBoardgame?.id||d.data?.id||''))")"
[[ -n "$BG_ID" ]] || fail "id boardgame manquant"
pass "create boardgame #$BG_ID"

code="$(curl -s -b "$JAR" -o /tmp/p1_add.json -w '%{http_code}' \
  -X POST "$API/library" -H 'Content-Type: application/json' \
  -d "{\"boardgame_id\":$BG_ID,\"status\":\"owned\"}")"
[[ "$code" == "201" ]] || fail "add library (got $code) $(cat /tmp/p1_add.json)"
grep -q '"possédé"' /tmp/p1_add.json || fail "status owned non mappé vers possédé"
pass "add library (owned → possédé)"

code="$(curl -s -b "$JAR" -o /tmp/p1_out.json -w '%{http_code}' -X POST "$API/logout")"
[[ "$code" == "200" ]] || fail "logout (got $code)"
pass "logout"

echo
echo "Phase 1 VALIDÉE"
