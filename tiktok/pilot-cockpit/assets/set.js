// #101 Pilot aus dem Cockpit — "Sommermorgen über Südengland": a bright June
// morning high above a patchwork of fields with hedgerows, a deck of fair-
// weather cumulus under the flight level, a hamlet, a river, the coast with
// the sea in the south and the airport by the water where the jet lands
// (fire engine + ambulance waiting with blue lights). Giant-scale miniature
// below; the jet itself, the cockpit and the cabin seat are built in scene.js.
import { THREE, flat, ground, onFrame, rng, roundedBox, scene } from "./world.js";
import { setSky, finishSet, terrain, pathStrip, tree, cloudPuffs } from "./environments.js";

const SEED = 101;
const r = rng(SEED);

// ---------------------------------------------------------------- light
// summer morning: sun from the front-left, deep blue zenith, hazy horizon
export const sky = setSky({
  top: [0.22, 0.45, 0.86],
  mid: [0.52, 0.72, 0.95],
  hor: [0.96, 0.92, 0.86],
  below: [0.86, 0.88, 0.9],
  sun: [1.0, 0.95, 0.82],
  sunDir: [0.6, 0.45, -0.5],
  cloud: [0xffffff, 0xdfe8f6],
  clouds: 10,
  birds: false,
  hemi: [0xeef4ff, 0x7c8a70, 1.45],
  key: [0xfff2dc, 2.8],
  keyPos: [9, 12, -7],
  rim: [0xbcd0ff, 0.7],
  fog: [80, 230],
});

// ---------------------------------------------------------------- ground
const GREEN = 0x6d9a48;
terrain(GREEN, { r: 140, seed: SEED, flatR: 90, hills: 10, amt: 0.08, warm: 0.3, step: 4 });

export const RUNWAY = { x0: -18, x1: 26, z: 22, w: 2.8 };
export const SEA_Z = 34;
const RIVER = [
  [-80, -30],
  [-50, -18],
  [-30, -6],
  [-12, 4],
  [2, 14],
  [10, 26],
  [14, 40],
];
function free(x, z) {
  if (z > SEA_Z - 3) return false;
  if (x > RUNWAY.x0 - 6 && x < RUNWAY.x1 + 6 && Math.abs(z - RUNWAY.z) < 6) return false;
  if (Math.hypot(x + 22, z + 8) < 5) return false; // hamlet
  return true;
}

// patchwork fields (instanced quads) + hedgerows along their edges
{
  const cols = [0x8fb84e, 0xd6c27a, 0x7a9a3c, 0xa7c262, 0xc9a85a, 0x5f8a3a, 0xe2cf6a, 0x94a84a];
  const geo = new THREE.PlaneGeometry(1, 1);
  geo.rotateX(-Math.PI / 2);
  const list = [];
  for (let gx = -90; gx < 90; gx += 5.2)
    for (let gz = -70; gz < SEA_Z; gz += 4.6) {
      const x = gx + (r() - 0.5) * 0.8;
      const z = gz + (r() - 0.5) * 0.8;
      if (!free(x, z) || r() < 0.08) continue;
      list.push([x, z, 4.4 + r() * 0.6, 3.8 + r() * 0.5, cols[Math.floor(r() * cols.length)]]);
    }
  const inst = new THREE.InstancedMesh(geo, flat(0xffffff, { roughness: 0.95 }), list.length);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const c = new THREE.Color();
  const hedges = [];
  list.forEach(([x, z, w, d, col], i) => {
    const a = (r() - 0.5) * 0.1;
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
    m4.compose(new THREE.Vector3(x, 0.035, z), q, new THREE.Vector3(w, 1, d));
    inst.setMatrixAt(i, m4);
    inst.setColorAt(i, c.setHex(col).offsetHSL(0, 0, (r() - 0.5) * 0.07));
    hedges.push([x, z + d / 2 + 0.12, w + 0.2, 0.22, a]);
    hedges.push([x + w / 2 + 0.12, z, 0.22, d + 0.2, a]);
  });
  inst.receiveShadow = true;
  ground.add(inst);
  // hedgerows: dark green lumpy strips
  const hGeo = roundedBox(1, 0.22, 1, 0.08);
  const hInst = new THREE.InstancedMesh(hGeo, flat(0x3f6a2c, { roughness: 1 }), hedges.length);
  hedges.forEach(([x, z, w, d, a], i) => {
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), a);
    m4.compose(new THREE.Vector3(x, 0.12, z), q, new THREE.Vector3(w, 1, d));
    hInst.setMatrixAt(i, m4);
    hInst.setColorAt(i, c.setHex(0x3f6a2c).offsetHSL(0, 0, (r() - 0.5) * 0.08));
  });
  hInst.castShadow = true;
  ground.add(hInst);
  // hedgerow oaks: round crowns at a few corners
  const tGeo = new THREE.IcosahedronGeometry(0.42, 1);
  const trees = list.filter(() => r() < 0.3);
  const tInst = new THREE.InstancedMesh(tGeo, flat(0x355e26, { roughness: 1 }), trees.length);
  trees.forEach(([x, z, w, d], i) => {
    const s = 0.8 + r() * 0.6;
    m4.compose(
      new THREE.Vector3(x + w / 2, 0.45 * s, z + d / 2),
      new THREE.Quaternion(),
      new THREE.Vector3(s, s * 0.85, s),
    );
    tInst.setMatrixAt(i, m4);
    tInst.setColorAt(i, c.setHex(0x355e26).offsetHSL(0.02 * (r() - 0.5), 0, (r() - 0.5) * 0.1));
  });
  tInst.castShadow = true;
  ground.add(tInst);
}

