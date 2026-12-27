// Eyes that turn by themselves, a little before the head does. Without it a face looks where its nose looks, like a doll. Needs two bones, L_Eye and R_Eye, inside the head (hero/export3d.py with FINGERS=1 makes them).
//   const eyes = new Eyes(bones, alive.front, alive.top);   every picture, after everything else has turned: eyes.after(dt, pointInTheWorld or null, bones.Head)
import * as THREE from 'three';
const t = new THREE.Vector3(), h = new THREE.Vector3(), q = new THREE.Quaternion(), I = new THREE.Quaternion();
export class Eyes {
  constructor(bones, front, top) { this.front = front.clone(); this.top = top.clone(); this.two = ['L_Eye', 'R_Eye'].map(n => bones[n]).filter(Boolean).map(b => ({ b, rest: b.quaternion.clone() })); this.now = front.clone(); this.stray = front.clone(); this.t = 0; }
  after(dt, at, head, most = .42) {
    if (!this.two.length) return; head.getWorldQuaternion(q).invert();
    if (at) { head.getWorldPosition(h); t.subVectors(at, h).normalize().applyQuaternion(q); }
    else { if ((this.t -= dt) <= 0) { this.t = .7 + Math.random() * 2.6; const k = Math.random() < .4 ? 0 : .16; this.stray.copy(this.front).add(t.set(Math.random() - .5, (Math.random() - .5) * .6, Math.random() - .5).multiplyScalar(k * 2)).normalize(); } t.copy(this.stray); }   // nobody's eyes hold still, and they do not glide either: they jump, and rest
    const high = t.dot(this.top); if (high > .16) t.addScaledVector(this.top, .16 - high).normalize();   // higher than that and only the white is left
    const off = this.front.angleTo(t); if (off > most) { q.setFromUnitVectors(this.front, t); t.copy(this.front).applyQuaternion(I.identity().slerp(q, most / off)); }
    this.now.lerp(t, 1 - Math.exp(-28 * dt)).normalize(); q.setFromUnitVectors(this.front, this.now); for (const e of this.two) e.b.quaternion.copy(q).multiply(e.rest);
  }
}
