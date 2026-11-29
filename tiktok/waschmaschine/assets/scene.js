// #100 Waschmaschine — the spin cycle, the unbalanced jeans and the concrete
// block that keeps the machine from walking across the bathroom.
import {
  THREE,
  ramp,
  smooth,
  pop,
  V,
  rng,
  real,
  roundedBox,
  roundedRect,
  ground,
  xrayMaterial,
  setXray,
  makeArrowSet,
  animateArrows,
  forceMat,
  showNope,
  labels,
  puff,
  highlights,
  shotCamera,
  renderFrame,
  start,
} from "./world.js";
import { mk, canvasTex } from "./set.js";
import { gauge } from "./hud.js";
import { T, shots, LABELS, HIGHLIGHTS } from "./beats.js";

highlights(HIGHLIGHTS);
const R = rng(1001);

// ---------------------------------------------------------------- the machine
// local origin = floor under the machine centre; front face at z = +0.6
const HOME = V(0, 0, -1.85);
const wm = new THREE.Group();
wm.position.copy(HOME);
ground.add(wm);
const body = new THREE.Group(); // everything that shakes
wm.add(body);

const shellMat = xrayMaterial(0xf3f3f0);
shellMat.roughness = 0.35;
// open-top shell: back + sides + a front plate with the porthole hole
// (the lid on top is separate and blows off in the hook)
mk(roundedBox(1.2, 1.62, 0.05, 0.02), shellMat, 0, 0.83, -0.575, { parent: body });
for (const x of [-0.575, 0.575])
  mk(roundedBox(0.05, 1.62, 1.2, 0.02), shellMat, x, 0.83, 0, { parent: body });
{
  const s = roundedRect(1.2, 1.62, 0.07);
  const hole = new THREE.Path();
  hole.absarc(0, 0.83, 0.4, 0, Math.PI * 2, true);
  s.holes.push(hole);
  const g = new THREE.ExtrudeGeometry(s, {
    depth: 0.04,
    bevelEnabled: true,
    bevelSize: 0.012,
    bevelThickness: 0.012,
    bevelSegments: 3,
    curveSegments: 48,
  });
  mk(g, shellMat, 0, 0.02, 0.545, { parent: body });
}
// plinth
mk(roundedBox(1.16, 0.08, 1.1, 0.02), real.plastic(0xcfcfcb), 0, 0.04, 0.02, { parent: body });
// feet
for (const [x, z] of [
  [-0.48, -0.48],
  [0.48, -0.48],
  [-0.48, 0.48],
  [0.48, 0.48],
])
  mk(new THREE.CylinderGeometry(0.05, 0.06, 0.04, 14), real.rubber(), x, 0.02, z, { parent: body });

// control strip: drawer, display, knob
const panelMat = xrayMaterial(0xe7e7e3);
mk(roundedBox(1.16, 0.24, 0.04, 0.02), panelMat, 0, 1.5, 0.6, { parent: body });
mk(roundedBox(0.34, 0.15, 0.05, 0.03), real.plastic(0xf6f6f3), -0.34, 1.5, 0.62, { parent: body });
const knob = mk(
  new THREE.CylinderGeometry(0.09, 0.09, 0.06, 32),
  real.metal(0xc8ccd2, { roughness: 0.25 }),
  0.38,
  1.5,
  0.63,
  {
    parent: body,
  },
);
knob.rotation.x = Math.PI / 2;
// display: canvas texture, redrawn when its text changes
const dispCanvas = document.createElement("canvas");
dispCanvas.width = 256;
dispCanvas.height = 96;
const dispTex = new THREE.CanvasTexture(dispCanvas);
dispTex.colorSpace = THREE.SRGBColorSpace;
let dispText = null;
const setDisplay = (txt, col = "#7dfcff") => {
  if (txt === dispText) return;
  dispText = txt;
  const g = dispCanvas.getContext("2d");
  g.fillStyle = "#0b1418";
  g.fillRect(0, 0, 256, 96);
  g.fillStyle = col;
  g.font = "bold 52px monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(txt, 128, 50);
  dispTex.needsUpdate = true;
};
setDisplay("1400");
mk(
  new THREE.PlaneGeometry(0.3, 0.11),
  new THREE.MeshBasicMaterial({ map: dispTex, toneMapped: false }),
  0.04,
  1.5,
  0.627,
  {
    parent: body,
    cast: false,
  },
);

