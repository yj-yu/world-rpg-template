#!/usr/bin/env bash
# Dated public SEMAS mirror; verify exact bytes before using. OSM remains usable if unavailable.
set -euo pipefail
core="$1"; stage="$2"
tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT
csv="$tmp/semas.csv"
url='https://huggingface.co/datasets/ginipick/market/resolve/main/%EC%86%8C%EC%83%81%EA%B3%B5%EC%9D%B8%EC%8B%9C%EC%9E%A5%EC%A7%84%ED%9D%A5%EA%B3%B5%EB%8B%A8_%EC%83%81%EA%B0%80(%EC%83%81%EA%B6%8C)%EC%A0%95%EB%B3%B4_%EC%B6%A9%EB%B6%81_202506.csv'
# The expected SHA-256 is published on the mirror's file detail page.
if [[ "${WORLD_SHOP_SNAPSHOT:-}" ]]; then
  test -f "$WORLD_SHOP_SNAPSHOT"
  test -n "${WORLD_SHOP_SNAPSHOT_DATE:-}"
  python "$core/tools/city_shops.py" "$stage" --semas-csv "$WORLD_SHOP_SNAPSHOT" --snapshot "$WORLD_SHOP_SNAPSHOT_DATE"
elif [[ "$(python -c 'import json,sys;print(json.load(open(sys.argv[1]))["id"])' "$stage/world.json")" == yongam ]] && curl --fail --location --silent --show-error --connect-timeout 12 --max-time 120 --max-filesize 65000000 "$url" -o "$csv" && printf '%s  %s\n' 33e21f3c82aa34ff002d6b51539cc621c0775d13a66288acebeb21e90120173c "$csv" | sha256sum -c -; then
  python "$core/tools/city_shops.py" "$stage" --semas-csv "$csv" --snapshot 2025-06
else
  echo "Dated SEMAS source unavailable or unconfigured; OSM-only import (no full-commerce claim)"
  python "$core/tools/city_shops.py" "$stage"
fi
