// #100 Waschmaschine — a Kölner Altbau bathroom on a sunny winter morning.
// White hexagon floor tiles, white subway tiles up to 1.2 m, sage plaster
// above, a tall sash window on the back wall with the Kölner Dom over the
// rooftops (hero piece), low morning sun throwing a warm beam across the
// floor. Props: claw-foot bathtub with a rubber duck, sink + round mirror,
// towel rail, wicker laundry basket, a crate of water bottles (Kasten
// Wasser, the comparison in the script), a plant on the sill, a bath mat
// (the wet dog lives in scene.js).
// Life: dust in the sunbeam, the plant sways, curtains breathe, birds over
// the roofs, steam from the tub.
// Scale: 2 units = 1 m. Floor y = 0. Walls: back z = -3, left x = -4.6,
// right x = 4.8, front z = 7, ceiling y = 5.6. The machine stands at
// (0, 0, -1.85), front facing +z.
import { THREE, flat, real, roundedBox, scene, ground, onFrame, rng } from "./world.js";
import { SKIES, setSky, finishSet, fireflies } from "./environments.js";

setSky({
  ...SKIES.morgen,
  top: [0.42, 0.62, 0.92],
  mid: [0.86, 0.86, 0.92],
  hor: [1.0, 0.88, 0.72],
  sunDir: [-0.5, 0.22, -1],
  key: [0xffe2b8, 2.6],
  keyPos: [-6, 7, -14],
  hemi: [0xf2f4ff, 0x8a8078, 1.1],
  rim: [0xbcd0ff, 0.4],
  birds: false,
  clouds: 6,
  fog: [60, 220],
});
for (const o of scene.children) {
  if (o.isDirectionalLight && o.castShadow) {
    Object.assign(o.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 });
    o.shadow.camera.updateProjectionMatrix();
  }
}

const R = rng(100);
export const mk = (geo, mat, x, y, z, { cast = true, recv = true, parent = ground } = {}) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = cast;
  m.receiveShadow = recv;
  parent.add(m);
  return m;
};
export const canvasTex = (w, h, draw) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const tx = new THREE.CanvasTexture(c);
  tx.colorSpace = THREE.SRGBColorSpace;
  tx.anisotropy = 8;
  return tx;
};

// ---------------------------------------------------------------- light
// warm morning sun through the window: a spot that draws the beam on the floor
const sunBeam = new THREE.SpotLight(0xffd9a0, 60, 26, 0.42, 0.45, 1.1);
sunBeam.position.set(-3.4, 6.5, -9);
sunBeam.target.position.set(0.6, 0, 2.2);
sunBeam.castShadow = true;
sunBeam.shadow.mapSize.set(2048, 2048);
sunBeam.shadow.bias = -0.0015;
scene.add(sunBeam, sunBeam.target);
// soft bounce from the white tiles
const bounce = new THREE.PointLight(0xfff4e6, 7, 14, 1.4);
bounce.position.set(1.5, 4.6, 3.5);
scene.add(bounce);

// ---------------------------------------------------------------- floor: hexagon tiles
const hexTex = canvasTex(1024, 1024, (g, w, h) => {
  g.fillStyle = "#b9b4aa"; // grout
  g.fillRect(0, 0, w, h);
  const s = 32; // hex radius in px
  const hw = Math.sqrt(3) * s;
  for (let row = -1; row < h / (1.5 * s) + 1; row++) {
    for (let col = -1; col < w / hw + 1; col++) {
      const cx = col * hw + (row % 2 ? hw / 2 : 0);
      const cy = row * 1.5 * s;
      const r = R();
      const dark = (row * 7 + col * 3) % 23 === 0;
      const v = dark ? 40 + r * 12 : 236 + r * 14;
      g.fillStyle = `rgb(${v},${v - (dark ? 0 : 3)},${v - (dark ? 0 : 8)})`;
      g.beginPath();
      for (let k = 0; k < 6; k++) {
        const a = Math.PI / 6 + (k * Math.PI) / 3;
        g.lineTo(cx + Math.cos(a) * (s - 2.2), cy + Math.sin(a) * (s - 2.2));
      }
      g.fill();
    }
  }
});
hexTex.wrapS = hexTex.wrapT = THREE.RepeatWrapping;
hexTex.repeat.set(4.7, 5);
{
  const f = mk(
    new THREE.PlaneGeometry(9.4, 10),
    new THREE.MeshPhysicalMaterial({
      map: hexTex,
      roughness: 0.32,
      clearcoat: 0.5,
      clearcoatRoughness: 0.25,
    }),
    0.1,
    0,
    2,
    { cast: false },
  );
  f.rotation.x = -Math.PI / 2;
}

