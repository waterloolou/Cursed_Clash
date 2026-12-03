# Dec 3 — renamed to Spirit Clash

The game, the whole cast, their moves, items and stages now have original names. Only display text changed.

## How it was done
- A script went through every piece of text players can see (menus, wiki, move lists, tips, speech bubbles, voice lines,
  shop, achievements, HUD labels, stage signs, the page title) and swapped the old names for the new ones.
- Code was left alone: character ids (`sukuna`, `gojo`, …), state names, save keys (`cc_*`), the voice database name and the
  `cursed-clash-server` worker name are unchanged, so saves, settings, levels, feats, recorded voices and online play keep working.
- Recorded voice lines are stored under the line's text. Renamed lines look up their recordings under the old text
  (`VL_KEEP` next to `vlId`), so voices recorded before the rename still play and voice packs still import.
- One check in the game looked for "Rika" in a move name; it now looks for "Lumi".
- Stage signs written in Japanese were changed to match the new places, and the background kanji on the menu too.
- `tests/content.js` finds the rooftops stage as CITY ROOFTOPS now.
- "Cursed energy" and "domain" stay as the game's own terms.

## Names
| Was | Now |
|---|---|
| Sukuna, Gojo, Yuji, Yuta, Mechamaru, Todo | Razaku, Seiren, Kenta, Hikaru, Gearbolt, Goro |
| Choso, Higuruma, Hakari, Mei Mei, Jogo, Dagon | Kesshi, Judge Orin, Banko, Corva, Magmor, Tidemaw |
| Hanami, Mahito, Takaba, Naoya, Megumi, Yuki | Thorne, Morphe, Punchline, Shutter, Kage, Nova |
| Geto, Ryu, Reggie, Uro, Toji | Zenji, Basalt, Ledger, Skye, Drake |
| Kenjaku, Meguna, Rika | Nox, Demon Kage, Lumi |
| Shibuya Station, Sister School Exchange, Shinjuku | Midnight Station, Academy Grounds, Ruined City |
| Sendai, Tokyo No. 1 Colony Theater, Ikebukuro Rooftops | Harbor Ruins, Grand Theater, City Rooftops |
| Dismantle, Cleave, Fuga, Malevolent Shrine | Rend, Sunder, Pyre, Crimson Altar |
| Lapse Blue, Reversal Red, Hollow Purple, Infinite Void, Infinity | Azure Pull, Crimson Push, Violet Void, Endless Expanse, Stillfield |
| Black Flash, Divergent Fist, Boogie Woogie | Spark Strike, Echo Fist, Swap Clap |
| Inverted Spear of Heaven, Playful Cloud, Kamutoke, Inumaki's Recording, Shoko's Remedy | Null Spear, Cloud Staff, Thunder Rod, Echo Recording, Medic's Remedy |
| Simple Domain, Hollow Wicker Basket, Prison Realm | Guard Field, Woven Shell, Sealing Cube |

The full list of swaps is in the rename script's table (about 150 names).

## Checked
- Both game scripts still parse (`node --check`).
- The online link code still passes its checks against the server running locally.
- Not checked: a full playthrough in a browser (no browser here). Worth a quick look at the character select, since a few
  names are longer now (JUDGE ORIN, PUNCHLINE, DEMON KAGE).
