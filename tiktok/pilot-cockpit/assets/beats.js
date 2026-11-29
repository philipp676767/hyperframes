// #101 Pilot aus dem Cockpit — every time-keyed decision as plain data
// (scene.js reads it for the picture, scripts/build-sfx.mjs for the sound).
// rel: "plane" = offsets from the jet's centre (world units, jet faces +x),
// "ckp" = the cockpit set (metres, forward +x, captain on the left at z -0.5),
// "cab" = the cabin seat (metres, window on the left at z -0.6).
import { W } from "./timing.js";

export const T = {
  pilot: W("Pilot"),
  flugzeug: W("Flugzeug", 1),
  ueberlebte: W("überlebte"),
  ferien: W("Ein", 1),
  du: W("Du"),
  kaffee: W("Kaffee"),
  vorne: W("Vorne"),
  kapitaen: W("Kapitän", 1),
  gurt: W("Gurt"),
  dann: W("Dann"),
  knall: W("Knall"),
  scheibe: W("Die", 1),
  sog: W("Der", 3),
  raus: W("raus"),
  nur: W("Nur"),
  knie: W("Knie"),
  steward: W("Ein", 2),
  guertel: W("Gürtel"),
  draussen: W("Draußen"),
  aber: W("Aber"),
  innen: W("Innen"),
  diese: W("Diese"),
  fest: W("festgeschraubt"),
  rate: W("Rate"),
  schrauben: W("Schrauben"),
  n84: W("84"),
  n90: W("90"),
  crew: W("Die", 3),
  kopilot: W("Der", 4),
  steil: W("steil"),
  dort: W("Dort"),
  waermer: W("wärmer"),
  fakt: W("Übrigens"),
  tot: W("tot"),
  doch: W("Doch"),
  landet: W("landet"),
  kapitaen2: W("Der", 5),
  lebt: W("lebt"),
  weil: W("Weil"),
  losg: W("losgelassen"),
  wuerdest: W("Würdest"),
  schreib: W("Schreib's"),
};
// derived moments
T.pop = T.n90 + 0.45; // the pane pops out in the replay
T.touch = T.landet + 0.75; // main gear touches the runway
T.pull = T.losg - 0.1; // the crew pulls him back in

export const RW = { x0: -18, z: 22 }; // runway threshold (set.js RUNWAY)

