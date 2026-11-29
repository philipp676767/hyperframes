// #101 Pilot aus dem Cockpit — BA 5390, 10 June 1990.
// Three places: the twin-jet (rear engines, T-tail) above the summer cloud
// deck over southern England (set.js), the cockpit at true scale (CKP:
// captain, first officer, steward, chief steward, the windscreen with its 90
// screws) and a cabin seat with your coffee (CAB).
import {
  THREE,
  ramp,
  smooth,
  lerp,
  clamp01,
  pop,
  V,
  rng,
  scene,
  flat,
  real,
  roundedBox,
  roundedRect,
  labels,
  puff,
  highlights,
  shotCamera,
  renderFrame,
  start,
  makeArrowSet,
  animateArrows,
  forceMat,
  showPanel,
  LED,
} from "./world.js";
import { blueLights } from "./set.js";
import { createHand } from "./hand.js";
import { gauge, readout, stopwatch } from "./hud.js";
import { T, shots, LABELS, HIGHLIGHTS, RW } from "./beats.js";

highlights(HIGHLIGHTS);
const R0 = rng(10101);

// ================================================================ places
const CKP = V(70, 34, -40); // cockpit set (metres, forward +x)
const CAB = V(-70, 34, -40); // cabin seat (metres, forward +x, window at z -0.6)
const PLANE_POS = V(0, 16, 0);
const PANE_POS = V(0, 0, 0); // the flying windscreen (world), for its label
const RELS = { plane: PLANE_POS, ckp: CKP, cab: CAB, pane: PANE_POS };
for (const s of shots) if (typeof s.rel === "string") s.rel = RELS[s.rel];

function add(parent, geo, mat, x = 0, y = 0, z = 0, shadow = true) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = shadow;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
const glow = (color, i = 2) => flat(color, { emissive: color, emissiveIntensity: i });

// ================================================================ crew figures
// Facing +x, origin at the pelvis. Joints are groups so poses can be mixed.
function crewman({
  shirt = 0xf4f6f8,
  trousers = 0x1c2333,
  skin = 0xe6b48e,
  hair = 0x3b2a1e,
  tie = 0x1a2240,
  stripes = true,
  vest = null,
  bald = false,
}) {
  const g = new THREE.Group();
  const mShirt = real.fabric(shirt);
  const mTr = real.fabric(trousers);
  const mSkin = real.skin(skin);
  const mHair = real.fabric(hair, { roughness: 0.9 });
  add(g, roundedBox(0.22, 0.16, 0.34, 0.06), mTr, 0, 0, 0);
  const torso = new THREE.Group();
  g.add(torso);
  add(torso, roundedBox(0.23, 0.52, 0.38, 0.09), vest ? real.fabric(vest) : mShirt, 0, 0.3, 0);
  if (vest) add(torso, roundedBox(0.02, 0.2, 0.1, 0.01), mShirt, 0.115, 0.46, 0);
  add(torso, roundedBox(0.235, 0.05, 0.37, 0.02), real.plastic(0x15151a), 0, 0.07, 0);
  add(torso, roundedBox(0.02, 0.045, 0.06, 0.008), real.metal(0xd8c27a), 0.12, 0.07, 0);
  add(torso, roundedBox(0.02, 0.3, 0.05, 0.01), real.fabric(tie), 0.118, 0.38, 0);
  if (stripes)
    for (const s of [-1, 1]) {
      add(torso, roundedBox(0.12, 0.02, 0.06, 0.008), real.fabric(0x14182a), 0, 0.555, s * 0.15);
      for (let k = 0; k < 4; k++)
        add(
          torso,
          roundedBox(0.012, 0.022, 0.062, 0.004),
          real.metal(0xe0c060),
          -0.04 + k * 0.025,
          0.567,
          s * 0.15,
          false,
        );
    }
  add(torso, new THREE.CylinderGeometry(0.05, 0.055, 0.09, 16), mSkin, 0, 0.6, 0);
  const head = new THREE.Group();
  head.position.y = 0.66;
  torso.add(head);
  const skull = add(head, new THREE.SphereGeometry(0.105, 28, 20), mSkin, 0, 0.09, 0);
  skull.scale.set(1.0, 1.15, 0.92);
  if (!bald) {
    const h = add(
      head,
      new THREE.SphereGeometry(0.112, 28, 16, 0, Math.PI * 2, 0, 1.4),
      mHair,
      -0.012,
      0.11,
      0,
    );
    h.scale.set(1.0, 1.05, 0.95);
    h.rotation.z = 0.35;
  }
  add(head, roundedBox(0.04, 0.035, 0.025, 0.01), mSkin, 0.105, 0.07, 0, false);
  for (const s of [-1, 1]) {
    add(
      head,
      new THREE.SphereGeometry(0.012, 10, 8),
      flat(0x1b1b20),
      0.093,
      0.105,
      s * 0.036,
      false,
    );
    add(head, roundedBox(0.03, 0.05, 0.02, 0.01), mSkin, -0.005, 0.08, s * 0.1, false);
    add(head, roundedBox(0.012, 0.01, 0.035, 0.004), mHair, 0.098, 0.135, s * 0.038, false);
  }
  const arm = (s) => {
    const sh = new THREE.Group();
    sh.position.set(0, 0.5, s * 0.215);
    torso.add(sh);
    add(sh, new THREE.CapsuleGeometry(0.046, 0.2, 6, 14), mShirt, 0, -0.14, 0);
    const el = new THREE.Group();
    el.position.y = -0.29;
    sh.add(el);
    add(
      el,
      new THREE.CapsuleGeometry(0.04, 0.19, 6, 14),
      stripes || vest ? mShirt : mSkin,
      0,
      -0.12,
      0,
    );
    add(el, new THREE.CapsuleGeometry(0.036, 0.06, 6, 12), mSkin, 0, -0.27, 0);
    const hand = add(el, new THREE.SphereGeometry(0.045, 16, 12), mSkin, 0.0, -0.33, 0);
    hand.scale.set(0.8, 1.15, 0.55);
    return { sh, el };
  };
  const leg = (s) => {
    const hip = new THREE.Group();
    hip.position.set(0, -0.02, s * 0.095);
    g.add(hip);
    add(hip, new THREE.CapsuleGeometry(0.068, 0.3, 6, 14), mTr, 0, -0.2, 0);
    const knee = new THREE.Group();
    knee.position.y = -0.42;
    hip.add(knee);
    add(knee, new THREE.CapsuleGeometry(0.058, 0.3, 6, 14), mTr, 0, -0.2, 0);
    add(knee, roundedBox(0.24, 0.07, 0.1, 0.03), real.gloss(0x111114), 0.06, -0.42, 0);
    return { hip, knee };
  };
  return { g, torso, head, aL: arm(-1), aR: arm(1), lL: leg(-1), lR: leg(1) };
}
// pose = { torso:z, head:z, shL:[x,z], elL:z, shR:[x,z], elR:z, hipL:z, kneeL:z, hipR:z, kneeR:z }
function setPose(f, p) {
  f.torso.rotation.z = p.torso ?? 0;
  f.torso.rotation.x = p.torsoX ?? 0;
  f.head.rotation.z = p.head ?? 0;
  f.aL.sh.rotation.set(p.shL?.[0] ?? 0, 0, p.shL?.[1] ?? 0);
  f.aR.sh.rotation.set(p.shR?.[0] ?? 0, 0, p.shR?.[1] ?? 0);
  f.aL.el.rotation.z = p.elL ?? 0;
  f.aR.el.rotation.z = p.elR ?? 0;
  f.lL.hip.rotation.z = p.hipL ?? 0;
  f.lR.hip.rotation.z = p.hipR ?? 0;
  f.lL.knee.rotation.z = p.kneeL ?? 0;
  f.lR.knee.rotation.z = p.kneeR ?? 0;
}
function mixPose(a, b, k) {
  const o = {};
  for (const key of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const x = a[key] ?? (Array.isArray(b[key]) ? [0, 0] : 0);
    const y = b[key] ?? (Array.isArray(a[key]) ? [0, 0] : 0);
    o[key] = Array.isArray(x) ? [lerp(x[0], y[0], k), lerp(x[1], y[1], k)] : lerp(x, y, k);
  }
  return o;
}
const SEATED = {
  torso: 0.08,
  head: -0.05,
  shL: [0.12, 0.75],
  elL: 0.75,
  shR: [-0.12, 0.75],
  elR: 0.75,
  hipL: 1.5,
  kneeL: -1.45,
  hipR: 1.5,
  kneeR: -1.45,
};
const BELT = { ...SEATED, shL: [0.25, 0.35], elL: 1.35, shR: [-0.25, 0.35], elR: 1.35 };
// outside, back on the fuselage: arms thrown up over the head, legs back inside
const OUT = {
  torso: 0,
  head: 0.35,
  shL: [-0.5, 2.85],
  elL: 0.3,
  shR: [0.5, 2.7],
  elR: 0.25,
  hipL: -1.55,
  kneeL: 0.8,
  hipR: -1.6,
  kneeR: 0.85,
};

