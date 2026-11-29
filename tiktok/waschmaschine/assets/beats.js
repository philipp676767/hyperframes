// #100 Waschmaschine — timing as plain data (scene.js + build-sfx.mjs).
import { W } from "./timing.js";

export const T = {
  steckt: W("steckt"),
  beton1: W("Beton", 1),
  unter: W("Unter"),
  schwerer: W("schwerer"),
  wozu: W("Wozu"),
  schleudern: W("Schleudern"),
  trommel1: W("Trommel", 1),
  dass1: W("dass", 1),
  k130: W("130"),
  sachen: W("Sachen"),
  wasser2: W("Wasser", 2),
  loecher: W("Löcher"),
  hund: W("Hund"),
  schuettelt1: W("schüttelt", 1),
  nur: W("Nur"),
  waesche: W("Wäsche", 1),
  jeans: W("Jeans"),
  seite: W("Seite"),
  dieser: W("Dieser"),
  runde: W("Runde"),
  unwucht: W("Unwucht"),
  rate: W("Rate"),
  beton2: W("Beton", 2),
  huepft: W("hüpft"),
  wandert: W("wandert"),
  bad: W("Bad"),
  fakt: W("Übrigens"),
  dreht2: W("dreht", 2),
  stoppt: W("stoppt"),
  dreht3: W("dreht", 3),
  schuettelt2: W("schüttelt", 2),
  beton3: W("Beton", 3),
  schwer: W("schwer"),
  klumpen2: W("Klumpen", 2),
  trommel2: W("Trommel", 2),
  tobt: W("tobt"),
  maschine2: W("Maschine", 2),
  stehen: W("stehen"),
  ist: W("Ist", 2),
  schreibs: W("Schreib's"),
  folge: W("Folge"),
};

// machine at (0, 0, -1.85), porthole centre ≈ (0, 0.85, -1.24), block ≈ (0, 1.55, -1.55)
const PORT = [0, 0.85, -1.85];
export const shots = [
  // hook: low 3/4 close on the shaking machine, the lid blows off
  { at: 0, from: [1.45, 1.35, 1.25], to: [1.05, 1.5, 0.75], look: [0, 1.25, -1.85], zoom: 1.0 },
  // top-down onto the concrete block
  {
    at: T.steckt,
    from: [0.85, 3.4, 0.15],
    to: [0.5, 3.0, -0.45],
    look: [0, 1.5, -1.65],
    zoom: 1.0,
  },
  // the bathroom: sun beam, tub, window with the Dom
  { at: T.unter, from: [2.7, 3.0, 5.4], to: [2.1, 2.7, 4.5], look: [-0.3, 1.5, -1.8], zoom: 1.0 },
  // block next to the crate of water
  {
    at: T.schwerer,
    from: [-0.4, 1.5, 3.7],
    to: [-0.75, 1.25, 3.25],
    look: [-2.1, 0.55, 1.4],
    zoom: 1.0,
  },
  // whip back to the machine
  {
    at: T.wozu,
    from: [-1.35, 1.5, 1.6],
    to: [-0.85, 1.3, 1.1],
    look: [0, 1.0, -1.85],
    zoom: 1.0,
    whip: 1,
  },
  // porthole macro: the drum races
  {
    at: T.schleudern,
    from: [0.45, 1.05, 0.25],
    to: [0.2, 0.92, -0.25],
    look: [0, 0.85, -1.3],
    zoom: 1.0,
  },
  {
    at: T.dass1,
    from: [-0.55, 0.75, 0.1],
    to: [-0.32, 0.82, -0.3],
    look: [0, 0.85, -1.3],
    zoom: 1.0,
  },
  // x-ray side cutaway: water shoots out through the holes
  { at: T.wasser2, from: [2.4, 1.35, 0.4], to: [1.75, 1.05, -0.45], look: PORT, zoom: 1.0 },
  // the wet dog shakes on the bath mat
  { at: T.hund, from: [0.4, 0.95, 4.6], to: [0.8, 0.85, 4.1], look: [1.9, 0.6, 2.6], zoom: 1.0 },
  // x-ray front: the laundry inside the drum
  { at: T.nur, from: [0.25, 1.15, 1.0], to: [0.1, 1.0, 0.45], look: PORT, zoom: 1.0 },
  { at: T.jeans, from: [-0.5, 0.95, 0.35], to: [-0.3, 0.9, 0.0], look: PORT, zoom: 1.0 },
  // the clump yanks the whole machine
  { at: T.dieser, from: [2.3, 1.9, 2.3], to: [1.8, 1.6, 1.8], look: [0, 0.95, -1.85], zoom: 1.0 },
  { at: T.unwucht, from: [0.9, 1.1, 0.6], to: [0.6, 1.0, 0.2], look: PORT, zoom: 1.0 },
  // the block lifts out
  { at: T.rate, from: [1.5, 3.4, 1.3], to: [1.15, 3.1, 0.85], look: [0, 1.6, -1.85], zoom: 1.0 },
  // floor level: it hops towards us
  { at: T.huepft, from: [1.1, 0.45, 2.9], to: [0.9, 0.42, 2.6], look: [0, 1.0, -1.4], zoom: 1.0 },
  // high: it wanders across the bathroom, the dog watches
  { at: T.wandert, from: [3.2, 4.4, 4.6], to: [2.8, 4.0, 4.0], look: [0.2, 0.7, 0.2], zoom: 1.0 },
  // Übrigens: back in place, the drum starts, stops, turns again
  { at: T.fakt, from: [0.55, 1.15, 0.5], to: [0.35, 1.0, 0.1], look: [0, 0.85, -1.3], zoom: 1.0 },
  {
    at: T.stoppt,
    from: [-0.6, 0.85, 0.3],
    to: [-0.4, 0.88, -0.05],
    look: [0, 0.85, -1.3],
    zoom: 1.0,
  },
  { at: T.schuettelt2, from: [0.2, 1.1, 0.9], to: [0.05, 0.98, 0.4], look: PORT, zoom: 1.0 },
  // payoff: the block drops back in
  { at: T.beton3, from: [1.6, 3.2, 1.2], to: [1.25, 2.8, 0.75], look: [0, 1.4, -1.85], zoom: 1.0 },
  // x-ray side: drum rages, machine stands
  { at: T.trommel2, from: [2.2, 1.25, 0.6], to: [1.8, 1.1, 0.0], look: PORT, zoom: 1.0 },
  // hero: the machine stands still
  {
    at: T.maschine2,
    from: [-0.4, 0.55, 2.2],
    to: [-0.25, 0.6, 1.6],
    look: [0, 1.05, -1.85],
    zoom: 1.0,
  },
  // CTA: the bathroom, machine humming, dog next to it
  { at: T.ist, from: [3.0, 2.6, 5.6], to: [2.4, 2.3, 4.8], look: [0, 1.0, -1.2], zoom: 1.0 },
  {
    at: T.schreibs,
    from: [-1.6, 1.4, 2.6],
    to: [-1.2, 1.25, 2.0],
    look: [0.4, 0.9, -1.2],
    zoom: 1.0,
  },
];

