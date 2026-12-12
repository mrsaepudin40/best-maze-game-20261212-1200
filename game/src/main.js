// The Gloaming Hedge — game state and the walking loop.
// Gather every firefly, unchain the golden gate, and get out:
// the run is timed, every step is counted, and the keeper's map
// inks in only where the lantern has actually been.

import { GARDENS, RULES, VIEW } from "./config.js";
import { findRoute, isPath, key, plantGarden } from "./maze.js";
import { GardenAudio } from "./audio.js";
import { ParticleField } from "./particles.js";
import { KeeperInput, buttonAt } from "./input.js";
import {
  BOARD, boardGeometry, drawBackdrop, drawMazeBoard,
  drawSidePanel, drawToast,
} from "./render.js";
import { drawTitleScreen, drawVictoryPanel, starRating } from "./screens.js";

const canvas = document.getElementById("game-canvas");
const ctx = canvas.getContext("2d");
const input = new KeeperInput(canvas);
const audio = new GardenAudio();

const state = {
  screen: "title",           // title | playing | victory
  level: 1,
  planted: null,
  player: { x: 1.5, y: 1.5, facing: { x: 1, y: 0 }, moving: false },
  elapsed: 0,
  steps: 0,
  stamina: RULES.staminaMax,
  explored: new Set(),
  exploredPct: 0,
  chalk: [],
  route: null,
  hintRoute: null,
  hintUntil: 0,
  flareUntil: 0,
  slowUntil: 0,
  gateOpen: false,
  gateSeen: false,
  firefliesLeft: 0,
  toast: "",
  toastUntil: 0,
  buttons: [],
  hoverButton: null,
  particles: new ParticleField(),
  best: loadBest(),
  lastTile: { x: 1, y: 1 },
  bumpCooldown: 0,
  thornCooldown: 0,
  frozenTime: null,
};

function loadBest() {
  try {
    return JSON.parse(window.localStorage.getItem("gloaming-hedge-best") || "[]");
  } catch {
    return [];
  }
}

function saveBest() {
  try {
    window.localStorage.setItem("gloaming-hedge-best", JSON.stringify(state.best));
  } catch {
    // A keeper without storage still keeps the garden.
  }
}

export function startGarden(level) {
  const garden = GARDENS[level];
  state.level = level;
  state.planted = plantGarden(garden);
  state.player = {
    x: state.planted.start.x + 0.5,
    y: state.planted.start.y + 0.5,
    facing: { x: 1, y: 0 },
    moving: false,
  };
  state.elapsed = 0;
  state.steps = 0;
  state.stamina = RULES.staminaMax;
  state.explored = new Set();
  state.chalk = [];
  state.route = null;
  state.hintRoute = null;
  state.hintUntil = 0;
  state.flareUntil = 0;
  state.slowUntil = 0;
  state.gateOpen = false;
  state.gateSeen = false;
  state.firefliesLeft = state.planted.fireflies.length;
  state.lastTile = { ...state.planted.start };
  state.screen = "playing";
  revealAround(state.planted.start.x, state.planted.start.y, RULES.mapRevealRadius);
  toast(garden.name + " — find " + state.firefliesLeft + " fireflies");
}

function toast(text, seconds = 3.2) {
  state.toast = text;
  state.toastUntil = nowSeconds() + seconds;
}

function nowSeconds() {
  return state.frozenTime !== null ? state.frozenTime : performance.now() / 1000;
}

// Ink the map: every tile within the lantern's reach is drawn in.
function revealAround(cx, cy, radius) {
  const { maze, gate } = state.planted;
  for (let y = cy - radius; y <= cy + radius; y++) {
    for (let x = cx - radius; x <= cx + radius; x++) {
      if (x < 0 || y < 0 || x >= maze.width || y >= maze.height) continue;
      if (Math.abs(x - cx) + Math.abs(y - cy) <= radius + 1) {
        state.explored.add(key(x, y));
      }
    }
  }
  if (state.explored.has(key(gate.x, gate.y))) state.gateSeen = true;
  state.exploredPct = Math.round(
    (state.explored.size / (maze.width * maze.height)) * 100);
}

function collides(x, y) {
  const r = 0.3;
  const { maze } = state.planted;
  const corners = [
    [x - r, y - r], [x + r, y - r], [x - r, y + r], [x + r, y + r],
  ];
  return corners.some(([cx, cy]) => !isPath(maze, Math.floor(cx), Math.floor(cy)));
}