// porthole: chrome ring, dark gasket, glass dome
const PZ = 0.6;
const PY = 0.85;
mk(
  new THREE.TorusGeometry(0.43, 0.06, 18, 64),
  real.metal(0xd6dadf, { roughness: 0.15 }),
  0,
  PY,
  PZ + 0.03,
  { parent: body },
);
mk(new THREE.TorusGeometry(0.36, 0.045, 14, 64), real.rubber(0x3a3d42), 0, PY, PZ + 0.01, {
  parent: body,
});
const dome = mk(
  new THREE.SphereGeometry(0.42, 40, 16, 0, Math.PI * 2, 0, 0.55),
  real.glass(0xdde8ef, { opacity: 0.16 }),
  0,
  PY,
  PZ - 0.32,
  { parent: body, cast: false },
);
dome.rotation.x = Math.PI / 2;
mk(roundedBox(0.08, 0.16, 0.06, 0.02), real.plastic(0xd0d0cc), 0.46, PY, PZ + 0.05, {
  parent: body,
});

// tub (outer drum) — also turns to glass in x-ray
const tubMat = xrayMaterial(0x9aa1a8);
const tub = mk(new THREE.CylinderGeometry(0.52, 0.52, 0.85, 40, 1, true), tubMat, 0, PY, 0.05, {
  parent: body,
});
tub.rotation.x = Math.PI / 2;
tub.material.side = THREE.DoubleSide;
// springs from the top to the tub
const springMat = real.metal(0x8a8f96, { roughness: 0.35 });
for (const x of [-0.32, 0.32]) {
  const pts = [];
  for (let k = 0; k <= 80; k++) {
    const f = k / 80;
    const a = f * Math.PI * 2 * 9;
    pts.push(V(x + Math.cos(a) * 0.04, 1.32 - f * 0.22, -0.1 + Math.sin(a) * 0.04));
  }
  mk(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 240, 0.01, 6), springMat, 0, 0, 0, {
    parent: body,
  });
}

// drum: perforated steel, spins about z
const drumTex = canvasTex(512, 256, (g, w, h) => {
  const grd = g.createLinearGradient(0, 0, 0, h);
  grd.addColorStop(0, "#c9ced4");
  grd.addColorStop(1, "#aeb4bb");
  g.fillStyle = grd;
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#2b2f35";
  for (let y = 10; y < h; y += 20)
    for (let x = (y / 20) % 2 ? 10 : 0; x < w; x += 20) {
      g.beginPath();
      g.arc(x, y, 3.2, 0, 7);
      g.fill();
    }
});
drumTex.wrapS = drumTex.wrapT = THREE.RepeatWrapping;
drumTex.repeat.set(3, 1);
const drum = new THREE.Group();
drum.position.set(0, PY, 0.08);
body.add(drum);
const drumMat = real.metal(0xd7dce2, { roughness: 0.28, map: drumTex, side: THREE.DoubleSide });
mk(new THREE.CylinderGeometry(0.46, 0.46, 0.75, 48, 1, true), drumMat, 0, 0, 0, {
  parent: drum,
}).rotation.x = Math.PI / 2;
mk(new THREE.CircleGeometry(0.46, 48), drumMat, 0, 0, -0.375, { parent: drum });
// three lifters
for (let k = 0; k < 3; k++) {
  const a = (k / 3) * Math.PI * 2;
  const l = mk(
    roundedBox(0.09, 0.08, 0.7, 0.03),
    real.metal(0xe3e6ea, { roughness: 0.3 }),
    Math.cos(a) * 0.42,
    Math.sin(a) * 0.42,
    0,
    {
      parent: drum,
    },
  );
  l.rotation.z = a + Math.PI / 2;
}
// motion-blur swirl in front of the drum when it races
const blurMat = new THREE.MeshBasicMaterial({
  map: drumTex,
  transparent: true,
  opacity: 0,
  depthWrite: false,
  color: 0xb8c0c8,
});
mk(new THREE.RingGeometry(0.12, 0.46, 48, 1), blurMat, 0, 0, 0.3, {
  parent: drum,
  cast: false,
});

