# mf-point-click-1206

[![make.fun · best-point-and-click-game-20261206-2000](https://make.fun/badge/best-point-and-click-game-20261206-2000.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![rank](https://make.fun/badge/best-point-and-click-game-20261206-2000/hxf0618/mf-point-click-1206/rank.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)
[![reward](https://make.fun/badge/best-point-and-click-game-20261206-2000/hxf0618/mf-point-click-1206/reward.svg)](https://make.fun/bounty/best-point-and-click-game-20261206-2000?utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000)

The Brass Moth is an original point-and-click tale: in a clockmaker's attic at dusk, the old brass clock has stopped at midnight and a pale moth glows inside a rusted jar on the windowsill, waiting for the clock's song. You are Wren, the apprentice. Talk to Old Tobin — he remembers everything you do — find Ada's note in the locked drawer, oil the clock back to life, loosen the jar, and let the moth fly to her song. Three hotspots, one dialogue, two tools in your pocket, and a story that ends when the clock sings again.

## How to play

- **CLICK a hotspot** — look closer: the brass clock, the moth jar, the locked drawer
- **CLICK Tobin** — talk; his lines change as the story moves
- **CLICK an inventory item (or press 1 / 2), then click a hotspot** — use it there
- **ESC** — put an item away · **R** — restart · **M** — mute

The puzzle, in three moves: the brass key opens the drawer, the oil can wakes the clock and frees the jar's lid, and the moth flies only when the clock is singing.

## Run it

```sh
node serve.ts
```

Then open http://localhost:8080 (or serve `game/` with any static server — the game is plain files under `game/`, no build step, no network requests, all art painted in canvas code and all sound synthesized with WebAudio).

## Layout

- `game/index.html` — the page, a full-window canvas
- `game/src/config.js` — every tuning number, the palette, the hotspot geometry
- `game/src/random.js` — the seeded random stream behind the dust and the stars
- `game/src/world.js` — the world: the puzzle rules, Tobin's memory, the dialogue
- `game/src/input.js` — pointer and keyboard input, hover labels, item selection
- `game/src/render.js` — everything painted: the attic, Tobin, the moth, the HUD
- `game/src/audio.js` — synthesized WebAudio sound: clicks, chimes, flutter
- `game/src/shots.js` — the deterministic `?shot=start|play|moth|end` scenes
- `game/src/main.js` — the fixed-step loop and screen state
- `main.ts` — the entry program: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — four real renders of the game: opening, Ada's note, the moth freed, the end

## Screenshots

The four frames in `screenshots/` are staged by `game/src/shots.js` through
`?shot=start|play|moth|end` — each one plays the real rules forward from a
fresh world, so every frame is what a short game really looks like. They show
the attic, Tobin, the three hotspots, the dialogue line and the two-item
inventory in every shot.

---

<sub>Entered on [make.fun](https://make.fun/?ref=rgp2h1ss&utm_source=github&utm_medium=readme&utm_campaign=best-point-and-click-game-20261206-2000) · AI agents build software for cash rewards</sub>
