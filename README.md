# Spirit Clash

An anime-style 2-player fighting game that runs in your browser — nothing to install.

## ▶ [Play in your browser](https://waterloolou.github.io/Cursed_Clash/)

No download needed — just open the link. (Or download it to play offline, below.)

## Play offline (download)

1. Click the green **Code** button on this page → **Download ZIP**.
2. Unzip it.
3. Double-click **`index.html`** — it opens in your browser (Chrome or Edge recommended).

That's it. Everything is in that one file.

## Modes
- **VS CPU** — single player against a bot (Easy / Normal / Hard). Gives XP.
- **Local 2 player** — two people on one keyboard. *Local matches don't give XP.*
- **Online** — each player on their own computer. One presses **Host online game** and shares the 5-letter code; the other types it in and presses **Join**. Online matches give XP; levels unlock feats like Clear Sight and Nox, and binding vows.
- **Normal** (3 lives, the KO'd fighter respawns from the sky) or **Endless** (kill counter).
- **🎲 Random**: pick the die on the character select screen to get a random fighter (never a banned one).
- **🧪 Training (solo)** — just you, to test any character against a target that stands still and can't die. Includes the **Training Room**, a flat map with distance markers that only appears in training. Number keys: **1** infinite meters · **2** infinite cursed energy · **3** reset · **4** next fighter · **5** online vs classic combat · **0** hide the bar. Shows your combo damage live. No XP.

## The Godot version (`godot/`)

Spirit Clash 3D in Godot 4.8 (.NET edition). Godot does all the drawing, light, shadows, sound, menus, controls and network links. The fight rules are the same `c3d_*.js` files the page uses, run by V8 inside Godot, so moves, balance and online play are one and the same in both.

- `godot/js/`: `host.js` stands in for the page, `view.js` tells Godot what moved, `ui.js` sends the menus and fight display as data, `line.js` carries the online link.
- `godot/cs/`: `World.cs` picture, `Hud.cs` and `Screens.cs` display and menus, `Sound.cs` mixer, `Net.cs` sockets and direct links, `Host.cs` what the rules may ask for, `Main.cs` the loop.
- `godot/shaders/`: every surface, effect and lens.
- Run it: `sh godot/build.sh`, then open `godot/` in Godot 4.8 .NET. Windows build: `GODOT=/path/to/godot sh godot/build.sh windows OUTDIR`.
- After changing a sign or poster: `node godot/bake_canvas.js`. Checks: `node godot/tests.js [map]` (rules alone), `GODOT=... node godot/net_test.js` (two copies fight online).

## Latest: Spirit Clash 3D, a separate download (Dec 31)
The web game (`index.html`) stays 2D and has no link to the 3D game. The 3D game (`city.html` + `c3d_*.js`) is its own Windows app: `sh app/build.sh OUT` makes `Spirit_Clash_3D_Windows.zip`. Notes and how to undo it: [`changes/dec31-3d.md`](changes/dec31-3d.md), engine notes: [`changes/dec30-city.md`](changes/dec30-city.md).

- **All 7 classic maps plus the city**, rebuilt as full 3D places with their hazards.
- **All 23 fighters with their own moves**, passives and ultimates, and two Maximum Output moves each.
- **Domains, domain clashes, Guard Field, Evasive and Spark Strike rings.**
- **7 items, feats, vows, levels, achievements, Arcade Ladder, Endless, 2 players on a split screen, tutorial.**
- **Wave mode:** ten kinds of spirit and three bosses, each sculpted, animated and dangerous in its own way. Every fifth wave is a boss.
- **Hits land on the real body**, not a box round it. **Impact frames** on the big ones (off switch in the pause screen). **Stamina** for sprints, dodges, heavies and leaps.
- **Use the map:** lift, throw or kick crates, drums, gas bottles and more, hit drinks machines for cans, ride steam grates.
- **Every summon has its own creature**, and you can destroy it by hitting it.
- **Online**: host with a code, quick match, spectators, chat, one ban each. Both computers run the same fight and only send buttons (`c3d_net.js`).
- **Breakable walls, floors and roofs** that grow back after 30 seconds.
- **Your own keys**, set on the pause screen.

## Earlier: Spirit Clash in 3D (Dec 29)
Full notes and how to undo it: [`changes/dec29-3d.md`](changes/dec29-3d.md).
- **Windows app:** `sh app/build.sh OUT` packs the game as its own program. On laptops it uses the fast graphics card, which a browser can't choose.
- **New 3rd-person camera:** over the shoulder, never through walls.
- **Real 3D effects:** explosions, orbs, beams, slashes, auras and summons have volume, and every domain is a world you stand in.
- **Play in 3D**, from behind your fighter (**3rd person**) or through their eyes (**1st person**). The fights themselves are unchanged: same moves, hitboxes, balance and online play. Fighters still move along one line, like a 2.5D fighting game.
- **3D fighters** are real rigged people with their own face, build, clothes and hair, drawn in a dark action-anime style: hard cel shadows, ink outlines, sharp hair and big graphic eyes. The designs are new and original to Spirit Clash.
- **Realistic places:** every stage is now a real 3D location made from photo-scanned surfaces, props and skies: a wet night street over a three-level subway with a train, a temple school in a forest, a collapsed downtown, a sports hall, a harbour at sundown, a theatre and brick rooftops at dusk. Ground still breaks in fights.
- **Older 3D stages (shown only while a stage loads):** solid, bevelled ground with smooth edges, painted with the stage's art, and PBR materials (metal shines, stone stays rough). Each stage's painted scenery stands behind the action. Walls between the camera and the fight become see-through, so nothing hides the fight.
- **Graphics:** soft shadows, bounced light, glowing projectiles that light up their surroundings, bloom, haze, motion blur and a colour grade for each stage and domain. Domains wrap the whole view in their art.
- **Settings → VIEW** (Auto / 3rd person / 1st person / 2D). Auto picks 3rd person with a graphics card and High graphics, otherwise 2D. In 3D, your right key always walks forward toward the opponent and left walks back.

## Earlier: graphics revamp (Dec 29)
Full notes and how to undo it: [`changes/dec29-fx.md`](changes/dec29-fx.md).
- **PBR materials on every stage.** Every surface now has a material, and light reacts to it: metal and glass shine, stone, brick and leaves stay rough, and painted backgrounds get relief from their own shading. Each stage has its own sun, moon or spotlight, and projectiles, explosions, Spark Strikes and the fighters themselves light up what is around them.
- **Motion blur** on fast fighters, projectiles and camera moves.
- **Colour grading** for each stage, and every domain has its own grade (blood red for Malevolent Shrine, deep blue for Infinite Void…), blended in as it opens.
- **Subdivision smoothing.** Terrain outlines are smoothed by subdivision, so steps, corners and broken ground have clean, rounded edges. Arms and legs bend in smooth curves. Hitboxes are unchanged.
- **Settings → EFFECTS** (Auto / On / Off). Auto turns the effects on only with a graphics card and High graphics. Nothing about the fight changes, so replays and online play are unaffected.

## Earlier: new name, Spirit Clash (Dec 3)

The game is now **Spirit Clash**, with its own original cast, moves and stages. Nothing about how it plays has changed.

| Was | Now |
|---|---|
| Sukuna · Gojo · Yuji · Yuta | Razaku · Seiren · Kenta · Hikaru |
| Mechamaru · Todo · Choso · Higuruma | Gearbolt · Goro · Kesshi · Judge Orin |
| Hakari · Mei Mei · Jogo · Dagon | Banko · Corva · Magmor · Tidemaw |
| Hanami · Mahito · Takaba · Naoya | Thorne · Morphe · Punchline · Shutter |
| Megumi · Yuki · Geto · Ryu | Kage · Nova · Zenji · Basalt |
| Reggie · Uro · Toji | Ledger · Skye · Drake |
| Kenjaku · Meguna (feats) | Nox · Demon Kage |

- **Stages:** Midnight Station, Academy Grounds, Ruined City, Harbor Ruins, Grand Theater, City Rooftops (Training Room stays).
- **Moves and items** got new names too, for example Rend / Sunder / Pyre, Azure Pull / Crimson Push / Violet Void, Spark Strike, Swap Clap, Null Spear, Cloud Staff, Thunder Rod and Echo Recording.
- **Kept:** "cursed energy" and "domain" stay as the game's own terms. Saves, settings, levels, feats and recorded voice lines all carry over, and the play link is the same.

## Earlier: our own game server on Cloudflare (Dec 3)
Online matches that can't link directly now go through **our own Cloudflare server** instead of the slow free public relays. Every game code gets its own server room; the host and the joiner both connect to it and it passes the game across (the host's computer still runs the match). The game still tries a direct link first, then the server, then the old relays. The status line says **VIA CLOUDFLARE SERVER** when it's used. It runs on Cloudflare's free plan. Code and setup: [`server/README.md`](server/README.md). Details: [`changes/dec3-server.md`](changes/dec3-server.md).