// laundry: blobs on the inner wall; jeans = the blue ones (the clump)
const CLOTHES = [
  { c: 0x2f4f86, s: [0.2, 0.15, 0.3], jeans: true },
  { c: 0x355a94, s: [0.18, 0.14, 0.28], jeans: true },
  { c: 0x2a4778, s: [0.19, 0.15, 0.26], jeans: true },
  { c: 0xd94f4f, s: [0.15, 0.1, 0.25] },
  { c: 0xf2f0ea, s: [0.16, 0.1, 0.27] },
  { c: 0x6aa86a, s: [0.14, 0.1, 0.24] },
  { c: 0xf0c94a, s: [0.13, 0.09, 0.22] },
  { c: 0xf2f0ea, s: [0.14, 0.1, 0.25] },
];
const clothes = CLOTHES.map((d, i) => {
  const m = mk(new THREE.SphereGeometry(1, 18, 12), real.fabric(d.c), 0, 0, 0, { parent: drum });
  m.scale.set(...d.s);
  m.userData = { ...d, i, zz: -0.2 + (i % 3) * 0.2 };
  return m;
});
// even spread (0) ↔ clumped on one side (1)
function placeClothes(c, t) {
  const N = clothes.length;
  for (const m of clothes) {
    const i = m.userData.i;
    const even = (i / N) * Math.PI * 2;
    const order = m.userData.jeans ? i - 1 : i < 5 ? i - 6 : i - 1.5;
    const clump = Math.PI * 0.5 + order * 0.24;
    const a = even + (clump - even) * c;
    const r = 0.37 - (m.userData.jeans ? 0.03 : 0);
    m.position.set(Math.cos(a) * r, Math.sin(a) * r, m.userData.zz + Math.sin(t * 2 + i) * 0.01);
    m.rotation.z = a + Math.PI / 2;
  }
}
// the clump's pull: an arrow from the drum centre towards the jeans
const pull = new THREE.Group();
drum.add(pull);
const pullArrow = makeArrowSet([[V(0, 0.05, 0.3), V(0, 0.75, 0.3)]], {
  parent: pull,
  mat: forceMat,
  r: 0.035,
  amp: 0,
});

// ---------------------------------------------------------------- lid + concrete block
const lid = mk(
  roundedBox(1.22, 0.05, 1.22, 0.02),
  real.plastic(0xf6f6f3, { roughness: 0.4 }),
  0,
  1.665,
  0,
  { parent: body },
);
const concreteTex = canvasTex(256, 128, (g, w, h) => {
  g.fillStyle = "#9a9a97";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 900; i++) {
    const v = 120 + R() * 60;
    g.fillStyle = `rgba(${v},${v},${v - 2},0.5)`;
    g.fillRect(R() * w, R() * h, 1 + R() * 3, 1 + R() * 3);
  }
  for (let i = 0; i < 40; i++) {
    g.fillStyle = "rgba(40,40,40,0.5)";
    g.beginPath();
    g.arc(R() * w, R() * h, 1 + R() * 2.5, 0, 7);
    g.fill();
  }
});
const concreteMat = new THREE.MeshStandardMaterial({
  map: concreteTex,
  roughness: 0.95,
  emissive: 0xffe2a0,
  emissiveIntensity: 0,
});
const block = mk(roundedBox(1.0, 0.24, 0.34, 0.04, 3), concreteMat, 0, 1.47, 0.32, {
  parent: body,
});
// a second, identical block that drops next to the crate (comparison)
const blockTwin = mk(
  roundedBox(1.0, 0.24, 0.34, 0.04, 3),
  new THREE.MeshStandardMaterial({ map: concreteTex, roughness: 0.95 }),
  -1.55,
  0.12,
  1.35,
);
blockTwin.rotation.y = 0.35;

