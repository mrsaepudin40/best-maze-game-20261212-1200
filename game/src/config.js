// The five gardens of The Gloaming Hedge, easiest first.
// Each garden is a fresh maze: bigger, darker, thornier, with more
// fireflies to gather before the golden gate will open.

export const VIEW = { width: 1280, height: 720 };

export const GARDENS = [
  {
    name: "Garden I · The Kitchen Hedge",
    short: "Kitchen Hedge",
    cols: 9, rows: 7, seed: 12071,
    fireflies: 2, thorns: 0, parSeconds: 75, parSteps: 90,
    dusk: 0.0, blurb: "Learn the lantern. Two fireflies, no thorns.",
  },
  {
    name: "Garden II · The Orchard Walls",
    short: "Orchard Walls",
    cols: 12, rows: 9, seed: 88413,
    fireflies: 3, thorns: 5, parSeconds: 120, parSteps: 150,
    dusk: 0.18, blurb: "Thorn patches bite: +3 seconds and a slow step.",
  },
  {
    name: "Garden III · The Moonlit Maze",
    short: "Moonlit Maze",
    cols: 15, rows: 10, seed: 41027,
    fireflies: 3, thorns: 9, parSeconds: 165, parSteps: 210,
    dusk: 0.36, blurb: "Chalk your dead ends. The map remembers.",
  },
  {
    name: "Garden IV · The Thorn Conservatory",
    short: "Thorn Conservatory",
    cols: 18, rows: 12, seed: 63991,
    fireflies: 4, thorns: 15, parSeconds: 230, parSteps: 300,
    dusk: 0.55, blurb: "A flare shows the way — and costs five seconds.",
  },
  {
    name: "Garden V · The Gloaming Deep",
    short: "Gloaming Deep",
    cols: 21, rows: 14, seed: 97003,
    fireflies: 5, thorns: 22, parSeconds: 320, parSteps: 430,
    dusk: 0.75, blurb: "Every firefly. Every wrong turn counted.",
  },
];

export const PALETTE = {
  ink: "#0d1b2a",
  panel: "rgba(13, 30, 43, 0.92)",
  panelEdge: "rgba(255, 214, 130, 0.4)",
  parchment: "#f3e9d2",
  parchmentDim: "#b9cdbd",
  gold: "#ffd97a",
  amber: "#ffc94d",
  firefly: "#b8ff9e",
  hedgeDark: "#173d2a",
  hedge: "#1f5c3a",
  hedgeLight: "#2e7d4f",
  hedgeTip: "#57a773",
  path: "#d8c49a",
  stone: "#d8c49a",
  stoneLight: "#e6d3a8",
  stoneDark: "#b39b6d",
  thorn: "#7a2e4f",
  chalk: "#fdf6e3",
};

export const RULES = {
  walkSpeed: 4.6,          // tiles per second
  hurrySpeed: 7.0,         // holding Shift
  staminaMax: 100,
  staminaDrain: 34,        // per second of hurrying
  staminaRegen: 22,
  thornPenaltySeconds: 3,
  thornSlowSeconds: 1.1,
  flarePenaltySeconds: 5,
  flareRadius: 7,          // tiles revealed on the map
  hintPenaltySeconds: 4,
  lanternRadius: 3.4,      // tiles the keeper can truly see
  mapRevealRadius: 2,      // tiles inked onto the map per step
};