function tryMove(dx, dy, dt, speed) {
  const player = state.player;
  let moved = false;
  const nx = player.x + dx * speed * dt;
  if (!collides(nx, player.y)) {
    moved = moved || Math.abs(nx - player.x) > 0.0001;
    player.x = nx;
  }
  const ny = player.y + dy * speed * dt;
  if (!collides(player.x, ny)) {
    moved = moved || Math.abs(ny - player.y) > 0.0001;
    player.y = ny;
  }
  if ((dx || dy) && !moved && state.bumpCooldown <= 0) {
    audio.hedgeBump();
    state.bumpCooldown = 0.45;
  }
  return moved;
}

function onEnterTile(tile, time) {
  state.steps += 1;
  audio.footstep();
  revealAround(tile.x, tile.y, RULES.mapRevealRadius);
  const { fireflies, gate, thorns } = state.planted;
  for (const fly of fireflies) {
    if (!fly.taken && fly.x === tile.x && fly.y === tile.y) {
      fly.taken = true;
      state.firefliesLeft -= 1;
      audio.fireflyChime(GARDENS[state.level].fireflies - state.firefliesLeft);
      state.particles.fireflyBurst(tile.x + 0.5, tile.y + 0.5);
      if (state.firefliesLeft === 0) {
        state.gateOpen = true;
        state.gateSeen = true;
        toast("Every firefly gathered — the golden gate is OPEN!");
      } else {
        toast("Firefly gathered! " + state.firefliesLeft + " to go.");
      }
    }
  }
  if (thorns.some((t) => t.x === tile.x && t.y === tile.y) && time > state.thornCooldown) {
    state.thornCooldown = time + 1.6;
    state.elapsed += RULES.thornPenaltySeconds;
    state.slowUntil = time + RULES.thornSlowSeconds;
    audio.thornSting();
    state.particles.thornPetals(tile.x + 0.5, tile.y + 0.5);
    toast("Thorns! +" + RULES.thornPenaltySeconds + " seconds, and a limping step.");
  }
  if (tile.x === gate.x && tile.y === gate.y) {
    if (state.gateOpen) {
      finishGarden(time);
    } else {
      audio.gateLocked();
      toast("Chained shut — " + state.firefliesLeft + " firefly" +
        (state.firefliesLeft === 1 ? "" : "ies") + " still out there.");
    }
  }
}

function finishGarden(time) {
  state.screen = "victory";
  state.toast = "";
  state.toastUntil = 0;
  state.route = null;
  audio.gateBell();
  const gate = state.planted.gate;
  state.particles.gateBurst(gate.x + 0.5, gate.y + 0.5);
  const garden = GARDENS[state.level];
  const stars = starRating(garden, state.elapsed, state.steps);
  const previous = state.best[state.level];
  if (!previous || state.elapsed < previous.seconds) {
    state.best[state.level] = { seconds: Math.round(state.elapsed), steps: state.steps, stars };
    saveBest();
  }
  void time;
}