// ---------------------------------------------------------------- walls
const subway = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = "#cfcac0";
  g.fillRect(0, 0, w, h);
  const tw = 128;
  const th = 64;
  for (let y = 0; y < h; y += th) {
    const off = (y / th) % 2 ? tw / 2 : 0;
    for (let x = -tw; x < w + tw; x += tw) {
      const v = 238 + R() * 12;
      const grd = g.createLinearGradient(0, y, 0, y + th);
      grd.addColorStop(0, `rgb(${v},${v},${v - 4})`);
      grd.addColorStop(1, `rgb(${v - 14},${v - 14},${v - 18})`);
      g.fillStyle = grd;
      g.fillRect(x + off + 3, y + 3, tw - 6, th - 6);
    }
  }
});
subway.wrapS = subway.wrapT = THREE.RepeatWrapping;
const plaster = canvasTex(512, 512, (g, w, h) => {
  g.fillStyle = "#a9bba3";
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 1500; i++) {
    g.fillStyle = `rgba(${R() < 0.5 ? "255,255,255" : "40,50,40"},${0.02 + R() * 0.03})`;
    g.beginPath();
    g.arc(R() * w, R() * h, 2 + R() * 10, 0, 7);
    g.fill();
  }
});
plaster.wrapS = plaster.wrapT = THREE.RepeatWrapping;
const TILE_H = 2.4; // tiles up to 1.2 m
const wallPart = (w, h, x, y, z, ry, tiled) => {
  const tex = (tiled ? subway : plaster).clone();
  tex.needsUpdate = true;
  tex.repeat.set(w / (tiled ? 2.4 : 3), h / (tiled ? 1.2 : 3));
  const mat = tiled
    ? new THREE.MeshPhysicalMaterial({ map: tex, roughness: 0.18, clearcoat: 0.6 })
    : new THREE.MeshStandardMaterial({ map: tex, roughness: 0.92 });
  const m = mk(new THREE.PlaneGeometry(w, h), mat, x, y, z, { cast: false });
  m.rotation.y = ry;
  return m;
};
const CEIL = 5.6;
// back wall (z = -3) with the window hole x -3.3 .. -1.3, y 2.6 .. 5.0
const WIN = { x0: -3.4, x1: -1.2, y0: 2.6, y1: 5.0, z: -3 };
const BW = { x0: -4.6, x1: 4.8 };
const backPiece = (x0, x1, y0, y1) => {
  if (y0 < TILE_H)
    wallPart(
      x1 - x0,
      Math.min(y1, TILE_H) - y0,
      (x0 + x1) / 2,
      (y0 + Math.min(y1, TILE_H)) / 2,
      -3,
      0,
      true,
    );
  if (y1 > TILE_H)
    wallPart(
      x1 - x0,
      y1 - Math.max(y0, TILE_H),
      (x0 + x1) / 2,
      (Math.max(y0, TILE_H) + y1) / 2,
      -3,
      0,
      false,
    );
};
backPiece(BW.x0, WIN.x0, 0, CEIL);
backPiece(WIN.x1, BW.x1, 0, CEIL);
backPiece(WIN.x0, WIN.x1, 0, WIN.y0);
backPiece(WIN.x0, WIN.x1, WIN.y1, CEIL);
// side walls + front
for (const [x, ry] of [
  [-4.6, Math.PI / 2],
  [4.8, -Math.PI / 2],
]) {
  wallPart(10, TILE_H, x, TILE_H / 2, 2, ry, true);
  wallPart(10, CEIL - TILE_H, x, (TILE_H + CEIL) / 2, 2, ry, false);
}
wallPart(9.4, CEIL, 0.1, CEIL / 2, 7, Math.PI, false);
{
  const c = mk(new THREE.PlaneGeometry(9.4, 10), flat(0xf3efe6), 0.1, CEIL, 2, {
    cast: false,
    recv: false,
  });
  c.rotation.x = Math.PI / 2;
}
// tile cap strip
const trimM = real.ceramic(0xf6f3ec);
mk(roundedBox(9.4, 0.08, 0.06, 0.025), trimM, 0.1, TILE_H, -2.97, { cast: false });
for (const x of [-4.57, 4.77]) {
  const b = mk(roundedBox(10, 0.08, 0.06, 0.025), trimM, x, TILE_H, 2, { cast: false });
  b.rotation.y = Math.PI / 2;
}