// ---------------------------------------------------------------- water flying out (x-ray)
const dropMat = new THREE.MeshStandardMaterial({
  color: 0x8fd3ff,
  emissive: 0x2a8fd6,
  emissiveIntensity: 0.5,
  roughness: 0.1,
});
const NDROP = 110;
const drops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.018, 8, 6), dropMat, NDROP);
drops.frustumCulled = false;
drops.userData.noAO = true;
body.add(drops);
const dropSeed = Array.from({ length: NDROP }, () => [R() * Math.PI * 2, R(), -0.3 + R() * 0.6]);
const m4 = new THREE.Matrix4();
const q = new THREE.Quaternion();
const sc = new THREE.Vector3();
const pv = new THREE.Vector3();
function waterOut(t, k) {
  for (let i = 0; i < NDROP; i++) {
    const [a0, ph, z] = dropSeed[i];
    const u = (t * 1.6 + ph) % 1;
    const a = a0 + t * 3;
    const r = 0.46 + u * 0.12;
    const fall = u > 0.6 ? (u - 0.6) * 0.5 : 0;
    pv.set(Math.cos(a) * r, Math.sin(a) * r - fall, z);
    pv.y += PY;
    pv.z += 0.08;
    sc.setScalar(k > 0 ? k * (1 - u * 0.4) : 0.0001);
    m4.compose(pv, q, sc);
    drops.setMatrixAt(i, m4);
  }
  drops.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------- the dog on the bath mat
const dog = new THREE.Group();
dog.position.set(1.9, 0, 2.6);
dog.rotation.y = -0.75;
ground.add(dog);
const fur = real.fabric(0xb9863e);
const furDark = real.fabric(0x8a5f28);
const dogBody = new THREE.Group(); // rolls when shaking (axis = along the body, z)
dogBody.position.y = 0.62;
dog.add(dogBody);
mk(new THREE.CapsuleGeometry(0.26, 0.62, 8, 16), fur, 0, 0, 0, { parent: dogBody }).rotation.x =
  Math.PI / 2;
const head = new THREE.Group();
head.position.set(0, 0.22, 0.5);
dogBody.add(head);
mk(new THREE.SphereGeometry(0.21, 20, 14), fur, 0, 0.05, 0.05, { parent: head });
mk(new THREE.CapsuleGeometry(0.09, 0.14, 6, 12), fur, 0, -0.02, 0.24, { parent: head }).rotation.x =
  Math.PI / 2;
mk(new THREE.SphereGeometry(0.045, 12, 8), real.rubber(0x1c1c1e), 0, 0.01, 0.35, { parent: head });
for (const x of [-0.09, 0.09])
  mk(new THREE.SphereGeometry(0.03, 10, 8), real.gloss(0x111111), x, 0.1, 0.2, { parent: head });
const ears = [-1, 1].map((sx) => {
  const e = mk(new THREE.SphereGeometry(0.1, 12, 8), furDark, sx * 0.18, 0.02, 0.02, {
    parent: head,
  });
  e.scale.set(0.45, 1.3, 0.9);
  return e;
});
const legs = [];
for (const [x, z] of [
  [-0.15, 0.3],
  [0.15, 0.3],
  [-0.15, -0.3],
  [0.15, -0.3],
])
  legs.push(mk(new THREE.CapsuleGeometry(0.06, 0.4, 6, 10), fur, x, 0.27, z, { parent: dog }));
const tail = new THREE.Group();
tail.position.set(0, 0.7, -0.42);
dog.add(tail);
mk(new THREE.CapsuleGeometry(0.04, 0.32, 6, 10), fur, 0, 0.12, -0.08, { parent: tail }).rotation.x =
  -0.7;
// droplets flung off the fur
const NDD = 90;
const dogDrops = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 8, 6), dropMat, NDD);
dogDrops.frustumCulled = false;
dogDrops.userData.noAO = true;
dog.add(dogDrops);
const ddSeed = Array.from({ length: NDD }, () => [
  R() * Math.PI * 2,
  R(),
  -0.4 + R() * 0.8,
  0.8 + R() * 0.8,
]);
function dogShake(t, k) {
  for (let i = 0; i < NDD; i++) {
    const [a, ph, z, sp] = ddSeed[i];
    const u = (t * 1.3 + ph) % 1;
    const r = 0.27 + u * sp;
    pv.set(Math.cos(a) * r, 0.62 + Math.sin(a) * r * 0.8 - u * u * 0.9, z);
    sc.setScalar(k > 0.01 ? k * (1 - u) : 0.0001);
    m4.compose(pv, q, sc);
    dogDrops.setMatrixAt(i, m4);
  }
  dogDrops.instanceMatrix.needsUpdate = true;
}

