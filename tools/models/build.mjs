// Builds static/models/cansat-2025.glb and dronesat-2026.glb from the CAD
// files in sources/: `pnpm models`.
//
// sources/cansat-2025      the 2025 CanSat's printed parts (STL)
// sources/dronesat-2026    the DroneSat assembly (STEP); its electronics are
//                          modelled below from their datasheet sizes
// sources/adafruit         Adafruit's models of the boards (MIT, see LICENSE)
// sources/textures         the circuit boards' artwork, rendered from their
//                          Gerber files, and the receiver's photo
//
// With DUMP=<dir> it also writes each model's parts as JSON there, which
// check.mjs reads to test the explode animations for parts passing through
// each other.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';
import * as THREE from 'three';
import {
  mergeVertices,
  mergeGeometries,
  toCreasedNormals,
} from 'three/examples/jsm/utils/BufferGeometryUtils.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const PROJ = path.resolve(HERE, '../..');
const SRC = HERE + '/sources';
const require = createRequire(import.meta.url);
const occt = await require('occt-import-js')();
const { MeshoptEncoder } = await import('meshoptimizer');
await MeshoptEncoder.ready;

// ---------- materials ----------
const MATERIALS = {
  white: { color: '#e2e0d6', rough: 0.55 },
  dark: { color: '#404146', rough: 0.55 },
  grey: { color: '#5d5d5d', rough: 0.6 },
  pcb: { color: '#202126', rough: 0.5 },
  pcbEdge: { color: '#060502', rough: 0.7 },
  chip: { color: '#232428', rough: 0.4 },
  metal: { color: '#8d9097', rough: 0.3, metal: 0.85 },
  gold: { color: '#956011', rough: 0.35, metal: 0.8 },
  plastic: { color: '#d0cab7', rough: 0.6 },
  beige: { color: '#957a49', rough: 0.6 },
  header: { color: '#1f1f23', rough: 0.7 },
  led: { color: '#525db3', rough: 0.3 },
  pouch: { color: '#959aa4', rough: 0.4, metal: 0.55 },
  flex: { color: '#932d03', rough: 0.5 },
  rfm: { color: '#031a0c', rough: 0.5 },
  lens: { color: '#010102', rough: 0.15, metal: 0.3 },
  cap: { color: '#7a5828', rough: 0.6 },
  airtag: { color: '#edede9', rough: 0.25 },
  cdhTop: { color: '#ffffff', rough: 0.5, map: 'cdh-top.jpg' },
  cdhBottom: { color: '#ffffff', rough: 0.5, map: 'cdh-bottom.jpg' },
  osbTop: { color: '#ffffff', rough: 0.5, map: 'osb-top.jpg' },
  osbBottom: { color: '#ffffff', rough: 0.5, map: 'osb-bottom.jpg' },
  // only on the DroneSat; its whites, blacks, greys and metals are the ones above
  tattu: { color: '#a51d27', rough: 0.45 },
  wireRed: { color: '#b3202a', rough: 0.5 },
  bell: { color: '#404146', rough: 0.35, metal: 0.4 }, // dark, but metal
  prop: { color: '#3f5f9a', rough: 0.35 },
  servo: { color: '#2b3550', rough: 0.5 },
  rx: { color: '#ffffff', rough: 0.5, map: 'rx.jpg' },
};

// ---------- geometry helpers (CAD space: mm, z up) ----------
function clean(g) {
  for (const k of Object.keys(g.attributes))
    if (k !== 'position' && k !== 'uv') g.deleteAttribute(k);
  return g;
}
function indexed(g) {
  if (g.attributes.uv) return g.index ? g : mergeVertices(g, 1e-4);
  return mergeVertices(clean(g), 1e-4);
}
function stl(file) {
  const b = fs.readFileSync(file);
  const n = b.readUInt32LE(80);
  const pos = new Float32Array(n * 9);
  for (let i = 0; i < n; i++)
    for (let v = 0; v < 9; v++)
      pos[i * 9 + v] = b.readFloatLE(84 + i * 50 + 12 + v * 4);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  return indexed(g);
}
function step(file, opts = {}) {
  const r = occt.ReadStepFile(new Uint8Array(fs.readFileSync(file)), {
    linearUnit: 'millimeter',
    linearDeflectionType: 'bounding_box_ratio',
    linearDeflection: opts.lin ?? 0.002,
    angularDeflection: opts.ang ?? 0.6,
  });
  return r.meshes.map((m) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      'position',
      new THREE.BufferAttribute(
        new Float32Array(m.attributes.position.array),
        3
      )
    );
    g.setIndex(Array.from(m.index.array));
    g.computeBoundingBox();
    return { name: m.name || '', color: m.color, geometry: g };
  });
}
const box = (sx, sy, sz, cx, cy, cz) =>
  new THREE.BoxGeometry(sx, sy, sz).translate(cx, cy, cz);