// ---------------------------------------------------------------- window + view (hero piece)
const frameM = real.plastic(0xf7f5f0, { roughness: 0.5 });
{
  const cx = (WIN.x0 + WIN.x1) / 2;
  const cy = (WIN.y0 + WIN.y1) / 2;
  const ww = WIN.x1 - WIN.x0;
  const wh = WIN.y1 - WIN.y0;
  // reveal (deep Altbau wall)
  for (const [w, h, x, y] of [
    [ww + 0.24, 0.12, cx, WIN.y0 - 0.06],
    [ww + 0.24, 0.12, cx, WIN.y1 + 0.06],
    [0.12, wh, WIN.x0 - 0.06, cy],
    [0.12, wh, WIN.x1 + 0.06, cy],
  ])
    mk(roundedBox(w, h, 0.5, 0.03), frameM, x, y, -3.1);
  // sill with a plant
  mk(roundedBox(ww + 0.5, 0.08, 0.5, 0.03), real.ceramic(0xe9e4da), cx, WIN.y0 - 0.02, -2.8);
  // sash bars
  for (const [w, h, x, y] of [
    [ww, 0.07, cx, cy + 0.25],
    [0.06, wh, cx, cy],
  ])
    mk(roundedBox(w, h, 0.07, 0.02), frameM, x, y, -3.18);
  // glass
  mk(new THREE.PlaneGeometry(ww, wh), real.glass(0xe8f2ff, { opacity: 0.12 }), cx, cy, -3.2, {
    cast: false,
    recv: false,
  });
}
// view: Cologne rooftops + the Dom
const roofM = flat(0x8a5a4a);
const facadeCols = [0xe6d6bd, 0xd9b99a, 0xcfd6dc, 0xe8c9a8, 0xbfc9b8];
for (let i = 0; i < 16; i++) {
  const x = -24 + i * 3.2 + R() * 0.6;
  const z = -26 - R() * 6;
  const h = 8 + R() * 6;
  mk(new THREE.BoxGeometry(3, h, 3), flat(facadeCols[i % 5]), x, h / 2 - 6, z, { cast: false });
  const roof = mk(new THREE.ConeGeometry(2.3, 2.4, 4), roofM, x, h - 6 + 1.2, z, { cast: false });
  roof.rotation.y = Math.PI / 4;
  // windows
  for (let wy = 0; wy < 3; wy++)
    mk(new THREE.PlaneGeometry(0.5, 0.8), flat(0x5d6f80), x, h - 7.5 - wy * 2, z + 1.51, {
      cast: false,
    });
}
// the Kölner Dom: two tall tracery towers + nave, dark sandstone
{
  const domM = flat(0x6b665e, { roughness: 1 });
  const g = new THREE.Group();
  for (const dx of [-3.2, 3.2]) {
    mk(new THREE.BoxGeometry(4.2, 34, 4.2), domM, dx, 11, 0, { parent: g, cast: false });
    mk(new THREE.BoxGeometry(3.2, 8, 3.2), domM, dx, 31.5, 0, { parent: g, cast: false });
    const sp = mk(new THREE.ConeGeometry(2.3, 16, 4), domM, dx, 43.5, 0, {
      parent: g,
      cast: false,
    });
    sp.rotation.y = Math.PI / 4;
    for (const ox of [-2.3, 2.3])
      mk(new THREE.ConeGeometry(0.4, 5, 4), domM, dx + ox, 30, 2.2, { parent: g, cast: false });
    // tall pointed windows
    for (let k = 0; k < 4; k++)
      mk(new THREE.PlaneGeometry(1.1, 4.5), flat(0x3a3a40), dx, 4 + k * 7, 2.12, {
        parent: g,
        cast: false,
      });
  }
  mk(new THREE.BoxGeometry(6, 16, 26), domM, 0, 2, -14, { parent: g, cast: false });
  g.position.set(-14, -6, -70);
  g.rotation.y = 0.35;
  ground.add(g);
}
// birds over the roofs
const birdGeo = new THREE.BufferGeometry().setFromPoints([
  new THREE.Vector3(-0.35, 0.12, 0),
  new THREE.Vector3(0, 0, 0),
  new THREE.Vector3(0.35, 0.12, 0),
]);
const birds = [];
for (let i = 0; i < 4; i++) {
  const b = new THREE.Line(birdGeo, new THREE.LineBasicMaterial({ color: 0x3a3a40 }));
  ground.add(b);
  birds.push([b, R() * 10, 0.6 + R() * 0.5]);
}
onFrame((t) => {
  for (const [b, ph, sp] of birds) {
    const u = ((t * sp * 0.05 + ph * 0.1) % 1) * 2 - 1;
    b.position.set(-12 + u * 22, 14 + Math.sin(t * 0.7 + ph) * 1.5, -45);
    b.scale.y = 0.6 + 0.4 * Math.sin(t * 9 + ph);
  }
});