// the river winding down to the sea
pathStrip(RIVER, { width: 1.4, color: 0x3f7fa6, seed: SEED, lift: 0.05 });
// country roads
pathStrip(
  [
    [-90, 8],
    [-40, 6],
    [-22, -8],
    [-6, -14],
    [20, -10],
    [60, -16],
    [95, -12],
  ],
  { width: 0.5, color: 0x5d5d64, seed: SEED + 1, lift: 0.045 },
);
pathStrip(
  [
    [-22, -8],
    [-20, 10],
    [-14, 17],
    [-6, 18.5],
  ],
  { width: 0.45, color: 0x62626a, seed: SEED + 2, lift: 0.046 },
);

// ---------------------------------------------------------------- the hamlet
function house(x, z, rot, s = 1) {
  const g = new THREE.Group();
  const wall = new THREE.Mesh(
    roundedBox(1.0, 0.6, 0.7, 0.03),
    flat([0xf1e6d2, 0xd9b48c, 0xe8dcc8][Math.floor(r() * 3)], { roughness: 0.9 }),
  );
  wall.position.y = 0.3;
  g.add(wall);
  const roof = new THREE.Mesh(
    new THREE.CylinderGeometry(0.01, 0.52, 1.08, 3, 1),
    flat(0x7a3a2a, { roughness: 0.85 }),
  );
  roof.rotation.z = Math.PI / 2;
  roof.rotation.x = Math.PI / 6;
  roof.position.y = 0.72;
  roof.scale.set(1, 1, 0.85);
  g.add(roof);
  const ch = new THREE.Mesh(roundedBox(0.1, 0.3, 0.1, 0.02), flat(0x8a4a3a));
  ch.position.set(0.3, 0.9, 0);
  g.add(ch);
  g.traverse((m) => (m.castShadow = m.receiveShadow = true));
  g.position.set(x, 0, z);
  g.rotation.y = rot;
  g.scale.setScalar(s);
  ground.add(g);
}
for (let i = 0; i < 14; i++) {
  const a = r() * Math.PI * 2;
  const d = 1 + r() * 3.6;
  house(-22 + Math.cos(a) * d, -8 + Math.sin(a) * d, r() * Math.PI, 0.8 + r() * 0.4);
}
{
  // church with a square tower (English village)
  const tw = new THREE.Mesh(roundedBox(0.7, 2.0, 0.7, 0.04), flat(0xcfc4ae, { roughness: 0.9 }));
  tw.position.set(-19.5, 1.0, -9.5);
  tw.castShadow = true;
  ground.add(tw);
  const nave = new THREE.Mesh(roundedBox(2.0, 0.9, 1.0, 0.04), flat(0xcfc4ae, { roughness: 0.9 }));
  nave.position.set(-18.3, 0.45, -9.5);
  nave.castShadow = true;
  ground.add(nave);
}

