#!/bin/sh
# Post-merge / post-deploy release check. One command, three questions:
# is the Worker alive, are the core pages really rendered, and does the
# sitemap still describe them? External unavailability is a hard failure here
# because this site has no separate origin to fall back to.
set -eu

BASE="${BASE_URL:-https://tier-list.org}"
FAIL=0

say() { printf '%s\n' "$*"; }
fail() { FAIL=1; printf 'FAIL  %s\n' "$*"; }

check() {
  path="$1"
  marker="$2"
  # Check content and status from the same response. Retry transient transport
  # failures, but keep every actual HTTP error a failed release check.
  response=$(curl -sS -m 20 --retry 2 --retry-all-errors --retry-delay 1 -w '\n%{http_code}' "$BASE$path") || { fail "$path unreachable"; return; }
  code=$(printf '%s\n' "$response" | tail -n 1)
  body=$(printf '%s\n' "$response" | sed '$d')
  if [ "$code" != "200" ]; then fail "$path $code"; return; fi
  case "$body" in
    *"$marker"*) say "ok    $path" ;;
    *) fail "$path missing marker: $marker" ;;
  esac
}

check "/" "Rank anything"
check "/tier-list-maker" "Tier list maker"
check "/tier-lists" "Every tier list"
check "/tier-list/genshin-impact" "Genshin Impact Tier List"
check "/pricing" "Pro export"
check "/api/health" "\"db\":true"

if [ -n "${EXPECT_SHA:-}" ]; then
  BASE_URL="$BASE" EXPECT_SHA="$EXPECT_SHA" node scripts/verify-live.mjs || fail "deployed commit verification"
fi

sitemap=$(curl -fsS -m 20 --retry 2 --retry-all-errors --retry-delay 1 "$BASE/sitemap.xml") || fail "sitemap unreachable"
case "$sitemap" in
  *"/tier-list/genshin-impact"*) say "ok    sitemap keyword" ;;
  *) fail "sitemap missing keyword" ;;
esac

robots=$(curl -fsS -m 20 --retry 2 --retry-all-errors --retry-delay 1 "$BASE/robots.txt") || fail "robots unreachable"
case "$robots" in
  *"Disallow: /admin"*) say "ok    robots" ;;
  *) fail "robots missing admin disallow" ;;
esac

if [ "$FAIL" -ne 0 ]; then
  say "release check failed"
  exit 1
fi
say "release check passed — $BASE"
