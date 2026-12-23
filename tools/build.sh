#!/bin/bash
# Usage: tools/build.sh VERSION VERSIONCODE   -> out/Tunebox.apk out/Tunebox.exe out/Tunebox-32bit.exe
set -e
cd "$(dirname "$0")/.."
VER=${1:?version}; VC=${2:?versioncode}
rm -rf out && mkdir -p out/assets
sed -i -E "s/const VERSION = \"[0-9.]+\"/const VERSION = \"$VER\"/" src/js/v51.js
grep -q "const VERSION = \"$VER\"" src/js/v51.js || { echo "VERSION not set"; exit 1; }
node tools/bundle.js src/js out/assets/app.bundle.js
node tools/mincss.js src/style.css out/assets/style.css
cp src/index.html src/autoeq.js src/ytjs.min.js src/ytjs.LICENSE out/assets/ && cp -r src/fonts src/leaflet out/assets/
mkdir -p out/desk && node tools/minjs.js src/desk/desktop.js out/desk/desktop.js && node tools/minjs.js src/desk/bridge.js out/desk/bridge.js && node tools/mincss.js src/desk/desktop.css out/desk/desktop.css && cp src/desk/index.html out/desk/
python3 tools/mkapk.py "$VER" "$VC"
python3 tools/mkexe.py
ls -la out/*.apk out/*.exe
