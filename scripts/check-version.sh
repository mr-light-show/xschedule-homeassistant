#!/bin/bash
# Verify all version strings agree (and optionally match an expected version).
# Usage: scripts/check-version.sh [expected-version-or-tag]   (a leading "v" is ignored)
set -u
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
json_ver() { grep -m1 -o '"version": "[^"]*"' "$1" | sed 's/.*: "\(.*\)"/\1/'; }
js_ver()   { grep -m1 -o 'Version [0-9][^[:space:]]*' "$1" | sed 's/Version //'; }

declare -a NAMES=(
  "custom_components/xschedule/manifest.json"
  "package.json"
  "cards/package.json"
  "cards/src/xschedule-card.js"
  "cards/src/xschedule-playlist-browser.js"
)
declare -a VERSIONS=()
for f in "${NAMES[@]}"; do
  if [[ "$f" == *.json ]]; then v=$(json_ver "$ROOT/$f"); else v=$(js_ver "$ROOT/$f"); fi
  VERSIONS+=("$v")
done

expected="${1:-${VERSIONS[0]}}"; expected="${expected#v}"
status=0
for i in "${!NAMES[@]}"; do
  if [ "${VERSIONS[$i]}" = "$expected" ]; then
    echo "ok       ${NAMES[$i]}: ${VERSIONS[$i]}"
  else
    echo "MISMATCH ${NAMES[$i]}: ${VERSIONS[$i]} (expected $expected)"; status=1
  fi
done
[ $status -ne 0 ] && echo "Run scripts/update-version.sh <version> to sync all files." >&2
exit $status