// curtain (left of the window), breathing in the draught
const curtain = mk(
  new THREE.PlaneGeometry(0.9, 2.9, 8, 12),
  real.fabric(0xe9dcc4, { side: THREE.DoubleSide }),
  WIN.x0 - 0.35,
  3.75,
  -2.85,
);
const curtainBase = curtain.geometry.attributes.position.array.slice();
onFrame((t) => {
  const p = curtain.geometry.attributes.position;
  for (let i = 0; i < p.count; i++) {
    const x = curtainBase[i * 3];
    const y = curtainBase[i * 3 + 1];
    const fold = Math.sin(x * 14) * 0.06;
    const sway = Math.sin(t * 1.1 + y * 1.4) * 0.05 * (1.45 - y) * 0.6;
    p.setZ(i, fold + sway);
  }
  p.needsUpdate = true;
  curtain.geometry.computeVertexNormals();
});

// plant on the sill (sways a little)
const plant = new THREE.Group();
plant.position.set(-1.75, WIN.y0 + 0.02, -2.8);
ground.add(plant);
mk(new THREE.CylinderGeometry(0.2, 0.15, 0.36, 20), real.ceramic(0xc8643c), 0, 0.18, 0, {
  parent: plant,
});
const leafM = real.plastic(0x3f7d3a, { roughness: 0.55, side: THREE.DoubleSide });
for (let i = 0; i < 9; i++) {
  const l = mk(new THREE.SphereGeometry(0.16, 10, 6), leafM, 0, 0, 0, { parent: plant });
  const a = (i / 9) * Math.PI * 2;
  l.scale.set(0.45, 1.6, 0.18);
  l.position.set(Math.cos(a) * 0.12, 0.6 + (i % 3) * 0.1, Math.sin(a) * 0.12);
  l.rotation.set(Math.sin(a) * 0.5, -a, Math.cos(a) * 0.5);
}
onFrame((t) => {
  plant.rotation.z = Math.sin(t * 0.9) * 0.03;
});

