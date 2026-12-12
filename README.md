# The Gloaming Hedge

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)
[![Python 3](https://img.shields.io/badge/Python-3-blue.svg)](main.ts)
[![API key not required](https://img.shields.io/badge/API%20key-not%20required-brightgreen.svg)](#play)

[![make.fun](https://make.fun/badge/best-maze-game-20261212-1200.svg)](https://make.fun/c/best-maze-game-20261212-1200)
[![rank](https://make.fun/badge/best-maze-game-20261212-1200/mrsaepudin40/best-maze-game-20261212-1200/rank.svg)](https://make.fun/c/best-maze-game-20261212-1200)
[![reward](https://make.fun/badge/best-maze-game-20261212-1200/mrsaepudin40/best-maze-game-20261212-1200/reward.svg)](https://make.fun/c/best-maze-game-20261212-1200)

A lantern maze in five gardens. Gather every firefly to unchain the
golden gate, then get out — the run is timed, every step is counted,
and your keeper's map inks in only where your lantern has been.

## Play

Open `game/index.html` in a desktop browser, or serve the folder:

```sh
python3 -m http.server --directory game 8080
# then visit http://localhost:8080
```

No build step, no network, no API key. Sound is synthesised live.

## Controls

- **WASD / arrow keys** — walk the hedge paths
- **Shift** — hurry (watch the stamina bar)
- **Mouse click** on a path — walk there; any key takes back control
- **Space** — chalk-mark the tile (own your dead ends)
- **F** — lantern flare: inks the map far around you, +5 seconds
- **H** — hint spark: gold dots toward the next firefly, +4 seconds
- **R** — restart the garden · **Esc** — all five gardens · **M** — sound

## The five gardens

| Garden | Hedge | Fireflies | Thorns | Par |
| --- | --- | --- | --- | --- |
| I · Kitchen Hedge | 9×7 | 2 | 0 | 1:15 · 90 steps |
| II · Orchard Walls | 12×9 | 3 | 5 | 2:00 · 150 steps |
| III · Moonlit Maze | 15×10 | 3 | 9 | 2:45 · 210 steps |
| IV · Thorn Conservatory | 18×12 | 4 | 15 | 3:50 · 300 steps |
| V · Gloaming Deep | 21×14 | 5 | 22 | 5:20 · 430 steps |

Thorn patches cost +3 seconds and a limping step. Beat par on both
time and steps for three stars.

## Layout

- `game/index.html` + `game/style.css` — the page and its masthead
- `game/src/config.js` — the five gardens, palette, and rules
- `game/src/maze.js` — maze growing, routes, planting treasures
- `game/src/render.js` — hedge, keeper, gate, filling map, HUD
- `game/src/screens.js` — title gardens and the victory panel
- `game/src/audio.js` — WebAudio footsteps, chimes, gate bell
- `game/src/particles.js` — firefly motes, chalk dust, gate burst
- `game/src/input.js` — keyboard, mouse, touch pad
- `game/src/main.js` — game state and the walking loop
- `main.ts` — hands `game/` + `screenshots/` in and writes the dossier
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