// ================================================================ the twin-jet
// unit scale (nose +x at x = 4, tail x = -4), group scaled 0.45
const plane = new THREE.Group();
plane.scale.setScalar(0.45);
scene.add(plane);
const pBody = new THREE.Group();
plane.add(pBody);
const R = 0.38;
function ringOf(x) {
  if (x > 2.55) {
    const k = clamp01((x - 2.55) / 1.45);
    return { r: Math.max(0.004, R * Math.pow(1 - k * k, 0.5)), y: -0.07 * k };
  }
  if (x < -2.1) {
    const k = clamp01((-2.1 - x) / 1.9);
    return { r: lerp(R, 0.08, Math.pow(k, 1.1)), y: 0.2 * Math.pow(k, 1.3) };
  }
  return { r: R, y: 0 };
}
{
  // fuselage: white top, dark blue belly (vertex colours)
  const NX = 140;
  const NA = 64;
  const pos = [];
  const col = [];
  const idx = [];
  const white = new THREE.Color(0xf6f7f9);
  const navy = new THREE.Color(0x1b2a5a);
  const c = new THREE.Color();
  for (let i = 0; i <= NX; i++) {
    const x = -4 + (8 * i) / NX;
    const { r, y } = ringOf(x);
    for (let j = 0; j <= NA; j++) {
      const a = (j / NA) * Math.PI * 2;
      const sa = Math.sin(a);
      pos.push(x, y + sa * r * 1.04, Math.cos(a) * r);
      c.copy(white).lerp(navy, smooth(clamp01((-sa - 0.12) / 0.08)));
      col.push(c.r, c.g, c.b);
    }
  }
  for (let i = 0; i < NX; i++)
    for (let j = 0; j < NA; j++) {
      const a = i * (NA + 1) + j;
      const b = a + NA + 1;
      idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  add(pBody, g, real.gloss(0xffffff, { roughness: 0.28, vertexColors: true }));
}
const paint = real.gloss(0xf6f7f9, { roughness: 0.26 });
const greyPaint = real.metal(0xd2d6dc, { roughness: 0.4 });
const navyPaint = real.gloss(0x1b2a5a, { roughness: 0.3 });
const red = real.gloss(0xc8202e, { roughness: 0.3 });
const darkGlass = real.gloss(0x141a24, { roughness: 0.08, metalness: 0.4 });
const holeMat = flat(0x07080b, { roughness: 1 });
{
  // cabin windows + a red cheat line
  const wg = new THREE.ShapeGeometry(roundedRect(0.07, 0.095, 0.03), 6);
  const list = [];
  for (let x = -2.0; x <= 2.45; x += 0.19) for (const s of [-1, 1]) list.push([x, s]);
  const inst = new THREE.InstancedMesh(wg, darkGlass, list.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  list.forEach(([x, s], i) => {
    q.setFromEuler(new THREE.Euler(0, s > 0 ? 0 : Math.PI, 0));
    m4.compose(V(x, 0.1, s * (R * 0.985 + 0.004)), q, V(1, 1, 1));
    inst.setMatrixAt(i, m4);
  });
  pBody.add(inst);
  for (const s of [-1, 1]) {
    const band = new THREE.Mesh(new THREE.PlaneGeometry(5.0, 0.03), red);
    band.position.set(0.15, -0.035, s * (R * 0.99 + 0.003));
    band.rotation.y = s > 0 ? 0 : Math.PI;
    pBody.add(band);
    for (const dx of [2.2, -1.85]) {
      const door = new THREE.Mesh(
        new THREE.ShapeGeometry(roundedRect(0.15, 0.28, 0.05), 4),
        flat(0xc9ccd2, { roughness: 0.4 }),
      );
      door.position.set(dx, 0.05, s * (R * 0.99 + 0.002));
      door.rotation.y = s > 0 ? 0 : Math.PI;
      pBody.add(door);
      const inner = new THREE.Mesh(
        new THREE.ShapeGeometry(roundedRect(0.135, 0.265, 0.045), 4),
        paint,
      );
      inner.position.set(dx, 0.05, s * (R * 0.99 + 0.0035));
      inner.rotation.y = s > 0 ? 0 : Math.PI;
      pBody.add(inner);
    }
  }
}
// cockpit windows: front pair + two side windows per side; the captain's
// front pane (left, z < 0) is the one that leaves
const COCKPIT = []; // { mesh, pos, normal }
for (const s of [-1, 1])
  for (let k = 0; k < 3; k++) {
    const x = [3.66, 3.5, 3.35][k];
    const a = [1.12, 0.72, 0.42][k];
    const { r, y } = ringOf(x);
    const w = new THREE.Mesh(roundedBox(0.13, 0.085, 0.008, 0.004), darkGlass);
    const p = V(x, y + Math.sin(a) * r * 1.035, s * Math.cos(a) * r * 1.0);
    w.position.copy(p);
    const n = V([0.9, 0.5, 0.35][k], Math.sin(a), s * Math.cos(a)).normalize();
    w.lookAt(p.clone().add(n));
    pBody.add(w);
    COCKPIT.push({ mesh: w, pos: p, normal: n, s, k });
  }
const capPane = COCKPIT.find((c) => c.s < 0 && c.k === 0);
// wings (low, swept) in (x, z), extruded down
function slab(pts, depth, mat, bevel = 0.018) {
  const sh = new THREE.Shape(pts.map(([a, b]) => new THREE.Vector2(a, b)));
  const g = new THREE.ExtrudeGeometry(sh, {
    depth,
    bevelEnabled: true,
    bevelSize: bevel,
    bevelThickness: bevel,
    bevelSegments: 3,
    curveSegments: 4,
  });
  return new THREE.Mesh(g, mat);
}
for (const s of [-1, 1]) {
  const w = slab(
    [
      [0.75, 0.2],
      [-0.75, 3.15],
      [-1.12, 3.15],
      [-0.85, 1.2],
      [-0.82, 0.2],
    ].map(([x, z]) => [x, z * s]),
    0.05,
    greyPaint,
  );
  w.geometry.rotateX(Math.PI / 2);
  w.position.y = -0.2;
  w.rotation.x = -s * 0.06;
  w.castShadow = true;
  pBody.add(w);
}
// rear engines on the fuselage + T-tail
for (const s of [-1, 1]) {
  const eng = new THREE.Group();
  const prof = [];
  for (let i = 0; i <= 24; i++) {
    const k = i / 24;
    prof.push(
      new THREE.Vector2(
        0.16 - 0.05 * Math.pow(k, 2) + 0.012 * Math.sin(k * Math.PI),
        -0.5 + 1.0 * k,
      ),
    );
  }
  const nac = add(eng, new THREE.LatheGeometry(prof, 40), paint);
  nac.rotation.z = -Math.PI / 2;
  const lip = add(
    eng,
    new THREE.TorusGeometry(0.16, 0.016, 10, 40),
    real.metal(0xcfd3d9, { roughness: 0.2 }),
    0.5,
    0,
    0,
  );
  lip.rotation.y = Math.PI / 2;
  const intake = add(
    eng,
    new THREE.CircleGeometry(0.155, 32),
    flat(0x15181d, { roughness: 0.6 }),
    0.47,
    0,
    0,
    false,
  );
  intake.rotation.y = Math.PI / 2;
  const band = add(
    eng,
    new THREE.CylinderGeometry(0.168, 0.168, 0.1, 40, 1, true),
    navyPaint,
    -0.15,
    0,
    0,
  );
  band.rotation.z = Math.PI / 2;
  add(eng, roundedBox(0.45, 0.06, 0.2, 0.02), greyPaint, -0.1, 0, -s * 0.16);
  eng.position.set(-2.55, 0.18, s * 0.62);
  pBody.add(eng);
}
{
  const fin = slab(
    [
      [-2.6, 0.2],
      [-3.45, 1.55],
      [-3.95, 1.55],
      [-3.82, 0.2],
    ],
    0.05,
    paint,
  );
  fin.position.z = -0.025;
  fin.castShadow = true;
  pBody.add(fin);
  for (const s of [-1, 1]) {
    const stripe = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.09), red);
    stripe.position.set(-3.45, 1.0, s * 0.03);
    stripe.rotation.set(0, s > 0 ? 0 : Math.PI, 0.95);
    pBody.add(stripe);
    const stripe2 = stripe.clone();
    stripe2.material = navyPaint;
    stripe2.position.set(-3.55, 0.85, s * 0.031);
    pBody.add(stripe2);
    const st = slab(
      [
        [-3.42, 0.03],
        [-3.82, 1.2],
        [-4.08, 1.2],
        [-4.02, 0.03],
      ].map(([x, z]) => [x, z * s]),
      0.03,
      paint,
      0.01,
    );
    st.geometry.rotateX(Math.PI / 2);
    st.position.y = 1.57;
    pBody.add(st);
  }
}
// nav + beacon lights
add(pBody, new THREE.SphereGeometry(0.035, 14, 10), glow(0xff2020, 3), -0.8, -0.18, -3.15, false);
add(pBody, new THREE.SphereGeometry(0.035, 14, 10), glow(0x20ff60, 3), -0.8, -0.18, 3.15, false);
const beaconMat = glow(0xff3020, 0);
add(pBody, new THREE.SphereGeometry(0.035, 12, 10), beaconMat, 0.3, R + 0.02, 0, false);
// landing gear (down for the landing)
const gear = new THREE.Group();
pBody.add(gear);
{
  const strutM = real.metal(0xbfc4cc, { roughness: 0.3 });
  const tyre = real.rubber(0x1d1e22);
  const leg = (x, z, rw) => {
    add(gear, new THREE.CylinderGeometry(0.025, 0.025, 0.4, 12), strutM, x, -R - 0.16, z);
    for (const dz of [-0.065, 0.065]) {
      const w = add(gear, new THREE.CylinderGeometry(rw, rw, 0.06, 28), tyre, x, -R - 0.37, z + dz);
      w.rotation.x = Math.PI / 2;
    }
  };
  leg(-0.35, 0.5, 0.1);
  leg(-0.35, -0.5, 0.1);
  leg(2.8, 0, 0.07);
}
// the pane that leaves (exterior), tumbling backwards over the jet
const flyPane = new THREE.Mesh(
  roundedBox(0.13, 0.085, 0.012, 0.014),
  real.glass(0xcfe6f5, { opacity: 0.55 }),
);
pBody.add(flyPane);
// the captain outside (exterior figure, scaled into the jet's units)
const capX = crewman({});
capX.g.scale.setScalar(0.38);
pBody.add(capX.g);
// wind streaks around the jet (world, follow the jet)
const STREAKS = 70;
const streakMat = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.32,
  depthWrite: false,
});
const streaks = new THREE.InstancedMesh(
  new THREE.BoxGeometry(0.9, 0.006, 0.006),
  streakMat,
  STREAKS,
);
streaks.userData.noAO = true;
scene.add(streaks);
const streakSeed = Array.from({ length: STREAKS }, () => [
  R0(),
  (R0() - 0.5) * 2.2,
  (R0() - 0.5) * 3.2,
  0.6 + R0() * 0.8,
]);

