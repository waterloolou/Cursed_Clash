# Dec 30: 3D City

A second game mode with its own engine, opened from the main menu (**3D CITY** → `city.html`). The classic game, its balance, replays and online play are untouched.

## Files
| File | What it does |
|---|---|
| `city.html` | page, menu and HUD |
| `c3d_city.js` | builds the city and answers every "is something here?" question: `move`, `overlap`, `floorAt`, `ray` |
| `c3d_view.js` | renderer, sun, sky, contact shadows, glow, film colour |
| `c3d_anim.js` | strikes and stances as key poses, solved with two-bone IK |
| `c3d_fight.js` | the fight: states, moves (`MV`), specials (`RO`), hitboxes, CPU, sound |
| `c3d_kits.js` | fighters with their own real rules (`KIT`): resources, special states, props |
| `c3d_fx.js` | smoke, fire, sparks, rubble, cracks, energy, lightning |
| `c3d_game.js` | controls, camera, rounds, frame loop |
| `stage3d/fx_puff.js` | 64 frames of a fluid simulation, made by `tools/bake_fx.py` |

## Rules worth knowing
- The fight runs 60 fixed steps a second, whatever the screen's speed.
- Bodies move in steps shorter than the thinnest wall, so nobody passes through anything at any speed.
- A strike is the fist or foot swept from its last place to its new one, tested against the other body's head, trunk and legs, with a wall check between the two.
- Block drains the guard bar; an empty bar leaves you open. Blocking within 0.15 s of the hit parries. Dodge and roll can't be hit for their first part. Grabs beat block.
- Specials cost 18, 24 and 30 energy; the ultimate costs 100. Energy comes from hitting, being hit and time.

## Real kits (first six)
These follow the classic wiki. Damage is about 8 times classic because health is 1000, not 100. Long timers are shorter because a round lasts about 40 s.
| Fighter | Rules |
|---|---|
| Drake | No energy. Stamina (40 to 200) sets speed and jump: a miss costs 20, a landed move gives 5. Three tools; the Null Spear cancels energy on a third hit. Scope: one shot, kills, stopped by walls. |
| Goro | Swap Clap trades places, stuns 0.75 s (once per 6 s) and turns their shots around. The Imaginary Brother walks through walls. Vibraslap: 14 s, +50% damage, free claps. |
| Banko | 6 bouncing balls, +1 per jackpot. Gates trap for 1 s and are solid. The reels: 15% + 6% a roll, a roll every 4 s. Jackpot: full heal, can't die for 15 s, new moves, may continue at 50 / 36 / 26%. |
| Judge Orin | Three gavel sizes. The trial is a key race; guilty means a 12 s sword that kills, and no jumping. |
| Shutter | Four lives, the last as a curse with new moves and Frozen Frame Palace. Every third hit freezes. Missing a dash or barrage freezes him. 24 FPS is a key test. |
| Ledger | A receipt every 2.5 s, up to 6. Truck, knives, a net that catches people and shots, and one car per receipt + 4. Wet paper won't burn. |

Changed on purpose: Drake has 1200 health (classic 150%), because at 1500 he won 76% of bot fights. In bot fights against the whole roster (88 each) the six win between 45% and 56%.
Not here yet: Maximum Output moves, Guard Field, Domain Amplification, Drake's item storage, choosing the 24 FPS motion yourself.

## Shared files that changed
- `r3d_stage.js`: city-only shaders behind `kit.city(true)`. The classic stages take the old path.
- `r3d_people.js`: realistic skin, cloth and hair behind `PEOPLE3D.REAL.on`. The classic 3D view keeps its anime look.
- `index.html`: one menu button.

## Speed
Measured on an RTX 2050 laptop at 1536 × 794: a steady 144 fps in four fights (the screen's limit), no frame over 8 ms, about 5 s to load. The first run after an update loads slower (6 to 10 s) and had a few short stalls.

## Tests
`node tests/city.js` (or `--quick`): 216,000 random moves checked for passing through solids, every strike near and far, hits through walls, block / parry / dodge / guard break / throw, combos, every special of every fighter, keyboard and mouse, ramps, bots reaching roofs, and 23 full bot fights.

## Not in this mode
Online play, items, domains and the classic stages.

## Undo
Delete `city.html`, `c3d_*.js`, `stage3d/fx_puff.js`, `tests/city.js`, the `btnCity` line in `index.html` and the "3D City" line in `tests/run-all.js`. To restore the shared files too: `git checkout c43c909 -- r3d_stage.js r3d_people.js index.html app tests`.