// ---------------------------------------------------------------- drum speed → angle (deterministic table)
const FAST = 2.1; // visible rev/s (a real 1400 rpm would strobe)
function speed(t) {
  if (t < T.fakt) return FAST;
  if (t < T.dreht2) return 0.35 * (1 - ramp(t, T.fakt, T.fakt + 0.4)) + 0.35;
  if (t < T.stoppt) return 0.35 + 1.1 * smooth(ramp(t, T.dreht2, T.dreht2 + 0.5));
  if (t < T.dreht3) return 1.45 * (1 - smooth(ramp(t, T.stoppt, T.stoppt + 0.35)));
  if (t < T.beton3) return -0.45 * smooth(ramp(t, T.dreht3, T.dreht3 + 0.4));
  return -0.45 + (FAST + 0.45) * smooth(ramp(t, T.beton3 + 0.3, T.beton3 + 1.4));
}
const DT = 1 / 240;
const ANG = [0];
for (let i = 1; i <= 60 / DT; i++) ANG.push(ANG[i - 1] + speed(i * DT) * DT * Math.PI * 2);
const angleAt = (t) => {
  const x = Math.max(0, t) / DT;
  const i = Math.min(ANG.length - 2, Math.floor(x));
  return ANG[i] + (ANG[i + 1] - ANG[i]) * (x - i);
};

// how much the laundry is clumped
function clumpAt(t) {
  if (t < T.nur) return 0.55;
  if (t < T.fakt) return 0.55 + 0.45 * smooth(ramp(t, T.jeans, T.jeans + 0.8));
  if (t < T.beton3) return 1 - smooth(ramp(t, T.dreht3, T.schuettelt2 + 1.0));
  return 0.75;
}

const applyCamera = shotCamera(shots);

