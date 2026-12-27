// From one move into the next, always the short way. Mixing two recordings by weight goes wrong when a limb is turned far apart in them: halfway, the shorter way round changes sides, and a foot crosses two metres in one picture.
// Here the new move plays at once, and only what is missing to the pose he was just in is added to it and fades out. That difference is taken once, so it can never change sides.
//   const blend = new Blend(bones, clips);   a new move: blend.before(); start the new clip, stop the old one; blend.into(seconds)
//   every picture: blend.before(); mixer.update(dt); blend.after(dt);   then whatever else turns bones (alive.js, meet.js), each taking its own turn off before blend.before()
import * as THREE from 'three';
const I = new THREE.Quaternion(), q = new THREE.Quaternion();
export class Blend {
  constructor(bones, clips) { const moved = new Set(clips.flatMap(c => c.tracks).filter(t => t.name.endsWith('.position')).map(t => t.name.split('.')[0]));   // the hips, and whatever else the recordings carry about
    this.go = bones.filter(b => moved.has(b.name)).map(b => ({ b, raw: b.position.clone(), shown: b.position.clone(), off: new THREE.Vector3() }));
    this.all = bones.map(b => ({ b, raw: new THREE.Quaternion(), shown: b.quaternion.clone(), off: new THREE.Quaternion() })); this.t = this.len = 0; this.held = this.fresh = false; }
  before() { if (!this.held) return; for (const o of this.all) o.b.quaternion.copy(o.raw); for (const o of this.go) o.b.position.copy(o.raw); this.held = false; }   // the mixer only writes what has changed, so our own turn comes off first
  into(len, soft) { this.fresh = true; this.len = len; this.soft = soft; }   // soft: from upside down to upright takes as long as it takes. Not for a blow, which has to land in time
  after(dt) {
    if (this.fresh) { this.t = 0; for (const o of this.all) { o.off.copy(o.b.quaternion).invert().multiply(o.shown); if (o.off.w < 0) o.off.set(-o.off.x, -o.off.y, -o.off.z, -o.off.w); } for (const o of this.go) { o.off.subVectors(o.shown, o.b.position); const h = this.soft && this.all.find(q => q.b === o.b); if (h) this.len = Math.max(this.len, .15 * Math.acos(Math.min(1, h.off.w))); } this.fresh = false; }
    this.t += dt; const x = this.len > 0 ? Math.min(1, this.t / this.len) : 1, k = 1 - x * x * (3 - 2 * x); this.held = true;
    for (const o of this.all) { o.raw.copy(o.b.quaternion); if (k > 0) o.b.quaternion.multiply(q.slerpQuaternions(I, o.off, k)); o.shown.copy(o.b.quaternion); }
    for (const o of this.go) { o.raw.copy(o.b.position); o.shown.copy(o.b.position.addScaledVector(o.off, k)); }
  }
}
