// Maze growing and route-finding. A maze is a tile grid:
// 1 is hedge, 0 is path. Cells live on odd coordinates.

import { mulberry32, shuffle } from "./random.js";

export const HEDGE = 1;
export const PATH = 0;
export const DIRS = [
  { x: 1, y: 0, name: "east" },
  { x: -1, y: 0, name: "west" },
  { x: 0, y: 1, name: "south" },
  { x: 0, y: -1, name: "north" },
];

export function key(x, y) {
  return x + "," + y;
}

// Recursive-backtracker maze with a few loops knocked through, so a
// wrong turn can still be recovered without full backtracking.
export function growMaze(garden) {
  const rng = mulberry32(garden.seed);
  const width = garden.cols * 2 + 1;
  const height = garden.rows * 2 + 1;
  const tiles = new Array(width * height).fill(HEDGE);
  const at = (x, y) => y * width + x;
  const stack = [{ x: 1, y: 1 }];
  tiles[at(1, 1)] = PATH;
  const seen = new Set([key(1, 1)]);
  while (stack.length) {
    const cell = stack[stack.length - 1];
    const options = DIRS
      .map((d) => ({ x: cell.x + d.x * 2, y: cell.y + d.y * 2, d }))
      .filter((n) => n.x > 0 && n.y > 0 && n.x < width - 1 && n.y < height - 1)
      .filter((n) => !seen.has(key(n.x, n.y)));
    if (!options.length) {
      stack.pop();
      continue;
    }
    const next = options[Math.floor(rng() * options.length)];
    tiles[at(cell.x + next.d.x, cell.y + next.d.y)] = PATH;
    tiles[at(next.x, next.y)] = PATH;
    seen.add(key(next.x, next.y));
    stack.push({ x: next.x, y: next.y });
  }
  // Knock loops: roughly one extra opening per nine cells.
  const loops = Math.floor((garden.cols * garden.rows) / 9);
  for (let i = 0; i < loops; i++) {
    const x = 1 + Math.floor(rng() * (width - 2));
    const y = 1 + Math.floor(rng() * (height - 2));
    const horizontal = tiles[at(x - 1, y)] === PATH && tiles[at(x + 1, y)] === PATH;
    const vertical = tiles[at(x, y - 1)] === PATH && tiles[at(x, y + 1)] === PATH;
    if (tiles[at(x, y)] === HEDGE && (horizontal !== vertical)) {
      tiles[at(x, y)] = PATH;
    }
  }
  return { tiles, width, height, rng };
}

export function isPath(maze, x, y) {
  if (x < 0 || y < 0 || x >= maze.width || y >= maze.height) return false;
  return maze.tiles[y * maze.width + x] === PATH;
}

// Breadth-first distances from a tile; -1 where the hedge blocks.
export function distanceMap(maze, from) {
  const dist = new Int32Array(maze.width * maze.height).fill(-1);
  const queue = [from];
  dist[from.y * maze.width + from.x] = 0;
  for (let head = 0; head < queue.length; head++) {
    const cell = queue[head];
    const d = dist[cell.y * maze.width + cell.x];
    for (const dir of DIRS) {
      const nx = cell.x + dir.x;
      const ny = cell.y + dir.y;
      if (!isPath(maze, nx, ny)) continue;
      if (dist[ny * maze.width + nx] !== -1) continue;
      dist[ny * maze.width + nx] = d + 1;
      queue.push({ x: nx, y: ny });
    }
  }
  return dist;
}

// The shortest walking route between two tiles, start excluded.
export function findRoute(maze, from, to) {
  if (!isPath(maze, to.x, to.y)) return null;
  const dist = distanceMap(maze, to);
  let here = { x: from.x, y: from.y };
  if (dist[here.y * maze.width + here.x] < 0) return null;
  const route = [];
  while (here.x !== to.x || here.y !== to.y) {
    const d = dist[here.y * maze.width + here.x];
    const step = DIRS
      .map((dir) => ({ x: here.x + dir.x, y: here.y + dir.y }))
      .find((n) => isPath(maze, n.x, n.y) && dist[n.y * maze.width + n.x] === d - 1);
    if (!step) return null;
    route.push(step);
    here = step;
  }
  return route;
}

export function farthestTile(maze, from) {
  const dist = distanceMap(maze, from);
  let best = from;
  let bestD = -1;
  for (let y = 1; y < maze.height; y += 2) {
    for (let x = 1; x < maze.width; x += 2) {
      const d = dist[y * maze.width + x];
      if (d > bestD) {
        bestD = d;
        best = { x, y };
      }
    }
  }
  return { tile: best, distance: bestD };
}

// Scatter the garden's treasures: the gate at the far end of the
// longest walk, fireflies in far dead ends, thorns on busy paths.
export function plantGarden(garden) {
  const maze = growMaze(garden);
  const start = { x: 1, y: 1 };
  const gate = farthestTile(maze, start).tile;
  const fromStart = distanceMap(maze, start);
  const cells = [];
  for (let y = 1; y < maze.height; y += 2) {
    for (let x = 1; x < maze.width; x += 2) {
      cells.push({ x, y, d: fromStart[y * maze.width + x] });
    }
  }
  const deadEnds = cells.filter((c) =>
    DIRS.filter((dir) => isPath(maze, c.x + dir.x, c.y + dir.y)).length === 1);
  const rng = maze.rng;
  const fireflyPool = shuffle(rng, deadEnds.filter(
    (c) => c.d > 6 && !(c.x === gate.x && c.y === gate.y)));
  const fireflies = [];
  for (const spot of fireflyPool) {
    if (fireflies.length >= garden.fireflies) break;
    const spaced = fireflies.every(
      (f) => Math.abs(f.x - spot.x) + Math.abs(f.y - spot.y) >= 6);
    if (spaced) fireflies.push({ x: spot.x, y: spot.y, taken: false });
  }
  for (const spot of shuffle(rng, cells)) {
    if (fireflies.length >= garden.fireflies) break;
    if (spot.d > 8 && !fireflies.some((f) => f.x === spot.x && f.y === spot.y)) {
      fireflies.push({ x: spot.x, y: spot.y, taken: false });
    }
  }
  const busy = shuffle(rng, cells.filter((c) =>
    c.d > 5 &&
    !(c.x === gate.x && c.y === gate.y) &&
    !fireflies.some((f) => f.x === c.x && f.y === c.y)));
  const thorns = busy.slice(0, garden.thorns).map((c) => ({ x: c.x, y: c.y }));
  const ideal = findRoute(maze, start, gate);
  return {
    maze, start, gate, fireflies, thorns,
    idealSteps: ideal ? ideal.length : 0,
  };
}
