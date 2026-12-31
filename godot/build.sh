#!/bin/sh
# Gathers the game files Godot needs into godot/data. sh godot/build.sh  (then open godot/ in Godot 4.8 .NET, or: sh godot/build.sh windows OUTDIR)
set -e; D=$(cd "$(dirname "$0")" && pwd); R=$(cd "$D/.." && pwd); rm -rf "$D/data.new"; mkdir -p "$D/data.new/stage3d" "$D/data.new/audio" "$D/data.new/godot" "$D/data.new/paint"
for f in $(grep -o '<script src="[^"]*"' "$R/city.html" | cut -d'"' -f2; echo city.html net3d.js net3d_link.js); do cp "$R/$f" "$D/data.new/$f"; done
cp "$R"/stage3d/*.js "$D/data.new/stage3d/"; cp "$R/audio/delirious.mp3" "$D/data.new/audio/delirious.snd"; cp "$D"/js/*.js "$D/data.new/godot/"; for f in "$D"/paint/*.webp; do cp "$f" "$D/data.new/paint/$(basename "$f" .webp).pic"; done; [ -d "$D/data" ] && mv "$D/data" "$D/data.old"; mv "$D/data.new" "$D/data"; rm -rf "$D/data.old"