// ================================================================ cockpit (true scale)
const ckp = new THREE.Group();
ckp.position.copy(CKP);
scene.add(ckp);
const wallM = real.plastic(0xd8d3c8, { roughness: 0.6 });
const darkM = real.plastic(0x2b2e34, { roughness: 0.55 });
const outerM = real.gloss(0xf2f3f5, { roughness: 0.3 });
{
  add(ckp, roundedBox(3.0, 0.05, 2.2, 0.02), real.fabric(0x3a3d44), -0.3, -0.025, 0);
  for (const s of [-1, 1]) {
    add(ckp, roundedBox(2.6, 1.2, 0.06, 0.03), wallM, -0.3, 0.6, s * 1.06);
    add(ckp, roundedBox(2.6, 0.22, 0.06, 0.03), wallM, -0.3, 1.9, s * 1.06);
    for (const x of [-1.5, -0.6, 0.3])
      add(ckp, roundedBox(0.08, 0.6, 0.07, 0.02), wallM, x, 1.5, s * 1.06);
    add(ckp, roundedBox(2.7, 2.1, 0.05, 0.12), outerM, -0.3, 1.0, s * 1.1);
  }
  add(ckp, roundedBox(2.6, 0.06, 2.15, 0.02), wallM, -0.35, 2.02, 0);
  add(ckp, roundedBox(2.8, 0.1, 2.3, 0.05), outerM, -0.35, 2.1, 0);
  // overhead panel with switches
  add(ckp, roundedBox(0.9, 0.05, 0.9, 0.02), darkM, 0.25, 1.97, 0);
  {
    const sw = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.02, 0.03, 0.012),
      real.metal(0xc8ccd2),
      48,
    );
    const m4 = new THREE.Matrix4();
    for (let i = 0; i < 48; i++) {
      m4.makeTranslation(-0.1 + (i % 8) * 0.1, 1.935, -0.35 + Math.floor(i / 8) * 0.14);
      sw.setMatrixAt(i, m4);
    }
    ckp.add(sw);
  }
  // back wall with an open doorway on the right
  add(ckp, roundedBox(0.06, 2.0, 0.85, 0.02), wallM, -1.6, 1.0, -0.62);
  add(ckp, roundedBox(0.06, 2.0, 0.35, 0.02), wallM, -1.6, 1.0, 0.88);
  add(ckp, roundedBox(0.06, 0.25, 0.9, 0.02), wallM, -1.6, 1.88, 0.25);
  add(ckp, roundedBox(0.05, 1.75, 0.6, 0.02), wallM, -1.7, 0.88, 0.25).rotation.y = 0;
  // instrument panel + glareshield + gauges
  add(ckp, roundedBox(0.08, 0.62, 2.0, 0.02), darkM, 0.9, 0.86, 0);
  add(
    ckp,
    roundedBox(0.38, 0.07, 2.04, 0.03),
    real.plastic(0x1d1f24, { roughness: 0.8 }),
    1.0,
    1.19,
    0,
  );
  {
    const face = new THREE.CircleGeometry(0.042, 24);
    face.rotateY(-Math.PI / 2);
    const faces = new THREE.InstancedMesh(
      face,
      flat(0x15181d, { emissive: 0x203040, emissiveIntensity: 0.6, roughness: 0.3 }),
      24,
    );
    const rims = new THREE.InstancedMesh(
      new THREE.TorusGeometry(0.044, 0.006, 6, 24).rotateY(Math.PI / 2),
      real.metal(0x9aa0a8),
      24,
    );
    const needles = new THREE.InstancedMesh(
      new THREE.BoxGeometry(0.002, 0.034, 0.004).translate(0, 0.014, 0),
      glow(0xffffff, 1.5),
      24,
    );
    const m4 = new THREE.Matrix4();
    let i = 0;
    for (const zc of [-0.5, 0.5])
      for (let r = 0; r < 3; r++)
        for (let c = 0; c < 4; c++) {
          const p = V(0.855, 0.68 + r * 0.14, zc - 0.21 + c * 0.14);
          m4.makeTranslation(p.x, p.y, p.z);
          faces.setMatrixAt(i, m4);
          rims.setMatrixAt(i, m4);
          m4.makeRotationX(R0() * 6).setPosition(p.x - 0.003, p.y, p.z);
          needles.setMatrixAt(i, m4);
          i++;
        }
    ckp.add(faces, rims, needles);
  }
  // centre pedestal with throttles
  add(ckp, roundedBox(0.6, 0.4, 0.3, 0.05), darkM, 0.5, 0.55, 0);
  for (const dz of [-0.05, 0.05]) {
    const lv = add(ckp, roundedBox(0.03, 0.16, 0.025, 0.01), real.metal(0xc0c4ca), 0.45, 0.83, dz);
    lv.rotation.z = 0.3;
    add(ckp, roundedBox(0.05, 0.03, 0.05, 0.012), real.plastic(0x111111), 0.43, 0.92, dz);
  }
  // seats
  for (const z of [-0.5, 0.5]) {
    const sheep = real.fabric(0xd9cdb6, { roughness: 1 });
    add(ckp, roundedBox(0.5, 0.1, 0.5, 0.04), sheep, 0, 0.42, z);
    const back = add(ckp, roundedBox(0.12, 0.72, 0.5, 0.05), sheep, -0.3, 0.8, z);
    back.rotation.z = 0.12;
    add(ckp, roundedBox(0.1, 0.2, 0.34, 0.05), sheep, -0.37, 1.25, z);
    add(ckp, new THREE.CylinderGeometry(0.05, 0.08, 0.36, 14), darkM, 0, 0.2, z);
  }
  // nose skin below the windscreen + the cone
  add(ckp, roundedBox(1.2, 1.2, 2.16, 0.3), outerM, 1.55, 0.6, 0);
  const cone = add(ckp, new THREE.SphereGeometry(1, 40, 24), outerM, 2.15, 0.55, 0);
  cone.scale.set(0.75, 0.62, 1.05);
  add(ckp, roundedBox(1.3, 0.25, 2.18, 0.1), navyPaint, 1.55, 0.12, 0);
}
// yokes: a pivot at the floor (push forward = rotation.z < 0)
const yokes = [-0.5, 0.5].map((z) => {
  const p = new THREE.Group();
  p.position.set(0.58, 0.05, z);
  ckp.add(p);
  add(p, new THREE.CylinderGeometry(0.022, 0.03, 0.68, 12), darkM, 0, 0.34, 0);
  const wheel = add(
    p,
    new THREE.TorusGeometry(0.12, 0.018, 10, 32, Math.PI * 1.25),
    real.plastic(0x18191d),
    -0.04,
    0.76,
    0,
  );
  wheel.rotation.set(0, Math.PI / 2, -Math.PI * 0.12);
  add(p, roundedBox(0.04, 0.05, 0.2, 0.015), real.plastic(0x18191d), -0.04, 0.7, 0);
  return p;
});
// windscreen frame: outer group at the bottom edge, tilted back; inner
// local X runs across (to world -z), Y up the slant, Z = outward normal
const SLANT = 0.49;
const ws = new THREE.Group();
ws.position.set(1.0, 1.22, 0);
ws.rotation.z = SLANT;
ckp.add(ws);
const wsIn = new THREE.Group();
wsIn.rotation.y = Math.PI / 2;
ws.add(wsIn);
const PANE_W = 0.62;
const PANE_H = 0.55;
const PANE_C = [0.42, 0.33]; // left (captain's) pane centre in local X, Y
{
  const sh = new THREE.Shape();
  sh.moveTo(-1.1, -0.06);
  sh.lineTo(1.1, -0.06);
  sh.lineTo(1.1, 0.78);
  sh.lineTo(-1.1, 0.78);
  sh.closePath();
  for (const cx of [-0.42, 0.42]) {
    const hole = roundedRect(PANE_W, PANE_H, 0.05);
    const hp = new THREE.Path(
      hole.getPoints(8).map((p) => new THREE.Vector2(p.x + cx, p.y + PANE_C[1] - PANE_H / 2)),
    );
    sh.holes.push(hp);
  }
  const plate = new THREE.Mesh(
    new THREE.ExtrudeGeometry(sh, { depth: 0.04, bevelEnabled: false, curveSegments: 6 }),
    outerM,
  );
  plate.castShadow = true;
  wsIn.add(plate);
  // inner trim
  const trim = plate.clone();
  trim.material = wallM;
  trim.position.z = -0.03;
  trim.scale.z = 0.7;
  wsIn.add(trim);
  // the outer frame ring around the captain's pane
  const ring = new THREE.Shape();
  const o = roundedRect(PANE_W + 0.14, PANE_H + 0.14, 0.08).getPoints(8);
  ring.setFromPoints(
    o.map((p) => new THREE.Vector2(p.x + PANE_C[0], p.y + PANE_C[1] - (PANE_H + 0.14) / 2)),
  );
  ring.holes.push(
    new THREE.Path(
      roundedRect(PANE_W, PANE_H, 0.05)
        .getPoints(8)
        .map((p) => new THREE.Vector2(p.x + PANE_C[0], p.y + PANE_C[1] - PANE_H / 2)),
    ),
  );
  add(
    wsIn,
    new THREE.ExtrudeGeometry(ring, { depth: 0.012, bevelEnabled: false }),
    real.metal(0xb9bec6, { roughness: 0.35 }),
    0,
    0,
    0.04,
  );
}
// roundedRect is centred? (world.js builds it from -w/2..w/2) — panes:
const paneMat = real.glass(0xcfe6f5, { opacity: 0.32 });
const panes = [PANE_C[0], -PANE_C[0]].map((cx) => {
  const m = add(wsIn, roundedBox(PANE_W, PANE_H, 0.03, 0.04), paneMat, cx, PANE_C[1], 0.02, false);
  return m;
});
const capPaneIn = panes[0];
// 90 screws around the captain's pane (84 too thin → red in the replay)
const SCREWS = 90;
const screwGeo = new THREE.CylinderGeometry(0.011, 0.011, 0.008, 14).rotateX(Math.PI / 2);
const screws = new THREE.InstancedMesh(screwGeo, real.metal(0xffffff, { roughness: 0.3 }), SCREWS);
wsIn.add(screws);
const SCREW_P = [];
{
  const w = PANE_W + 0.07;
  const h = PANE_H + 0.07;
  const per = 2 * (w + h);
  for (let i = 0; i < SCREWS; i++) {
    let d = (i / SCREWS) * per;
    let x;
    let y;
    if (d < w) [x, y] = [-w / 2 + d, -h / 2];
    else if ((d -= w) < h) [x, y] = [w / 2, -h / 2 + d];
    else if ((d -= h) < w) [x, y] = [w / 2 - d, h / 2];
    else [x, y] = [-w / 2, h / 2 - (d - w)];
    SCREW_P.push([x + PANE_C[0], y + PANE_C[1], i % 15 !== 7]); // 6 of 90 are fine
  }
}
const screwCol = new THREE.Color();
// papers blown out at the bang
const PAPERS = 10;
const paperM = real.fabric(0xf6f4ee, { side: THREE.DoubleSide });
const papers = Array.from({ length: PAPERS }, () => {
  const m = add(ckp, new THREE.PlaneGeometry(0.16, 0.22), paperM, 0, 0, 0, false);
  m.userData = {
    a: V(0.3 + R0() * 0.4, 0.9 + R0() * 0.3, -0.6 + R0() * 0.9),
    sp: R0() * 6,
    d: R0() * 0.25,
  };
  return m;
});
// pressure arrows (inside → out against the pane)
const pressure = makeArrowSet(
  [
    [0.0, 1.4, -0.55],
    [0.0, 1.55, -0.3],
    [0.05, 1.25, -0.35],
    [-0.05, 1.6, -0.55],
    [0.05, 1.35, -0.2],
  ].map(([x, y, z]) => [CKP.clone().add(V(x, y, z)), CKP.clone().add(V(0.82, y + 0.08, z - 0.02))]),
  { mat: forceMat, amp: 0, r: 0.01 },
);
// crew
const captain = crewman({});
ckp.add(captain.g);
const copilot = crewman({ hair: 0x6a4a30, skin: 0xe9bd9a });
ckp.add(copilot.g);
copilot.g.position.set(0, 0.5, 0.5);
const steward = crewman({
  shirt: 0xf4f6f8,
  trousers: 0x23263a,
  vest: 0x2a2f55,
  stripes: false,
  hair: 0x2a1d14,
  tie: 0x8a1a22,
});
ckp.add(steward.g);
const chief = crewman({
  shirt: 0xf4f6f8,
  trousers: 0x23263a,
  vest: 0x2a2f55,
  stripes: false,
  hair: 0x9a9a96,
  tie: 0x8a1a22,
});
ckp.add(chief.g);

