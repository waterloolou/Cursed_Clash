# Nov 27 — two fighters, three items, a new stage, better movement

Branch `gates`. Each entry says how to undo it.

## New fighters
- **Reggie Star** (`reggie`, zoner, CE 200 / 9 a second). Contract Re-creation.
  - Receipts: +1 every 2.5s, up to 6 (`regRc`, `REG_RC_MS`, `REG_RC_MAX`). Drawn as paper slips around him and on the HUD.
  - Q Car: drives along the ground through everyone, 11 + knockdown, 6s (`REG_CAR_CD`, `REG_CAR_DMG`).
  - E Knives: three in a fan, 4 each, 3.5s (`REG_KNIFE_*`).
  - R Receipt Wall: 3 receipts, a wall for 3s that removes enemy projectiles and blocks walking; 6 + shove where it rises (`REG_WALL_*`, `regWallTick`).
  - F Receipt Storm: 4 + one per receipt objects fall over the foe, 8 each (`REG_DROP_DMG`, `regDrop`, olShot kind `regdrop`).
  - Max Output: Vending Machine (14), Knife Storm (7 × 3).
- **Uro Takako** (`uro`, rushdown, CE 210 / 9). Sky Manipulation.
  - Sky Step: one extra jump in the air (`djUsed`, in the jump code).
  - Q Sky Wave: piercing wave, 9 + pop-up, 5s (`URO_WAVE_*`).
  - E Thin Ice Breaker: lunge on the ground or in the air, 10 + knockdown, 5.5s (`S.UROBREAK`, `_tickUroBreak`).
  - R Sky Mirror: after 30 damage dealt (`uroCharge`, `URO_MIR_REQ`); 1.5s of reflecting projectiles all around her (`uroReflect`).
  - F Inverted Sky: 0.55s wind-up, then 20 to every foe on the map, 26 if they are in the air (`S.UROSKY`, `_tickUroSky`).
  - Max Output: Sky Fold (3 × 5), Sky Lift (8 + launch).
- Wiring: wiki pages, move list, tips, playstyles, voices, CE profile and slots, special meters (`TRAIN_METERS`), HUD, looks, CPU (`P.reggie`, `P.uro`), balance targets (Reggie 46, Uro 50).
- The fighter grid is now 12 tiles wide (`CS_COLS = 12`, `CS_TW = 72`) so 23 fighters + Random fit in two rows.
- Undo: remove the two `CHARACTERS` entries (the rest is unused without them), or revert the commit "New fighters: Reggie Star … and Uro Takako".

## New items (all in `ITEM_DEFS`, so they join the spawn pool)
- **Prison Realm** (`prison`): attack throws the cube (olShot kind `prison`). The foe it touches is sealed 2.5s: frozen, can't be hit or hurt (`_sealT` in `hittable` and the hp setter), and the thrower gains 20 ultimate charge. 0.35s of invincibility afterwards.
- **Dragon-Bone** (`dbone`): stores half the damage you take (max 30, `dbStore`); with 8+ stored, attack swings and releases it.
- **Shoko's Remedy** (`remedy`): heals 20 over 2.5s (`_healT`).
- CPU uses all three (`itemLogic`). Undo: delete the three `ITEM_DEFS` entries.

## Ikebukuro Rooftops (stage 6)
- `IKB`, `buildIkebukuro`, `paintIkebukuro`, `FORE_PAINT[6]`, `drawMapAmbient(6)` (drifting clouds, blinking warning lights, birds).
- A cleaner art style: banded flat sky, flat sun, three flat skyline layers with aligned window grids, Sunshine 60.
- Terrain on this stage is drawn by `_terCellNeat`: one flat colour per material (a colour per building), window grids that line up, light caps on top edges. Other stages are unchanged.
- Five rooftops, alleys with fire-escape landings on both walls, walkways over the narrow gaps, water towers, a billboard catwalk, a high centre ledge. Spawns on rooftops.
- Undo: remove the `MAPS` entry (and the `6` in `mapChoices`).