// ---------------------------------------------------------------- the coast + the sea
{
  const beach = new THREE.Mesh(
    new THREE.PlaneGeometry(320, 5).rotateX(-Math.PI / 2),
    flat(0xe4d6a8, { roughness: 1 }),
  );
  beach.position.set(0, 0.045, SEA_Z - 1.5);
  ground.add(beach);
  const sea = new THREE.Mesh(
    new THREE.PlaneGeometry(400, 220).rotateX(-Math.PI / 2),
    flat(0x2f7fa8, { roughness: 0.18, metalness: 0.1 }),
  );
  sea.position.set(0, 0.06, SEA_Z + 110);
  ground.add(sea);
  const shallow = new THREE.Mesh(
    new THREE.PlaneGeometry(320, 6).rotateX(-Math.PI / 2),
    flat(0x5ab3c4, { roughness: 0.2 }),
  );
  shallow.position.set(0, 0.065, SEA_Z + 2.5);
  ground.add(shallow);
}
// sailing boats (life): drift slowly along the coast
const boats = [];
for (let i = 0; i < 6; i++) {
  const g = new THREE.Group();
  const hull = new THREE.Mesh(roundedBox(0.6, 0.12, 0.2, 0.05), flat(0xffffff, { roughness: 0.4 }));
  g.add(hull);
  const sail = new THREE.Mesh(
    new THREE.ConeGeometry(0.22, 0.7, 3),
    flat(i % 2 ? 0xffffff : 0xd8352a, { roughness: 0.7 }),
  );
  sail.position.y = 0.42;
  sail.scale.z = 0.15;
  g.add(sail);
  g.position.set(-60 + i * 22 + r() * 8, 0.1, SEA_Z + 6 + r() * 20);
  ground.add(g);
  boats.push({ g, x0: g.position.x, v: 0.15 + r() * 0.15 });
}
onFrame((t) => {
  for (const b of boats) b.g.position.x = b.x0 + t * b.v;
});

