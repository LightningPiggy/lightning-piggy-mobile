#!/usr/bin/env bash
# Exercise the gate against an isolated index, including paths with spaces.
set -euo pipefail
gate="$(cd "$(dirname "$0")" && pwd)/check-file-size.sh"
fixture=$(mktemp -d)
trap 'rm -rf -- "$fixture"' EXIT
cd "$fixture"
git init -q
mkdir -p src/contexts
base=src/contexts/NostrContext.tsx
printf 'line\n%.0s' {1..1386} > "$base"
printf 'line\n%.0s' {1..1000} > 'at limit.js'
printf 'no final newline' >> 'at limit.js'
cp "$base" ignored.md
cp "$base" deleted.jsx
git add .
rm deleted.jsx
bash "$gate"
printf '\n' >> 'at limit.js'
printf '\n' >> "$base"
if result=$(GITHUB_ACTIONS=true bash "$gate"); then
  echo 'Expected the size check to fail' >&2
  exit 1
fi
grep -F '::error file=at limit.js::1001 lines exceeds' <<< "$result"
grep -F "::error file=$base::grew to 1387 lines (baseline 1386)" <<< "$result"