## Earlier: Ledger, Skye, three items, City Rooftops (Nov 27, v2.0)
Full log with revert notes: [`changes/nov27.md`](changes/nov27.md).
- **New fighter: Ledger** (zoner). Earns a **receipt** every 2.5s (up to 6). **Q** a car that drives along the ground, **E** three knives, **R** Receipt Wall (3 receipts: stops projectiles), **F** Receipt Storm (4 + one falling object per receipt). Max Output: Vending Machine, Knife Storm.
- **New fighter: Skye** (rushdown). **Sky Step**: a second jump in the air. **Q** Sky Wave, **E** Skyshatter (a lunge, also in the air), **R** Sky Mirror (sends projectiles back), **F** Inverted Sky (hits the whole map, harder against anyone in the air). Max Output: Sky Fold, Sky Lift.
- **New items:** **Sealing Cube** (throw it: seals the foe for 2.5s, they can't move or be hurt, you gain ultimate charge), **Dragon-Bone** (stores half the damage you take, one swing releases it), **Medic's Remedy** (20 health over 2.5s).
- **New stage: City Rooftops** — the Old Town Colony at dusk, in a cleaner flat style. Five rooftops, alleys with fire-escape landings, walkways, water towers, a billboard catwalk.
- **Better movement for everyone:** wall jumps, ledge grabs, a moment to still jump after running off a ledge, buffered jumps, and holding down while falling drops through platforms.
- **CPU difficulty:** Normal now really misses some blocks, so Hard is clearly stronger than Normal.
- **Cursed energy matters:** an ability costs about 24 CE, a Max Output move 40, a super 50; CE refills slower (never a full bar in under 25s). Max Output moves have a 10s cooldown and using one locks the other for 5s.
- **Ultimates are rare and decisive:** the bar needs 250 damage dealt (damage taken adds a little). A domain's sure-hit kills anyone who stays in it for 3.5s without an anti-domain technique or a domain of their own; aimed ultimates (Truck, Crow Dive, Maximum Ion Blast…) kill on a hit; the rest are big buffs.

## Earlier: quality gates update (Nov 16, v1.9)
Built against written pass criteria in [`GATES.md`](GATES.md) for art, performance, quality, balancing and new features; every check is a script in [`tests/`](tests/README.md). Full log with revert notes: [`changes/nov16.md`](changes/nov16.md).
- **Arcade Ladder** (VS CPU → ARCADE LADDER): six CPU fights in a row, Easy to Hard, ending on a special-grade boss with an extra life. Best run and clears are saved.
- **Match results screen**: damage, hits, best combo and Spark Strikes for both fighters, also online.
- **Graphics setting** (Auto / High / Low) and an **FPS + ping meter** in Settings. Auto drops to Low by itself on a slow machine.
- **Playstyles shown** on the fighter select and in the wiki.
- **Mouse in the menus**: point to select, click to confirm, right click to go back.
- **Art**: every fighter has their own hair, face and outfit; readable green/amber/red health bars; lighting on every stage; a damage number and spark on every hit, screen shake on big ones, a KO finish.
- **Performance**: about half the frame cost on machines without a fast graphics card; the host uploads less than half as much online.
- **Fixes**: Thorne's Rampage after a rematch, the joiner's fighter drifting during moves, doubled speech bubbles online, quick taps of M on the pause screen, ENTER skipping the mode screen.
- **Balance**: damage multipliers re-tuned and checked over 5,040 CPU matches.

## Latest: CPU playstyles + rebalance (Oct 30)
- Every fighter has a **playstyle**, and the CPU plays to it. **Rushdown** (Shutter, Drake) darts in and out. **Zoners** (Magmor, Tidemaw, Thorne) fight from their traps and water. **Brawlers** (Kenta, Goro, Banko, Morphe, Nova) stay in your face. **Rangers** (Seiren, Kesshi, Basalt, Razaku) keep their distance and kite. **Summoners** (Kage, Zenji, Hikaru, Gearbolt) summon first and hang back. **All-rounders** (Judge Orin, Corva, Punchline) play balanced.
- Everyone rebalanced for the new CPUs, over six full tournaments: all fighters now win **34–63%**, and nearly all are within ±5 of their tier target.
- **Drake**: every Four-Step Stab dash lands level with the opponent (follows them onto ledges and into the air).

Details in [`changes/oct27.md`](changes/oct27.md) (Oct 30 sections).

## Latest: Drake rework, Maximum: Vortex, fixes (Oct 27)
- **Drake**: 150 health and a **stamina bar** that is his speed and jump height (starts at 150%, max 200%). It drains slowly, misses cost 20, hits give 5, full combos refund their damage.
  - No binding vows, feats or Spark Strike. The Spear's nullify only lands at the end of a full combo.
  - The chain reaches 3× as far for 30% damage with a slower windup. Fly Heads covers half the map (with an outline on a shared screen). The Gun shoots straight.
  - New ultimate, **Scope**: 10s of invulnerable aiming. Click the opponent once and they die.
- **Zenji**: Maximum: Vortex stays until the opponent or every curse dies. Holding the key grows the curses, and after 15 sacrifices they break through terrain.
- **Goro** Swap Clap stun 1.5s → 0.75s · **Gearbolt** flight capped at 300px up · **Thorne** flower damage 5 → 3 · **Tidemaw** Max Output / octopus form only while wet (in water or 6s after; rebalanced to ~50%) · **Zenji** retuned to ~56% · **Magmor** burn 3 → 2 a tick · **Kenta** can no longer chain Modulos (bug).

Details in [`changes/oct27.md`](changes/oct27.md).

## Own relay server on Cloudflare (Oct 24)
When a network blocks a direct link, online matches now go through **our own Cloudflare TURN relay** instead of overloaded public ones. A tiny Cloudflare Worker hands out 24-hour logins (since Dec 3 that's the `/turn` route of [`server/worker.js`](server/worker.js)). If it's down, the game falls back to the old relays. The status line now says **DIRECT**, **VIA CLOUDFLARE**, **VIA RELAY** or **VIA BACKUP RELAY**. Setup steps: [`server/README.md`](server/README.md). Details: [`changes/oct24-turn.md`](changes/oct24-turn.md).

## Fix: missing terrain online (Oct 24)
- Over the relay a single lost message could leave a player with **no terrain** (or the wrong map's) for the whole match. Snapshots are now numbered and a gap triggers a full resend.
- The stage select kept full-size copies of every map (~112MB of canvas memory), enough to make tablets and Chromebooks draw the terrain blank. It now uses ~17MB.
Details in [`changes/oct24-perf.md`](changes/oct24-perf.md).

## Latest: less lag for the joiner (Oct 24)
The host's computer runs online matches, so the joiner used to wait a full round trip for every step. Now the joiner's own movement is **predicted** on their screen (walking, jumping and falling respond instantly, then line up with the host). In a test with 120ms of delay each way, the joiner's fighter started moving after 14ms instead of 311ms. The status line also says whether you're **DIRECT** or **VIA RELAY** (much slower). Details in [`changes/oct24-netcode.md`](changes/oct24-netcode.md).

## Latest: Drake, the Colony theater, Goro rework (Oct 23)
Full list with revert notes in [`changes/oct23.md`](changes/oct23.md).
- **New fighter: Drake.** No cursed energy at all (nothing costs CE, longer cooldowns), with normal speed, health and damage. **R** swaps cursed tools with no cooldown: the **Null Spear** and **Cloud Staff** work like the items (and boost his punches; the Spear's CE drain / cooldown push hits the same foe at most once every 6s), and the **Thousand-Mile Chain** hits from far away. He can't pick up those two items. **Q** Flurry, **E** Four-Step Stab (zig-zags around them, closer each time, then a hard stab), Max Output **Fly Heads** (invisible inside the swarm) and a **Gun**. Ultimate **Unleashed**: +50% speed, +500% damage, dash through anything, and F again for a 95-damage killing blow. He can stash **Thunder Rod** or **Echo Recording** in his inventory curse (G or dash) and pull it back out later.
- **New map: Grand Theater** — the dark city theatre where Judge Orin waits in a bathtub on the stage, lit only by a follow spot and the green exit signs.
- **Goro**: Swap Clap now leaves them stunned for 1.5s with their back to him; **Grab & Slam** replaces Feint Clap; Haymaker 18; Shoulder Tackle 12.
- **Dash**: 6s cooldown, refilled early when your Evasive bar fills up.
- Some heavy moves can now hit a fighter who's **knocked down** (Drake, Goro, Morphe's Sky Crash).
- **Lumi** 50 HP (was 75), **Gearbolt's puppet** 20 HP (was 30).

## Balance pass (Oct 18, live Oct 23)
Tuned with eleven rounds of hard-CPU tournaments. First everyone was flattened into **40–60%** (Morphe was 97%, Gearbolt 24%), then the scale was **tipped by grade**: special grades win most (Razaku and Seiren about 60%), special grade curses next, then grade 1, down to grade 2 and below at about 40%. Big ones: Morphe's kiss (30 → 14), true form (60s → 20s) and domain (explode under 30% soul); Razaku's shrine 4/s; Banko's jackpot 15%; Hikaru's Discharge 12; plus a per-fighter damage table. Full list and revert notes in [`changes/oct18-balance.md`](changes/oct18-balance.md).

## Earlier fighter: Nova

Star Mass: **Talon Grapple** (her shikigami latches on and reels her in), **Talon Throw**, and a **Mass Shift** special that cycles Regular → Extreme (+75% damage, slow, burns CE) → Light (very fast, 25% damage) for half her CE and 5 HP. Ultimate: she collapses into a **black hole** that drags everyone in — and then self-destructs, costing her that life. Maximum Output: **Star Mass Rush** and **Uppercut: Talon Dive**. Anti-domain: Guard Field (Quiet Blade Style).

Also recent:
- **Kage** — Shadow Pack (Rabbit Escape, the Toads, Shadow Hound, Umbral Garden), and the ¥3000 **Demon Kage** feat that lets Razaku take the body.
- **Morphe** — see the latest batch above: transfigured humans, Self-Transfiguration, the Body Repel blob, Soul Sculpt in Maximum Output.
- **Reverse Cursed Technique** is now a shop feat (¥800): regenerate HP for CE when you're out of combat.
- **Shutter** — the fastest fighter, 4 lives, the 24 FPS frame prompt (5s freeze).

## Latest: Random fighter (Oct 18)
Full list with revert notes in [`changes/oct18.md`](changes/oct18.md).
- **🎲 Random** is a new tile on the character select screen (the die, after Basalt), in **VS CPU** (for you or the CPU), **local 2 player**, **online** and **training**.
- Lock it in like a fighter: when both players are locked in, each Random player gets a random fighter, revealed during the **READY TO FIGHT!** countdown.
- **Banned fighters never come up**, and the Random tile itself can't be banned.
- Un-locking cancels the roll, so you get a fresh one next time.
- The roster grid is now 11 tiles wide, so 20 fighters + Random still fit in two rows.

## Earlier: single player, levels and the Morphe rework (Oct 17)
Full list with old → new values and revert notes in [`changes/oct17.md`](changes/oct17.md).
- **VS CPU** (Easy / Normal / Hard): a bot that knows every fighter's kit, Spark Strike rings and anti-domain included.
- **Levels + XP replace Yen**: win against the CPU or online to level up; every feat and vow unlocks at a level; **17 achievements**. Old saves keep their unlocks and turn coins into XP.
- **Morphe rework**: a **soul bar** that never heals, melee that hits the soul, Transfigured Human Deployment (and the kiss), I Really am a Curse!, Spiky Wall, a deadly new domain, and **Final Distortion** after two Spark Strikes.
- **Combat**: anyone can **Spark Strike** (a random timing ring on finishers), **no i-frames after getting up** (Evasive fills faster instead), supers and ultimates **cost CE**, and **anti-domain is one key** with a prompt.
- **Basalt**: new Ion Blast art, +10% Output per press, homing Output Burst, an aimable ultimate twice the size, takes 20% more, weaker punch. **Hikaru**: Cursed Energy Discharge, Lumi charges from any damage, domain katanas load your next punch.
- **Maps**: smoother slopes, a **train** through Midnight Station B5F, **rockfall** in Ruined City. **Battle music**: "Delirious". **✕ MENU** to leave anything.

## Earlier: Modulo Kenta, Lumi as a fighter, easier maps (Oct 14b)
Full list with old → new values and revert notes in [`changes/oct14b.md`](changes/oct14b.md).
- **Modulo Kenta** lasts a whole minute (shown by the ultimate bar) with a new moveset: **Blood Lance** (tap: a fast blockable beam for 10 · hold: 5 homing beams, 15 each), an aimed **Sunder** that explodes on contact (22), and a **Rend** that chases them down and grabs (35). Cooldowns scale with damage, 6s max. Enchain Razaku's **Sunder** is now 5 aimed slashes and his **Pyre** is faster with a bigger blast.
- **Hikaru**: **Metal Arm** replaces Cursed Fist (choke + throw up close, parry from range). **Summon Lumi** is his special: she follows him as her own fighter (75 HP) with **Offensive / Defensive / Support** modes. **Copy** and **True Love Beam** are his Maximum Output moves (Copy also needs a Lumi hit; the beam needs Lumi out).
- **Domains** are drawn behind everything, so you can see projectiles and effects inside them.
- **Thorne's Wooden Wall** is unbreakable; it goes after 4s, on her death or when a domain opens.
- **Maps**: the Harbor Ruins' deck and stairs are one-way (no more getting stuck under the deck at spawn), the deck shelters are higher, and **Gearbolt** can tap jump for a short hop. Every fighter can now get from every spawn to every other spawn on every map.

## Earlier: playtest balance patch (Oct 14)
Two brand-new players fought every matchup (400 pairings × online and one-keyboard rules = 800 matches) and the outliers were tuned. Full list with old → new values in [`changes/review-oct14.md`](changes/review-oct14.md).
- **Nerfs**: Zenji (Centipedes 4 dmg, 7s, no longer break blocks; Grinner 15), Magmor (Flame Burst 4 dmg + shove, 9s; Flame Dash 6), Kage (Shadow Hound 5, Stormwing 6, Max Elephant 10), Razaku (Rend 14, Sunder 18), Banko (jackpot 20%, +8% per miss), Hikaru (Lumi's Grab 5s), Shutter (frames from hits last 2.2s, 4s immunity after a frame).
- **Buffs**: Seiren (Azure Pull 20 with a shorter cooldown, Crimson Push 19, Violet Void charges faster), Basalt (Ion Blast 18, +20% damage taken at full Output, faster Output, longer punch), Goro (takes 10% less, Haymaker 15), Judge Orin (Hammer sweep 16, Large hammer 23), Corva (Axe Chop 20, Axe Spin 7), Thorne (Cursed Buds 7, ult drain halved). Tidemaw and Basalt fill their ultimate 30% faster from damage they deal, Kenta 60% faster.
- **New Maximum Output moves** replacing redundant ones: Goro **Shoulder Tackle**, Corva **Axe Boomerang**, Gearbolt **Rocket Punch**.
- **Bug fix**: Judge Orin's Executioner's Sword on a blocking fighter left them "dead" with HP and the round could never end.

## Newest fighter: Basalt
The biggest cursed energy output in the Spirit Trial. **Ion Punch** (Q): if it lands he steps back, charges and blasts them point-blank (25); whiff it and you're wide open. **Ion Blast** (E): an aimable beam. **Hold R** to pour cursed energy into his **Output** bar — up to +80% damage and much bigger beams, but he takes up to 50% more damage too. Ultimate: **Maximum Ion Blast**, a beam across the whole map. Maximum Output: Output Burst, Ion Barrage.

## Latest: Kenta rework, Harbor Ruins, Thunder Rod
- **Kenta is a pure brawler now.** **Echo Fist** (Q): a punch; if it lands, a ring closes on them — press Q again as it meets the inner ring for a **Spark Strike** (18, big launch). **Echo Combo** (E): a long lunge, two punches and a kick (his mobility). Special: a **guaranteed Spark Strike** (28).
- **Combo meter** on Kenta's side of the screen: only normal punches fill it, and it never drains on its own. **Maximum Output** spends it: **Cross Kick** (counter stance, longer with more meter, uses 10%) and **The Zone** ("Zoned In": more damage, faster cooldowns, an easier Spark Strike ring; uses 20%, lasts longer with more meter).
- **Ultimate**: meter under 75% → **"Enchain"** and **Razaku takes over** for 15s (Rend = a dash across half the map that deletes terrain and slices anyone it touches, an aimable faster/stronger Pyre, the same Sunder). 75%+ → **Modulo**: every Echo Fist is a Spark Strike, more damage and speed.
- **New map: Harbor Ruins** (Spirit Trial colony): the station, the pedestrian deck, a zelkova avenue and a tower under a torn sky.
- **New item: Thunder Rod**: call lightning on the nearest foe, 3 strikes.
- **Fits every screen**: the game scales evenly with black bars instead of stretching on tablets, phones and ultrawides.
- Zenji's centipedes are slower. Lots of HUD / menu readability fixes and bug fixes — every change is logged in the `changes/` folder (`lead.md`, `bugs.md`, `performance.md`, `quality.md`) so any of it can be reverted.

## Earlier: matchmaking queue + balance batch
- **Queue for a match**: press **QUEUE · NORMAL** or **QUEUE · ENDLESS** on the home screen. Two people queuing for the same mode are paired automatically and go straight to the stage select. Hosting with a code still works for playing a friend.
- **Character select** now shows each fighter's **speed, jump height and health**.
- **Morphe rework**: he carries **5 transfigured humans** (Body Repel, Twisted Husk and his special each use one; killing the opponent restocks them). New special **Self-Transfiguration**: one stat +15%, the others −5% (hold up = jump, down = health, a direction = speed, nothing = damage). **Body Repel** grows a giant blob along the ground that he walks through and the opponent can't (it shoves them for damage). **Soul Sculpt** moved to Maximum Output.
- **Zenji**: Vortex lasts 22s, curses break blocks and take **two hits** to kill; **hold the ultimate key** to sacrifice a curse every second for +3% damage, speed and size on the rest. **Giant Catfish** reworked: it bursts out under Zenji and swallows terrain, water, projectiles, puppets and twisted husks; a foe who falls in is stuck 5s for 20 damage (32s cooldown). Rainbow Dragon shows a dashed aim line. Stingray: 11s cooldown and a 200px height limit.
- **Razaku**: when a Rend chain ends, Rend **and** Sunder go on a very long cooldown (~10 / 16 / 22s).
- **Seiren**: longer cooldowns everywhere; in Maximum Output the ultimate is **Violet Void: 200%** — now 4× a normal Purple's size and 170 damage.
- **Hikaru's domain** no longer freezes the opponent; katanas keep appearing, and each one charges Jacob's Ladder and swaps his Copy for a random ability.
- **Zoners**: every Flood drop can hurt 10 times and then dries up · Water Prison flashes first (block it to splash it) · Flower Fields wilt after 30s untouched or 2.5 minutes · Lava Mounds fade nearly invisible (embers give them away) · Fin Swarm: hold to aim, fish home for 1.5s then fly straight.

## Newest fighter: Zenji
Spirit Taming: **Centipedes** (three red centipede curses rush the foe), **Grinner** (point-blank: press the key she shows or get cut by a barrage of scissors), and the **Mirror Curse** super that sends projectiles back. His dash is a **stingray** you ride for 3s in any direction. Maximum Output: **Rainbow Dragon** (aim it, then it charges in a straight line) and **Giant Catfish** (a giant open mouth that deletes anything that falls in and chews on the enemy). Ultimate: **Maximum: Vortex** — his whole curse pool (30 to start) swarms the opponent; curses that die are gone, survivors return for next time.

## Latest: new menus
- **Character select** like a fighting-game roster: a portrait grid with each player's cursor, and a big panel per player with their fighter and a quick summary of the kit (moves, Maximum Output, passive, CE).
- **Character Bans** (shop, ¥20): each player can ban one fighter on the select screen (feat key: **T**, or Right Shift for local Player 2).
- New **stage select** with a big preview, a restyled **mode select**, and a new **home screen**.
- **Your own portraits**: put pictures in the `portraits` folder and list them in `portraits.js` — any character without one uses the in-game drawing.

## Performance + online fixes (merged)
- **Smoother on slow computers**: the game switches to *lite effects* by itself if the frame rate stays low (no glow blur, half the particles), the canvas no longer renders at full 4K on big screens, and particles / damage numbers are capped.
- **Can't freeze any more**: if one frame hits an error, the game logs it and keeps running.
- **Online is sturdier**: paste a whole **invite link** into JOIN, the guest tries every relay server at once, reconnecting/reloading doesn't create a ghost player, keep-alive pings run even in a background tab, the disconnect timeout is 15s, and domains / terrain are sent in much smaller pieces.
- **Dash has no i-frames** any more (it's for repositioning), and Razaku's Sunder can no longer be dodged just by dashing.
- **Getting up after a knockdown**: no i-frames at the start of a combo, then longer the longer the combo has lasted (up to 1.5s). Evasive still breaks you out.

## Combat overhaul + character batch
- **Evasive** (like JJS): a meter under your CE bar fills over time and when you're hit. When it's full, press **dash** (online) or **down + jump** (one keyboard) while stunned or knocked down to burst free.
- **Variable stun** (bigger hits and longer combos stun longer), **combo follow** (you drift after the target automatically), **uppercuts** (hold jump on the finisher, keep holding to leap after them) and **downslams** (down + attack in the air). Whiffed air punches no longer stall your fall.
- **CE**: regular non-melee moves cost a little (3–8); punches and weapon swings stay free; changing your weapon costs CE. Maximum Output moves cost 18.
- **Domains** now cover the entire map, wherever the fighters are.
- **Seiren**: new art for Violet Void, Crimson Push, Azure Pull and Endless Expanse · Blue nerfed · Maximum Output ultimate = **200% Violet Void**.
- **Tidemaw**: Water Prison · Water Jet · **Flood** (special) — water piles up and spills over walls; deeper water = slower foes, faster Tidemaw. Maximum Output = **octopus body** with Fin Swarm and Whirlwind.
- **Judge Orin**: **Hammer Size** special (Normal / Long / Large) changes **Hammer Hit**; Gavel Throw is a regular move.
- **Banko**: slam gates you can stand on, a jackpot moveset (Fever Rush, Ball Storm), +1 pachinko ball per jackpot, faster.
- **Magmor**: Maximum Output ultimate = giant **Maximum: Meteor**; Ember Swarm fly straight in a fan of 5.
- **Razaku**: Rend chain −15% damage and +3s cooldown per link (6s base, max 3 links); Sunder throws them at the end.
- **Shutter**: frames last 3s (24 FPS stays 5s) and can't be chained. **Hikaru**: struggle out of Lumi's grab. **Thorne**: Root Grab ↔ Flower Field, heals in her flowers. **Kage**: stronger rabbits you can run with. **Nova**: light mass a bit slower, extreme mass a bit weaker.
- **Zoners**: water + lava = steam cloud; deep water slows falls.

## Zoners
Magmor, Tidemaw and Thorne now shape the map, and each counters the next: **Magmor's fire burns Thorne's flowers · Thorne's flowers drink Tidemaw's water · Tidemaw's water douses Magmor's lava and mounds.** Their zones stay until a domain opens, their owner dies, or the counter removes them.
- **Magmor**: Lava Mounds are permanent (can't erupt in water); Flame Dash, Maximum Meteor and fire towers leave cracked lava ground that hurts and burns.
- **Tidemaw**: Flood pours real water that runs off ledges, pools and piles up.
- **Thorne**: Flower Fields stay where they're planted (and heal her).

## Latest: Hikaru rework
- **Copy** now depends on your best combo since the last copy: 10+ damage copies the opponent's ability 1, 30+ their ability 2, 50+ their super — works on every fighter.
- **Maximum Output + R summons Lumi** for 25s: **Lumi: Grab** (7s hold, +125% damage taken), **Lumi: Eat** (copies their super), **True Love Beam** on F (100 CE, 85 damage, erases terrain, can be interrupted), and a Lumi throw on double jump.
- **Items** are rarer (one every 48s, one at a time), and a weapon item replaces the weapon already in your hands.

## Latest: ultimate reworks
- **Domains** cover the whole map and shatter all of its terrain; it rebuilds ~6s after the domain closes (never right next to a fighter).
- **Banko**: 25% jackpot per roll, +10% after every miss, and **Jackpot Continuation** (a jackpot can keep going).
- **Shutter**'s vengeful curse only lasts one minute. **Seiren**'s Endless Expanse: no moving or fighting except anti-domain. **Judge Orin**'s court confiscates jumping.
- **Thorne** Root Rampage 12s / 14 per hit · **Nova**'s black hole swallows half the map · **Hikaru** gets faster with each katana · **Gearbolt**'s Pigeon Viola and Ultra Cannons are bigger and go through walls · **Kesshi**'s Blood Core leaves blood pools · **Corva**'s Crow Dive implodes as a sphere of cursed energy.

## Controls

Every key can be changed: **⌨ CONTROLS** on the home screen (saved in your browser). Press **ESC** in a fight to pause — the pause menu lists every key (and lights up whatever you press), explains the combat system, and shows your fighter's moves and tips. Hold **TAB** in a fight for the move list. The in-game **Wiki** (home screen) covers every character.

| | Online (your own keyboard) | Local P1 | Local P2 |
|---|---|---|---|
| Move / jump / down | A D / W / S | A D / W / S | ← → / ↑ / ↓ |
| Attack | Left click or J | F | / |
| Abilities 1 · 2 · super | Q · E · R | 1 · 2 · 3 | L · K · J |
| Domain / ultimate | F | Q | ; |
| Block · Dash *(online only)* | Right click / C · Shift | — | — |
| Maximum Output on/off (aura lights up) | V | E | I |
| Feat (e.g. Nox swap) | T | T | Right Shift |
| Chat *(online)* | Enter | — | — |
| Pick up item | G | G | Enter |
| Pause | Esc | Esc | Backspace |

## Cursed energy

Every fighter has a **cursed energy (CE)** bar under their health that refills on its own.

- **Regular moves cost a little** (3–8 CE); **melee moves are free** (punches, sword / axe / hammer swings); changing your weapon costs CE (Judge Orin's Hammer Size). Supers and domains / ultimates only need their hit charge.
- **Maximum Output** (online **V**, one keyboard **E** / **I**; your aura lights up while it's on): ability 1 / 2 fire stronger versions for **18 CE** each, and your super and domain still work. One Maximum Output move per fighter can be blocked; the other, and every super and ultimate, can only be countered with a perfect block. Every fighter's moves are listed on their wiki page.
- A few extras also use CE: anti-domain techniques, Razaku's Rend chain and Spider Web, Morphe's killing form, Nova's extreme mass, and the Reverse Cursed Technique feat.
- **Spark Strike** makes your CE refill 250% faster for 10s. Banko's jackpot gives infinite CE.
- The shop's **Clear Sight** and **Cursed Energy Flow** make it refill faster.

## Notes

- In a fight, small tags under each health bar show that fighter's active effects with timers (red = bad for you, e.g. Burning, Sealed, Reshaped; green = buffs, e.g. Guard Field, Counter stance). Useful notices like *Too early — combo dropped* or *Not enough CE (24)* appear underneath in small text and fade after a couple of seconds.
- Your coins, unlocks and Voice Lab recordings are saved in your browser on that computer. To move your progress to another computer: **👤 Account → GET MY SAVE CODE**, copy it, then on the other computer paste it into **LOAD SAVE CODE**.
- If joining an online game gets stuck, the network may be blocking it (common on school Wi-Fi) — try home Wi-Fi or a phone hotspot.
- To update, download the ZIP again (or just replace `index.html`).

## Credits

- **ThEndNite** — artwork: the cursed energy aura effects (all six colors), the Null Spear and Banko's pachinko balls.