// ---------------------------------------------------------------- the airport by the water
export const blueLights = [];
{
  const { x0, x1, z, w } = RUNWAY;
  const L = x1 - x0;
  const apron = new THREE.Mesh(
    new THREE.PlaneGeometry(L + 10, 10).rotateX(-Math.PI / 2),
    flat(0x8aa06a, { roughness: 1 }),
  );
  apron.position.set((x0 + x1) / 2, 0.04, z + 0.5);
  ground.add(apron);
  const rw = new THREE.Mesh(
    new THREE.PlaneGeometry(L, w).rotateX(-Math.PI / 2),
    flat(0x3c3d42, { roughness: 0.85 }),
  );
  rw.position.set((x0 + x1) / 2, 0.05, z);
  rw.receiveShadow = true;
  ground.add(rw);
  const white = flat(0xf4f4f0, { roughness: 0.7 });
  for (let x = x0 + 3; x < x1 - 2; x += 2.0) {
    const d = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 0.09).rotateX(-Math.PI / 2), white);
    d.position.set(x, 0.056, z);
    ground.add(d);
  }
  for (let k = -5; k <= 5; k++) {
    const b = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.14).rotateX(-Math.PI / 2), white);
    b.position.set(x0 + 0.9, 0.056, z + k * 0.24);
    ground.add(b);
  }
  // tyre marks at the touchdown zone
  for (let k = 0; k < 8; k++) {
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(1.8, 0.07).rotateX(-Math.PI / 2),
      flat(0x24252a, { roughness: 1 }),
    );
    m.position.set(x0 + 5 + k * 0.6, 0.055, z + (k % 2 ? 0.35 : -0.35));
    ground.add(m);
  }
  // terminal + tower
  const term = new THREE.Mesh(
    roundedBox(9, 0.8, 1.8, 0.08),
    flat(0xd9dde4, { metalness: 0.2, roughness: 0.4 }),
  );
  term.position.set(x0 + 22, 0.4, z - 5.2);
  term.castShadow = true;
  ground.add(term);
  const glass = new THREE.Mesh(
    new THREE.BoxGeometry(8.6, 0.32, 0.02),
    flat(0x4a6a90, { roughness: 0.1, metalness: 0.3 }),
  );
  glass.position.set(x0 + 22, 0.45, z - 4.28);
  ground.add(glass);
  const ct = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.28, 2.8, 24), flat(0xe8e8ea));
  ct.position.set(x0 + 28, 1.4, z - 6.4);
  ct.castShadow = true;
  ground.add(ct);
  const cab = new THREE.Mesh(
    new THREE.CylinderGeometry(0.5, 0.36, 0.45, 24),
    flat(0x3a5a80, { roughness: 0.1, metalness: 0.3 }),
  );
  cab.position.set(x0 + 28, 3.0, z - 6.4);
  ground.add(cab);
  // fire engines + ambulance waiting at the runway, blue lights flashing
  const veh = (x, zz, col, rot) => {
    const g = new THREE.Group();
    const body = new THREE.Mesh(roundedBox(0.7, 0.3, 0.3, 0.05), flat(col, { roughness: 0.35 }));
    body.position.y = 0.2;
    g.add(body);
    const cabin = new THREE.Mesh(roundedBox(0.22, 0.2, 0.28, 0.04), flat(col, { roughness: 0.35 }));
    cabin.position.set(0.36, 0.17, 0);
    g.add(cabin);
    for (const dz of [-0.08, 0.08]) {
      const l = new THREE.Mesh(
        new THREE.SphereGeometry(0.035, 10, 8),
        flat(0x3060ff, { emissive: 0x2050ff, emissiveIntensity: 0 }),
      );
      l.position.set(0.3, 0.38, dz);
      g.add(l);
      blueLights.push(l);
    }
    g.traverse((m) => (m.castShadow = true));
    g.position.set(x, 0.05, zz);
    g.rotation.y = rot;
    ground.add(g);
  };
  veh(x0 + 14, z + 2.8, 0xd8352a, 0.3);
  veh(x0 + 15.2, z + 3.3, 0xd8352a, 0.2);
  veh(x0 + 16.6, z + 2.6, 0xf2f2f2, -0.2);
  onFrame((t) => {
    blueLights.forEach((l, i) => {
      const on = Math.sin(t * 14 + i * 1.7) > 0.2 ? 1 : 0;
      l.material.emissiveIntensity = on * 6;
    });
  });
  // a few trees around the airport
  for (let i = 0; i < 10; i++) tree(x0 - 4 + i * 5 + r() * 2, z - 9 - r() * 2, 0.9, SEED + i);
}

// ---------------------------------------------------------------- the cloud deck (life: drifts)
// fair-weather cumulus just under the flight level; the jet dives through it
export const CLOUD_Y = 10.5;
const cloudMat = flat(0xffffff, { roughness: 1, emissive: 0xffffff, emissiveIntensity: 0.06 });
const deck = new THREE.Group();
scene.add(deck);
{
  for (let i = 0; i < 46; i++) {
    const g = new THREE.Group();
    cloudPuffs(g, 4 + Math.floor(r() * 4), 1.4 + r() * 1.3, cloudMat, SEED + i * 5);
    let x = -80 + r() * 160;
    let z = -50 + r() * 90;
    // keep the flight path (z ≈ 0) open above, clouds left and right of it + a few below
    if (Math.abs(z) < 5 && r() < 0.5) z += 9 * Math.sign(z || 1);
    g.position.set(x, CLOUD_Y + (r() - 0.5) * 1.4, z);
    g.scale.set(1.3 + r() * 0.8, 0.7 + r() * 0.3, 1.1 + r() * 0.6);
    g.traverse((m) => {
      m.castShadow = false;
      m.receiveShadow = false;
      m.userData.noAO = true;
    });
    deck.add(g);
  }
}
onFrame((t) => {
  deck.position.x = -t * 0.15; // wind
});

finishSet({ ground: GREEN });