export const shots = [
  // ---- hook: the captain outside, flash-forward
  {
    at: 0,
    rel: "plane",
    from: [2.15, 0.36, -0.5],
    to: [1.92, 0.3, -0.36],
    look: [1.6, 0.14, -0.05],
    zoom: 1.0,
  },
  {
    at: T.flugzeug,
    rel: "plane",
    from: [1.4, 0.55, -5.2],
    to: [0.4, 0.35, -4.4],
    look: [0.4, 0.05, 0],
    zoom: 1.0,
    whip: 1,
  },
  {
    at: T.ueberlebte,
    rel: "plane",
    from: [1.0, 0.62, -0.7],
    to: [1.15, 0.52, -0.6],
    look: [1.6, 0.12, -0.05],
    zoom: 1.0,
  },
  // ---- the story from the start
  {
    at: T.ferien,
    rel: "plane",
    from: [-6.5, 2.2, -5.5],
    to: [-4.8, 1.5, -4.3],
    look: [0.6, 0, 0],
    zoom: 1.0,
  },
  {
    at: T.du,
    rel: "cab",
    from: [-0.2, 1.32, 0.42],
    to: [-0.08, 1.24, 0.3],
    look: [0.5, 0.82, -0.32],
    zoom: 1.0,
  },
  {
    at: T.vorne,
    rel: "ckp",
    from: [0.6, 1.52, 0.18],
    to: [0.52, 1.46, 0.06],
    look: [0.02, 1.0, -0.5],
    zoom: 1.0,
  },
  {
    at: T.dann,
    rel: "ckp",
    from: [-0.42, 1.42, 0.18],
    to: [-0.3, 1.4, 0.08],
    look: [0.86, 1.4, -0.42],
    zoom: 1.0,
  },
  {
    at: T.scheibe,
    rel: "plane",
    from: [2.5, 0.62, -1.35],
    to: [1.5, 0.72, -1.45],
    look: [0.9, 0.35, -0.2],
    zoom: 1.0,
  },
  {
    at: T.sog,
    rel: "ckp",
    from: [-0.55, 1.55, 0.88],
    to: [-0.45, 1.55, 0.8],
    look: [0.7, 1.4, -0.42],
    zoom: 1.0,
    whip: -1,
  },
  {
    at: T.nur,
    rel: "ckp",
    from: [0.05, 1.15, 0.3],
    to: [0.12, 1.1, 0.2],
    look: [0.68, 0.98, -0.44],
    zoom: 1.0,
  },
  {
    at: T.steward,
    rel: "ckp",
    from: [-0.6, 1.7, 0.95],
    to: [-0.45, 1.65, 0.82],
    look: [0.5, 1.15, -0.3],
    zoom: 1.0,
  },
  {
    at: T.draussen,
    rel: "plane",
    from: [1.5, 0.36, -0.5],
    to: [1.42, 0.32, -0.4],
    look: [1.58, 0.13, -0.05],
    zoom: 1.0,
  },
  {
    at: T.aber,
    rel: "plane",
    from: [2.3, 0.3, -0.2],
    to: [2.1, 0.27, -0.16],
    look: [1.64, 0.1, -0.05],
    zoom: 1.0,
  },
  // ---- why: pressure + screws (replay in the cockpit set)
  {
    at: T.innen,
    rel: "ckp",
    from: [-0.32, 1.45, 0.12],
    to: [-0.12, 1.45, 0.02],
    look: [0.86, 1.48, -0.42],
    zoom: 1.0,
  },
  {
    at: T.diese,
    rel: "ckp",
    from: [2.05, 1.78, -0.95],
    to: [1.72, 1.72, -0.78],
    look: [0.86, 1.48, -0.42],
    zoom: 1.0,
  },
  {
    at: T.rate,
    rel: "ckp",
    from: [1.32, 1.64, -0.6],
    to: [1.22, 1.6, -0.52],
    look: [0.92, 1.33, -0.46],
    zoom: 1.0,
  },
  {
    at: T.n84,
    rel: "ckp",
    from: [1.95, 1.62, -0.52],
    to: [1.75, 1.6, -0.46],
    look: [0.86, 1.48, -0.42],
    zoom: 1.0,
  },
  // ---- the crew holds on, the dive
  {
    at: T.crew,
    rel: "ckp",
    from: [-0.15, 1.75, -0.92],
    to: [-0.02, 1.72, -0.9],
    look: [0.5, 1.15, -0.1],
    zoom: 1.0,
  },
  {
    at: T.kopilot,
    rel: "ckp",
    from: [0.78, 1.72, 0.08],
    to: [0.72, 1.66, 0.14],
    look: [0.15, 0.95, 0.5],
    zoom: 1.0,
  },
  {
    at: T.steil,
    rel: "plane",
    from: [4.2, -0.6, -4.2],
    to: [3.4, -1.0, -3.6],
    look: [0, -0.3, 0],
    zoom: 1.0,
    whip: 1,
  },
  {
    at: T.dort,
    rel: "plane",
    from: [-4.2, 0.9, -3.2],
    to: [-3.5, 0.7, -2.7],
    look: [0.6, -0.3, 0],
    zoom: 1.0,
  },
  {
    at: T.fakt,
    rel: "plane",
    from: [1.75, 0.42, -0.36],
    to: [1.68, 0.36, -0.3],
    look: [1.56, 0.14, -0.05],
    zoom: 1.0,
  },
  // ---- the landing + the answer
  {
    at: T.doch,
    rel: "plane",
    from: [2.6, -0.2, -1.6],
    to: [1.8, -0.28, -1.3],
    look: [0, 0, 0],
    zoom: 1.0,
  },
  {
    at: T.landet,
    rel: "plane",
    from: [0.7, -0.28, -1.75],
    to: [0.25, -0.32, -1.5],
    look: [-0.15, -0.3, 0],
    zoom: 1.0,
  },
  {
    at: T.kapitaen2,
    rel: "plane",
    from: [1.95, 0.3, -0.45],
    to: [1.85, 0.27, -0.38],
    look: [1.58, 0.14, -0.05],
    zoom: 1.0,
  },
  {
    at: T.weil,
    rel: "ckp",
    from: [0.3, 1.62, -0.92],
    to: [0.36, 1.58, -0.9],
    look: [0.72, 1.2, -0.3],
    zoom: 1.0,
  },
  {
    at: T.wuerdest,
    rel: "plane",
    from: [3.2, 0.6, -4.6],
    to: [2.6, 0.5, -4.0],
    look: [0.3, 0.1, 0],
    zoom: 1.0,
  },
  {
    at: T.schreib,
    rel: "plane",
    from: [3.6, 0.05, -1.2],
    to: [3.2, 0.1, -1.0],
    look: [1.4, 0.18, 0],
    zoom: 1.0,
  },
];

