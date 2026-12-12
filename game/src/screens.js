// Title screen with the five gardens, and the victory panel that
// lands the finish: time, steps, stars, and the next garden.

import { GARDENS, PALETTE, VIEW } from "./config.js";
import { formatTime, wrapText } from "./render.js";

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

// A little hedge-maze emblem for the title: concentric broken rings
// with a lantern heart and a golden gap.
export function drawMazeEmblem(ctx, cx, cy, radius, time) {
  ctx.save();
  for (let ring = 3; ring >= 1; ring--) {
    const r = radius * ring / 3;
    const gapAt = ring * 1.35 + 0.6;
    ctx.strokeStyle = ring === 2 ? "#2e7d4f" : "#1f5c3a";
    ctx.lineWidth = radius * 0.17;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(cx, cy, r, gapAt + 0.42, gapAt + Math.PI * 2 - 0.42);
    ctx.stroke();
    ctx.strokeStyle = "rgba(160,230,180,0.55)";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(cx, cy, r + radius * 0.085, gapAt + 0.42, gapAt + Math.PI * 2 - 0.42);
    ctx.stroke();
  }
  const glow = ctx.createRadialGradient(cx, cy, 2, cx, cy, radius * 0.55);
  glow.addColorStop(0, "rgba(255,240,180,0.95)");
  glow.addColorStop(0.5, "rgba(255,196,80,0.45)");
  glow.addColorStop(1, "rgba(255,196,80,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - radius * 0.6, cy - radius * 0.6, radius * 1.2, radius * 1.2);
  ctx.fillStyle = "#ffca55";
  roundRect(ctx, cx - radius * 0.11, cy - radius * 0.16, radius * 0.22, radius * 0.32, 5);
  ctx.fill();
  ctx.strokeStyle = "#2a1c10";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.fillStyle = "#fff3b0";
  ctx.beginPath();
  ctx.arc(cx, cy, radius * 0.06, 0, Math.PI * 2);
  ctx.fill();
  // Fireflies orbiting the emblem.
  for (let i = 0; i < 7; i++) {
    const a = time * 0.5 + i * (Math.PI * 2 / 7);
    const rr = radius * (1.12 + 0.08 * Math.sin(time * 2 + i * 2));
    ctx.fillStyle = "#b8ff9e";
    ctx.shadowColor = "#b8ff9e";
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.82, 4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export function gardenCardRect(index) {
  return { x: 70 + index * 232, y: 470, w: 214, h: 168, id: "garden-" + index, index };
}

export function drawTitleScreen(ctx, state, time) {
  ctx.save();
  drawMazeEmblem(ctx, 640, 196, 108, time);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = "700 16px Verdana, sans-serif";
  ctx.fillText("A  L A N T E R N  M A Z E  I N  F I V E  G A R D E N S", 640, 348);
  ctx.fillStyle = "#f7ecd0";
  ctx.shadowColor = "rgba(255,196,80,0.45)";
  ctx.shadowBlur = 24;
  ctx.font = "700 64px Georgia, serif";
  ctx.fillText("THE GLOAMING HEDGE", 640, 408);
  ctx.shadowBlur = 0;
  ctx.fillStyle = "#cfe0d2";
  ctx.font = "italic 19px Georgia, serif";
  ctx.fillText(
    "Gather every firefly to unchain the golden gate. Your map inks in only where your lantern has been —",
    640, 438);
  ctx.fillText("every wrong turn is timed, and every step is counted.", 640, 462);
  state.buttons = [];
  GARDENS.forEach((garden, i) => {
    const rect = gardenCardRect(i);
    state.buttons.push(rect);
    const hovered = state.hoverButton === rect.id;
    const done = state.best[i];
    ctx.fillStyle = hovered ? "rgba(46,125,79,0.5)" : "rgba(16,38,52,0.92)";
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 16);
    ctx.fill();
    ctx.strokeStyle = hovered ? PALETTE.gold : PALETTE.panelEdge;
    ctx.lineWidth = hovered ? 2.6 : 1.6;
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.font = "700 13px Verdana, sans-serif";
    ctx.fillText("GARDEN " + ["I", "II", "III", "IV", "V"][i], rect.x + rect.w / 2, rect.y + 30);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = "700 19px Georgia, serif";
    wrapCentered(ctx, garden.short, rect.x + rect.w / 2, rect.y + 58, rect.w - 24, 22);
    ctx.fillStyle = PALETTE.parchmentDim;
    ctx.font = "14px Verdana, sans-serif";
    ctx.fillText(garden.cols + "×" + garden.rows + " hedge · " + garden.fireflies + " fireflies",
      rect.x + rect.w / 2, rect.y + 104);
    ctx.fillText("par " + formatTime(garden.parSeconds) + " · " + garden.parSteps + " steps",
      rect.x + rect.w / 2, rect.y + 126);
    ctx.font = "700 15px Verdana, sans-serif";
    if (done) {
      ctx.fillStyle = "#b8ff9e";
      ctx.fillText("★".repeat(done.stars) + "☆".repeat(3 - done.stars) +
        "  " + formatTime(done.seconds), rect.x + rect.w / 2, rect.y + 152);
    } else {
      ctx.fillStyle = PALETTE.gold;
      ctx.fillText("▶  Enter", rect.x + rect.w / 2, rect.y + 152);
    }
  });
  ctx.fillStyle = PALETTE.parchmentDim;
  ctx.font = "15px Verdana, sans-serif";
  ctx.fillText("WASD / arrows walk · Shift hurry · click a path to walk there · Space chalk · F flare · H hint",
    640, 682);
  ctx.restore();
}

function wrapCentered(ctx, text, cx, y, maxWidth, lineHeight) {
  const words = text.split(" ");
  const lines = [];
  let line = "";
  for (const word of words) {
    const trial = line ? line + " " + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  lines.forEach((l, i) => ctx.fillText(l, cx, y + i * lineHeight));
  return lines.length;
}

export function starRating(garden, seconds, steps) {
  let stars = 1;
  if (seconds <= garden.parSeconds * 1.35 && steps <= garden.parSteps * 1.4) stars = 2;
  if (seconds <= garden.parSeconds && steps <= garden.parSteps) stars = 3;
  return stars;
}

export function victoryButtonRects(state) {
  const hasNext = state.level < GARDENS.length - 1;
  const rects = [];
  if (hasNext) {
    rects.push({ x: 470, y: 548, w: 340, h: 50, id: "next-garden" });
  }
  rects.push({ x: 470, y: hasNext ? 608 : 548, w: 340, h: 42, id: "menu" });
  return rects;
}

export function drawVictoryPanel(ctx, state, time) {
  const garden = GARDENS[state.level];
  const stars = starRating(garden, state.elapsed, state.steps);
  ctx.save();
  ctx.fillStyle = "rgba(6,14,24,0.62)";
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  const px = 390, py = 52, pw = 500, ph = 616;
  ctx.fillStyle = "rgba(13,30,43,0.97)";
  roundRect(ctx, px, py, pw, ph, 24);
  ctx.fill();
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 2.6;
  ctx.stroke();
  drawMazeEmblem(ctx, 640, py + 86, 52, time);
  ctx.textAlign = "center";
  ctx.fillStyle = PALETTE.gold;
  ctx.font = "700 15px Verdana, sans-serif";
  ctx.fillText(garden.name.toUpperCase(), 640, py + 168);
  ctx.fillStyle = "#f7ecd0";
  ctx.font = "700 42px Georgia, serif";
  ctx.fillText(state.level === GARDENS.length - 1
    ? "The Deep is Lit!" : "Gate Reached!", 640, py + 214);
  ctx.font = "44px Verdana, sans-serif";
  for (let i = 0; i < 3; i++) {
    ctx.fillStyle = i < stars ? "#ffd97a" : "rgba(255,217,122,0.22)";
    ctx.shadowColor = i < stars ? "#ffc94d" : "transparent";
    ctx.shadowBlur = i < stars ? 16 : 0;
    ctx.fillText("★", 640 + (i - 1) * 58, py + 272);
  }
  ctx.shadowBlur = 0;
  const rows = [
    ["Time", formatTime(state.elapsed), "par " + formatTime(garden.parSeconds)],
    ["Steps", String(state.steps), "par " + garden.parSteps],
    ["Fireflies", garden.fireflies + " / " + garden.fireflies, "gate unchained"],
    ["Map inked", state.exploredPct + "%", "of the garden"],
    ["Chalk marks", String(state.chalk.length), "dead ends owned"],
  ];
  rows.forEach((row, i) => {
    const y = py + 312 + i * 34;
    ctx.fillStyle = PALETTE.parchmentDim;
    ctx.font = "italic 17px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText(row[0], px + 70, y);
    ctx.fillStyle = PALETTE.parchment;
    ctx.font = "700 20px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(row[1], 640, y);
    ctx.fillStyle = PALETTE.parchmentDim;
    ctx.font = "italic 15px Georgia, serif";
    ctx.textAlign = "right";
    ctx.fillText(row[2], px + pw - 70, y);
  });
  state.buttons = victoryButtonRects(state);
  for (const rect of state.buttons) {
    const primary = rect.id === "next-garden";
    ctx.fillStyle = state.hoverButton === rect.id
      ? (primary ? "#ffdf8e" : "rgba(255,217,122,0.3)")
      : (primary ? PALETTE.gold : "rgba(255,255,255,0.09)");
    roundRect(ctx, rect.x, rect.y, rect.w, rect.h, 14);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelEdge;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.fillStyle = primary ? "#3a2705" : PALETTE.parchment;
    ctx.font = "700 18px Verdana, sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(primary
      ? "Enter " + GARDENS[state.level + 1].short + "  ▶"
      : "❧  All five gardens", rect.x + rect.w / 2, rect.y + rect.h / 2 + 6);
  }
  ctx.restore();
  return stars;
}

export { wrapText };