// cylinder along z, base at z0
const cylZ = (r, h, cx, cy, z0, seg = 32) =>
  new THREE.CylinderGeometry(r, r, h, seg)
    .rotateX(Math.PI / 2)
    .translate(cx, cy, z0 + h / 2);

// A local frame: origin + three axis vectors (CAD space).
function frame(o, ex, ey, ez) {
  const m = new THREE.Matrix4().makeBasis(
    new THREE.Vector3(...ex),
    new THREE.Vector3(...ey),
    new THREE.Vector3(...ez)
  );
  m.setPosition(...o);
  return m;
}

// Board with textured top/bottom (local: X = u along length, Y = -v, Z up, thickness 1.6)
function board(L, W, top, bottom, edge = 'pcbEdge') {
  const t = 1.6;
  const quad = (z, flip, uvf) => {
    const P = [
      [0, -W],
      [L, -W],
      [L, 0],
      [0, 0],
    ];
    const pos = [],
      uv = [];
    for (const [x, y] of P) {
      pos.push(x, y, z);
      const [u, v] = uvf(x, -y);
      uv.push(u, v);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(flip ? [0, 2, 1, 0, 3, 2] : [0, 1, 2, 0, 2, 3]);
    return g;
  };
  // only the four sides: a face right behind the artwork would flicker through it
  const sides = box(L, W, t, L / 2, -W / 2, t / 2);
  sides.setIndex([...sides.index.array].slice(0, 24));
  return [
    { mat: edge, g: sides },
    { mat: top, g: quad(t + 0.02, false, (u, v) => [u / L, v / W]) },
    { mat: bottom, g: quad(-0.02, true, (u, v) => [(L - u) / L, v / W]) },
  ];
}

// ---------- part collection ----------
function makeModel() {
  const parts = new Map();
  return {
    parts,
    add(id, mat, g, matrix) {
      if (!parts.has(id)) parts.set(id, { id, items: [] });
      const geo = matrix ? g.clone().applyMatrix4(matrix) : g;
      parts.get(id).items.push({ mat, g: geo });
    },
  };
}

function adafruitMat(m) {
  const c = m.color ? m.color.map((x) => Math.round(x * 255)).join(',') : '-';
  if (/board/i.test(m.name) || c === '48,40,16') return 'pcb';
  if (c === '235,235,229') return 'plastic';
  if (c === '156,156,156') return 'beige';
  if (c === '151,163,218') return 'led';
  if (/usb/i.test(m.name)) return 'metal';
  if (c === '90,90,90' || c === '133,133,133') return 'chip';
  return 'metal';
}

// ================= CanSat 2025 =================
function cansat2025() {
  const M = makeModel();
  const P = SRC + '/cansat-2025/';
  M.add('upper-body', 'white', stl(P + 'upper-body.stl'));
  M.add('lower-body', 'dark', stl(P + 'lower-body.stl'));
  M.add('frame', 'grey', stl(P + 'electronics.stl'));
  M.add('camera-block', 'grey', stl(P + 'camblock.stl'));
  M.add('airtag-holder', 'grey', stl(P + 'airtag-holder.stl'));
  M.add('cover', 'grey', stl(P + 'cover.stl'));

  // Battery: LP883440 (40 x 34 x 8.8 mm), standing in the slot in the top of
  // the frame (x 15.7..50.3, y 26.6..36.0, floor at z 59.5), slid in from
  // above; its top stays just under the upper body (z 98.75)
  M.add('battery', 'pouch', box(33.6, 8.6, 38.6, 33.03, 31.32, 59.6 + 19.3));
  M.add('battery', 'flex', box(8, 0.2, 10, 33.03, 31.32 - 4.4, 91));

  // AirTag (31.9 mm across, 8 mm thick) in the holder's pocket: a 16 mm
  // radius recess centred at x 33.03, z 77, from the front face (y 11.12)
  // to its floor (y 19.62). The white face looks out, the steel back sits
  // on the floor. Local z runs outward (-y).
  const tagF = frame([33.03, 19.62, 77], [1, 0, 0], [0, 0, 1], [0, -1, 0]);
  const lathe = (pts, seg = 64) =>
    new THREE.LatheGeometry(
      pts.map(([r, z]) => new THREE.Vector2(r, z)),
      seg
    ).rotateX(Math.PI / 2); // lathe axis y -> z
  // steel back: a shallow dome, then the white cap with a rounded rim
  M.add(
    'airtag',
    'metal',
    lathe([
      [0, 0.4],
      [9, 0.9],
      [13.6, 2],
      [15.2, 3.6],
      [15.3, 4.7],
      [0, 4.7],
    ]),
    tagF
  );
  M.add(
    'airtag',
    'airtag',
    lathe([
      [0, 4.7],
      [15.9, 4.7],
      [15.95, 6.6],
      [15.5, 7.5],
      [14.6, 7.95],
      [0, 8],
    ]),
    tagF
  );

  // ---- Command and Data Handling board (85 x 38), standing on the frame's
  // bottom plate. It is this far in (y) so that the boards plugged into its
  // back fit in the body: the GPS, the tallest, ends at y 59.0, just short of
  // the body's inner wall (y 59.3).
  const cdhF = frame([13.5, 45.3, 97.4], [0, 0, -1], [-1, 0, 0], [0, 1, 0]);
  for (const it of board(85, 38, 'cdhTop', 'cdhBottom'))
    M.add('cdh', it.mat, it.g, cdhF);

  const ada = (f, o) => step(SRC + '/adafruit/' + f, o);
  // Feather RP2350 on top: USB end at the bottom of the CanSat
  const featherF = new THREE.Matrix4().multiplyMatrices(
    cdhF,
    frame([85.3, -8.2, 1.6 + 2.5], [-1, 0, 0], [0, -1, 0], [0, 0, 1])
  );
  for (const m of ada('6000_Feather_RP2350.step', { lin: 0.003, ang: 0.8 })) {
    const s = m.geometry.boundingBox.getSize(new THREE.Vector3());
    if (s.x * s.y * s.z < 0.6 && !/board/i.test(m.name)) continue; // drop the tiniest passives
    M.add('feather', adafruitMat(m), m.geometry, featherF);
  }
  for (const y of [1.27, 21.59])
    M.add('feather', 'header', box(40.6, 2.5, 2.5, 29, y, -1.25), featherF);
  // Mini GPS PA1010D on top, GPS end at the top; its headers are taller, as
  // the coin cell under it is 4 mm thick
  const gpsF = new THREE.Matrix4().multiplyMatrices(
    cdhF,
    frame([6.3, -32.4, 1.6 + 4.1], [1, 0, 0], [0, 1, 0], [0, 0, 1])
  );
  for (const m of ada('4415_Mini_GPS_PA1010D.step', { lin: 0.003, ang: 0.8 })) {
    const s = m.geometry.boundingBox.getSize(new THREE.Vector3());
    if (s.x * s.y * s.z < 0.6 && !/board/i.test(m.name)) continue;
    M.add('gps', adafruitMat(m), m.geometry, gpsF);
  }
  for (const v of [9.6, 30])
    M.add('gps', 'header', box(15, 2.5, 4.1, 18.7, -v, 1.6 + 2.05), cdhF);

  // Bottom side (Z < 0): radio, IMU, RBF jack, buzzer
  const under = (id, mat, g) => M.add(id, mat, g, cdhF);
  // RFM96W LoRa breakout
  under('radio', 'header', box(22, 2.5, 2.5, 52, -8.5, -1.25));
  under('radio', 'header', box(22, 2.5, 2.5, 52, -30.5, -1.25));
  under('radio', 'pcb', box(29, 25.4, 1.6, 52, -19.5, -3.3));
  under('radio', 'rfm', box(16, 16, 0.8, 52, -19.5, -4.5));
  under('radio', 'metal', box(14, 14, 1.4, 52, -19.5, -5.6));
  under(
    'radio',
    'gold',
    cylZ(0.6, 7, 0, 0, 0, 8)
      .rotateY(Math.PI / 2)
      .translate(40, -12, -4.4)
  );
  // ICM-20948 9-DoF IMU breakout
  under('imu', 'header', box(15, 2.5, 2.5, 18.4, -12.2, -1.25));
  under('imu', 'pcb', box(25.4, 17.8, 1.6, 18.4, -19.8, -3.3));
  under('imu', 'chip', box(3, 3, 0.9, 18.4, -21, -4.55));
  under('imu', 'plastic', box(4.4, 6, 2.9, 7.8, -21, -5.55));
  under('imu', 'plastic', box(4.4, 6, 2.9, 29, -21, -5.55));
  // RBF barrel jack and buzzer
  under('rbf', 'header', box(14, 9, 11, 76.8, -20, -5.5));
  under(
    'rbf',
    'metal',
    cylZ(1.1, 9, 0, 0, 0, 16)
      .rotateY(Math.PI / 2)
      .translate(70, -20, -6)
  );
  under('buzzer', 'chip', cylZ(6, 9.5, 74.4, -31.9, -9.5, 40));
  under('buzzer', 'metal', cylZ(1.2, 0.2, 74.4, -31.9, -9.6, 16));

  // ---- Outer Sensor Blocks (20 x 40) on both side plates
  const osb = (id, F) => {
    for (const it of board(20, 40, 'osbTop', 'osbBottom'))
      M.add(id, it.mat, it.g, F);
    const on = (mat, sx, sy, sz, u, v) =>
      M.add(id, mat, box(sx, sy, sz, u, -v, 1.6 + sz / 2), F);
    on('metal', 3, 3, 0.93, 10.1, 19.4); // BME688
    on('metal', 2.5, 2.5, 0.93, 10.0, 28.6); // BME280
    on('cap', 1.6, 0.8, 0.5, 7.8, 11.3);
    on('chip', 1.6, 0.8, 0.5, 12.6, 11.3);
    on('cap', 1.6, 0.8, 0.5, 7.8, 13.7);
    on('chip', 1.6, 0.8, 0.5, 12.6, 13.7);
    on('cap', 0.8, 1.6, 0.5, 7.7, 28.6);
  };
  osb('osb-right', frame([55.5, 21.35, 72], [0, 1, 0], [0, 0, 1], [1, 0, 0]));
  osb('osb-left', frame([10.5, 41.35, 72], [0, -1, 0], [0, 0, 1], [-1, 0, 0]));

  // ---- ESP32-CAM on the camera block's sloping front: the face below
  // z 39.14 leans back 18.4 degrees (normal (0, -0.949, -0.316)), from
  // y 24.65 at its bottom edge (z 12.14) to y 15.65 at the top. The board
  // lies on it, its bottom edge on the slope's, so the lens looks forward
  // and down through the lower body's window.
  // (local X = +x, Y = up the slope, Z = out of the face)
  const SLOPE_UP = [0, -0.316, 0.949];
  const SLOPE_OUT = [0, -0.949, -0.316];
  const camF = frame([19.53, 24.65, 12.14], [1, 0, 0], SLOPE_UP, SLOPE_OUT);
  const cam = (mat, g) => M.add('camera', mat, g, camF);
  cam('pcb', box(27, 40.5, 1, 13.5, 20.25, 0.5));
  cam('metal', box(16, 17, 2.4, 13.5, 30.5, 2.2));
  cam('pcb', box(16, 1.2, 0.8, 13.5, 39.6, 1.4)); // where the shield ends
  cam('metal', box(14, 15, 1.8, 13.5, 13.5, 1.9));
  cam('flex', box(7, 9, 0.2, 13.5, 13, 2.95));
  cam('chip', box(8.5, 8.5, 3.2, 13.5, 6.2, 4.6));
  cam('chip', cylZ(3.6, 2.6, 13.5, 6.2, 6.2, 40));
  cam('lens', cylZ(2.2, 0.3, 13.5, 6.2, 8.8, 40));

  return M;
}

// ================= DroneSat 2026 =================
function dronesat2026() {
  const M = makeModel();
  const meshes = step(SRC + '/dronesat-2026.step', { lin: 0.0008, ang: 0.4 });
  const arms = [];
  let a = 0;
  for (const m of meshes) {
    if (/^arm/.test(m.name)) {
      const id = `arm-${++a}`;
      M.add(id, 'dark', m.geometry);
      const c = m.geometry.boundingBox.getCenter(new THREE.Vector3());
      const d = new THREE.Vector3(c.x, c.y, 0).normalize();
      // the hinge pin: the 3.4 mm hole through the arm's root, measured
      // in the STEP at 27.51 mm out from the axis and 107 mm up
      arms.push({
        id,
        pivot: [d.x * 27.51, d.y * 27.51, 107],
        dir: [d.x, d.y, 0],
      });
    } else if (m.name === 'lock') M.add('lock', 'grey', m.geometry);
    else if (m.name === 'servo-mount') M.add('servo-mount', 'grey', m.geometry);
    else if (m.name === 'lower-body') M.add('lower-body', 'white', m.geometry);
    else if (m.name === 'upper-body') M.add('upper-body', 'white', m.geometry);
    else console.warn('unknown mesh', m.name);
  }
  // motors and propellers on the arm tips (the STEP has the arms swung out)
  // Folded, the propellers hang in the lower body's V-shaped grooves, which
  // are widest at the outside: they sit PROP_UP high on their shafts and rest
  // turned by a few degrees, which clears both bodies by 0.4 mm or more.
  const PROP_UP = 3;
  const PROP_REST = { 'arm-1': 5, 'arm-2': -2, 'arm-3': 6, 'arm-4': -2 };
  for (const a of [...arms]) {
    const id = a.id.replace('arm', 'motor');
    const [dx, dy] = a.dir;
    const yaw = Math.atan2(dy, dx);
    const at = new THREE.Matrix4()
      .makeRotationZ(yaw)
      .setPosition(dx * 75, dy * 75, 0);
    M.add(id, 'metal', cylZ(5.5, 1.5, 0, 0, 96.5), at);
    M.add(id, 'bell', cylZ(6.95, 6, 0, 0, 98), at);
    M.add(id, 'metal', cylZ(0.75, 3.5 + PROP_UP, 0, 0, 104), at);
    const pid = a.id.replace('arm', 'prop');
    const rest = new THREE.Matrix4()
      .makeRotationZ(THREE.MathUtils.degToRad(PROP_REST[a.id]))
      .setPosition(0, 0, PROP_UP)
      .premultiply(at);
    M.add(pid, 'prop', cylZ(2.5, 3.6, 0, 0, 104.4), rest);
    for (const side of [1, -1]) {
      // blades along the arm, so they lie in the body's grooves when folded
      const blade = new THREE.BoxGeometry(23, 5.5, 0.8)
        .translate(11.5 + 2, 0, 0)
        .rotateX(side * 0.21);
      if (side < 0) blade.rotateZ(Math.PI);
      M.add(pid, 'prop', blade.translate(0, 0, 106.2), rest);
    }
    arms.push({ ...a, id });
    // the propeller also turns about the motor shaft
    arms.push({ ...a, id: pid, spin: [dx * 75, dy * 75, 0] });
  }

  // lower body: a frame turned 45 degrees, u along the battery, w across it
  const r2 = Math.SQRT1_2;
  const LW = frame([0, 0, 0], [r2, r2, 0], [-r2, r2, 0], [0, 0, 1]);
  // battery (Tattu R-Line 4S 850 mAh), slid in from the open side
  // (the pocket's far end is round, so the pack runs from there to the open side)
  M.add('battery', 'chip', box(49, 31, 29.8, 4.3, 0, 22.6), LW);
  M.add('battery', 'tattu', box(22, 31.3, 30.1, 2, 0, 22.6), LW);
  const alongU = (r, h, u0, w, z) =>
    new THREE.CylinderGeometry(r, r, h, 12)
      .rotateZ(Math.PI / 2)
      .translate(u0 + h / 2, w, z);
  M.add('battery', 'wireRed', alongU(1, 2.2, 28.8, 2.5, 31), LW);
  M.add('battery', 'header', alongU(1, 2.2, 28.8, -2.5, 31), LW);
  // optical flow + LiDAR (MicoAir MTF-02P) in the floor, looking down
  // (sizes and places below are fitted to the pockets, checked for clearance)
  M.add('flow', 'pcb', box(21, 15.4, 1.2, 0.2, 0, 6.9), LW);
  M.add('flow', 'chip', box(6, 14, 1.9, 4.4, 0, 5.3), LW);
  for (const w of [-3.5, 3.5])
    M.add('flow', 'lens', cylZ(1.7, 0.35, 4.4, w, 4.05), LW);
  M.add('flow', 'plastic', box(4, 4, 1.9, -6.5, 0, 5.3), LW);
  // camera (Walksnail Avatar Nano) looking out of the round hole
  M.add('camera', 'header', box(14, 7, 14, 0, -19.5, 37), LW);
  const alongW = (r, h, w0, z) =>
    new THREE.CylinderGeometry(r, r, h, 32).translate(0, w0 - h / 2, z);
  M.add('camera', 'chip', alongW(4.4, 1.5, -23, 37), LW);
  M.add('camera', 'header', alongW(3.8, 6, -24.5, 37), LW);
  M.add('camera', 'lens', alongW(3, 0.4, -30.5, 37), LW);
  // ExpressLRS receiver (BETAFPV SuperX Mono) standing in its slot
  const rxAt = new THREE.Matrix4()
    .multiplyMatrices(
      LW,
      new THREE.Matrix4().makeTranslation(-5.65, 24.0, 33.2)
    )
    .multiply(
      new THREE.Matrix4().makeBasis(
        new THREE.Vector3(0, 0, 1),
        new THREE.Vector3(-1, 0, 0),
        new THREE.Vector3(0, -1, 0)
      )
    );
  for (const it of board(17.4, 11.3, 'rx', 'pcb'))
    M.add('receiver', it.mat, it.g, rxAt);

  // upper body: GPS press-fit in the top, flight controller and video
  // transmitter on the same four screws below it
  // GPS pushed up into its pocket under the top skin, antenna up
  const rounded = (size, r, z0, h) => {
    const a = size / 2 - r,
      sh = new THREE.Shape();
    sh.absarc(a, a, r, 0, Math.PI / 2);
    sh.absarc(-a, a, r, Math.PI / 2, Math.PI);
    sh.absarc(-a, -a, r, Math.PI, Math.PI * 1.5);
    sh.absarc(a, -a, r, Math.PI * 1.5, Math.PI * 2);
    return new THREE.ExtrudeGeometry(sh, {
      depth: h,
      bevelEnabled: false,
      curveSegments: 4,
    }).translate(0, 0, z0);
  };
  M.add('gps', 'chip', box(10, 10, 1.8, 0, 0, 102.3));
  M.add('gps', 'pcb', rounded(25, 3, 103.2, 1.6));
  M.add('gps', 'plastic', box(22, 22, 4, 0, 0, 106.8));
  M.add('gps', 'metal', box(15, 15, 0.2, 0, 0, 108.9));
  // flight controller under the screw bosses, video transmitter below it
  M.add('fc', 'pcb', box(32, 32, 1.6, 0, 0, 98));
  M.add('fc', 'chip', box(10, 10, 1.4, 0, 0, 96.5));
  for (const [x, y] of [
    [-11, 4],
    [11, -4],
    [4, 11],
    [-4, -11],
  ])
    M.add('fc', 'chip', box(4, 4, 1.2, x, y, 96.6));
  for (const [x, y] of [
    [-14.5, 0],
    [14.5, 0],
    [0, 14.5],
    [0, -14.5],
  ])
    M.add('fc', 'gold', box(2.4, 2.4, 0.1, x, y, 98.85));
  M.add('fc', 'plastic', box(6, 3, 1.8, 7, 9, 96.3));
  // a little lower than the chip it overlaps, so the two do not flicker
  M.add('fc', 'metal', box(11, 11, 1.3, -6, -6, 96.55));
  for (const x of [-12.75, 12.75])
    for (const y of [-12.75, 12.75])
      M.add('fc', 'metal', cylZ(1.3, 13, x, y, 86, 16));
  M.add('vtx', 'metal', box(31.5, 31.5, 7.4, 0, 0, 89.9));
  for (let i = -3; i <= 3; i++)
    M.add('vtx', 'metal', box(26, 1.2, 1.2, 0, i * 3.6, 94.2));
  M.add('vtx', 'gold', cylZ(1.4, 1.3, 13, -10, 93.6, 16));

  // two linear servos under the servo disk, turning the lock disk
  for (const x of [-11, 11]) {
    M.add('servos', 'servo', box(10, 19, 6.2, x, 0, 77.9));
    M.add('servos', 'servo', box(14, 3, 1.2, x, 9.5, 80.4));
    M.add('servos', 'servo', box(14, 3, 1.2, x, -9.5, 80.4));
    M.add('servos', 'metal', box(2, 6, 2, x, x > 0 ? 12 : -12, 76));
  }
  M.arms = arms;
  return M;
}

// ---------- GLB writer ----------
const toThree = (x, y, z) => [x, z, -y];

function writeGLB(M, file, extrasFor) {
  // CAD -> three axes, then centre the assembled model
  const all = new THREE.Box3();
  const conv = new THREE.Matrix4().set(
    1,
    0,
    0,
    0,
    0,
    0,
    1,
    0,
    0,
    -1,
    0,
    0,
    0,
    0,
    0,
    1
  );
  const parts = [...M.parts.values()].map((p) => {
    const byMat = new Map();
    for (const it of p.items) {
      const g = indexed(it.g.clone().applyMatrix4(conv));
      if (!byMat.has(it.mat)) byMat.set(it.mat, []);
      byMat.get(it.mat).push(g);
    }
    const prims = [...byMat].map(([mat, gs]) => {
      const merged = gs.length > 1 ? mergeGeometries(gs) : gs[0];
      // smooth normals within 35 degrees, hard edges beyond; then share vertices again
      const g = mergeVertices(
        toCreasedNormals(merged, (35 * Math.PI) / 180),
        1e-4
      );
      g.computeBoundingBox();
      all.union(g.boundingBox);
      return { mat, g };
    });
    return { id: p.id, prims };
  });
  const centre = all.getCenter(new THREE.Vector3());
  for (const p of parts)
    for (const pr of p.prims) pr.g.translate(-centre.x, -centre.y, -centre.z);
  if (process.env.DUMP) {
    // posed-collision checks read this: each part's triangles in model space, and its extras
    const dump = parts.map((p) => ({
      id: p.id,
      extras: extrasFor?.(p.id, centre) ?? {},
      prims: p.prims
        .filter((pr) => pr.mat !== 'edge')
        .map((pr) => ({
          mat: pr.mat,
          pos: [...pr.g.attributes.position.array].map(
            (v) => Math.round(v * 1000) / 1000
          ),
          index: [...pr.g.index.array],
        })),
    }));
    fs.mkdirSync(process.env.DUMP, { recursive: true });
    fs.writeFileSync(
      path.join(process.env.DUMP, path.basename(file, '.glb') + '.json'),
      JSON.stringify(dump)
    );
  }

  const bin = [];
  let offset = 0;
  const bufferViews = [],
    accessors = [];
  const pushView = (bytes, target, byteStride) => {
    const pad = (4 - (offset % 4)) % 4;
    if (pad) {
      bin.push(Buffer.alloc(pad));
      offset += pad;
    }
    bufferViews.push({
      buffer: 0,
      byteOffset: offset,
      byteLength: bytes.byteLength,
      ...(target ? { target } : {}),
      ...(byteStride ? { byteStride } : {}),
    });
    bin.push(Buffer.from(bytes.buffer, bytes.byteOffset, bytes.byteLength));
    offset += bytes.byteLength;
    return bufferViews.length - 1;
  };
  // EXT_meshopt_compression: the encoded bytes live in the GLB; the views
  // point at a fallback buffer of the decoded size
  let fallback = 0;
  const pushCompressed = (bytes, count, stride, mode, target) => {
    const raw = new Uint8Array(
      bytes.buffer,
      bytes.byteOffset,
      bytes.byteLength
    );
    const enc =
      mode === 'ATTRIBUTES'
        ? MeshoptEncoder.encodeVertexBuffer(raw, count, stride)
        : mode === 'TRIANGLES'
          ? MeshoptEncoder.encodeIndexBuffer(raw, count, stride)
          : MeshoptEncoder.encodeIndexSequence(raw, count, stride);
    const at = pushView(enc);
    const view = bufferViews[at];
    fallback += (4 - (fallback % 4)) % 4;
    bufferViews[at] = {
      buffer: 1,
      byteOffset: fallback,
      byteLength: raw.byteLength,
      ...(mode === 'ATTRIBUTES' ? { byteStride: stride } : {}),
      target,
      extensions: {
        EXT_meshopt_compression: {
          buffer: 0,
          byteOffset: view.byteOffset,
          byteLength: view.byteLength,
          byteStride: stride,
          count,
          mode,
        },
      },
    };
    fallback += raw.byteLength;
    return at;
  };
  // positions to int16 in a box: returns the data and the node transform that undoes it
  const quantise = (pos, n, bb) => {
    const c = bb.getCenter(new THREE.Vector3());
    const half =
      Math.max(1e-6, ...bb.getSize(new THREE.Vector3()).toArray()) / 2;
    const q = new Int16Array(n * 4);
    const min = [32767, 32767, 32767],
      max = [-32767, -32767, -32767];
    for (let i = 0; i < n; i++)
      for (let k = 0; k < 3; k++) {
        const v = Math.round(
          ((pos[i * 3 + k] - c.getComponent(k)) / half) * 32767
        );
        q[i * 4 + k] = v;
        min[k] = Math.min(min[k], v);
        max[k] = Math.max(max[k], v);
      }
    return {
      q,
      min,
      max,
      node: { translation: c.toArray(), scale: [half, half, half] },
    };
  };
  const matIndex = new Map(),
    materials = [],
    textures = [],
    images = [];
  const material = (name) => {
    if (matIndex.has(name)) return matIndex.get(name);
    const d = MATERIALS[name] ?? { color: '#16171b' };
    const c = new THREE.Color(d.color);
    const m = {
      name,
      pbrMetallicRoughness: {
        // THREE.Color has already turned the sRGB hex into linear values
        baseColorFactor: [c.r, c.g, c.b, 1],
        metallicFactor: d.metal ?? 0,
        roughnessFactor: d.rough ?? 0.6,
      },
    };
    if (d.map) {
      const bytes = fs.readFileSync(SRC + '/textures/' + d.map);
      images.push({
        bufferView: pushView(new Uint8Array(bytes)),
        mimeType: 'image/jpeg',
      });
      textures.push({ source: images.length - 1, sampler: 0 });
      m.pbrMetallicRoughness.baseColorTexture = { index: textures.length - 1 };
    }
    materials.push(m);
    matIndex.set(name, materials.length - 1);
    return materials.length - 1;
  };

  const meshes = [],
    nodes = [],
    roots = [];
  let tris = 0;
  let edgeCount = 0;
  for (const p of parts) {
    const children = [];
    const edgeGeos = [];
    for (const { mat, g: g0 } of p.prims) {
      // CAD-style edge lines: sharp edges over 35 degrees, as the normals
      edgeGeos.push(new THREE.EdgesGeometry(g0, 35));
      // reorder triangles and vertices for the GPU cache and for compression
      const idx32 = new Uint32Array(g0.index.array);
      const [remap, n] = MeshoptEncoder.reorderMesh(idx32, true, true);
      const take = (src, size) => {
        const out = new Float32Array(n * size);
        for (let i = 0; i < remap.length; i++) {
          const j = remap[i];
          if (j === 0xffffffff) continue;
          for (let k = 0; k < size; k++) out[j * size + k] = src[i * size + k];
        }
        return out;
      };
      const pos = take(g0.attributes.position.array, 3);
      const nor = take(g0.attributes.normal.array, 3);
      const uv = g0.attributes.uv ? take(g0.attributes.uv.array, 2) : null;
      const bb = new THREE.Box3().setFromArray(pos);
      const attributes = {};
      // KHR_mesh_quantization: int16 positions (undone by the mesh node's
      // translation and uniform scale) and int8 normals
      const { q, min, max, node } = quantise(pos, n, bb);
      accessors.push({
        bufferView: pushCompressed(q, n, 8, 'ATTRIBUTES', 34962),
        componentType: 5122,
        normalized: true,
        count: n,
        type: 'VEC3',
        min,
        max,
      });
      attributes.POSITION = accessors.length - 1;
      const qn = new Int8Array(n * 4);
      for (let i = 0; i < n * 3; i++)
        qn[Math.floor(i / 3) * 4 + (i % 3)] = Math.round(nor[i] * 127);
      accessors.push({
        bufferView: pushCompressed(qn, n, 4, 'ATTRIBUTES', 34962),
        componentType: 5120,
        normalized: true,
        count: n,
        type: 'VEC3',
      });
      attributes.NORMAL = accessors.length - 1;
      if (uv) {
        accessors.push({
          bufferView: pushCompressed(uv, n, 8, 'ATTRIBUTES', 34962),
          componentType: 5126,
          count: n,
          type: 'VEC2',
        });
        attributes.TEXCOORD_0 = accessors.length - 1;
      }
      const big = n > 65535;
      const ind = big ? idx32 : new Uint16Array(idx32);
      accessors.push({
        bufferView: pushCompressed(
          ind,
          ind.length,
          big ? 4 : 2,
          'TRIANGLES',
          34963
        ),
        componentType: big ? 5125 : 5123,
        count: ind.length,
        type: 'SCALAR',
      });
      tris += ind.length / 3;
      meshes.push({
        primitives: [
          {
            attributes,
            indices: accessors.length - 1,
            material: material(mat),
          },
        ],
      });
      nodes.push({ mesh: meshes.length - 1, ...node });
      children.push(nodes.length - 1);
    }
    // all of the part's edge lines in one line primitive
    const lines = mergeVertices(mergeGeometries(edgeGeos), 1e-3);
    const lpos = lines.attributes.position.array;
    const ln = lpos.length / 3;
    const lq = quantise(lpos, ln, new THREE.Box3().setFromArray(lpos));
    const lidx =
      ln > 65535
        ? new Uint32Array(lines.index.array)
        : new Uint16Array(lines.index.array);
    accessors.push({
      bufferView: pushCompressed(lq.q, ln, 8, 'ATTRIBUTES', 34962),
      componentType: 5122,
      normalized: true,
      count: ln,
      type: 'VEC3',
      min: lq.min,
      max: lq.max,
    });
    const lposAcc = accessors.length - 1;
    accessors.push({
      bufferView: pushCompressed(
        lidx,
        lidx.length,
        lidx.BYTES_PER_ELEMENT,
        'INDICES',
        34963
      ),
      componentType: ln > 65535 ? 5125 : 5123,
      count: lidx.length,
      type: 'SCALAR',
    });
    meshes.push({
      primitives: [
        {
          attributes: { POSITION: lposAcc },
          indices: accessors.length - 1,
          mode: 1,
          material: material('edge'),
        },
      ],
    });
    nodes.push({ name: p.id + ':edges', mesh: meshes.length - 1, ...lq.node });
    children.push(nodes.length - 1);
    edgeCount += lidx.length / 2;
    const extras = extrasFor?.(p.id, centre);
    nodes.push({ name: p.id, children, ...(extras ? { extras } : {}) });
    roots.push(nodes.length - 1);
  }

  const json = {
    asset: { version: '2.0', generator: 'canis-models' },
    extensionsUsed: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    extensionsRequired: ['KHR_mesh_quantization', 'EXT_meshopt_compression'],
    scene: 0,
    scenes: [{ nodes: roots }],
    nodes,
    meshes,
    materials,
    accessors,
    bufferViews,
    buffers: [
      { byteLength: offset },
      {
        byteLength: fallback,
        extensions: { EXT_meshopt_compression: { fallback: true } },
      },
    ],
    ...(images.length
      ? { images, textures, samplers: [{ magFilter: 9729, minFilter: 9987 }] }
      : {}),
  };
  const binBuf = Buffer.concat(bin);
  const binPad = Buffer.concat([
    binBuf,
    Buffer.alloc((4 - (binBuf.length % 4)) % 4),
  ]);
  json.buffers[0].byteLength = binPad.length;
  let jsonBuf = Buffer.from(JSON.stringify(json));
  jsonBuf = Buffer.concat([
    jsonBuf,
    Buffer.alloc((4 - (jsonBuf.length % 4)) % 4, 0x20),
  ]);
  const header = Buffer.alloc(12);
  header.writeUInt32LE(0x46546c67, 0);
  header.writeUInt32LE(2, 4);
  header.writeUInt32LE(12 + 8 + jsonBuf.length + 8 + binPad.length, 8);
  const ch = (len, type) => {
    const b = Buffer.alloc(8);
    b.writeUInt32LE(len, 0);
    b.writeUInt32LE(type, 4);
    return b;
  };
  fs.writeFileSync(
    file,
    Buffer.concat([
      header,
      ch(jsonBuf.length, 0x4e4f534a),
      jsonBuf,
      ch(binPad.length, 0x004e4942),
      binPad,
    ])
  );
  console.log(
    file.split('/').pop(),
    'parts',
    parts.length,
    'tris',
    tris,
    'edges',
    edgeCount,
    'bytes',
    fs.statSync(file).size,
    'centre',
    centre
      .toArray()
      .map((x) => x.toFixed(1))
      .join(',')
  );
  return centre;
}

const out = PROJ + '/static/models';
fs.mkdirSync(out, { recursive: true });
writeGLB(cansat2025(), out + '/cansat-2025.glb');
const D = dronesat2026();
writeGLB(D, out + '/dronesat-2026.glb', (id, centre) => {
  const a = D.arms.find((x) => x.id === id);
  if (!a) return null;
  const p = toThree(...a.pivot);
  const d = toThree(...a.dir);
  const extras = {
    hinge: [p[0] - centre.x, p[1] - centre.y, p[2] - centre.z],
    out: d,
  };
  if (a.spin) {
    const q = toThree(...a.spin);
    extras.shaft = [q[0] - centre.x, q[1] - centre.y, q[2] - centre.z];
  }
  return extras;
});
