// The people of Ninth Street. They come up to the roof to see who is bringing the light, and what he does with it.
import * as THREE from 'three';
import { mergeGeometries } from './vendor/BufferGeometryUtils.js';
import { propMaterial, depthMaterial } from './look.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), INK = [.10, .08, .20];

// who they are: skin, hair, coat, trousers or skirt, scarf, hair shape, height, and how broad they stand
export const WHO = [
  { skin: [.42, .24, .20], hair: [.78, .76, .84], coat: [.93, .40, .24], legs: [.24, .20, .46], scarf: [1, .84, .37], cut: 'bun', tall: .90, wide: 1.18, skirt: true },
  { skin: [.86, .62, .50], hair: [.30, .14, .16], coat: [.20, .52, .66], legs: [.15, .14, .32], scarf: [.98, .36, .50], cut: 'crop', tall: 1.06, wide: 1.0 },
  { skin: [.62, .40, .30], hair: [.10, .07, .16], coat: [.98, .78, .34], legs: [.34, .22, .50], scarf: [.24, .72, .78], cut: 'long', tall: .98, wide: .92, skirt: true },
  { skin: [.34, .20, .18], hair: [.08, .06, .13], coat: [.52, .36, .74], legs: [.18, .16, .34], scarf: [1, .62, .32], cut: 'cap', tall: 1.10, wide: 1.08 },
  { skin: [.78, .52, .40], hair: [.12, .08, .18], coat: [.96, .52, .64], legs: [.22, .30, .52], scarf: [1, .95, .84], cut: 'puffs', tall: .66, wide: .86 },
  { skin: [.70, .46, .36], hair: [.92, .90, .92], coat: [.30, .48, .36], legs: [.28, .20, .30], scarf: [.90, .30, .30], cut: 'crop', tall: .96, wide: 1.12 }];

export function paint(parts) { return (g, c, x = 0, y = 0, z = 0) => { g.translate(x, y, z); const n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set(c, i * 3); g.setAttribute('color', new THREE.BufferAttribute(a, 3)); g.deleteAttribute('uv'); parts.push(g); }; }
export function figure(w) {
  const parts = [], add = paint(parts), ball = (r, sx = 1, sy = 1, sz = 1) => new THREE.SphereGeometry(r, 10, 8).scale(sx, sy, sz), k = w.wide, coat = (pts, c) => add(new THREE.LatheGeometry(pts.map(([x, y]) => new THREE.Vector2(x * k, y)), 11).scale(1, 1, .72), c);
  for (const s of [-1, 1]) { add(new THREE.CylinderGeometry(.075, .062, .52, 7), w.skirt ? w.skin : w.legs, s * .105 * k, .32); add(new THREE.BoxGeometry(.13, .09, .27), INK, s * .105 * k, .05, .05); }
  if (w.skirt) coat([[.30, .36], [.25, .62], [.19, .86]], w.legs); else coat([[.20, .52], [.21, .70], [.19, .84]], w.legs);
  coat([[.02, .70], [.27, .70], [.245, .92], [.215, 1.08], [.235, 1.24], [.225, 1.34], [.15, 1.42], [.05, 1.45]], w.coat); add(new THREE.BoxGeometry(.028, .62, .02), INK, 0, 1.0, .185 * 1.0); for (const y of [.86, 1.02, 1.18]) add(new THREE.BoxGeometry(.04, .04, .03), w.scarf, .05, y, .185);
  add(new THREE.TorusGeometry(.115, .052, 6, 12).rotateX(Math.PI / 2), w.scarf, 0, 1.445, .01); add(new THREE.BoxGeometry(.09, .30, .045), w.scarf, .09, 1.30, .17);
  add(new THREE.CylinderGeometry(.06, .07, .12, 7), w.skin, 0, 1.49); add(ball(.148, .92, 1.12, .98), w.skin, 0, 1.655); add(new THREE.ConeGeometry(.026, .06, 5).rotateX(Math.PI / 2), w.skin, 0, 1.64, .155); for (const s of [-1, 1]) { add(new THREE.BoxGeometry(.026, .038, .02), INK, s * .052, 1.672, .134); add(new THREE.BoxGeometry(.055, .014, .02).rotateZ(-s * .14), INK, s * .054, 1.722, .132); add(ball(.034), w.skin, s * .140, 1.655); } add(new THREE.BoxGeometry(.062, .013, .02), [.40, .10, .16], 0, 1.572, .128);
  add(ball(.160, .96, .98, .99), w.hair, 0, 1.712, -.040);
  if (w.cut === 'bun') add(ball(.088), w.hair, 0, 1.875, -.06); if (w.cut === 'long') { add(ball(.15, 1.05, 1.7, .62), w.hair, 0, 1.54, -.105); } if (w.cut === 'puffs') for (const s of [-1, 1]) add(ball(.098), w.hair, s * .165, 1.80, -.03);
  if (w.cut === 'cap') { add(new THREE.CylinderGeometry(.158, .168, .11, 10), w.scarf, 0, 1.79, -.02); add(new THREE.BoxGeometry(.21, .024, .15), w.scarf, 0, 1.752, .17); }
  return mergeGeometries(parts.map(q => q.index ? q.toNonIndexed() : q));
}
export function arm(w) { const parts = [], add = paint(parts); add(new THREE.CylinderGeometry(.070, .058, .30, 7), w.coat, 0, -.14); add(new THREE.SphereGeometry(.070, 8, 6), w.coat); add(new THREE.CylinderGeometry(.058, .050, .24, 7), w.coat, 0, -.40, .012); add(new THREE.CylinderGeometry(.062, .062, .04, 7), w.scarf, 0, -.51, .012); add(new THREE.SphereGeometry(.052, 7, 6).scale(.8, 1.2, 1), w.skin, 0, -.565, .02); return mergeGeometries(parts.map(q => q.index ? q.toNonIndexed() : q)); }

