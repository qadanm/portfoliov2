#!/usr/bin/env bash
# Composes the 1200×630 card from the tracked decision-panel screenshot.
# Requires Chrome and ImageMagick. Override CHROME_BIN on other systems.
set -euo pipefail

repo_dir="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
frame_dir="$(mktemp -d)"
trap 'rm -rf "$frame_dir"' EXIT
chrome_bin="${CHROME_BIN:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"

magick "$repo_dir/public/images/smart-router/router-decision.webp" \
  -crop 690x820+675+132 +repage "$frame_dir/panel.webp"
cp "$repo_dir/scripts/og-smart-router.html" "$frame_dir/index.html"
"$chrome_bin" --headless=new --disable-gpu --force-device-scale-factor=1 \
  --user-data-dir="$frame_dir/chrome" --window-size=1200,630 \
  --screenshot="$frame_dir/card.png" "file://$frame_dir/index.html"

magick "$frame_dir/card.png" -quality 88 -strip "$repo_dir/public/og/smart-router-routing.jpg"