// tags + arrows: pos in the given rel frame (scene.js turns it into world points)
export const LABELS = [
  { text: "Kapitän", at: T.kapitaen, until: T.dann, rel: "ckp", pos: [0.02, 1.32, -0.5], side: 1 },
  {
    text: "Frontscheibe",
    at: T.scheibe + 0.15,
    until: T.sog,
    rel: "pane",
    pos: [0, 0, 0],
    side: 1,
  },
  {
    text: "Steward",
    at: T.steward + 0.12,
    until: T.draussen,
    rel: "ckp",
    pos: [0.55, 1.5, -0.2],
    side: -1,
  },
  {
    text: "Schrauben",
    at: T.schrauben,
    until: T.n84,
    rel: "ckp",
    pos: [1.02, 1.27, -0.35],
    side: -1,
  },
];

export const HIGHLIGHTS = [
  { kind: "shake", at: 0.02, dur: 1.4, amp: 0.5 }, // wind on the hook
  { kind: "zoom", at: T.pilot, amount: 0.3 },
  { kind: "flash", at: T.knall },
  { kind: "shake", at: T.knall, dur: 0.9, amp: 1.4 },
  { kind: "slowmo", at: T.scheibe, until: T.sog, speed: 0.4 }, // the pane tumbles away
  { kind: "zoom", at: T.raus, amount: 0.3 },
  { kind: "shake", at: T.draussen, dur: 1.2, amp: 0.8 },
  { kind: "zoom", at: T.n84, amount: 0.35 },
  { kind: "shake", at: T.pop, dur: 0.5, amp: 1.0 },
  { kind: "shake", at: T.steil, dur: 0.9, amp: 0.8 },
  { kind: "shake", at: T.touch, dur: 0.5, amp: 0.9 },
  { kind: "zoom", at: T.losg, amount: 0.3 },
];

export const SFX = [
  { s: "brumm", at: 0, dur: T.knall, db: -24 }, // jet hum in the climb
  { s: "knall", at: T.knall, db: -6 }, // the windscreen blows out
  { s: "rauschen", at: T.knall + 0.1, dur: T.doch - T.knall - 0.1, db: -21 }, // wind roar
  { s: "rauschen", at: 0, dur: T.ferien, db: -22 }, // wind on the hook
  { s: "klack", at: T.gurt, db: -14 }, // belt buckle
  { s: "pop", at: T.steward + 0.3, db: -12 },
  { s: "klack", at: T.pop, db: -10 },
  { s: "reifen", at: T.touch, db: -10 }, // tyres hit the runway
];
