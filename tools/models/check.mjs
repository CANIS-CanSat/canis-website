// Steps through each model's explode animation and reports parts that pass
// through each other. Build with DUMP=<dir> first, then: node check.mjs <dir>
// (`pnpm models:check` does both).
//
// Each part's solid is sampled in vertical columns on a 0.5 mm grid, posed
// as engine.js poses it. Parts that already overlap when assembled are
// measured against that; the grid adds noise of up to a few hundred mm3 for
// parts with large touching faces, so check a hit by moving the pair
// together before trusting it.
import fs from 'node:fs';
import * as THREE from 'three';
import { MODELS } from '../../src/lib/models/configs.js';

const DIR = process.argv[2];
const STEPS = Number(process.env.STEPS ?? 40);
const UP = new THREE.Vector3(0, 1, 0);
const ease = (x) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const progress = (t, [a, b]) =>
  ease(THREE.MathUtils.clamp((t - a) / (b - a), 0, 1));
function pose(config, id, extras, t) {
  // copy of engine.js applyExplode for one part (the turntable turns everything alike)
  const position = new THREE.Vector3(),
    quaternion = new THREE.Quaternion(),
    q = new THREE.Quaternion(),
    pivot = new THREE.Vector3(),
    axis = new THREE.Vector3(),
    v = new THREE.Vector3();
  for (const m of config.moves[id] ?? []) {
    const k = progress(t, m.at);
    if (m.fold !== undefined && extras.hinge) {
      axis
        .set(...extras.out)
        .cross(UP)
        .normalize();
      q.setFromAxisAngle(axis, THREE.MathUtils.degToRad(m.fold) * (1 - k));
      pivot.set(...extras.hinge);
      quaternion.premultiply(q);
      position.sub(pivot).applyQuaternion(q).add(pivot);
    } else if (m.turn !== undefined && extras.shaft) {
      q.setFromAxisAngle(UP, THREE.MathUtils.degToRad(m.turn) * k);
      pivot.set(...extras.shaft);
      quaternion.premultiply(q);
      position.sub(pivot).applyQuaternion(q).add(pivot);
    } else if (m.spin !== undefined) {
      q.setFromAxisAngle(UP, THREE.MathUtils.degToRad(m.spin) * k);
      quaternion.premultiply(q);
      position.applyQuaternion(q);
    } else if (m.out !== undefined && extras.out)
      position.addScaledVector(v.set(...extras.out), m.out * k);
    else if (m.by) position.add(v.set(...m.by).multiplyScalar(k));
  }
  return new THREE.Matrix4().compose(
    position,
    quaternion,
    new THREE.Vector3(1, 1, 1)
  );
}
const G = 0.5;
// columns along three's y (up): key from x,z; values sorted y crossings
function columns(part, M) {
  const cols = new Map(),
    a = new THREE.Vector3(),
    b = new THREE.Vector3(),
    c = new THREE.Vector3();
  for (const pr of part.prims) {
    const p = pr.pos,
      ix = pr.index;
    const P = new Float32Array(p.length);
    for (let i = 0; i < p.length; i += 3) {
      a.set(p[i], p[i + 1], p[i + 2]).applyMatrix4(M);
      P[i] = a.x;
      P[i + 1] = a.y;
      P[i + 2] = a.z;
    }
    for (let t = 0; t < ix.length; t += 3) {
      const A = ix[t] * 3,
        B = ix[t + 1] * 3,
        C = ix[t + 2] * 3;
      const ax = P[A],
        az = P[A + 2],
        bx = P[B],
        bz = P[B + 2],
        cx = P[C],
        cz = P[C + 2];
      const d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
      if (Math.abs(d) < 1e-9) continue;
      const i0 = Math.ceil(Math.min(ax, bx, cx) / G),
        i1 = Math.floor(Math.max(ax, bx, cx) / G),
        j0 = Math.ceil(Math.min(az, bz, cz) / G),
        j1 = Math.floor(Math.max(az, bz, cz) / G);
      for (let i = i0; i <= i1; i++)
        for (let j = j0; j <= j1; j++) {
          const x = i * G + 1e-4,
            z = j * G + 1e-4;
          const l1 = ((bx - x) * (cz - z) - (cx - x) * (bz - z)) / d,
            l2 = ((cx - x) * (az - z) - (ax - x) * (cz - z)) / d,
            l3 = 1 - l1 - l2;
          if (l1 < 0 || l2 < 0 || l3 < 0) continue;
          const k = i * 100003 + j;
          let arr = cols.get(k);
          if (!arr) cols.set(k, (arr = []));
          arr.push(l1 * P[A + 1] + l2 * P[B + 1] + l3 * P[C + 1]);
        }
    }
  }
  for (const v of cols.values()) v.sort((x, y) => x - y);
  return cols;
}
function overlap(A, B) {
  // shared volume in mm^3, ignoring films under 0.4 mm
  let vol = 0;
  const [S, L] = A.size < B.size ? [A, B] : [B, A];
  for (const [k, za] of S) {
    const zb = L.get(k);
    if (!zb) continue;
    for (let i = 0; i + 1 < za.length; i += 2)
      for (let j = 0; j + 1 < zb.length; j += 2) {
        const o = Math.min(za[i + 1], zb[j + 1]) - Math.max(za[i], zb[j]);
        if (o > 0.4) vol += o * G * G;
      }
  }
  return vol;
}

for (const config of MODELS) {
  const parts = JSON.parse(fs.readFileSync(`${DIR}/${config.id}.json`, 'utf8'));
  const base = new Map(),
    worst = new Map();
  for (let s = 0; s <= STEPS; s++) {
    const t = s / STEPS;
    const cols = parts.map((p) => columns(p, pose(config, p.id, p.extras, t)));
    for (let i = 0; i < parts.length; i++)
      for (let j = i + 1; j < parts.length; j++) {
        const key = parts[i].id + ' x ' + parts[j].id,
          v = overlap(cols[i], cols[j]);
        if (s === 0) {
          base.set(key, v);
          continue;
        }
        const extra = v - base.get(key);
        if (extra > 3 && extra > (worst.get(key)?.v ?? 0))
          worst.set(key, { v: extra, t });
      }
  }
  console.log(`== ${config.id}`);
  const list = [...worst].sort((a, b) => b[1].v - a[1].v);
  console.log(
    list.length
      ? list
          .map(
            ([k, { v, t }]) =>
              `${k.padEnd(34)} +${v.toFixed(0).padStart(6)} mm3 at t=${t.toFixed(3)}`
          )
          .join('\n')
      : 'no parts pass through each other'
  );
}
