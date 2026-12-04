# MindStrike 2: Nexus (offline web app)

Developed by **Kirabo Isa Bilal**.

1. Upload everything in this folder to the root of the GitHub Pages repo (replace the old files; keep the same repo so players keep their progress).
2. Settings → Pages → Deploy from branch → `main` / root.
3. After one load it works offline and can be installed (Add to Home Screen).

**Bump `V` in `sw.js` whenever you change files** so players get the update (2.0.9 now). `APP_VER` is in the `splJs` script in `index.html` (also 2.0.9).

**Light first load (2.0.21):** `CORE` in `sw.js` precaches only the page, scripts, styles, home art and small sounds (~5.5 MB). Everything else in `img/` and `audio/` is cached on first use in the `ms-assets` cache (kept across versions, re-checked once per version with a cheap 304). `js/nxload.js` makes each mode wait for its sprites before it shows (duel/rush title card, or a small cover over Tower, KiraVault, Tug) and warms the rest in the background once the home screen is idle. New script/CSS files still go in `CORE`; new art outside `img/bosses` goes in the `REST` list at the top of `js/nxload.js`.

## 2.0.9 — Companions, Fairy Aris, tidier menus
- **Conquest Map + Seasonal Marathon** (js/nxmenus.js): region chips with one region shown and a painted backdrop per region; the marathon in tabs (Map · Rewards · Quests · Trophies) with a themed backdrop.
- **Companions** (js/nxcomp.js, nxcomp.css, 🔮 COMPANIONS in the Armory, PRO.comp): one per Boss Duel, called with the SUMMON button (which replaces SCAN in duels); two powers each with limited uses: Seer 💎30 (Odd or Even ×1, Half Sight ×1), Healer 💎35 (Mend ×2, Ward ×1), Hunter 💎40 (Volley 18 dmg ×1, Pinpoint last digit ×1). Sheets seer_*, comp_healer_*, comp_hunter_*.
- **Fairy Aris forms** (Armour list: Fire 💎40 +12% dmg, Frost 💎40 +10 HP & immune, Thorn 💎45 +10 HP & crits heal 12): ranged, magic bolts. Sheets img/bosses/aris_fairy*, seer_*; builder assets_review/comp.html.

