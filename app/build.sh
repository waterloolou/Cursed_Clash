#!/bin/sh
# Builds the Windows app: sh app/build.sh OUTDIR  (needs curl, unzip, zip)
set -e; V=${ELECTRON:-v45.8.3}; R=$(cd "$(dirname "$0")/.." && pwd); O=$(mkdir -p "$1" && cd "$1" && pwd); D="$O/Spirit Clash"
[ -f "$O/electron.zip" ] || curl -fsSL -o "$O/electron.zip" "https://github.com/electron/electron/releases/download/$V/electron-$V-win32-x64.zip"
curl -fsSL "https://github.com/electron/electron/releases/download/$V/SHASUMS256.txt" | grep "electron-$V-win32-x64.zip" | sed "s/ .*/  electron.zip/" | (cd "$O" && sha256sum -c -)
rm -rf "$D"; mkdir -p "$D"; unzip -q "$O/electron.zip" -d "$D"; mv "$D/electron.exe" "$D/Spirit Clash.exe"; rm -f "$D/resources/default_app.asar"; find "$D/locales" -type f ! -name 'en-US.pak' -delete
A="$D/resources/app"; mkdir -p "$A/game"; cp "$R/app/package.json" "$R/app/main.js" "$R/app/bench.js" "$R/app/diag.js" "$R/app/city.js" "$R/tests/arena.js" "$A/"
cd "$R"; cp -r index.html three3d.js people3d.js portraits.js r3d_people.js r3d_cast.js r3d_stage.js r3d_fx.js city.html c3d_city.js c3d_view.js c3d_anim.js c3d_fx.js c3d_fight.js c3d_kits.js c3d_kits2.js c3d_extra.js c3d_maps.js c3d_game.js stage3d audio portraits CREDITS.md "$A/game/"
cd "$O"; rm -f Spirit_Clash_Windows.zip; zip -qr9 Spirit_Clash_Windows.zip "Spirit Clash"; ls -lh Spirit_Clash_Windows.zip