// ---------------------------------------------------------------- render
function renderAt(t) {
  const th = angleAt(t);
  const spd = Math.abs(speed(t));
  drum.rotation.z = th;
  blurMat.opacity = 0.55 * smooth(ramp(spd, 1.2, 2.0));
  const c = clumpAt(t);
  placeClothes(c, t);

  // ---- concrete in / out
  const out = smooth(ramp(t, T.rate + 0.25, T.beton2 + 0.4)); // lifts out
  const back = ramp(t, T.beton3, T.beton3 + 0.45); // drops back in
  let blockY = 1.47;
  let blockVis = true;
  if (t >= T.rate && t < T.beton3) {
    blockY = 1.47 + out * 2.2;
    blockVis = out < 0.98;
    block.scale.setScalar(1 - out * 0.3);
  } else if (t >= T.beton3) {
    blockY = 1.47 + 2.4 * (1 - back * back);
    block.scale.setScalar(1);
  } else block.scale.setScalar(1);
  // between the hop and the payoff the machine runs without its block
  if (t >= T.fakt && t < T.beton3) blockVis = false;
  block.position.y = blockY;
  block.visible = blockVis;
  concreteMat.emissiveIntensity =
    0.18 * (pop(t, T.steckt, T.wozu) + pop(t, T.beton3, T.maschine2 + 0.6));
  puff("block", t, T.beton3 + 0.45, HOME.x, 1.7, HOME.z + 0.3, 1.0);
  showNope(pop(t, T.beton2, T.huepft), HOME.x, 2.9, HOME.z + 0.2, 0.55);

  // ---- the lid blows off on frame ~0.75 and ends leaning against the wall
  const lf = ramp(t, 0.72, 1.35);
  if (t < 0.72) {
    lid.position.set(0, 1.665 + Math.abs(Math.sin(t * 40)) * 0.012, 0);
    lid.rotation.set(0, 0, 0);
  } else {
    const e = smooth(lf);
    lid.position.set(1.05 * e, 1.665 + Math.sin(e * Math.PI) * 1.2 - e * 0.85, -0.82 * e);
    lid.rotation.set(-1.25 * e, 0.0, 0.25 * Math.sin(e * Math.PI) - 0.08 * e);
  }

  // ---- the twin block lands next to the crate of water
  const tw = ramp(t, T.schwerer - 0.15, T.schwerer + 0.25);
  blockTwin.visible = t >= T.schwerer - 0.15 && t < T.wozu;
  blockTwin.position.y = 0.12 + 1.6 * (1 - tw * tw);
  puff("twin", t, T.schwerer + 0.25, -1.55, 0.05, 1.35, 0.8);

  // ---- shaking / hopping
  const noBlock = t >= T.rate + 0.6 && t < T.fakt;
  let amp = 0.012 * c * Math.min(1, spd / FAST);
  if (t >= T.dieser && t < T.rate) amp = 0.035;
  if (t >= T.unwucht && t < T.rate) amp = 0.05;
  if (t >= T.beton3 + 0.5) amp = 0.004; // with the block: it stands
  body.position.set(
    Math.cos(th) * amp + Math.sin(t * 61) * amp * 0.25,
    Math.abs(Math.sin(th)) * amp * 0.5,
    Math.sin(t * 47) * amp * 0.25,
  );
  body.rotation.set(0, 0, Math.cos(th) * amp * 0.6);
  wm.position.copy(HOME);
  wm.rotation.set(0, 0, 0);
  if (noBlock) {
    // hops: 3 per second, walks towards the camera and drifts right
    const s = t - (T.rate + 0.6);
    const walk = smooth(ramp(t, T.huepft, T.fakt - 0.15));
    const hop = Math.abs(Math.sin(s * Math.PI * 2.6));
    const big = smooth(ramp(t, T.huepft - 0.5, T.huepft));
    wm.position.set(
      HOME.x + walk * 0.9 + Math.sin(s * 5) * 0.05,
      hop * (0.05 + 0.36 * big),
      HOME.z + walk * 2.7,
    );
    wm.rotation.set(
      Math.sin(s * 8.2) * 0.06 * big,
      Math.sin(s * 3.1) * 0.25 * big,
      Math.cos(s * 8.2) * 0.07 * big,
    );
  }

  // ---- x-ray: shell + tub turn to glass while explaining the inside
  const xr = Math.max(
    smooth(ramp(t, T.wasser2 - 0.2, T.wasser2 + 0.2)) * (1 - ramp(t, T.hund - 0.05, T.hund)),
    smooth(ramp(t, T.nur - 0.2, T.nur + 0.2)) * (1 - ramp(t, T.rate - 0.05, T.rate)),
    smooth(ramp(t, T.schuettelt2 - 0.2, T.schuettelt2 + 0.2)) *
      (1 - ramp(t, T.beton3 - 0.05, T.beton3)),
    smooth(ramp(t, T.trommel2 - 0.2, T.trommel2 + 0.2)) *
      (1 - ramp(t, T.maschine2 - 0.05, T.maschine2)),
  );
  setXray([shellMat, panelMat], xr);
  setXray([tubMat], xr * 0.9);

  // water through the holes (slow-mo shot) + a hint in every spin close-up
  waterOut(t, Math.max(pop(t, T.wasser2, T.hund), 0.4 * pop(t, T.schleudern, T.wasser2)));

  // the clump's pull + its direction
  pull.rotation.z = Math.PI * 0.5 - Math.PI * 0.5; // arrow points along +y in drum space = towards the clump
  animateArrows(pullArrow, t, pop(t, T.dieser, T.rate));

  // ---- the machine's display
  if (t >= T.fakt && t < T.beton3)
    setDisplay(t < T.stoppt ? "CHECK" : t < T.dreht3 ? "STOP" : "VERTEIL", "#ffd23f");
  else if (t >= T.unwucht && t < T.rate) setDisplay("UNWUCHT", "#ff5a4a");
  else setDisplay("1400");
  knob.rotation.y = t < 0.3 ? 0 : 0.6;

  // ---- dog: breathes, wags, shakes, watches the machine
  const shake = pop(t, T.hund + 0.15, T.nur, 0.2);
  dogBody.rotation.z = Math.sin(t * 38) * 0.55 * shake;
  head.rotation.z = Math.sin(t * 38 + 0.6) * 0.7 * shake;
  for (const [i, e] of ears.entries())
    e.rotation.z = (i ? 1 : -1) * (0.2 + Math.abs(Math.sin(t * 38)) * 1.2 * shake);
  dogBody.position.y = 0.62 + Math.sin(t * 2.4) * 0.008;
  tail.rotation.y = Math.sin(t * 9) * 0.5;
  head.rotation.y =
    0.35 * smooth(ramp(t, T.huepft, T.wandert)) * (1 - ramp(t, T.fakt, T.fakt + 0.1));
  dogShake(t, shake);
  for (const l of legs) l.visible = true;

  // ---- HUD: the drum rim's speed
  const kg = pop(t, T.k130 - 0.25, T.wasser2);
  gauge("rand", kg, {
    label: "TROMMELRAND",
    value: 130 * smooth(ramp(t, T.k130 - 0.25, T.k130 + 0.4)),
    max: 160,
    unit: "km/h",
    x: 540,
    y: 430,
  });

  labels(t, LABELS);
  applyCamera(t);
  renderFrame();
}

start(renderAt);