## 2.0.8 — New art from the CraftPix packs
- **Special-round popups** (img/double, oneshot, hotzone, rage, bullseye, shield, taunt + world versions): world-coloured medallions with painted art; Taunt shows the world's boss. Replaces the clip-art players called babyish. Builder: assets_review/medal.html.
- **Atlantis arenas:** cartoon beach + underwater scenes (sunken Colosseum) replace the pixel water; Buganda gains a beach-hut scene.
- **Per-world Frontier maps** (img/fmap_*.webp, tower-defense maps turned upright): Ice snow, Jungle/Buganda/Atlantis swamp, Gold/Cyber crystal mine, Samurai/Elementa lava roads; Rome/Astral keep the lava climb. js/09.js tags #s-wmap with data-w.
- **Cyber arenas:** clean neon-city skylines (futuristic city pack) replace the war-ruin scenes.
- **Duel:** Aris strikes by heat (JAB cold, SLASH warm, HEAVY STRIKE hot, PERFECT POWER STRIKE exact; archer fires 1-4 arrows); JAM replaced by a healing POTION (+25% max HP, 2 per duel, 1 per Gauntlet stage); a collapsed range shows "🎯 n".
- **Hall of Glory** (js/nxhall.js): a top 5 per match type (ms_lbm) plus Gauntlet and mini-game bests, in tabs; old records sorted in once.
- **Chest** glows instead of light rays; refined jewelled crown (emoji-art icon + boss brag card); old gem icon kept.
- **Painted icons** (img/ico/*.webp) for coin, trophy, lock, key, medal, gift, dagger, castle, tower, planet, globe, galaxy, sun, comet, plus kit, pack, clover, phoenix, sack (📚), scan (👁️), glove, through the emoji-art system (js/23-ea-js.js IMG table).

## 2.0.7 — The Gauntlet, Tug of War arena
- **The Gauntlet** (Mini Games, `js/nxrush.js` tile; mode in `js/nxduel.js` NXDUEL.rush): five bosses from five worlds back to back, HP carries over (+25 between stages), rewards 3 runs a day, best stored in `PRO.rush`.
- **Tug of War redesign** (`js/nxtug.js`, `nxtug.css`): world arena, mud pit, warrior Aris vs the world's boss (or a second Aris), pull reactions, loser dragged into the mud, player cards, first-game picture rules, MIGHTY PULL / STRONG PULL labels.
- **Finisher preview** (▶ PREVIEW in the Finishers room): plays the finisher on a dazed training dummy.
- **Score cards:** the skin badge sits on the card corner and the emoji is no longer repeated in the name; Kiraxo's mood face shows once. In-match Aris helper peeks from the edge so she never covers the keypad.
- **Polish:** sword Aris stops at the boss's solid body in melee finishers (wide wizard frames and spears no longer throw it off); the dazed moment dims the arena gently.

## 2.0.6 — Finishers
- **FINAL BLOW rebuilt** on the fighters' real animations (attack/jump/hurt/die), with letterbox, hit-stop, slash streaks, afterimages, no camera zoom. Archer Aris (Tunic/Ember) fires arrow volleys; sword Aris throws sword waves.
- **Buyable finishers** (`js/nxfin.js`, `nxfin.css`, 💥 FINISHERS tile in the Armory, `PRO.fin`): Blade Storm (free), Sky Breaker 6,000, Phantom Rush 9,000, Elemental Wrath 14,000 (rank Signifer), Surprise Me. Moves live in `FIN_MOVES` in `js/nxduel.js`.
- **Fixes:** duel stalemate when both guess the secret (now BLADES LOCK + new secret); one-frame sprite flicker (frame index clamped); Aris KO uses her death frames and is blasted left; intro card centres wide sprites (Elementa wizard); FINAL BLOW button replaces the keypad instead of covering the arena; match prompt no longer repeats range/omen; pause button moved to the top corner; world weather layer behind the controls.

## 2.0.5
Boss, general and region-conquest brag cards show the battle Aris (warrior sprite in the equipped armour, victory jump) on screen and in the saved picture. Other brag cards keep the cartoon Aris.

## 2.0.4
Boss Duel turn line no longer repeats the range shown on the arena chip; it rotates short battle cues that change with the phase.

## 2.0.3 — Arenas, boss moves and a tidier Frontier
- **Boss Duel arenas** (`img/arenas/`): painted battlefields from CraftPix battle-background packs (forest, elven land, winter holiday, nature, vampire locations, war ruins, underwater). Each world has a pool of 4–5 scenes; every fight shows three, one per phase, crossfading at ENRAGED and LAST STAND, the darkest saved for the last phase, never opening on the previous fight's scene. A blurred copy of the current scene sits behind the whole duel.
- **Floor line fix:** each sprite is shifted down by the empty space under its feet, so the boss no longer floats above Aris.
- **Duel title card** replaces the old banner, and covers the old shield-phase screen that used to flash before the duel.
- **Fighting-game HUD:** fighter portraits, slanted health bars, crest timer, medallion powers, bronze keypad, molten STRIKE.
- **Boss surprise moves:** Charge (from phase 1), Leap Slam (phase 2), and a summoned minion in LAST STAND: a zombie or a fire/frost/thorn fairy depending on the world. Built from the packs' JUMP/RUN frames and the zombie and fairy packs.
- **Imperial Frontier:** lava-fields map backdrop (`img/frontier_map.webp`) with see-through fog; generals grouped into one card, guides folded into a Field Notes row under the map (`js/nxfront.js`); no "unexplored" label.

## 2.0.2 — Fair economy
- **Coin conversion (once, `js/nxeco.js`):** first 10,000 coins kept 1:1, the next 40,000 at 3:1, anything above 50,000 at 10:1, with a one-time popup. Players with 10,000 or fewer are unchanged. Stored in `PRO.eco2`. Shop prices unchanged.
- **Coin rewards:** multiplier `COINX` lowered from ×1.6 to ×1.2.
- **Fair wagers:** no side-bets and no ALL-IN on Easy; ALL-IN capped at 2,500; house cut on winnings 5% → 10%.
- **New coin sinks:** gear levels 6–10 in the Forge (levels above 5 count half in the Boss Duel); Market reroll (250 / 500 / 1,000 coins, 3 a day); the gem exchange price rises 15% with each gem bought in a week and resets on Monday (`PRO.gx`).

## 2.0.1
New launch / reload animation "The Forge" (inline `#spl` in `index.html`): embers and a molten line, a sword drops and slams into the ground (flash, shockwave, cracks, shake), the Nexus logo bursts out of the impact, a molten forging bar fills while short lines rotate, then a zoom-through into the game. Still pure CSS first with a failsafe auto-hide, world-coloured, tap to skip, replays after 10+ minutes away (never mid-match), and a short version for reduced motion.

## 2.0.0 — MindStrike 2: Nexus
Built on 1.9.50 (+ the 1.9.51 fixes). Same URL, players keep XP, cards, skins and progress.

**Fixes (1.9.51):** card grid emoji jumping into the number corner and the Secrets panel writing the scroll count over the emoji (emoji-art wrapper now uses its own `ms-ea` tags); 4+ digit ranges can be typed (digit cap follows the range); SCAN and Secrets can no longer be taken back for a free peek; brag-card text no longer runs off the card; Memory Echo mutes the music so the key tones are heard; Restart no longer refunds a wager mid-match; Daily Strike no longer crashes on a late tap after the last round; "Almost there!" no longer overflows the range line.

**New in 2.0.0**
- Name, logo (war-forged gunmetal "2" with a sword, embers and a light sweep, `img/title_nexus.svg`) and splash.
- The single 1.5 MB `index.html` is split into `style1…13.css` (kept next to `index.html` because the CSS uses relative `url(img/…)` paths) and `js/01…23.js`, loaded in the original order.
- 2.5D layer (`nx3d.css`, `js/nx3d.js`): home depth parallax, press-tilt, 3D keypad, flipping collection cards, 3D on the game HUD, Mini Games, Armory and world map. Settings → 3D EFFECTS (and MOTION TILT on iPhone).
- Effects (`nxfx.css`, `js/nxfx.js`): strike juice (flying number, hot steam, cold frost, exact-hit shatter) in matches, Daily and mini games; cinematic win/loss screens; collection card rarity frames; combo badge and screen-edge glow; world ambience particles; Imperial Frontier card as the hero of the home screen.
- **Number Vault 3D** mini game (`js/nxvault.js`, `nxvault.css`).
- **Boss Duel** (`js/nxduel.js`, `nxduel.css`) replaces the shield-layer boss phase in every boss fight: closer guess attacks, exact = critical, boss phases (Enraged at 66%, Last Stand at 33%), world signature attacks, Strike meter + Finisher, powers as moves, 2-player turns. The boss dies in the arena with a tap-to-trigger FINAL BLOW; the old separate ending scene is skipped. Quests "Break N shield layers" are now "Land N boss criticals".
- **Battle armour** (`js/nxarmor.js`, `nxarmor.css`): 7 armours bought in the Armory (⚔️ BATTLE ARMOUR tile), each with a Boss Duel bonus. Stored in `PRO.arm`.
- **Sprite fighters** (`js/nxbosses.js`, `img/bosses/`): one animated boss per world and Aris (recoloured to brown skin, purple-black hair, blue eyes) in every armour, built from CraftPix free packs. Home-screen Aris is unchanged.

**Art licence:** boss and battle-Aris sprites come from CraftPix free assets (https://craftpix.net/file-licenses/): commercial use in games allowed, no attribution required; the raw files may not be resold or used to train AI. To rebuild or recolour the sheets, use the builders in the project's `assets_review` folder.
