# Dec 29: graphics revamp (PBR, motion blur, colour grading, subdivision)

These are purely visual changes. Nothing in the simulation reads them, so replays, balance and online play are unchanged.
`tests/replay.js` and `tests/net.js` pass.

## What was added
- **Post-effects pass (`PFX`, next to `GFX` in `index.html`).**
  - A single WebGL2 fragment shader runs over the finished world image after `drawMapFore`/`drawNetMarker` and before the HUD
    (hook: `safeDraw(() => PFX.frame(dt, sx, sy), 'postfx')` in `loopFrame`). The HUD is drawn on top, untouched.
  - **PBR**
    - Terrain reads its material from the terrain grid (an `R8UI` texture of `terCur`, re-uploaded when `_terVer` changes).
      A per-material table sets roughness, metalness, bump and specular strength, e.g. metal 0.32/1.0 and glass 0.08.
    - Edge bevels come from a smoothed occupancy texture, plus world-anchored micro noise.
    - Backgrounds get a height and roughness map baked once per stage from the painted art: luminance gives height,
      bright neutral areas are smoother. Normals come from its gradient, with a cavity term.
    - Lighting is Lambert plus GGX. It uses each stage's key light (`PFX.STAGE`) and up to 16 point lights from projectiles,
      rings, Spark Strikes, explosions and a fill light in each fighter's colour.
    - It is normalised per channel, so a flat surface under the key light keeps its painted colour exactly. Bright,
      saturated effect pixels keep their own colour.
  - **Motion blur.** A quarter-resolution velocity buffer covers the fighters and projectiles, plus the camera's own motion.
    It takes 9 taps, shutter 0.55, capped at 40px.
  - **Colour grading.** A 32³ LUT is built on the CPU from white balance, lift/gamma/gain, contrast, saturation and split
    toning (`PFX.GRADES`).
    - Each stage has its own grade. Each domain has its own grade too: shrine, void, love, womb, volcano, ocean, moon,
      soul, gamble, court and garden.
    - The grade crossfades over 0.45s, and there is a vignette.
  - **Setting.** Settings → EFFECTS cycles Auto / On / Off and is saved in `localStorage.cc_fx`. `?fx=on|off|auto` also works.
    - Auto means on only with WebGL2 on a hardware GPU and High graphics. It stays off on SwiftShader, llvmpipe or other
      software renderers, and on Low.
    - The FPS meter shows the pass's cost (`FX x ms`).
- **Subdivision (`SUBDIV`, `subdivTrim`, `subdivDilate`, `_sdSmooth`, `subLimb`).**
  - The terrain grid's outline is traced into closed loops (solid on the left).
    - Only the corners are kept, and each corner is cut by up to 40% of its shorter edge, capped at 0.8 of a cell.
    - Two Chaikin passes follow.
    - The terrain canvas is painted one cell further out into empty neighbours, then trimmed (`destination-in`) to the
      smooth outline.
  - Full rebuilds smooth the whole map. Incremental repaints smooth only a window around the changed cells.
  - Doors and roots (drawn but not solid) are kept whole.
  - On High this replaces `_terRamps`. Low keeps the old ramps.
  - The fighters' arms and legs (`_stick`) are drawn as subdivided curves through hip, knee and foot, and shoulder, elbow
    and hand.
  - Collisions still use the cells.
- **Tests**
  - `tests/fx.js` (in `run-all.js`) checks that effects run on all 7 stages and in a domain, that the setting cycles and is
    saved, and that Auto stays off on software rendering and on Low.
  - `tests/fxpair.js` shoots the same frame with effects off and on for every stage.
  - `tests/fxshot.js` and `tests/fxdomain.js` take screenshots.
- `tests/package-lock.json` was added by `npm install` for the online test's `peer` dependency.

## How to revert
- **Everything:** `git revert` the Dec 29 commit.
- **Effects only:** set `PFX`'s default to off by changing `st.mode` to `'off'` in its first line, or delete the
  `safeDraw(() => PFX.frame…)` line in `loopFrame`. Nothing else depends on it, though `meterText` and the settings button
  read `PFX`, so keep the object.
- **Subdivision only:** make `subdivOn()` return `false`. The terrain falls back to the Oct 17 ramps, and the limbs to
  straight lines.
- **Tuning knobs**
  - `PFX.STAGE[i]`: key light direction, colour, intensity, ambient and bump for each stage.
  - `PFX.GRADES`: the colour grades.
  - `MATS` inside `PFX`: the material table.
  - `SUBDIV.iters`, plus the `cap` and `0.4` in `_sdSmooth`.
