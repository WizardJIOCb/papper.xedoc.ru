#!/usr/bin/env bash
set -euo pipefail

REPO_DIR="/var/www/papper.xedoc.ru"
RELEASES_DIR="$REPO_DIR/.releases"
RELEASE_ID="$(date -u +%Y%m%d%H%M%S)"
RELEASE_DIR="$RELEASES_DIR/$RELEASE_ID"

cd "$REPO_DIR"
git fetch origin main
git checkout main
git pull --ff-only origin main

npm ci
npm run check
mkdir -p "$RELEASE_DIR"
npx astro build --outDir "$RELEASE_DIR"

ln -sfn "$RELEASE_DIR" "$REPO_DIR/.current-next"
mv -Tf "$REPO_DIR/.current-next" "$REPO_DIR/current"

nginx -t
systemctl reload nginx

# Храним три предыдущие сборки для быстрого ручного отката.
find "$RELEASES_DIR" -mindepth 1 -maxdepth 1 -type d -printf '%T@ %p\n' \
  | sort -nr \
  | tail -n +5 \
  | cut -d' ' -f2- \
  | xargs -r rm -rf --

echo "Deployed https://papper.xedoc.ru ($RELEASE_ID)"
