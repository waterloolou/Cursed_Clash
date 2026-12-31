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
- Fighters with their own weapon keep it when they pick up the Cloud Staff or Null Spear and only gain the effect.
- Hikaru copying Drake or Judge Orin gets a Spark Strike, because their moves need their own weapons.
- Demon Kage needs no level.
- Left out: online play, character bans, spectators, breakable terrain, Tidemaw's Octopus Body.
- Progress is saved on the computer, separate from the web game.

## Checks
`node tests/city.js`: every move of every fighter with and without Maximum Output, copying, items, vows, Nox, clashes, modes, the whole tutorial, and every map. Win rates were measured with the computer playing both sides.

## Undo
- Whole game: delete `c3d_*.js`, `city.html`, `app/`, `tests/city.js` and its line in `tests/run-all.js`.
- Put the 3D button back in the web game: add `<button class="hm-it" id="btnCity" onclick="location.href='city.html'">3D CITY</button>` above `btnLocal` in `index.html`.
- Just the new systems: remove `c3d_extra.js` from `city.html` and restore `c3d_game.js` from commit 965933f.