// Tools that change the route — each with a price on the clock.
export function useHintSpark(time) {
  const from = { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
  const targets = state.gateOpen
    ? [state.planted.gate]
    : state.planted.fireflies.filter((f) => !f.taken);
  let bestRoute = null;
  for (const target of targets) {
    const route = findRoute(state.planted.maze, from, target);
    if (route && (!bestRoute || route.length < bestRoute.length)) bestRoute = route;
  }
  if (!bestRoute) return;
  state.elapsed += RULES.hintPenaltySeconds;
  state.hintRoute = bestRoute.slice(0, 14);
  state.hintUntil = time + 4.5;
  audio.hintSpark();
  toast("A spark shows the way (+" + RULES.hintPenaltySeconds + "s). Follow the gold dots.");
}

export function useLanternFlare(time) {
  const tile = { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
  state.elapsed += RULES.flarePenaltySeconds;
  state.flareUntil = time + 2.2;
  revealAround(tile.x, tile.y, RULES.flareRadius);
  audio.lanternFlare();
  state.particles.spawn(state.player.x, state.player.y, {
    count: 34, color: "#ffdf8e", speed: 3.4, life: 0.9, size: 3,
  });
  toast("Flare! The map inks far around you (+" + RULES.flarePenaltySeconds + "s).");
}

export function dropChalkMark() {
  const tile = { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
  const existing = state.chalk.findIndex((m) => m.x === tile.x && m.y === tile.y);
  if (existing >= 0) {
    state.chalk.splice(existing, 1);
    toast("Chalk rubbed out.");
  } else {
    state.chalk.push(tile);
    audio.chalkMark();
    state.particles.chalkDust(tile.x + 0.5, tile.y + 0.5);
    toast("Chalked. That dead end is yours now.");
  }
}

function handleButton(id, time) {
  audio.wake();
  if (id.startsWith("garden-")) {
    startGarden(Number(id.slice("garden-".length)));
  } else if (id === "next-garden") {
    startGarden(Math.min(state.level + 1, GARDENS.length - 1));
  } else if (id === "menu") {
    state.screen = "title";
  } else if (id === "hint") useHintSpark(time);
  else if (id === "flare") useLanternFlare(time);
  else if (id === "chalk") dropChalkMark();
  else if (id === "restart") startGarden(state.level);
}

function handleBoardClick(click) {
  const geo = boardGeometry(state.planted.maze);
  if (click.x < geo.x || click.y < geo.y ||
      click.x > geo.x + geo.w || click.y > geo.y + geo.h) return;
  const tile = {
    x: Math.floor((click.x - geo.x) / geo.tile),
    y: Math.floor((click.y - geo.y) / geo.tile),
  };
  const from = { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
  const route = findRoute(state.planted.maze, from, tile);
  if (route && route.length) {
    state.route = route;
    toast("Walking there — any key takes back control.");
  } else if (route) {
    state.route = null;
  } else {
    toast("No path through the hedge to there.");
  }
}

function updatePlaying(dt, time) {
  state.elapsed += dt;
  state.bumpCooldown = Math.max(0, state.bumpCooldown - dt);
  const walk = input.walkVector();
  let dx = walk.x;
  let dy = walk.y;
  if (dx || dy) {
    state.route = null;
  } else if (state.route && state.route.length) {
    const target = state.route[0];
    const tx = target.x + 0.5 - state.player.x;
    const ty = target.y + 0.5 - state.player.y;
    const dist = Math.hypot(tx, ty);
    if (dist < 0.08) {
      state.route.shift();
    } else {
      dx = tx / dist;
      dy = ty / dist;
    }
  }
  const hurrying = input.hurrying() && state.stamina > 1 && (dx || dy);
  if (hurrying) {
    state.stamina = Math.max(0, state.stamina - RULES.staminaDrain * dt);
  } else {
    state.stamina = Math.min(RULES.staminaMax, state.stamina + RULES.staminaRegen * dt);
  }
  let speed = hurrying ? RULES.hurrySpeed : RULES.walkSpeed;
  if (time < state.slowUntil) speed *= 0.45;
  state.player.moving = false;
  if (dx || dy) {
    if (Math.abs(dx) > Math.abs(dy)) state.player.facing = { x: Math.sign(dx), y: 0 };
    else state.player.facing = { x: 0, y: Math.sign(dy) };
    state.player.moving = tryMove(dx, dy, dt, speed);
    if (!state.player.moving && state.route) state.route = null;
  }
  const tile = { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
  if (tile.x !== state.lastTile.x || tile.y !== state.lastTile.y) {
    state.lastTile = tile;
    onEnterTile(tile, time);
  }
  state.particles.lanternMotes(state.player.x, state.player.y, dt);
}

function handleKeys(time) {
  if (input.takePress("m")) {
    toast(audio.toggleMute() ? "Sound off." : "Sound on.");
  }
  if (state.screen === "playing") {
    if (input.takePress("h")) useHintSpark(time);
    if (input.takePress("f")) useLanternFlare(time);
    if (input.takePress(" ")) dropChalkMark();
    if (input.takePress("r")) startGarden(state.level);
    if (input.takePress("escape")) state.screen = "title";
  } else if (state.screen === "title") {
    for (let i = 0; i < GARDENS.length; i++) {
      if (input.takePress(String(i + 1))) startGarden(i);
    }
  } else if (state.screen === "victory") {
    if (input.takePress("enter") && state.level < GARDENS.length - 1) {
      startGarden(state.level + 1);
    }
    if (input.takePress("escape")) state.screen = "title";
  }
  input.clearPresses();
}

function draw(time) {
  drawBackdrop(ctx, time);
  if (state.screen === "title") {
    drawTitleScreen(ctx, state, time);
    return;
  }
  drawMazeBoard(ctx, state, time);
  drawSidePanel(ctx, state, time);
  drawToast(ctx, state, time);
  if (state.screen === "victory") drawVictoryPanel(ctx, state, time);
}

let lastFrame = performance.now();
function frame() {
  const nowMs = performance.now();
  const dt = Math.min(0.05, (nowMs - lastFrame) / 1000);
  lastFrame = nowMs;
  const time = nowSeconds();
  const hovered = buttonAt(state.buttons, input.mouse);
  state.hoverButton = hovered ? hovered.id : null;
  const click = input.takeClick();
  if (click) {
    audio.wake();
    const button = buttonAt(state.buttons, click);
    if (button) handleButton(button.id, time);
    else if (state.screen === "playing") handleBoardClick(click);
  }
  handleKeys(time);
  if (state.screen === "playing" && state.frozenTime === null) {
    updatePlaying(dt, time);
  }
  state.particles.update(state.frozenTime === null ? dt : 0);
  draw(time);
  requestAnimationFrame(frame);
}

// Screenshot staging (?shot=cover|title|deep|victory): real game
// states, walked to honestly along real routes, then held still.
function stageShot(name) {
  state.frozenTime = 42.5;
  if (name === "title") {
    state.screen = "title";
    state.best = [{ seconds: 64, steps: 82, stars: 3 }, { seconds: 118, steps: 141, stars: 2 }];
    return;
  }
  if (name === "cover") {
    startGarden(1);
    walkRouteTo(state.planted.fireflies[0], 1);
    walkRouteTo(state.planted.fireflies[1], 0.55);
    state.elapsed = 47;
    state.stamina = 72;
    state.chalk.push({ ...state.lastTile });
    toast("Firefly gathered! 2 to go.", 99);
    return;
  }
  if (name === "deep") {
    startGarden(3);
    walkRouteTo(state.planted.fireflies[0], 1);
    walkRouteTo(state.planted.fireflies[1], 1);
    walkRouteTo(state.planted.fireflies[2], 0.5);
    state.elapsed = 138;
    state.steps = 264;
    state.stamina = 44;
    const from = { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
    const route = findRoute(state.planted.maze, from, state.planted.fireflies[2]);
    state.hintRoute = route ? route.slice(0, 14) : null;
    state.hintUntil = state.frozenTime + 99;
    state.flareUntil = state.frozenTime + 99;
    toast("A spark shows the way (+4s). Follow the gold dots.", 99);
    return;
  }
  if (name === "victory") {
    startGarden(1);
    for (const fly of state.planted.fireflies) walkRouteTo(fly, 1);
    walkRouteTo(state.planted.gate, 1);
    state.elapsed = 104;
    state.steps = 138;
    state.toast = "";
    state.toastUntil = 0;
    state.screen = "victory";
    state.particles.gateBurst(state.planted.gate.x + 0.5, state.planted.gate.y + 0.5);
    return;
  }
  startGarden(1);
}

// Walk a fraction of the real route, inking the map as a keeper
// would, gathering any firefly stepped on.
function walkRouteTo(target, fraction) {
  const from = { x: Math.floor(state.player.x), y: Math.floor(state.player.y) };
  const route = findRoute(state.planted.maze, from, target);
  if (!route) return;
  const count = Math.max(1, Math.floor(route.length * fraction));
  for (let i = 0; i < count; i++) {
    const tile = route[i];
    state.player.x = tile.x + 0.5;
    state.player.y = tile.y + 0.5;
    state.lastTile = tile;
    state.steps += 1;
    revealAround(tile.x, tile.y, RULES.mapRevealRadius);
    for (const fly of state.planted.fireflies) {
      if (!fly.taken && fly.x === tile.x && fly.y === tile.y) {
        fly.taken = true;
        state.firefliesLeft -= 1;
      }
    }
  }
  const next = route[count];
  if (next) {
    state.player.facing = {
      x: Math.sign(next.x - state.lastTile.x),
      y: Math.sign(next.y - state.lastTile.y),
    };
    if (!state.player.facing.x && !state.player.facing.y) {
      state.player.facing = { x: 1, y: 0 };
    }
  }
  state.gateOpen = state.firefliesLeft === 0;
  if (state.gateOpen) state.gateSeen = true;
}

const shot = new URLSearchParams(window.location.search).get("shot");
if (shot) {
  stageShot(shot);
} else {
  startGarden(1);
  state.screen = "title";
}
void BOARD;
void VIEW;
requestAnimationFrame(frame);