// ================================================================ cabin seat (true scale)
const cab = new THREE.Group();
cab.position.copy(CAB);
scene.add(cab);
const cup = new THREE.Group();
{
  add(cab, roundedBox(2.4, 0.05, 1.6, 0.02), real.fabric(0x30343c), 0.2, 0, 0);
  // window wall with an opening
  const sh = new THREE.Shape();
  sh.moveTo(-1.2, 0);
  sh.lineTo(1.6, 0);
  sh.lineTo(1.6, 2.0);
  sh.lineTo(-1.2, 2.0);
  sh.closePath();
  const win = roundedRect(0.26, 0.36, 0.11)
    .getPoints(10)
    .map((p) => new THREE.Vector2(p.x + 0.35, p.y + 0.9));
  sh.holes.push(new THREE.Path(win));
  const wall = add(
    cab,
    new THREE.ExtrudeGeometry(sh, { depth: 0.08, bevelEnabled: false, curveSegments: 8 }),
    real.plastic(0xe8e4dc, { roughness: 0.5 }),
    0,
    0,
    -0.66,
  );
  wall.castShadow = false;
  const reveal = new THREE.Shape();
  reveal.setFromPoints(
    roundedRect(0.34, 0.44, 0.15)
      .getPoints(10)
      .map((p) => new THREE.Vector2(p.x + 0.35, p.y + 0.86)),
  );
  reveal.holes.push(new THREE.Path(win));
  add(
    cab,
    new THREE.ExtrudeGeometry(reveal, { depth: 0.03, bevelEnabled: false }),
    real.plastic(0xd6d1c6),
    0,
    0,
    -0.58,
  );
  add(cab, roundedBox(0.3, 0.12, 0.02, 0.02), real.plastic(0xf2efe8), 0.35, 1.31, -0.6); // shade, up
  // seat in front: back + headrest cover + tray table down
  const fab = real.fabric(0x24305e);
  add(cab, roundedBox(0.14, 0.78, 0.5, 0.06), fab, 0.75, 0.78, -0.25);
  add(cab, roundedBox(0.03, 0.2, 0.36, 0.02), real.fabric(0xf2f2f2), 0.67, 1.06, -0.25);
  add(
    cab,
    roundedBox(0.36, 0.025, 0.42, 0.012),
    real.plastic(0xb8bcc2, { roughness: 0.5 }),
    0.5,
    0.72,
    -0.25,
  );
  for (const dz of [-0.23, 0.23])
    add(cab, roundedBox(0.36, 0.02, 0.02, 0.008), real.metal(0x9aa0a8), 0.5, 0.71, -0.25 + dz);
  // second seat in front (aisle side) + armrests
  add(cab, roundedBox(0.14, 0.78, 0.5, 0.06), fab, 0.75, 0.78, 0.3);
  add(cab, roundedBox(0.03, 0.2, 0.36, 0.02), real.fabric(0xf2f2f2), 0.67, 1.06, 0.3);
  add(cab, roundedBox(0.5, 0.06, 0.06, 0.02), real.plastic(0x5a5e66), 0.1, 0.65, 0.03);
  // overhead bin edge
  add(cab, roundedBox(2.4, 0.3, 0.5, 0.06), real.plastic(0xeeeae2), 0.2, 1.85, -0.35);
  // the coffee
  add(cup, new THREE.CylinderGeometry(0.042, 0.034, 0.09, 28), real.ceramic(0xffffff), 0, 0.045, 0);
  const c = add(
    cup,
    new THREE.CircleGeometry(0.038, 28),
    real.gloss(0x3a2214, { roughness: 0.15 }),
    0,
    0.082,
    0,
    false,
  );
  c.rotation.x = -Math.PI / 2;
  const handle = add(
    cup,
    new THREE.TorusGeometry(0.022, 0.007, 8, 16, Math.PI),
    real.ceramic(0xffffff),
    0,
    0.048,
    0.042,
  );
  handle.rotation.set(0, Math.PI / 2, -Math.PI / 2);
  cab.add(cup);
}
const steam = Array.from({ length: 6 }, (_, i) => {
  const m = new THREE.Mesh(
    new THREE.SphereGeometry(0.018, 10, 8),
    new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.2,
      depthWrite: false,
    }),
  );
  cup.add(m);
  m.userData.ph = i / 6;
  return m;
});
const hand = createHand({ scale: 0.3, sleeve: 0x2e6b5a });
cab.add(hand.group);

