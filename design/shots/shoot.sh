#!/bin/bash
# Screenshots of the mock for self-review. Usage: shots/shoot.sh <tag>
# Full-page shots force reduced motion, so every drawing is in its finished state.
# Headless Chrome will not lay out narrower than 500 px, so the 390 shot renders the page in a 390 px iframe.
cd "$(dirname "$0")/.."
CH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
TAG=${1:-r1}
URL="file://$PWD/mock/index.html"
cat > shots/_frame390.html <<F
<html><body style="margin:0;background:#151E20"><iframe src="../mock/index.html" style="border:0;width:390px;height:14000px;display:block"></iframe></body></html>
F
"$CH" --headless=new --hide-scrollbars --force-prefers-reduced-motion --force-device-scale-factor=1 --virtual-time-budget=4000 \
  --screenshot="shots/$TAG-1440-full.png" --window-size=1440,13000 "$URL" 2>/dev/null
"$CH" --headless=new --hide-scrollbars --force-prefers-reduced-motion --force-device-scale-factor=1 --timeout=8000 --allow-file-access-from-files \
  --screenshot="shots/$TAG-390-full.png" --window-size=500,14000 "file://$PWD/shots/_frame390.html" 2>/dev/null
python3 shots/crop.py "$TAG"