## Movement (all fighters)
- Coyote time 90 ms (`_coyT`), jump buffer 120 ms (`_jbT`).
- Wall jump: touching a wall in the air, jump kicks off it (`_wallT`, `_wallDir`, max 3 before landing, 170 ms of locked input). Not for Mechamaru's mech or puppets.
- Mantle: in the air, a ledge up to 30 px above your feet is climbed (in `_moveTerrain`).
- Holding down while falling passes through one-way platforms (`dropT` while airborne).
- Undo: each is one block marked "Nov 27 (navigation)" in `_moveTerrain`, `update` and the jump code.

## Tests
- `tests/content.js` (38 checks: items, movement, both fighters, the stage), added to `run-all.js`.
- `features.js` playstyle list updated for 23 fighters.

## Balance and CPU
- Reggie 1.27 and Uro 1.24 damage out (`BAL.out`). In the 6,072-match tournament (528 a fighter): Uro 50.9% (target 50), Reggie 43.8% (target 46).
- After that run: Toji 0.93 → 0.87 (63.9%), Megumi 0.836 → 0.79 (48.1%), Hakari 0.741 → 0.78 (45.3%). Balancing was stopped here at Louis's request, so these three changes have not been through a full tournament.
- CPU guard decision lasts 0.6s instead of re-rolling every frame; Normal blocks 60% (was 0.8). Hard beats Normal 62%, Normal beats Easy 88% (B7 now passes).
- CPU climbs shafts and pits with wall jumps when it has no route (`approach`, `x_.wall`). Rooftop landings added in the two narrow gaps. Rooftop time-outs dropped from 4.0% to 2.8%; across all stages about 1%.
- Undo: restore the old `BAL.out` values, `CPU_LEVELS.normal.block`, and the `noBlk` lines in `cpuHeld` and `tests/arena.js`.

## Accuracy pass (Nov 27, later)
Checked every fighter's move names, effects and looks against chapter and episode summaries (JJK wiki and others).
- **Uro** reworked to match the manga:
  - Q is now **Thin Ice Breaker**, her real signature move. She hits the sky's surface around the target, which cracks and then shatters: 7 + launch after 0.42s, targeted at the nearest foe within 560px (`uroTib`, olShot kind `urotib`).
  - E is renamed **Sky Glide** (same lunge) and R **Sky Distortion** (same reflect; she sent Ryu's Granite Blast back in the manga).
  - F is renamed **Shattered Sky** and marked in the wiki as game-original: her domain is never named in the manga.
  - Max Output 1 is now **Thin Ice Breaker: Chain**.
  - Looks: long pink hair held straight up as if upside-down, black sclera and pink irises, a choker and a hoop earring. Her technique blurs her body instead of clothes, drawn as a shimmer. Her colour is now pink.
- **Reggie** reworked to match the manga:
  - Technique name corrected to **Contractual Re-Creation**. Q is a **Truck** (he crashed two trucks into Megumi's gym) and E **Kitchen Knives**.
  - R is a **Net** (2 receipts: snares 1.3s and catches projectiles), replacing the invented wall.
  - F **Car Drop**: falling cars and trucks only (he dropped three cars on Megumi).
  - Max Output: **Two-Night Inn Stay** (2 receipts, heals 12 over 3s; how he recovered in the fight) and **Combat Knives**.
  - Weakness to water: soaked receipts don't work (`regSoaked`). Anti-domain: **Hollow Wicker Basket**.
  - Looks: a receipt jacket, stubble and the arm tattoo.
- **Renames:**
  - Yuji's "Modulo" → **Awakened**. Modulo is the title of the sequel manga, not his form; the Shinjuku kit has no canon name, and the wiki says so. Enchain stays: it is canon.
  - Megumi's "Bottomless Well" → **Toad**, and the toads lose their wings.
  - Mechamaru: "Drill Drive" → **Ultra Spin**, "Jet Flight" → **Boost On**, ultimate → **Ultimate Mechamaru: Mode Absolute**. Pigeon Viola and Ultra Cannon were already canon.
  - Todo's "Unlimited Boogie" → **Vibraslap**, his prosthetic hand that triggers Boogie Woogie without a clap.
- **Balance after the rework** (172-match focused runs): Uro 1.24 → 1.05 damage out, Reggie 1.27 → 1.42. They come out at Uro 52% (target 50) and Reggie 50% (target 46).
- **Undo:** revert the commit "Accuracy pass".