// ================================================================ helpers
const tmpV = V(0, 0, 0);
const replay = (t) => t >= T.innen && t < T.crew; // the screw explanation (flash-back)

function planeState(t) {
  // returns [x, y, z, pitch]
  if (t < T.doch) {
    const x = -22 + 1.25 * t;
    const k = smooth(ramp(t, T.steil - 0.35, T.dort));
    const y = 16 - 9 * k;
    const pitch =
      0.05 - 0.45 * ramp(t, T.kopilot + 0.3, T.steil) * (1 - smooth(ramp(t, T.dort - 0.2, T.fakt)));
    return [x, y, 0, pitch];
  }
  if (t < T.touch) {
    const k = (t - T.doch) / (T.touch - T.doch);
    return [lerp(RW.x0 - 6, RW.x0 + 4, k), lerp(2.4, 0.45, Math.pow(k, 0.85)), RW.z, 0.07];
  }
  const u = Math.min(t - T.touch, 3.6);
  return [
    RW.x0 + 4 + 5.8 * u - 0.8 * u * u,
    0.45,
    RW.z,
    0.07 * (1 - smooth(ramp(t, T.touch, T.touch + 0.7))),
  ];
}

function captainPose(t) {
  // interior captain: seated → sucked out → outside → pulled back a little
  const out = t < T.ferien || (t >= T.sog && !replay(t));
  if (!out) {
    const pose =
      t >= T.gurt - 0.5 && t < T.knall
        ? mixPose(SEATED, BELT, smooth(ramp(t, T.gurt - 0.6, T.gurt)))
        : SEATED;
    return { pos: [0, 0.5, -0.5], rz: 0, pose };
  }
  const k = t < T.ferien ? 1 : smooth(ramp(t, T.sog + 0.05, T.raus + 0.35));
  const fl = Math.sin(t * 13) * 0.25 * k;
  const outPose = {
    ...OUT,
    shL: [OUT.shL[0] + fl, OUT.shL[1] + fl * 0.6],
    shR: [OUT.shR[0] - fl, OUT.shR[1] - fl * 0.5],
  };
  let pose = mixPose(SEATED, outPose, k);
  let pos = [
    lerp(0, 1.07, k),
    lerp(0.5, 1.3, k) + Math.sin(Math.PI * k) * 0.25,
    lerp(-0.5, -0.42, k),
  ];
  let rz = lerp(0, SLANT + 0.08, k);
  // nobody lets go: they haul him back in at the end
  const back = smooth(ramp(t, T.pull, T.pull + 1.4));
  if (back > 0) {
    pos = [pos[0] - 0.42 * back, pos[1] - 0.12 * back, pos[2]];
    rz -= 0.75 * back;
    pose = mixPose(pose, { ...pose, shL: [0, 1.2], shR: [0, 1.1], head: 0.1 }, back);
  }
  return { pos, rz, pose };
}

