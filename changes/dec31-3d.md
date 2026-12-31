# Dec 31: Spirit Clash 3D is its own game

The 3D game is a separate download with every fighter, map and most features of the web game. The web game only lost its "3D CITY" button.

| File | What it does |
|---|---|
| `c3d_maps.js` | the 7 classic maps in 3D; `?map=` picks one |
| `c3d_kits2.js` | 17 fighters' moves, Maximum Output for all 23 (`MO`), domains, Guard Field, health per fighter (`KIT.HP`) |
| `c3d_extra.js` | move descriptions, items, Evasive, finisher rings, Nox, feats, vows, levels, achievements, tutorial steps |
| `c3d_game.js` | modes, split screen, settings |
| `app/` | the Windows app; opens `city.html` only |

## How it differs from the web game
- Damage is the web game's × 8 because health is about 1000. Long timers (summons, traps, domains) are shorter because a round lasts about 40 seconds.
- Best of three rounds instead of three lives. In Overtime, the 125% starts in the round that could lose the match.
- One energy bar pays for everything. An ultimate costs 100 (85 with Maximum Output on), so there is no separate super or domain meter.
- Hikaru copying Drake or Judge Orin gets a Spark Strike, because their moves need their own weapons.
- Demon Kage needs no level.
- Left out: spoken move names, and accounts (the web game's are switched off too).
- Progress is saved on the computer, separate from the web game.

## Online
- `spirit3d.html` is the page the app opens. It holds the connection and shows the game (`city.html`) in a frame, because every map is its own page load.
- `net3d_link.js` is the web game's own connection code, copied out of `index.html` by `tools/net3d.py`. Set `GAME_SERVER` in `index.html` when the Cloudflare server is live, run that script and build again.
- `c3d_net.js`: both sides run the fight at 60 fixed steps a second with shared chance. Buttons count 3 to 15 steps later, from the ping. If the sides ever differ, the round restarts. Watchers get every button so far and fast-forward.
- Rule for new moves: inside a step use `Math.random()` (never a saved copy of it), `W.time` and `s.in`. Never the camera, the real clock or the screen.
- Both players need the same build. Raise `VERSION` in `c3d_net.js` when the fight changes.
- `server/worker.js`: the 3D app may connect now (`file://`). Not deployed.

## Breaking
`CITY3D.breakAt` cuts boxes out of the box that was hit and draws what is left. The ground, and floors with nothing under them, never break. At most 46 things are broken at once; each grows back after 30 seconds, or at the next round.

## Weapons
- `c3d_arms.js` is the one place for held weapons: the models and their shared steel, wrap and brass, how each kind is held and swung (blade, heavy, pole, whip), the edge, the chain and the trail.
- Armed fighters used to carry two weapons and box around the big one. The small one built into the model is gone in the 3D game (`CAST3D.bare`), and every hand strike is now a weapon strike. Kicks are still kicks.
- A strike that used to be a left-hand punch gets 35% of the weapon's bonus damage, so an armed chain is not worth far more than before.
- The left palm is placed on the shaft and slides along it when the arm is too short. It can still drift for a moment in the fastest wind-ups.
- Fingers curled about the wrong line for everyone, so fists stayed half open. The line now comes from the hand's own bones (`r3d_people.js`, also used by the web game's 3D fighters).
- Thin trails could turn into a white ball of light: a brightness power of a negative number in the ribbon shader. Fixed in `c3d_fx.js`, for lightning and beams too.
- Health re-measured with the computer on both sides: Toji slot 1045, Yuta slot 1070, Higuruma slot 1240.
- `VERSION` is `3d-3`: older downloads cannot join newer ones.

## Impact frames, stamina, usable maps, creatures, Wave mode
- **Hits touch the body.** `skin()` in `c3d_fight.js` moves about 2,000 points of the drawn body with its bones; a fist, foot, blade, shot or beam has to reach one. Old capsules are only the quick first look. Attacks that never really touched were given a closer step-in, and shins count for kicks. Blasts, throws and close-up grabs still go by distance.
- **Impact frames** are a pass in `c3d_view.js` (`inked`): heavy hits, knockouts, parries, guard breaks, Spark Strikes. At most one set in 0.7 s (1.6 s in Wave mode), and there is an off switch on the pause screen.
- **Stamina** (`wind`): sprinting near a foe, dodges, heavies, leaps, wall runs, blocking. Empty means none of those until a third is back.
- **`c3d_things.js`**: crates, drums, gas bottles, cones, suitcases, urns, speakers, drinks machines, steam grates. Same places every round, worked out from the map.
- **`c3d_beasts.js`** sculpts creatures from soft shapes; **`c3d_bestiary.js`** holds the 31 designs. Every summon has its own body and can be destroyed by hitting it.
- **`c3d_wave.js`**: ten enemy kinds, three bosses (every fifth wave). They are Fighters with another body, kept in `W.mob`; `W.f[1]` is the one you are looking at.
- Health re-measured after the stricter hits; see `KIT.HP`.
- `VERSION` is `3d-4`.

## Checks
`node tests/net3d.js` plays real matches between three pages over a direct link, the backup relay and a copy of the Cloudflare room. `node tests/net3d_same.js` plays the same buttons twice and compares every half second.

`node tests/city.js`: every move of every fighter with and without Maximum Output, copying, items, vows, Nox, clashes, modes, the whole tutorial, and every map. Win rates were measured with the computer playing both sides.

## Undo
- Whole game: delete `c3d_*.js`, `city.html`, `app/`, `tests/city.js` and its line in `tests/run-all.js`.
- Put the 3D button back in the web game: add `<button class="hm-it" id="btnCity" onclick="location.href='city.html'">3D CITY</button>` above `btnLocal` in `index.html`.
- Just the new systems: remove `c3d_extra.js` from `city.html` and restore `c3d_game.js` from commit 965933f.
- Just the weapons: revert the commit "One system for every weapon in the 3D game".
- Wave mode and the rest of this batch: revert the commit "Wave mode, impact frames, stamina, usable maps and real-body hits".