// ---------------------------------------------------------------- bathtub (right wall)
const enamel = real.ceramic(0xfbfaf6);
{
  const tub = new THREE.Group();
  tub.position.set(3.75, 0, 0.2);
  ground.add(tub);
  const outer = mk(roundedBox(1.7, 1.15, 3.6, 0.42, 6), enamel, 0, 0.82, 0, { parent: tub });
  outer.scale.set(1, 1, 1);
  mk(roundedBox(1.35, 0.5, 3.2, 0.3, 6), real.ceramic(0xdfe8ec), 0, 1.2, 0, {
    parent: tub,
    cast: false,
  });
  // water surface
  mk(new THREE.PlaneGeometry(1.25, 3.05), real.glass(0x9fd2e6, { opacity: 0.55 }), 0, 1.3, 0, {
    parent: tub,
    cast: false,
  }).rotation.x = -Math.PI / 2;
  // claw feet
  for (const [x, z] of [
    [-0.6, -1.5],
    [0.6, -1.5],
    [-0.6, 1.5],
    [0.6, 1.5],
  ])
    mk(
      new THREE.SphereGeometry(0.14, 12, 8),
      real.metal(0xd8b56a, { roughness: 0.25 }),
      x,
      0.14,
      z,
      {
        parent: tub,
      },
    );
  // tap
  mk(
    new THREE.TorusGeometry(0.2, 0.04, 8, 20, Math.PI),
    real.metal(0xdedede, { roughness: 0.15 }),
    0,
    1.55,
    -1.75,
    {
      parent: tub,
    },
  );
  // rubber duck on the rim
  const duck = new THREE.Group();
  duck.position.set(-0.62, 1.42, 0.9);
  tub.add(duck);
  const yel = real.plastic(0xffcf1f);
  mk(new THREE.SphereGeometry(0.16, 16, 12), yel, 0, 0.1, 0, { parent: duck }).scale.set(
    1.2,
    0.85,
    1,
  );
  mk(new THREE.SphereGeometry(0.1, 16, 12), yel, 0, 0.27, -0.1, { parent: duck });
  mk(new THREE.ConeGeometry(0.05, 0.12, 10), real.plastic(0xff7a1a), 0, 0.26, -0.22, {
    parent: duck,
  }).rotation.x = -Math.PI / 2;
  duck.rotation.y = -1.2;
}
// steam over the tub
const steamM = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.12,
  depthWrite: false,
});
const steam = [];
for (let i = 0; i < 10; i++) {
  const s = mk(new THREE.SphereGeometry(0.35, 10, 8), steamM.clone(), 3.75, 1.5, 0, {
    cast: false,
    recv: false,
  });
  s.userData.noAO = true;
  steam.push([s, R(), R() * 2 - 1]);
}
onFrame((t) => {
  for (const [s, ph, dz] of steam) {
    const u = (t * 0.12 + ph) % 1;
    s.position.set(3.75 + Math.sin(u * 6 + ph * 9) * 0.3, 1.4 + u * 2.6, 0.2 + dz * 1.3);
    s.scale.setScalar(0.6 + u * 1.6);
    s.material.opacity = 0.13 * Math.sin(u * Math.PI);
  }
});

// ---------------------------------------------------------------- sink + mirror (left wall)
{
  const sx = -4.25;
  mk(roundedBox(0.9, 0.28, 1.3, 0.12, 5), enamel, sx + 0.2, 1.75, 1.4);
  mk(new THREE.CylinderGeometry(0.1, 0.16, 1.6, 16), enamel, sx + 0.25, 0.8, 1.4);
  mk(
    new THREE.CylinderGeometry(0.04, 0.04, 0.35, 10),
    real.metal(0xdedede, { roughness: 0.15 }),
    sx,
    2.05,
    1.4,
  );
  const mirror = mk(
    new THREE.CircleGeometry(0.75, 48),
    real.metal(0xdfe6ea, { roughness: 0.04 }),
    sx - 0.31,
    3.4,
    1.4,
    {
      cast: false,
    },
  );
  mirror.rotation.y = Math.PI / 2;
  const ring = mk(
    new THREE.TorusGeometry(0.77, 0.04, 10, 48),
    real.metal(0xc9a45c, { roughness: 0.3 }),
    sx - 0.3,
    3.4,
    1.4,
  );
  ring.rotation.y = Math.PI / 2;
  // toothbrush cup
  mk(
    new THREE.CylinderGeometry(0.08, 0.07, 0.22, 16),
    real.ceramic(0x6fa3c4),
    sx + 0.05,
    2.0,
    0.95,
  );
}

