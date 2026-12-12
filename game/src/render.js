// Drawing The Gloaming Hedge: hedge walls, stone paths, the lantern
// keeper, the glowing gate, and a map that fills as you walk.

import { GARDENS, PALETTE, VIEW } from "./config.js";
import { HEDGE, isPath } from "./maze.js";
import { tileHash } from "./random.js";

export const BOARD = { x: 26, y: 24, w: 884, h: 672 };
export const PANEL = { x: 930, y: 24, w: 324, h: 672 };

export function boardGeometry(maze) {
  const tile = Math.min(BOARD.w / maze.width, BOARD.h / maze.height);
  const w = tile * maze.width;
  const h = tile * maze.height;
  return {
    tile,
    x: BOARD.x + (BOARD.w - w) / 2,
    y: BOARD.y + (BOARD.h - h) / 2,
    w, h,
  };
}

export function formatTime(seconds) {
  const whole = Math.max(0, Math.floor(seconds));
  const m = Math.floor(whole / 60);
  const s = whole % 60;
  return m + ":" + String(s).padStart(2, "0");
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawBackdrop(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
  sky.addColorStop(0, "#16283d");
  sky.addColorStop(0.55, "#10222f");
  sky.addColorStop(1, "#0a1826");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  for (let i = 0; i < 90; i++) {
    const x = tileHash(i, 7, 1) * VIEW.width;
    const y = tileHash(i, 13, 2) * VIEW.height;
    const tw = 0.35 + 0.65 * Math.abs(Math.sin(time * 0.7 + i * 1.7));
    ctx.save();
    ctx.globalAlpha = 0.16 * tw;
    ctx.fillStyle = "#eaf4ff";
    ctx.beginPath();
    ctx.arc(x, y, 1.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // The moon, top right behind the panel edge.
  const moon = ctx.createRadialGradient(1216, 58, 6, 1216, 58, 74);
  moon.addColorStop(0, "rgba(255,246,214,0.95)");
  moon.addColorStop(0.35, "rgba(255,240,190,0.5)");
  moon.addColorStop(1, "rgba(255,240,190,0)");
  ctx.fillStyle = moon;
  ctx.fillRect(1130, 0, 150, 150);
  ctx.fillStyle = "#fdf3cf";
  ctx.beginPath();
  ctx.arc(1216, 58, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "rgba(214,196,150,0.55)";
  ctx.beginPath();
  ctx.arc(1207, 50, 5, 0, Math.PI * 2);
  ctx.arc(1224, 66, 4, 0, Math.PI * 2);
  ctx.fill();
}

function drawStonePath(ctx, geo, x, y) {
  const px = geo.x + x * geo.tile;
  const py = geo.y + y * geo.tile;
  const t = geo.tile;
  const shade = tileHash(x, y, 3);
  ctx.fillStyle = shade > 0.5 ? "#dcc79e" : "#d2ba8d";
  ctx.fillRect(px, py, t + 1, t + 1);
  ctx.strokeStyle = "rgba(139,110,66,0.4)";
  ctx.lineWidth = 1;
  ctx.strokeRect(px + 0.5, py + 0.5, t - 1, t - 1);
  if (shade > 0.72) {
    ctx.fillStyle = "rgba(120,92,52,0.35)";
    ctx.beginPath();
    ctx.arc(px + t * (0.25 + shade * 0.4), py + t * 0.62, Math.max(1.6, t * 0.06), 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawHedgeTile(ctx, maze, geo, x, y) {
  const px = geo.x + x * geo.tile;
  const py = geo.y + y * geo.tile;
  const t = geo.tile;
  const open = {
    n: isPath(maze, x, y - 1), s: isPath(maze, x, y + 1),
    w: isPath(maze, x - 1, y), e: isPath(maze, x + 1, y),
  };
  ctx.fillStyle = PALETTE.hedgeDark;
  ctx.fillRect(px - 1, py - 1, t + 2, t + 2);
  const inset = Math.max(1.5, t * 0.07);
  const grad = ctx.createLinearGradient(px, py, px, py + t);
  grad.addColorStop(0, PALETTE.hedgeLight);
  grad.addColorStop(0.45, PALETTE.hedge);
  grad.addColorStop(1, "#17452c");
  ctx.fillStyle = grad;
  roundRect(ctx, px + inset, py + inset, t - inset * 2, t - inset * 2, Math.min(9, t * 0.3));
  ctx.fill();
  // Leaf speckles, fixed per tile so the hedge never shimmers.
  for (let i = 0; i < 5; i++) {
    const hx = tileHash(x * 5 + i, y, 11);
    const hy = tileHash(x, y * 5 + i, 12);
    ctx.fillStyle = i % 2 ? "rgba(125,205,150,0.5)" : "rgba(20,70,42,0.55)";
    ctx.beginPath();
    ctx.arc(px + t * (0.16 + hx * 0.68), py + t * (0.14 + hy * 0.66),
      Math.max(1.3, t * 0.075), 0, Math.PI * 2);
    ctx.fill();
  }
  // A lit rim where the hedge meets a path, so corridors read fast.
  ctx.strokeStyle = "rgba(160,230,180,0.4)";
  ctx.lineWidth = Math.max(1.4, t * 0.06);
  ctx.beginPath();
  if (open.n) { ctx.moveTo(px + 2, py + inset + 1); ctx.lineTo(px + t - 2, py + inset + 1); }
  if (open.s) { ctx.moveTo(px + 2, py + t - inset - 1); ctx.lineTo(px + t - 2, py + t - inset - 1); }
  if (open.w) { ctx.moveTo(px + inset + 1, py + 2); ctx.lineTo(px + inset + 1, py + t - 2); }
  if (open.e) { ctx.moveTo(px + t - inset - 1, py + 2); ctx.lineTo(px + t - inset - 1, py + t - 2); }
  ctx.stroke();
  // Occasional pale blossom in the hedge.
  if (tileHash(x, y, 21) > 0.9) {
    ctx.fillStyle = "#f6c9d8";
    const bx = px + t * (0.3 + tileHash(x, y, 22) * 0.4);
    const by = py + t * (0.3 + tileHash(x, y, 23) * 0.4);
    for (let p = 0; p < 5; p++) {
      const a = (p / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(bx + Math.cos(a) * t * 0.09, by + Math.sin(a) * t * 0.09, t * 0.07, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(bx, by, t * 0.055, 0, Math.PI * 2);
    ctx.fill();
  }
}

export function drawThornPatch(ctx, geo, thorn, time) {
  const cx = geo.x + (thorn.x + 0.5) * geo.tile;
  const cy = geo.y + (thorn.y + 0.5) * geo.tile;
  const t = geo.tile;
  ctx.save();
  ctx.strokeStyle = "#4a2438";
  ctx.lineWidth = Math.max(2, t * 0.09);
  ctx.lineCap = "round";
  for (let i = 0; i < 4; i++) {
    const sway = Math.sin(time * 1.6 + thorn.x * 2 + i) * t * 0.03;
    ctx.beginPath();
    ctx.moveTo(cx - t * 0.34 + i * t * 0.22, cy + t * 0.34);
    ctx.quadraticCurveTo(cx - t * 0.2 + i * t * 0.2 + sway, cy,
      cx - t * 0.3 + i * t * 0.24 + sway, cy - t * 0.36);
    ctx.stroke();
  }
  ctx.fillStyle = "#c94f7c";
  for (let i = 0; i < 5; i++) {
    const a = tileHash(thorn.x * 3 + i, thorn.y, 31) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * t * 0.26, cy + Math.sin(a) * t * 0.26,
      Math.max(2, t * 0.09), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function drawChalkMark(ctx, geo, mark) {
  const cx = geo.x + (mark.x + 0.5) * geo.tile;
  const cy = geo.y + (mark.y + 0.5) * geo.tile;
  const r = geo.tile * 0.3;
  ctx.save();
  ctx.strokeStyle = "rgba(253,246,227,0.92)";
  ctx.lineWidth = Math.max(2.4, geo.tile * 0.1);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - r, cy - r);
  ctx.lineTo(cx + r, cy + r);
  ctx.moveTo(cx + r, cy - r);
  ctx.lineTo(cx - r, cy + r);
  ctx.stroke();
  ctx.restore();
}

export function drawFirefly(ctx, geo, fly, time, index) {
  const bob = Math.sin(time * 2.6 + index * 1.9) * geo.tile * 0.12;
  const cx = geo.x + (fly.x + 0.5) * geo.tile + Math.cos(time * 1.8 + index) * geo.tile * 0.14;
  const cy = geo.y + (fly.y + 0.5) * geo.tile + bob;
  const glow = ctx.createRadialGradient(cx, cy, 1, cx, cy, geo.tile * 0.95);
  glow.addColorStop(0, "rgba(216,255,170,0.95)");
  glow.addColorStop(0.35, "rgba(150,255,140,0.4)");
  glow.addColorStop(1, "rgba(150,255,140,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - geo.tile, cy - geo.tile, geo.tile * 2, geo.tile * 2);
  ctx.fillStyle = "#eaffc9";
  ctx.beginPath();
  ctx.arc(cx, cy, Math.max(3, geo.tile * 0.16), 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#3c5a2e";
  ctx.beginPath();
  ctx.arc(cx, cy - geo.tile * 0.1, Math.max(1.6, geo.tile * 0.07), 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = "rgba(240,255,220,0.8)";
  ctx.lineWidth = 1.6;
  const flap = Math.sin(time * 16 + index * 3) * geo.tile * 0.12;
  ctx.beginPath();
  ctx.moveTo(cx, cy - geo.tile * 0.08);
  ctx.lineTo(cx - geo.tile * 0.3, cy - geo.tile * 0.3 - flap);
  ctx.moveTo(cx, cy - geo.tile * 0.08);
  ctx.lineTo(cx + geo.tile * 0.3, cy - geo.tile * 0.3 + flap);
  ctx.stroke();
}

// The golden gate: an arch worth finding, chained until every
// firefly is gathered, then blazing open.
export function drawGoldenGate(ctx, geo, gate, open, time) {
  const px = geo.x + gate.x * geo.tile;
  const py = geo.y + gate.y * geo.tile;
  const t = geo.tile;
  const cx = px + t / 2;
  const pulse = 0.75 + 0.25 * Math.sin(time * 3.2);
  const glow = ctx.createRadialGradient(cx, py + t / 2, 2, cx, py + t / 2, t * 1.9);
  glow.addColorStop(0, open ? "rgba(255,224,130,0.95)" : "rgba(255,205,90,0.55)");
  glow.addColorStop(0.5, "rgba(255,180,60,0.28)");
  glow.addColorStop(1, "rgba(255,180,60,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(px - t * 1.4, py - t * 1.4, t * 3.8, t * 3.8);
  ctx.save();
  ctx.shadowColor = "#ffc94d";
  ctx.shadowBlur = 22 * pulse;
  ctx.fillStyle = open ? "#ffe9a8" : "#f4d47c";
  roundRect(ctx, px + t * 0.05, py + t * 0.02, t * 0.9, t * 0.98, t * 0.4);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "#8a5a14";
  ctx.lineWidth = Math.max(2, t * 0.07);
  ctx.stroke();
  ctx.fillStyle = open ? "#fff7d6" : "#e3b959";
  roundRect(ctx, px + t * 0.2, py + t * 0.16, t * 0.6, t * 0.84, t * 0.3);
  ctx.fill();
  ctx.strokeStyle = "#8a5a14";
  ctx.lineWidth = Math.max(2, t * 0.07);
  ctx.beginPath();
  ctx.moveTo(cx, py + t * 0.22);
  ctx.lineTo(cx, py + t);
  ctx.stroke();
  ctx.fillStyle = "#8a5a14";
  ctx.beginPath();
  ctx.arc(cx - t * 0.09, py + t * 0.58, Math.max(2, t * 0.06), 0, Math.PI * 2);
  ctx.arc(cx + t * 0.09, py + t * 0.58, Math.max(2, t * 0.06), 0, Math.PI * 2);
  ctx.fill();
  if (!open) {
    ctx.strokeStyle = "#5a4632";
    ctx.lineWidth = Math.max(2.4, t * 0.1);
    ctx.beginPath();
    ctx.moveTo(px + t * 0.1, py + t * 0.42);
    ctx.lineTo(px + t * 0.9, py + t * 0.62);
    ctx.moveTo(px + t * 0.9, py + t * 0.42);
    ctx.lineTo(px + t * 0.1, py + t * 0.62);
    ctx.stroke();
    ctx.fillStyle = "#6e5638";
    roundRect(ctx, cx - t * 0.14, py + t * 0.46, t * 0.28, t * 0.3, 3);
    ctx.fill();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(cx, py + t * 0.58, Math.max(2, t * 0.055), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
  // EXIT pennant above the arch.
  ctx.save();
  ctx.fillStyle = "#7a2e1d";
  const pennantW = Math.max(52, t * 1.5);
  const pennantH = Math.max(20, t * 0.52);
  roundRect(ctx, cx - pennantW / 2, py - pennantH - 2, pennantW, pennantH, 6);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.font = "700 " + Math.max(12, t * 0.4) + "px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("EXIT", cx, py - pennantH / 2 - 1);
  ctx.restore();
}

// The keeper: hooded, lantern swinging, scarf trailing the walk.
export function drawKeeper(ctx, geo, player, time) {
  const cx = geo.x + player.x * geo.tile;
  const cy = geo.y + player.y * geo.tile;
  const t = geo.tile;
  const bob = player.moving ? Math.abs(Math.sin(time * 11)) * t * 0.07 : 0;
  ctx.save();
  ctx.fillStyle = "rgba(0,0,0,0.3)";
  ctx.beginPath();
  ctx.ellipse(cx, cy + t * 0.36, t * 0.3, t * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak.
  const cloak = ctx.createLinearGradient(cx, cy - t * 0.55, cx, cy + t * 0.45);
  cloak.addColorStop(0, "#4a86b8");
  cloak.addColorStop(1, "#274b6e");
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(cx, cy - t * 0.56 - bob);
  ctx.quadraticCurveTo(cx + t * 0.42, cy - t * 0.1, cx + t * 0.35, cy + t * 0.42);
  ctx.quadraticCurveTo(cx, cy + t * 0.52, cx - t * 0.35, cy + t * 0.42);
  ctx.quadraticCurveTo(cx - t * 0.42, cy - t * 0.1, cx, cy - t * 0.56 - bob);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,217,122,0.85)";
  ctx.lineWidth = Math.max(1.8, t * 0.055);
  ctx.stroke();
  // Scarf.
  ctx.strokeStyle = "#c94f3d";
  ctx.lineWidth = Math.max(3, t * 0.13);
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - player.facing.x * t * 0.1, cy - t * 0.22 - bob);
  ctx.quadraticCurveTo(
    cx - player.facing.x * t * 0.42,
    cy - t * 0.05 + Math.sin(time * 6) * t * 0.05,
    cx - player.facing.x * t * 0.5 - player.facing.y * t * 0.12,
    cy + t * 0.18);
  ctx.stroke();
  // Face in the hood.
  ctx.fillStyle = "#f2c99a";
  ctx.beginPath();
  ctx.arc(cx + player.facing.x * t * 0.05, cy - t * 0.34 - bob, t * 0.17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#243447";
  ctx.beginPath();
  ctx.arc(cx + player.facing.x * t * 0.11 - t * 0.06, cy - t * 0.36 - bob, Math.max(1.4, t * 0.035), 0, Math.PI * 2);
  ctx.arc(cx + player.facing.x * t * 0.11 + t * 0.06, cy - t * 0.36 - bob, Math.max(1.4, t * 0.035), 0, Math.PI * 2);
  ctx.fill();
  // Lantern, held ahead and swinging.
  const swing = player.moving ? Math.sin(time * 11) * t * 0.06 : Math.sin(time * 2) * t * 0.02;
  const lx = cx + player.facing.x * t * 0.42 + (player.facing.y !== 0 ? t * 0.3 : 0);
  const ly = cy + player.facing.y * t * 0.3 + t * 0.08 + swing;
  const halo = ctx.createRadialGradient(lx, ly, 1, lx, ly, t * 1.15);
  halo.addColorStop(0, "rgba(255,240,180,0.95)");
  halo.addColorStop(0.4, "rgba(255,196,80,0.4)");
  halo.addColorStop(1, "rgba(255,196,80,0)");
  ctx.fillStyle = halo;
  ctx.fillRect(lx - t * 1.2, ly - t * 1.2, t * 2.4, t * 2.4);
  ctx.strokeStyle = "#2a1c10";
  ctx.lineWidth = Math.max(2, t * 0.06);
  ctx.beginPath();
  ctx.moveTo(cx + player.facing.x * t * 0.18, cy - t * 0.08 - bob);
  ctx.lineTo(lx, ly - t * 0.2);
  ctx.stroke();
  ctx.fillStyle = "#ffca55";
  roundRect(ctx, lx - t * 0.13, ly - t * 0.18, t * 0.26, t * 0.36, 4);
  ctx.fill();
  ctx.strokeStyle = "#2a1c10";
  ctx.lineWidth = Math.max(1.6, t * 0.05);
  ctx.stroke();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath();
  ctx.arc(lx, ly, t * 0.075, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  return { x: lx, y: ly };
}

export function drawMazeBoard(ctx, state, time) {
  const { maze } = state.planted;
  const geo = boardGeometry(maze);
  ctx.save();
  ctx.fillStyle = "rgba(8,20,30,0.85)";
  roundRect(ctx, BOARD.x - 6, BOARD.y - 6, BOARD.w + 12, BOARD.h + 12, 20);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.beginPath();
  roundRect(ctx, geo.x, geo.y, geo.w, geo.h, 12);
  ctx.clip();
  for (let y = 0; y < maze.height; y++) {
    for (let x = 0; x < maze.width; x++) {
      if (maze.tiles[y * maze.width + x] === HEDGE) drawHedgeTile(ctx, maze, geo, x, y);
      else drawStonePath(ctx, geo, x, y);
    }
  }
  for (const thorn of state.planted.thorns) drawThornPatch(ctx, geo, thorn, time);
  for (const mark of state.chalk) drawChalkMark(ctx, geo, mark);
  if (state.hintRoute && state.hintUntil > time) {
    ctx.save();
    state.hintRoute.forEach((tile, i) => {
      const fade = 1 - i / Math.max(1, state.hintRoute.length);
      ctx.globalAlpha = 0.25 + fade * 0.65;
      ctx.fillStyle = "#ffe9a8";
      ctx.shadowColor = "#ffc94d";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.arc(geo.x + (tile.x + 0.5) * geo.tile, geo.y + (tile.y + 0.5) * geo.tile,
        Math.max(2.2, geo.tile * 0.13), 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }
  if (state.route && state.route.length) {
    ctx.save();
    ctx.strokeStyle = "rgba(255,243,176,0.75)";
    ctx.lineWidth = Math.max(2, geo.tile * 0.09);
    ctx.setLineDash([geo.tile * 0.22, geo.tile * 0.18]);
    ctx.beginPath();
    ctx.moveTo(geo.x + state.player.x * geo.tile, geo.y + state.player.y * geo.tile);
    for (const tile of state.route) {
      ctx.lineTo(geo.x + (tile.x + 0.5) * geo.tile, geo.y + (tile.y + 0.5) * geo.tile);
    }
    ctx.stroke();
    ctx.restore();
  }
  state.planted.fireflies.forEach((fly, i) => {
    if (!fly.taken) drawFirefly(ctx, geo, fly, time, i);
  });
  drawGoldenGate(ctx, geo, state.planted.gate, state.gateOpen, time);
  // Start stone.
  ctx.fillStyle = "rgba(49,89,122,0.9)";
  ctx.beginPath();
  ctx.arc(geo.x + (state.planted.start.x + 0.5) * geo.tile,
    geo.y + (state.planted.start.y + 0.5) * geo.tile, geo.tile * 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#eaf4ff";
  ctx.font = "700 " + Math.max(10, geo.tile * 0.4) + "px Verdana, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("S", geo.x + (state.planted.start.x + 0.5) * geo.tile,
    geo.y + (state.planted.start.y + 0.5) * geo.tile + 1);
  const lantern = drawKeeper(ctx, geo, state.player, time);
  state.particles.draw(ctx, (x, y) => ({ x: geo.x + x * geo.tile, y: geo.y + y * geo.tile }));
  // Dusk: the garden darkens away from the lantern, deeper each level.
  const dusk = GARDENS[state.level].dusk;
  if (dusk > 0.02) {
    const radius = geo.tile * (7.5 - dusk * 2.6) * (state.flareUntil > time ? 1.7 : 1);
    const shade = ctx.createRadialGradient(lantern.x, lantern.y, radius * 0.35,
      lantern.x, lantern.y, radius);
    shade.addColorStop(0, "rgba(6,12,26,0)");
    shade.addColorStop(1, "rgba(6,12,26," + (0.18 + dusk * 0.5).toFixed(3) + ")");
    ctx.fillStyle = shade;
    ctx.fillRect(geo.x, geo.y, geo.w, geo.h);
  }
  ctx.restore();
  return geo;
}

// The keeper's map: blank parchment that inks in tile by tile as
// the lantern passes. The gate is marked only once seen.
export function drawFillingMap(ctx, state, x, y, w, h, time) {
  const { maze, gate } = state.planted;
  ctx.save();
  ctx.fillStyle = "#e9dcbc";
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "#8a6d3f";
  ctx.lineWidth = 2;
  ctx.stroke();
  const tile = Math.min((w - 16) / maze.width, (h - 44) / maze.height);
  const ox = x + (w - tile * maze.width) / 2;
  const oy = y + 30 + (h - 38 - tile * maze.height) / 2;
  ctx.fillStyle = "#dcc9a0";
  ctx.fillRect(ox, oy, tile * maze.width, tile * maze.height);
  for (let ty = 0; ty < maze.height; ty++) {
    for (let tx = 0; tx < maze.width; tx++) {
      if (!state.explored.has(tx + "," + ty)) continue;
      ctx.fillStyle = maze.tiles[ty * maze.width + tx] === HEDGE ? "#2e6b45" : "#f7ecd0";
      ctx.fillRect(ox + tx * tile, oy + ty * tile, tile + 0.6, tile + 0.6);
    }
  }
  for (const mark of state.chalk) {
    ctx.strokeStyle = "#7a2e1d";
    ctx.lineWidth = 1.8;
    const cx = ox + (mark.x + 0.5) * tile;
    const cy = oy + (mark.y + 0.5) * tile;
    ctx.beginPath();
    ctx.moveTo(cx - tile * 0.4, cy - tile * 0.4);
    ctx.lineTo(cx + tile * 0.4, cy + tile * 0.4);
    ctx.moveTo(cx + tile * 0.4, cy - tile * 0.4);
    ctx.lineTo(cx - tile * 0.4, cy + tile * 0.4);
    ctx.stroke();
  }
  state.planted.fireflies.forEach((fly) => {
    if (fly.taken || !state.explored.has(fly.x + "," + fly.y)) return;
    ctx.fillStyle = "#58b368";
    ctx.beginPath();
    ctx.arc(ox + (fly.x + 0.5) * tile, oy + (fly.y + 0.5) * tile, Math.max(2.4, tile * 0.42), 0, Math.PI * 2);
    ctx.fill();
  });
  if (state.gateSeen) {
    const gx = ox + (gate.x + 0.5) * tile;
    const gy = oy + (gate.y + 0.5) * tile;
    ctx.fillStyle = "#e8a91c";
    ctx.strokeStyle = "#7a4d08";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(gx, gy, Math.max(4, tile * 0.75) * (1 + 0.12 * Math.sin(time * 4)), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#5a3a05";
    ctx.font = "700 " + Math.max(8, tile * 0.9) + "px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("EXIT", gx, gy - Math.max(9, tile * 1.15));
  }
  const px = ox + state.player.x * tile;
  const py = oy + state.player.y * tile;
  ctx.fillStyle = "#c94f3d";
  ctx.strokeStyle = "#fff7e0";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(px, py, Math.max(3.6, tile * 0.55), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  const exploredPct = Math.round(
    (state.explored.size / (maze.width * maze.height)) * 100);
  ctx.fillStyle = "#5a4632";
  ctx.font = "italic 700 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  ctx.fillText("Keeper's map — " + exploredPct + "% inked", x + 12, y + 22);
  ctx.restore();
  return exploredPct;
}

export const PANEL_BUTTONS = [
  { id: "hint", label: "✦ Hint spark  (+4s)", key: "H" },
  { id: "flare", label: "☀ Lantern flare  (+5s)", key: "F" },
  { id: "chalk", label: "✕ Chalk this tile", key: "Space" },
  { id: "restart", label: "↺ Restart garden", key: "R" },
  { id: "menu", label: "❧ All five gardens", key: "Esc" },
];

// The side panel: garden name, the timed-and-counted run, firefly
// jars, hurry stamina, the filling map, and the tool buttons.
export function drawSidePanel(ctx, state, time) {
  const garden = GARDENS[state.level];
  ctx.save();
  ctx.fillStyle = PALETTE.panel;
  roundRect(ctx, PANEL.x, PANEL.y, PANEL.w, PANEL.h, 18);
  ctx.fill();
  ctx.strokeStyle = PALETTE.panelEdge;
  ctx.lineWidth = 2;
  ctx.stroke();
  const x = PANEL.x + 22;
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "700 15px Verdana, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText("THE GLOAMING HEDGE", x, PANEL.y + 36);
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = "700 24px Georgia, serif";
  ctx.fillText(garden.short, x, PANEL.y + 68);
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = "italic 14.5px Georgia, serif";
  wrapText(ctx, garden.blurb, x, PANEL.y + 92, PANEL.w - 44, 19);
  // Timer and steps: the run, timed and counted.
  statBox(ctx, x, PANEL.y + 128, 132, 74, "TIME", formatTime(state.elapsed),
    "par " + formatTime(garden.parSeconds));
  statBox(ctx, x + 146, PANEL.y + 128, 132, 74, "STEPS", String(state.steps),
    "par " + garden.parSteps);
  // Fireflies gathered.
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = "700 13px Verdana, sans-serif";
  ctx.fillText("FIREFLIES FOR THE GATE", x, PANEL.y + 232);
  state.planted.fireflies.forEach((fly, i) => {
    const cx = x + 18 + i * 44;
    const cy = PANEL.y + 258;
    ctx.save();
    if (fly.taken) {
      ctx.shadowColor = "#b8ff9e";
      ctx.shadowBlur = 14;
      ctx.fillStyle = "#d8ffa8";
    } else {
      ctx.fillStyle = "rgba(184,255,158,0.18)";
    }
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = "rgba(184,255,158,0.65)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(cx, cy, 13, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = fly.taken ? "#2e5a1e" : "rgba(184,255,158,0.5)";
    ctx.font = "700 13px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(fly.taken ? "✓" : "·", cx, cy + 4.5);
    ctx.textAlign = "left";
  });
  ctx.fillStyle = state.gateOpen ? "#b8ff9e" : PALETTE.parchmentDim;
  ctx.font = "italic 700 15px Georgia, serif";
  ctx.fillText(state.gateOpen
    ? "The golden gate stands OPEN — run!"
    : "Gate chained: " + state.firefliesLeft + " firefly" +
      (state.firefliesLeft === 1 ? "" : "ies") + " to find.",
    x, PANEL.y + 292);
  // Hurry stamina.
  ctx.fillStyle = PALETTE.parchment;
  ctx.font = "700 13px Verdana, sans-serif";
  ctx.fillText("HURRY  (hold Shift)", x, PANEL.y + 322);
  ctx.fillStyle = "rgba(255,255,255,0.14)";
  roundRect(ctx, x, PANEL.y + 332, PANEL.w - 44, 13, 7);
  ctx.fill();
  const staminaGrad = ctx.createLinearGradient(x, 0, x + PANEL.w - 44, 0);
  staminaGrad.addColorStop(0, "#57a773");
  staminaGrad.addColorStop(1, "#ffd97a");
  ctx.fillStyle = staminaGrad;
  roundRect(ctx, x, PANEL.y + 332, Math.max(13, (PANEL.w - 44) * state.stamina / 100), 13, 7);
  ctx.fill();
  drawFillingMap(ctx, state, x - 4, PANEL.y + 362, PANEL.w - 36, 196, time);
  // Tool buttons.
  state.buttons = [];
  PANEL_BUTTONS.forEach((button, i) => {
    const bx = x - 4;
    const by = PANEL.y + 568 + i * 0;
    const rect = { x: bx + (i % 2) * 148, y: PANEL.y + 568 + Math.floor(i / 2) * 34,
      w: 140, h: 29, id: button.id };
    if (i === 4) { rect.x = bx; rect.w = PANEL.w - 36; }
    state.buttons.push(rect);
    ctx.fillStyle = state.hoverButton === button.id
      ? "rgba(255,217,122,0.28)" : "rgba(255,255,255,0.08)";
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 9);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,214,130,0.45)";
    ctx.lineWidth = 1.4;
    ctx.stroke();
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = "700 12.5px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(button.label, rect.x + rect.w / 2, rect.y + 19);
    ctx.textAlign = "left";
    void by;
  });
  ctx.restore();
}

function statBox(ctx, x, y, w, h, label, value, sub) {
  ctx.save();
  ctx.fillStyle = "rgba(255,255,255,0.07)";
  roundRect(ctx, x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = "rgba(255,214,130,0.35)";
  ctx.lineWidth = 1.4;
  ctx.stroke();
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = "700 12px Verdana, sans-serif";
  ctx.textAlign = "left";
  ctx.fillText(label, x + 14, y + 24);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "700 34px Verdana, sans-serif";
  ctx.fillText(value, x + 14, y + 58);
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = "italic 13px Georgia, serif";
  ctx.textAlign = "right";
  ctx.fillText(sub, x + w - 12, y + 24);
  ctx.restore();
}

export function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  let line = "";
  let cy = y;
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      ctx.fillText(line, x, cy);
      line = word;
      cy += lineHeight;
    } else {
      line = trial;
    }
  }
  if (line) ctx.fillText(line, x, cy);
  return cy;
}

export function drawToast(ctx, state, time) {
  if (!state.toast || state.toastUntil < time) return;
  ctx.save();
  ctx.font = "700 19px Georgia, serif";
  const w = ctx.measureText(state.toast).width + 44;
  const x = (BOARD.x + BOARD.w / 2) - w / 2;
  const y = BOARD.y + BOARD.h - 58;
  ctx.fillStyle = "rgba(10,24,36,0.92)";
  roundRect(ctx, x, y, w, 42, 21);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.fillStyle = "#ffe9a8";
  ctx.textAlign = "center";
  ctx.fillText(state.toast, x + w / 2, y + 28);
  ctx.restore();
}