export function makePeople({ scene, W, lamp, roof, count = 16 }) {
  const each = Math.ceil(count / WHO.length), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), Q2 = new THREE.Quaternion(), S = V(), a = V(), b = V(), mat = propMaterial();
  const make = (g, m, n) => { const q = new THREE.InstancedMesh(g, m, n); q.frustumCulled = false; scene.add(q); const s = new THREE.InstancedMesh(g, depthMaterial(), n); s.instanceMatrix = q.instanceMatrix; s.frustumCulled = false; W.shadows.add(s); q.twin = s; return q; };
  const sets = WHO.map(w => ({ w, body: make(figure(w), mat, each), arms: make(arm(w), mat, each * 2) })), glow = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.10, 1), new THREE.MeshBasicMaterial({ color: new THREE.Color().setRGB(1, .84, .42, '') }), count); glow.frustumCulled = false; scene.add(glow);
  const free = (x, z) => x > roof.x0 + 1.2 && x < roof.x1 - 1.2 && z > roof.z0 + 1.2 && z < roof.z1 - 1.2 && !W.all.some(q => q.y1 > lamp.y + .3 && q.y0 < lamp.y + 1.5 && x > q.x0 - .7 && x < q.x1 + .7 && z > q.z0 - .7 && z < q.z1 + .7);
  const all = []; let seed = 7; const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
  const home = () => { for (let k = 0; k < 300; k++) { const r = 5.6 + rnd() * 6.5, t = rnd() * Math.PI * 2, x = lamp.x + Math.cos(t) * r, z = lamp.z + Math.sin(t) * r; if (free(x, z) && !all.some(q => Math.hypot(q.home.x - x, q.home.z - z) < 1.15)) return V(x, lamp.y, z); } return null; };
  for (let i = 0; i < count; i++) { const h = home(); if (h) all.push({ home: h, p: h.clone(), i, who: i % WHO.length, n: Math.floor(i / WHO.length), yaw: rnd() * 6, up: 0, bow: 0, beat: rnd() * 6, size: .97 + rnd() * .07 }); }

  // where he should stand for the last page: open roof in front of him for the camera, room behind him for everybody
  function spot(lead) { let best = null, most = -1; const f = Math.atan2(lead[0], lead[1]); for (let k = 0; k < 400; k++) { const r = 3 + rnd() * 9, t = rnd() * 6.28, x = lamp.x + Math.cos(t) * r, z = lamp.z + Math.sin(t) * r; if (!free(x, z)) continue; let n = 0; for (let i = 0; i < 24; i++) { const u = f + Math.PI + (i % 8 - 3.5) * .3, q = 1.4 + (i >> 3) * 1.3; if (free(x + Math.sin(u) * q, z + Math.cos(u) * q)) n++; } for (let i = 1; i < 5; i++) { const u = x + Math.sin(f) * i, w = z + Math.cos(f) * i; if (W.all.some(b => b.y1 > lamp.y + .6 && b.y0 < lamp.y + 2 && u > b.x0 - .4 && u < b.x1 + .4 && w > b.z0 - .4 && w < b.z1 + .4)) n -= 9; } if (n > most) { most = n; best = V(x, lamp.y, z); } } return best; }
  // for the last page: around him if he gave it back, behind him and leaving if he kept it
  function gather(kind, P) { const back = Math.atan2(-P.lead.x, -P.lead.z); let k = 0; for (const q of all) { let ok = false; for (let tries = 0; tries < 40 && !ok; tries++) { const t = back + (rnd() - .5) * (kind === 'give' ? 2.9 : 1.7), r = kind === 'give' ? 1.05 + rnd() * 2.5 : 5 + rnd() * 6, x = P.p.x + Math.sin(t) * r, z = P.p.z + Math.cos(t) * r; if (free(x, z) && !all.slice(0, k).some(o => Math.hypot(o.p.x - x, o.p.z - z) < .72)) { q.p.set(x, lamp.y, z); ok = true; } } if (!ok) q.p.copy(q.home); k++; } }

  function tick(dt, clock, mood, P, eye) {                                   // mood: '' waiting, 'give' or 'keep'. Drawn on twos like everybody else
    const step = Math.floor(clock * 12) / 12, seen = Math.hypot(P.p.x - lamp.x, P.p.z - lamp.z) < 130; for (const q of sets) { q.body.visible = q.arms.visible = q.body.twin.visible = q.arms.twin.visible = seen; } glow.visible = seen && mood === 'give'; if (!seen) return; const r = Math.min(1, dt * 5);
    for (const q of all) {
      a.subVectors(mood === 'give' && q.i % 3 === 0 ? lamp : P.p, q.p); const near = Math.hypot(a.x, a.z); let to = near < 60 ? Math.atan2(a.x, a.z) : Math.atan2(lamp.x - q.p.x, lamp.z - q.p.z); if (mood === 'keep') to += Math.PI + (q.i % 5 - 2) * .22; let d = (to - q.yaw + Math.PI * 7) % (Math.PI * 2) - Math.PI; q.yaw += d * r;
      q.up += ((mood === 'give' ? 1 : 0) - q.up) * r; q.bow += ((mood === 'keep' ? 1 : 0) - q.bow) * r * .5; const w = sets[q.who].w, t = step * (6.5 + q.i % 3) + q.beat, hop = q.up * Math.max(0, Math.sin(t)) * .22 * (q.i % 4 ? 1 : .25), s = eye.distanceTo(b.copy(q.p).setY(q.p.y + 1.3)) < 2.1 ? 0 : w.tall * q.size;
      if (mood === 'keep' && dt > 0) { b.set(Math.sin(q.yaw), 0, Math.cos(q.yaw)).multiplyScalar(dt * .55); if (free(q.p.x + b.x, q.p.z + b.z)) q.p.add(b); } else if (!mood) { b.subVectors(q.home, P.p).setY(0); const l = b.length(); q.p.copy(q.home); if (l < 3.4) q.p.addScaledVector(b.divideScalar(l || 1), 3.4 - l); if (!free(q.p.x, q.p.z)) q.p.copy(q.home); }   // they make room for him
      Q.setFromAxisAngle(UP, q.yaw + Math.sin(step * .9 + q.beat) * .10).multiply(Q2.setFromAxisAngle(a.set(1, 0, 0), q.bow * .16 - q.up * .06)).multiply(Q2.setFromAxisAngle(a.set(0, 0, 1), Math.sin(step * 1.3 + q.beat) * (.018 + q.up * .05)));
      const set = sets[q.who]; b.copy(q.p); b.y += hop; set.body.setMatrixAt(q.n, M.compose(b, Q, S.setScalar(s)));
      for (const f of [-1, 1]) { const lift = q.up * (2.55 + .30 * Math.sin(t * 1.3 + f)) * (q.i % 4 === 3 && f < 0 ? .25 : 1), clasp = (1 - q.up) * (1 - q.bow) * (q.i % 3 === 1 ? .85 : .12); a.set(f * .235 * w.wide, 1.33, 0).multiplyScalar(s).applyQuaternion(Q).add(b); Q2.setFromEuler(new THREE.Euler(-lift - clasp, 0, f * (.13 + q.up * .22) - f * clasp * .75, 'ZXY')).premultiply(Q); set.arms.setMatrixAt(q.n * 2 + (f > 0 ? 1 : 0), M.compose(a, Q2, S.setScalar(s))); if (f > 0) { S.set(0, -.70 * s, 0).applyQuaternion(Q2).add(a); a.copy(S); glow.setMatrixAt(q.i, M.compose(a, Q, S.setScalar(q.up * (.8 + .25 * Math.sin(step * 9 + q.i))))); } } }
    for (const q of sets) q.body.instanceMatrix.needsUpdate = q.arms.instanceMatrix.needsUpdate = true; glow.instanceMatrix.needsUpdate = true;
  }
  // slots nobody stands in must not be drawn at the city's centre
  M.makeScale(0, 0, 0); for (const q of sets) { for (let i = 0; i < each; i++) q.body.setMatrixAt(i, M); for (let i = 0; i < each * 2; i++) q.arms.setMatrixAt(i, M); } for (let i = 0; i < count; i++) glow.setMatrixAt(i, M);
  return { tick, gather, spot, all };
}