// ---------------------------------------------------------------- towel rail + towels (back wall, right)
{
  const metal = real.metal(0xdcdcdc, { roughness: 0.2 });
  for (let k = 0; k < 6; k++) {
    const bar = mk(
      new THREE.CylinderGeometry(0.03, 0.03, 1.2, 10),
      metal,
      2.4,
      1.0 + k * 0.35,
      -2.9,
    );
    bar.rotation.z = Math.PI / 2;
  }
  for (const x of [1.8, 3.0])
    mk(new THREE.CylinderGeometry(0.04, 0.04, 2.0, 10), metal, x, 1.9, -2.9);
  const towelCols = [0xe86f5a, 0xf0e3c8];
  towelCols.forEach((c, i) => {
    mk(
      roundedBox(0.5, 1.0 - i * 0.2, 0.08, 0.04),
      real.fabric(c),
      2.15 + i * 0.55,
      2.3 - i * 0.15,
      -2.82,
    );
  });
}
// shelf above the machine with folded towels + detergent
{
  mk(roundedBox(2.2, 0.08, 0.55, 0.02), real.wood(0xb8875a), 0, 3.9, -2.72);
  const cols = [0x7fb0d6, 0xf2f0ea, 0xe8a44a];
  cols.forEach((c, i) =>
    mk(roundedBox(0.6, 0.18, 0.45, 0.07), real.fabric(c), -0.6, 4.03 + i * 0.18, -2.72),
  );
  mk(roundedBox(0.32, 0.6, 0.22, 0.08), real.plastic(0x2f8fd8), 0.5, 4.24, -2.72);
  mk(new THREE.CylinderGeometry(0.06, 0.06, 0.1, 12), real.plastic(0xffffff), 0.5, 4.6, -2.72);
}

// ---------------------------------------------------------------- laundry basket (left of the machine)
{
  const wick = real.wood(0xc9a46c, { roughness: 0.9 });
  const basket = mk(
    new THREE.CylinderGeometry(0.62, 0.5, 1.2, 28, 1, true),
    wick,
    -2.15,
    0.6,
    -1.7,
  );
  basket.material.side = THREE.DoubleSide;
  for (let k = 0; k < 6; k++)
    mk(
      new THREE.TorusGeometry(0.5 + k * 0.024, 0.025, 6, 32),
      real.wood(0xa9844f),
      -2.15,
      0.1 + k * 0.22,
      -1.7,
    ).rotation.x = Math.PI / 2;
  // clothes spilling over the rim
  const clothCols = [0x3c5f9a, 0xd94f4f, 0xf1efe8, 0x6aa86a];
  clothCols.forEach((c, i) => {
    const m = mk(
      new THREE.SphereGeometry(0.32, 14, 10),
      real.fabric(c),
      -2.15 + (i - 1.5) * 0.22,
      1.2 + (i % 2) * 0.1,
      -1.7 + ((i * 7) % 3) * 0.12 - 0.12,
    );
    m.scale.set(1.2, 0.55, 0.9);
    m.rotation.z = i * 0.6;
  });
}

// ---------------------------------------------------------------- Kasten Wasser (front left)
export const crate = new THREE.Group();
crate.position.set(-2.4, 0, 1.6);
crate.rotation.y = 0.35;
ground.add(crate);
{
  const crateM = real.plastic(0x2a6e3c, { roughness: 0.5 });
  mk(roundedBox(1.0, 0.7, 0.7, 0.05), crateM, 0, 0.35, 0, { parent: crate });
  const bottleM = real.glass(0xbfe3f0, { opacity: 0.55, depthWrite: true });
  const capM = real.plastic(0x2a6fd8);
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < 3; j++) {
      const x = -0.36 + i * 0.24;
      const z = -0.22 + j * 0.22;
      mk(new THREE.CylinderGeometry(0.09, 0.09, 0.75, 14), bottleM, x, 0.72, z, { parent: crate });
      mk(new THREE.CylinderGeometry(0.035, 0.08, 0.16, 12), bottleM, x, 1.17, z, { parent: crate });
      mk(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 12), capM, x, 1.28, z, { parent: crate });
    }
}

// ---------------------------------------------------------------- bath mat (the dog lies here, scene.js)
{
  const mat = mk(roundedBox(1.9, 0.05, 1.2, 0.02), real.fabric(0x8fb6c9), 1.9, 0.025, 2.6, {
    cast: false,
  });
  mat.rotation.y = -0.15;
}

// dust drifting in the sunbeam
fireflies(70, { area: [-2.8, 2.5, 0.6, 4.8, -2.8, 3.5], color: 0xfff1d0, seed: 100, size: 0.012 });

finishSet({ ground: 0xe9e4da });
