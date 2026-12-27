// What no recording has in it, laid over every pose: a trunk that carries on when he brakes and shudders when it is hit, and a head that looks at somebody.
// bones: { Spine1, Spine2, Neck, Head }, whatever yours are called. The group faces along x
//   const alive = new Alive(rootGroup, bones);   every picture: alive.before(); mixer.update(dt) or not; alive.after(dt, group.quaternion, { give, look, sway })
import * as THREE from 'three';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), t = V(), u = V(), r = V(), q = new THREE.Quaternion(), p = new THREE.Quaternion(), w = new THREE.Quaternion(), I = new THREE.Quaternion(), NONE = new THREE.Quaternion(), AHEAD = V(1, 0, 0);
class Spring {                                                       // a turn, as an axis times an angle, that wants to be nothing
  constructor(k, c, most) { Object.assign(this, { k, c, most, a: V(), v: V() }); }
  tick(dt) { for (let left = Math.min(dt, .1); left > 1e-5; left -= .008) { const h = Math.min(left, .008); this.v.addScaledVector(this.a, -this.k * h).multiplyScalar(Math.exp(-this.c * h)); this.a.addScaledVector(this.v, h); } this.a.clampLength(0, this.most); }
}
export class Alive {
  constructor(group, bones) {
    this.group = group; this.line = []; for (let b = bones.Head; b && b !== group; b = b.parent) this.line.unshift(b); this.mine = ['Spine1', 'Spine2', 'Neck', 'Head'].map(n => bones[n]); this.base = this.mine.map(b => b.quaternion.clone()); this.held = false;
    this.trunk = new Spring(150, 13, .42); this.skull = new Spring(210, 13, .5); this.eyes = AHEAD.clone(); this.w = 0;
    q.identity(); for (const b of this.line) q.multiply(b.quaternion); this.front = AHEAD.clone().applyQuaternion(q.invert()); this.top = V(0, 1, 0).applyQuaternion(q);          // which way his face is, seen from the bone of his head. Made before any move is played
  }
  // pushed: `dir` in the world, `much` in radians a second. The chest goes with the push, the head comes after it
  push(dir, much, head = 1) { t.crossVectors(THREE.Object3D.DEFAULT_UP, dir); this.trunk.v.addScaledVector(t, much); this.skull.v.addScaledVector(t, -much * .55 * head); }
  // struck at one place: he turns the way that blow would turn him. A hook takes the head round, a kick in the ribs bends him sideways
  struck(at, dir, high, much = 1) { t.setFromMatrixPosition(this.mine[high ? 2 : 0].matrixWorld); u.subVectors(at, t); t.crossVectors(u, dir).multiplyScalar(much); if (high) { this.skull.v.addScaledVector(t, 46); this.trunk.v.addScaledVector(t, 9); } else this.trunk.v.addScaledVector(t, 22); }
  still() { for (const s of [this.trunk, this.skull]) { s.a.set(0, 0, 0); s.v.set(0, 0, 0); } }
  before() { if (this.held) this.mine.forEach((b, i) => b.quaternion.copy(this.base[i])); this.held = false; }       // the mixer only writes what has changed, so our own turn has to come off first
  // sway: how much of the springs is shown. look: a point in the world, or null. give: how far he may turn to it, 0 to 1. from: where his eyes are
  after(dt, turn, { sway = 1, look = null, give = 1, from = null } = {}) {
    this.mine.forEach((b, i) => this.base[i].copy(b.quaternion)); this.held = true; this.trunk.tick(dt); this.skull.tick(dt); w.copy(turn).invert(); let want = 0;
    if (look && from) { t.subVectors(look, from).applyQuaternion(w); const flat = Math.hypot(t.x, t.z), side = Math.atan2(t.z, t.x), up = Math.atan2(t.y, flat); want = give * (1 - THREE.MathUtils.smoothstep(Math.abs(side), 1.7, 2.3)); const s = THREE.MathUtils.clamp(side, -1.15, 1.15), h = THREE.MathUtils.clamp(up, -.55, .45); t.set(Math.cos(s) * Math.cos(h), Math.sin(h), Math.sin(s) * Math.cos(h)); this.eyes.lerp(t, 1 - Math.exp(-11 * dt)).normalize(); }   // what is behind him he does not try to see
    this.w += (want - this.w) * (1 - Math.exp(-8 * dt)); p.identity();
    for (const b of this.line) {                                     // p: how the parent of this bone is turned, seen from the body
      const i = this.mine.indexOf(b); if (i >= 0) { let on = false; q.identity();
        if (i < 2 && sway > 0) { r.copy(this.trunk.a).applyQuaternion(w).multiplyScalar(sway * (i ? .55 : .45)); const l = r.length(); if (l > 1e-4) { q.setFromAxisAngle(r.divideScalar(l), l); on = true; } }
        if (i > 1) { if (sway > 0) { r.copy(this.skull.a).applyQuaternion(w).multiplyScalar(sway * .5); const l = r.length(); if (l > 1e-4) { q.setFromAxisAngle(r.divideScalar(l), l); on = true; } }
          if (this.w > .01) { u.copy(this.front); I.copy(p); for (let k = this.line.indexOf(b); k < this.line.length; k++) I.multiply(this.line[k].quaternion); u.applyQuaternion(I); I.setFromUnitVectors(u, this.eyes); const share = (i === 2 ? .4 : 1) * this.w; I.slerp(NONE, 1 - share); q.multiply(I); on = true; } }
        if (on) { I.copy(p).invert().multiply(q).multiply(p); b.quaternion.premultiply(I); } }
      p.multiply(b.quaternion); }
  }
}