// ================================================================ renderAt
const applyCamera = shotCamera(shots);
const labelList = LABELS.map((l) => ({ ...l, base: V(...l.pos), pos: V(...l.pos) }));
const m4 = new THREE.Matrix4();
const q4 = new THREE.Quaternion();

function renderAt(t) {
  // ---- the jet
  const [px, py, pz, pitch] = planeState(t);
  PLANE_POS.set(px, py, pz);
  plane.position.copy(PLANE_POS);
  pBody.rotation.z = pitch;
  pBody.rotation.x = t < T.doch ? Math.sin(t * 0.7) * 0.025 : 0;
  gear.visible = t >= T.doch;
  beaconMat.emissiveIntensity = Math.sin(t * 6) > 0.6 ? 5 : 0;
  const paneGone = t < T.ferien || t >= T.knall;
  capPane.mesh.material = paneGone ? holeMat : darkGlass;
  // the flying pane
  const fu = t - T.knall;
  flyPane.visible = fu > 0 && fu < 2.6 && t < T.innen;
  if (flyPane.visible) {
    flyPane.position
      .copy(capPane.pos)
      .addScaledVector(capPane.normal, 0.05 + fu * 0.5)
      .add(V(-fu * fu * 1.4, fu * 0.35, -fu * 0.25));
    flyPane.rotation.set(fu * 4.1, fu * 2.7, fu * 5.3);
    flyPane.updateMatrixWorld(true);
    flyPane.getWorldPosition(PANE_POS);
  }
  // the captain outside (exterior)
  const outside = (t < T.ferien || t >= T.raus) && !replay(t);
  capX.g.visible = outside;
  if (outside) {
    const fl = Math.sin(t * 14) * 0.3;
    capX.g.position.copy(capPane.pos).add(V(-0.02, 0.0, 0.03));
    capX.g.rotation.set(-0.35, 0, 1.2);
    const alive = smooth(ramp(t, T.lebt - 0.15, T.lebt + 0.5)) * (t < T.weil + 1 ? 1 : 0);
    setPose(capX, {
      ...OUT,
      torso: 0,
      shL: [-0.5 + fl, 2.85 + fl * 0.5 - alive * 1.6],
      elL: 0.3 + alive * 0.9,
      shR: [0.5 - fl, 2.7 - fl * 0.4],
      hipL: 0,
      hipR: 0,
      kneeL: 0,
      kneeR: 0,
    });
    capX.lL.hip.visible = capX.lR.hip.visible = false; // legs are inside
  }
  // wind streaks
  const windK = t < T.doch ? 1 : 0;
  streaks.visible = windK > 0;
  if (windK) {
    for (let i = 0; i < STREAKS; i++) {
      const [ph, y, z, sp] = streakSeed[i];
      const x = (((ph - t * sp * 2.2) % 1) + 1) % 1;
      m4.compose(
        tmpV.set(PLANE_POS.x + 3.5 - x * 8, PLANE_POS.y + y * 0.6, PLANE_POS.z + z),
        q4.identity(),
        V(1, 1, 1),
      );
      streaks.setMatrixAt(i, m4);
    }
    streaks.instanceMatrix.needsUpdate = true;
  }

  // ---- cockpit
  const cp = captainPose(t);
  captain.g.position.set(...cp.pos);
  captain.g.rotation.z = cp.rz;
  setPose(captain, cp.pose);
  // the copilot: pushes the yoke forward for the dive
  const push =
    smooth(ramp(t, T.kopilot + 0.2, T.steil)) *
    (1 - smooth(ramp(t, T.dort, T.fakt))) *
    (replay(t) ? 0 : 1);
  yokes[1].rotation.z = -0.28 * push;
  yokes[0].rotation.z = -0.28 * push;
  setPose(copilot, {
    ...SEATED,
    torso: 0.08 - push * 0.15,
    shL: [0.12, 0.75 + push * 0.35],
    shR: [-0.12, 0.75 + push * 0.35],
    elL: 0.75 - push * 0.4,
    elR: 0.75 - push * 0.4,
  });
  // the panes inside
  const knallU = t - T.knall;
  if (replay(t)) {
    const u = t - T.pop;
    capPaneIn.visible = u < 1.2;
    capPaneIn.position.set(PANE_C[0], PANE_C[1], 0.02 + (u > 0 ? u * u * 2.2 + u * 0.4 : 0));
    capPaneIn.rotation.set(u > 0 ? u * 0.8 : 0, u > 0 ? -u * 0.5 : 0, 0);
  } else {
    capPaneIn.visible = !(t < T.ferien || knallU > 0.9);
    capPaneIn.position.set(
      PANE_C[0],
      PANE_C[1],
      0.02 + (knallU > 0 ? knallU * knallU * 4 + knallU * 1.2 : 0),
    );
    capPaneIn.rotation.set(knallU > 0 ? knallU * 2 : 0, knallU > 0 ? -knallU * 1.5 : 0, 0);
  }
  // screws: spin in during "Diese Scheibe war von außen festgeschraubt", red at 84
  screws.visible = replay(t) || t < T.knall;
  {
    const red84 = smooth(ramp(t, T.n84 - 0.05, T.n84 + 0.4));
    const u = t - T.pop;
    for (let i = 0; i < SCREWS; i++) {
      const [x, y, thin] = SCREW_P[i];
      let z = 0.058;
      let s = 1;
      if (replay(t)) {
        const ti = T.diese + 0.2 + (i / SCREWS) * 1.4;
        const k = smooth(ramp(t, ti, ti + 0.25));
        z = lerp(0.2, 0.058, k);
        s = k > 0 ? 1 : 0.001;
        if (u > 0 && thin) z += u * u * 3 + u * 0.5 * (1 + (i % 7) * 0.2); // the thin ones fly out
        q4.setFromEuler(new THREE.Euler(0, 0, (1 - k) * 12 + i));
      } else q4.identity();
      m4.compose(tmpV.set(x, y, z), q4, V(s, s, s));
      screws.setMatrixAt(i, m4);
      screws.setColorAt(
        i,
        screwCol.setHex(0xc8ccd2).lerp(new THREE.Color(0xff2a2a), thin ? red84 : 0),
      );
    }
    screws.instanceMatrix.needsUpdate = true;
    screws.instanceColor.needsUpdate = true;
  }
  // pressure arrows
  animateArrows(pressure, t, pop(t, T.innen + 0.15, T.diese) + pop(t, T.n90 + 0.1, T.crew) * 0.9);
  // papers fly out of the hole
  for (const p of papers) {
    const u = (t - T.knall - p.userData.d) * 1.2;
    p.visible = u > 0 && u < 1.6 && !replay(t);
    if (!p.visible) continue;
    const a = p.userData.a;
    const tg = V(1.25, 1.75, -0.42);
    p.position
      .copy(a)
      .lerp(tg, Math.min(1, u * u))
      .add(V(0, Math.sin(u * 9 + p.userData.sp) * 0.05, 0));
    if (u > 1) p.position.add(V((u - 1) * 2, (u - 1) * 1.5, 0));
    p.rotation.set(u * 7 + p.userData.sp, u * 5, u * 3);
  }
  // the steward: runs in, grabs the belt (+ the chief steward later)
  const stewVis = (t < T.ferien || t >= T.steward) && !replay(t);
  steward.g.visible = stewVis;
  if (stewVis) {
    const k = t < T.ferien ? 1 : smooth(ramp(t, T.steward, T.guertel + 0.1));
    const back = smooth(ramp(t, T.pull, T.pull + 1.4));
    steward.g.position.set(lerp(-2.0, 0.22, k) - back * 0.25, 0.92, lerp(0.15, -0.2, k));
    steward.g.rotation.z = -0.55 * k + back * 0.2;
    steward.g.rotation.y = 0;
    const walk = (1 - k) * Math.sin(t * 12) * 0.6;
    setPose(steward, {
      torso: -0.15 * k,
      head: 0.3 * k,
      shL: [-0.1, lerp(0.2, 1.25, k) - back * 0.3],
      elL: lerp(0.2, 0.35, k) + back * 0.6,
      shR: [0.1, lerp(-0.2, 1.15, k) - back * 0.3],
      elR: lerp(0.2, 0.4, k) + back * 0.6,
      hipL: walk + 0.55 * k,
      hipR: -walk + 0.2 * k,
      kneeL: -0.2 * k,
      kneeR: 0,
    });
  }
  const chiefVis = (t < T.ferien || t >= T.crew) && !replay(t);
  chief.g.visible = chiefVis;
  if (chiefVis) {
    const k = t < T.ferien ? 1 : smooth(ramp(t, T.crew - 0.2, T.crew + 0.7));
    chief.g.position.set(lerp(-1.9, -0.05, k), 0.92, lerp(0.3, 0.12, k));
    chief.g.rotation.z = -0.7 * k;
    setPose(chief, {
      torso: -0.2 * k,
      head: 0.4 * k,
      shL: [-0.15, 1.0 * k + 0.1],
      elL: 0.4,
      shR: [0.15, 0.9 * k + 0.1],
      elR: 0.5,
      hipL: 0.5 * k,
      hipR: 0.15 * k,
      kneeL: -0.2 * k,
    });
  }

  // ---- cabin: your hand lifts the coffee
  hand.track(t, [
    { t: T.du - 0.1, pos: [0.3, 0.86, 0.25], rot: [0.25, Math.PI * 0.85, 0], pose: "open" },
    { t: T.du + 0.45, pos: [0.47, 0.8, -0.13], rot: [0.15, Math.PI * 0.85, 0.3], pose: "grab" },
    { t: T.kaffee + 0.2, pos: [0.4, 0.92, -0.1], rot: [0.0, Math.PI * 0.85, 0.3], pose: "grab" },
    { t: T.vorne, pos: [0.4, 0.92, -0.1], pose: "grab", out: true },
  ]);
  const lift = smooth(ramp(t, T.du + 0.45, T.kaffee + 0.2));
  cup.position.set(lerp(0.48, 0.41, lift), lerp(0.735, 0.85, lift), lerp(-0.27, -0.22, lift));
  for (const s of steam) {
    const u = (t * 0.5 + s.userData.ph) % 1;
    s.position.set(Math.sin(u * 8 + s.userData.ph * 9) * 0.015, 0.1 + u * 0.16, 0);
    s.scale.setScalar(0.6 + u * 1.6);
    s.material.opacity = 0.22 * Math.sin(Math.PI * u);
  }

  // ---- airport life
  for (const l of blueLights) l.visible = true;

  // ---- displays (one at a time)
  readout("flug", pop(t, T.ferien + 0.1, T.du), {
    label: "Flug 5390",
    value: "1990",
    unit: "",
    note: "Birmingham → Málaga",
  });
  if (t >= T.rate && t < T.n84)
    showPanel(pop(t, T.rate + 0.1, T.n84), "ZU DÜNN?", "? / 90", LED.yellow);
  else if (t >= T.n84 && t < T.crew)
    showPanel(pop(t, T.n84, T.crew), "ZU DÜNN", "84 / 90", LED.red);
  else showPanel(0);
  const altK = pop(t, T.kopilot + 0.3, T.fakt);
  gauge("alt", altK, {
    label: "Höhe",
    value: Math.round(lerp(5300, 3400, smooth(ramp(t, T.steil - 0.3, T.fakt)))),
    max: 6000,
    unit: "m",
    x: 760,
    y: 300,
  });
  stopwatch("sw", pop(t, T.doch + 0.05, T.kapitaen2), {
    seconds: lerp(0, 1200, smooth(ramp(t, T.doch, T.landet + 0.4))),
    max: 1200,
    label: "draußen",
    x: 540,
    y: 430,
  });

  // ---- labels (rel frames → world)
  for (const l of labelList) {
    if (l.rel === "ckp") l.pos.copy(l.base).add(CKP);
    else if (l.rel === "pane") l.pos.copy(PANE_POS);
    else l.pos.copy(l.base);
  }
  labels(t, labelList);
  // decompression fog in the cockpit at the bang
  if (t >= T.knall - 0.02 && t < T.knall + 1.2 && !replay(t))
    puff("fog", t, T.knall, CKP.x + 0.55, CKP.y + 1.4, CKP.z - 0.35, 2.2);
  // touchdown smoke
  if (t >= T.touch - 0.05 && t < T.touch + 1.2)
    for (const s of [-1, 1])
      puff("td" + s, t, T.touch, PLANE_POS.x - 0.16, 0.08, PLANE_POS.z + s * 0.22, 0.6);

  applyCamera(t);
  renderFrame();
}
start(renderAt);