export const LABELS = [
  { text: "Betonklotz", at: T.steckt + 0.2, until: T.schwerer, pos: [0, 1.62, -1.6], side: 1 },
  { text: "Trommel", at: T.trommel1, until: T.dass1, pos: [0.3, 0.95, -1.3], side: -1 },
  { text: "Unwucht", at: T.unwucht, until: T.rate, pos: [0, 0.85, -1.4], side: 1 },
];

export const HIGHLIGHTS = [
  { kind: "shake", at: 0.75, dur: 0.45, amp: 0.9 }, // the lid blows off
  { kind: "zoom", at: T.steckt + 0.1, amount: 0.3 },
  { kind: "zoom", at: T.k130, amount: 0.35 },
  { kind: "slowmo", at: T.wasser2, until: T.hund, speed: 0.4 }, // water through the holes
  { kind: "shake", at: T.unwucht, dur: 0.6, amp: 0.7 },
  { kind: "flash", at: T.huepft },
  { kind: "slowmo", at: T.huepft, until: T.wandert, speed: 0.45 },
  { kind: "shake", at: T.wandert + 0.3, dur: 0.4, amp: 0.6 },
  { kind: "shake", at: T.beton3 + 0.45, dur: 0.55, amp: 1 }, // the block lands
  { kind: "zoom", at: T.schwer, amount: 0.3 },
  { kind: "zoom", at: T.stehen, amount: 0.3 },
];

export const SFX = [
  { s: "schleudern", at: 0.0, dur: T.unter - 0.1, db: -14 }, // spin motor on frame 0
  { s: "rumpel", at: 0.75, db: -8 }, // lid blows off
  { s: "rumpel", at: T.schwerer + 0.25, db: -10 }, // block lands next to the crate
  { s: "schleudern", at: T.schleudern, dur: T.hund - T.schleudern, db: -16 },
  { s: "rauschen", at: T.wasser2, dur: 1.6, db: -16 },
  { s: "schleudern", at: T.dieser, dur: T.rate - T.dieser, db: -15 },
  { s: "rumpel", at: T.huepft + 0.15, db: -9 },
  { s: "rumpel", at: T.wandert + 0.3, db: -10 },
  { s: "rumpel", at: T.bad, db: -11 },
  { s: "rumpel", at: T.beton3 + 0.45, db: -6 }, // block drops back in
  { s: "schleudern", at: T.trommel2, dur: T.ist - T.trommel2, db: -15 },
];
