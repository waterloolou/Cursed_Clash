# Dec 29: 3D view (3rd person / 1st person)

The game can now be watched in 3D. The simulation is untouched: the 2D game still runs every rule, hitbox, CPU decision,
replay and online message, and fighters still move along one line. Only the picture changes.

## How it works (`R3D` in `index.html`, three.js r188 in `three3d.js`)
- **`three3d.js`** is three.js plus its bloom, render pass and RoomEnvironment addons, bundled as one global script
  (`THREE`), loaded like `portraits.js`. To rebuild it, bundle `three` + `examples/jsm/{postprocessing,environments}` with
  esbuild `--format=iife --global-name=THREE`.
- **Fighters.**
  - Each frame, each fighter's own `draw()` runs on a recording canvas. Every stroke becomes a 6-sided tube with
    rounded joints. A filled full circle becomes a sphere, any other filled shape a thin solid, and every `drawImage`
    a textured panel. Additive (`lighter`) parts go into a glowing additive mesh.
  - Draw order becomes depth, so back limbs sit behind front ones.
  - Every fighter keeps its exact look and animation, including special states.
- **Terrain.**
  - The subdivided outline (`_sdTrace` + `_sdSmooth`) is extruded 220 px deep with a bevel.
  - The front face shows `terCanvas`. Tops and sides sample the art just inside the surface.
  - Roughness and metalness come from the terrain grid through `PFX.MATS`, plus a tiling bump map.
  - It re-extrudes when terrain changes, at most every 0.22s.
  - A see-through cutaway discards ground near the lines from the camera to both fighters.
- **Backdrop.** The stage's painted background is a big plane behind the ground. The sky colour feeds the haze and the
  sky/ground fill. During a domain, `_domLayer` becomes the scene background and the stage is hidden, as in 2D.
- **Effects.**
  - `drawFight()` (with fighters skipped via `R3D_HIDE`) draws into a view-sized layer that stands on the fight line.
  - Projectiles, explosions, Spark Strikes and rings also get 3D glow sprites and up to 8 real point lights.
  - `drawDomain` keeps the context it was called with, so it works in that pass.
- **Cameras.**
  - 3rd person sits behind and beside your fighter, facing the opponent.
  - 1st person is at your fighter's head, with your own model hidden.
  - Both are smoothed, and screen shake moves the camera.
  - In 3D, real key presses of your left/right keys are swapped while the camera faces −x, so right is always forward.
    `R3D.mapKey` remembers each key's mapping until it is released. Synthetic test keys and CPU input are not touched.
- **Make-it-better ladder.** Each step has its own switch in `R3D.FX`:
  - PBR (terrain material map, fighters 0.5 roughness), soft shadows from the stage key light (`PFX.STAGE`, box follows the action)
  - bounced light (RoomEnvironment through PMREM + hemisphere sky/ground fill), dynamic point lights
  - emissive bloom (UnrealBloomPass), haze (`Fog` in the sky colour)
  - camera motion blur (depth reprojection, 9 taps)
  - **colour grading last:** the same LUTs as the 2D effects, with a soft highlight shoulder and a vignette.
- **Setting.** Settings → VIEW (`cc_view`, `?view=auto|3p|fp|2d`). Auto means 3rd person only with a hardware GPU and High
  graphics, else 2D, so the 2D game and its tests are unchanged. The FPS meter shows `3D x ms`.
- **Tests.** `tests/view3d.js` (in `run-all.js`) checks all 7 stages in 3rd person, 1st person and a domain, with no
  errors. The rest of the suite (replays, online, performance) runs in 2D and passes.

## Known limits
- The effects layer stands on the fight line, so in 1st person, flat 2D effects are seen nearly edge-on. Projectiles still
  show as 3D glows and lights.
- Todo's click-to-target uses the 2D camera, so it does not match the 3D picture.
- In local 2-player, the camera follows player 1 and only player 1's keys are camera-relative.
- Frame cost was measured only on software rendering here. On a real graphics card it has not been timed yet.

## How to revert
- **Turn 3D off:** set the default mode to `'2d'` (`st.mode` in `R3D`), or choose VIEW: 2D.
- **Remove it:** delete the `R3D` block, the `_3d` branch in `loopFrame` (keep its 2D body), the `R3D_HIDE` line in
  `Fighter.draw`, the `R3D.mapKey` calls in the key handlers, the VIEW button and `three3d.js`.
