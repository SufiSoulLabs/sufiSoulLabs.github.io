// The blow lands on him, and not beside him. In the last twelfth of a second before it lands, the arm or the leg is bent so that the fist or the foot arrives on the skin of whoever is hit, and the body steps in for what the limb cannot reach.
//   const meet = new Meet(group, bones, aims, at);   aims: your own moves as in AIMS below, at: the second of the clip in which they land (.125). bones: { R_Hand: yours, ... }, named as below, whatever yours are called
//     every picture: meet.before(); mixer.update(dt); place the group; meet.after(move, seconds, look, where he strikes to, on the ground?)
// The idea is known as motion warping. Tested by painting/check/contact.cjs, which counts the centimetres, and by check/body.cjs on another body.
// look, the one who is hit: { body: his group, bone: name => his bone, alive: his Alive, or nothing }. A group faces along x, stands on its own zero, and its bones have the size of a real man's (if not, group.scale)
import * as THREE from 'three';
const V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), d = V(), e = V(), f = V(), tip = V(), q = new THREE.Quaternion(), h = new THREE.Quaternion(), clamp = (v, l, m) => Math.min(m, Math.max(l, v)), soft = x => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const AT = .125;
export const RH = ['R_Upperarm', 'R_Forearm', 'R_Hand', .09], LH = ['L_Upperarm', 'L_Forearm', 'L_Hand', .09], RF = ['R_Thigh', 'R_Calf', 'R_Foot', .06], LF = ['L_Thigh', 'L_Calf', 'L_Foot', .06], RK = ['R_Thigh', 'R_Calf', 'R_Calf', .07], RE = ['R_Upperarm', 'R_Forearm', 'R_Forearm', .05];   // a knee and an elbow: one bone and its end
export const HEAD = ['Neck', 'Head', .12, .12], CHEST = ['Spine2', 'Neck', .17, 0], BELLY = ['Hip', 'Spine2', .16, 0], SHINS = [['L_Calf', 'L_Foot', .07, 0], ['R_Calf', 'R_Foot', .07, 0]], ARMS = [['L_Forearm', 'L_Hand', .05, 0], ['R_Forearm', 'R_Hand', .05, 0]];
// which of his limbs strikes, and what it is meant for
export const AIMS = { cross: [RH, CHEST], hook: [LH, HEAD], body: [RH, BELLY, CHEST], upper: [LH, HEAD], rise: [RH, HEAD], lash: [RH, HEAD], arc: [RF, HEAD], high: [RF, HEAD], round: [RF, HEAD], crescent: [LF, HEAD], heel: [LF, HEAD], scythe: [LF, HEAD], side: [RF, CHEST], kick: [RF, CHEST], boot: [RF, BELLY], low: [RF, BELLY, CHEST], axe: [RF, CHEST], back: [LF, CHEST], wheel: [LF, HEAD], whirl: [LF, HEAD], sweep: [LF, ...SHINS], pound: [RH, CHEST], hammer: [LH, HEAD], knee: [RK, BELLY, CHEST, HEAD], elbow: [RE, HEAD], crash: [RH, CHEST], spear: [RF, CHEST], gate: [RF, HEAD], swirl: [LF, HEAD], rib: [LF, BELLY, CHEST], left: [LH, HEAD], swat: [RH, HEAD], dig: [LH, BELLY, CHEST], flick: [LH, HEAD], chin: [LH, HEAD] };
export class Meet {
  constructor(group, bones, aims = AIMS, at = AT) { this.g = group; this.b = bones; this.aims = aims; this.at = at; this.held = []; this.d = V(); this.was = V(); this.now = V(); this.move = ''; this.hit = false; this.left = 0; this.ramp = .08; }   // ramp: how long before the blow he begins to reach. .12 where people run at each other
  before() { for (let i = this.held.length; i--;) this.held[i][0].quaternion.copy(this.held[i][1]); this.held.length = 0; }                      // the mixer only writes what has changed, so our own turn comes off first
  end(l, o) { const [top, mid, end, more] = l, up = mid === end ? top : mid; o.setFromMatrixPosition(this.b[end].matrixWorld); return o.add(f.setFromMatrixPosition(this.b[up].matrixWorld).sub(o).normalize().multiplyScalar(-more)); }
  // the nearest place on his skin, on the side the blow comes from
  skin(look, parts, from, to, out) { let best = 1e9; const k = look.body.scale.x; for (const [n, m, r, plus] of parts) { a.setFromMatrixPosition(look.bone(n).matrixWorld); b.setFromMatrixPosition(look.bone(m).matrixWorld); d.subVectors(b, a); if (plus) d.multiplyScalar(1 + plus / d.length()); const s = clamp(e.subVectors(from, a).dot(d) / d.lengthSq(), .1, .95); a.addScaledVector(d, s); const l = a.distanceTo(from); if (l < best) { best = l; out.copy(a).addScaledVector(e.subVectors(from, a).normalize().addScaledVector(to, -.8).normalize(), r * k + .05); } } return out; }
  turn(o, from, to) { q.setFromUnitVectors(from.normalize(), to.normalize()); o.parent.getWorldQuaternion(h); o.quaternion.premultiply(q.premultiply(c4.copy(h).invert()).multiply(h)); o.updateWorldMatrix(false, true); }
  bend(l, goal) { if (l[1] === l[2]) { const A = this.b[l[0]]; this.held.push([A, A.quaternion.clone()]); a.setFromMatrixPosition(A.matrixWorld); this.end(l, c); return this.turn(A, d.subVectors(c, a), e.subVectors(goal, a)); }
                                                    // two bones and a goal: first the elbow or knee, until it is far enough, then the whole limb to it
    const [A, B, C] = l.slice(0, 3).map(n => this.b[n]), more = l[3]; for (const o of [A, B]) this.held.push([o, o.quaternion.clone()]);
    a.setFromMatrixPosition(A.matrixWorld); b.setFromMatrixPosition(B.matrixWorld); this.end(l, c); const u = a.distanceTo(b), w = b.distanceTo(c), far = clamp(goal.distanceTo(a), Math.abs(u - w) + .06, (u + w) * .985);
    d.subVectors(a, b).normalize(); e.subVectors(c, b).normalize(); const is = Math.acos(clamp(d.dot(e), -1, 1)), want = Math.acos(clamp((u * u + w * w - far * far) / (2 * u * w), -1, 1)); f.crossVectors(d, e); if (f.lengthSq() < 1e-6) f.set(0, 1, 0).cross(d); f.normalize();
    const to = e.clone().applyAxisAngle(f, want - is); this.turn(B, e, to); a.setFromMatrixPosition(A.matrixWorld); this.end(l, c); this.turn(A, d.subVectors(c, a), e.subVectors(goal, a));
  }
  near(l, step, k) {                                                 // a head is higher than his fist: a straight arm then falls short, so he steps closer by what is missing
    const [A, B] = l.slice(0, 2).map(n => this.b[n]); a.setFromMatrixPosition(A.matrixWorld); b.setFromMatrixPosition(B.matrixWorld); const far = l[1] === l[2] ? a.distanceTo(tip) * .97 : (a.distanceTo(b) + b.distanceTo(tip)) * .97; e.copy(tip).addScaledVector(this.d, k).sub(a).sub(step); const up = e.y; e.y = 0; const flat = e.length(), miss = flat - Math.sqrt(Math.max(0, far * far - up * up)); if (miss > 0 && flat > .01 && up > -.15) step.addScaledVector(e, Math.min(miss, .5) / flat);
  }
  after(move, t, look, to, grounded, most = 1.1) {   // most: further away than this he has missed, and then he does miss
    const AT = this.at, n = move.replace(/G$/, ''), aim = this.aims[n]; if (!aim || !look) { this.move = ''; return; } if (move !== this.move || t < this.t) { this.move = move; this.hit = this.on = false; this.d.set(0, 0, 0); } this.t = t;
    const k = t < AT ? soft((t - AT + this.ramp) / this.ramp) : 1 - soft((t - AT - .05) / .18); if (k <= 0) return; this.end(aim[0], tip); let fresh = false;
    if (!this.hit) { this.now.copy(this.g.worldToLocal(e.copy(tip))); if (!this.on) { this.on = true; this.was.copy(this.now); } fresh = this.hit = t >= AT; look.body.updateWorldMatrix(true, true); const s = look.bone ? this.skin(look, look.took === 'block' || look.warded ? ARMS : aim.slice(1), tip, to, this.goal ||= V()) : (this.goal ||= V()).copy(look.u.uAt.value).addScaledVector(to, -.45); this.d.subVectors(s, tip); if (this.d.length() > most) { if (most < 1) this.d.set(0, 0, 0); else this.d.setLength(most); } }
    const l = this.d.length(); if (l > .01) { const step = c.copy(this.d).multiplyScalar(Math.max(0, l - .16) / l); if (grounded) step.y = 0; step.multiplyScalar(k); if (grounded) this.near(aim[0], step, k); this.g.position.add(step); this.g.updateWorldMatrix(true, true); tip.add(step); this.bend(aim[0], f2.copy(tip).add(c2.copy(this.d).multiplyScalar(k).sub(step))); }
    if (fresh && look.alive) { d.subVectors(this.now, this.was).applyQuaternion(this.g.quaternion).normalize().addScaledVector(to, .6).normalize(); look.alive.struck(this.goal, d, aim[1] === HEAD); }
  }
}
// The foot that is down stays where it came down. A recorded run goes at the speed of whoever ran it, and ours goes faster, so the foot slid along under him.
export class Plant {
  constructor(meet, group, bones) { this.m = meet; this.g = group; this.b = bones; this.legs = [RF, LF].map(l => ({ l: [...l.slice(0, 3), 0], down: false, low: 9, at: V(), d: V(), up: 0, lean: new THREE.Quaternion(), soles: [] })); this.drop = 0; }
  // ground: (x, z) => how high it is there. Then each shoe stands on its own piece of a slope or a stair, turned with it, and the hips sink until the lower foot arrives. The body itself stays upright: leave tilt alone
  // legs[n].soles: a few points under that shoe, [[bone, place on the bone], ...]. person.js finds them by itself. Without them only the ankle is measured, and toes dip into a hill
  tick(dt, on, ground = null) {
    const y0 = this.g.position.y; let least = 0;
    for (const q of this.legs) {
      const foot = this.b[q.l[2]], w = tip.setFromMatrixPosition(foot.matrixWorld), y = q.y = this.g.worldToLocal(e.copy(w)).y; q.low = Math.min(q.low + dt * .03, y);                  // how low this foot comes in this move
      if (on && dt > 0) { const down = y < q.low + .055; if (down && !q.down && q.d.length() < .12) { q.down = true; q.at.copy(w).add(q.d); } if (q.down) { q.d.subVectors(q.at, w); f.set(0, 1, 0).applyQuaternion(this.g.quaternion); q.d.addScaledVector(f, -q.d.dot(f)); if (y > q.low + .09 || q.d.length() > .62) q.down = false; } } else q.down = false;
      if (!q.down) q.d.multiplyScalar(Math.exp(-(on ? 16 : 30) * dt)); if (!ground) { q.up *= Math.exp(-20 * dt); if (Math.abs(q.up) < 1e-4) q.up = 0; least = Math.min(least, q.up); continue; }
      const x = w.x + q.d.x, z = w.z + q.d.z, s = .09, here = ground(x, z), a = ground(x - s, z) - ground(x + s, z), b = ground(x, z - s) - ground(x, z + s); e.set(0, 1, 0); if (Math.abs(a) < .15 && Math.abs(b) < .15) e.set(a, 2 * s, b).normalize();   // the edge of a stair is not a slope
      h.identity().slerp(c4.setFromUnitVectors(UP, e), clamp(1 - (y - q.low) * 4, 0, 1)); q.lean.slerp(h, 1 - Math.exp(-25 * dt)); let own = 1e9, free = 1e9;
      for (const [bone, p] of q.soles.length ? q.soles : [[foot, ZERO]]) { c2.copy(p).applyMatrix4(bone.matrixWorld); own = Math.min(own, c2.y - y0); c2.sub(w).applyQuaternion(q.lean); free = Math.min(free, w.y + c2.y - ground(x + c2.x, z + c2.z)); }
      const want = clamp(own - free, -.6, .6); q.up += (want - q.up) * (1 - Math.exp(-(want > q.up ? 70 : 22) * dt)); least = Math.min(least, q.up * clamp(1.2 - (y - q.low) * 6, 0, 1));   // only a foot that carries him pulls the hips down. Up at once, down softly
    }
    if (ground || this.drop) { this.drop += (least - this.drop) * (1 - Math.exp(-7 * dt)); if (!ground && this.drop > -1e-4) this.drop = 0; if (this.drop) { this.g.position.y += this.drop; this.g.updateMatrixWorld(true); } }
    for (const q of this.legs) { const rise = q.up - this.drop; if (!ground && Math.abs(rise) < 1e-4 && q.d.lengthSq() < 1e-5) continue; const foot = this.b[q.l[2]]; f2.setFromMatrixPosition(foot.matrixWorld).add(q.d); f2.y += rise;
      foot.getWorldQuaternion(c5); this.m.held.push([foot, foot.quaternion.clone()]); this.m.bend(q.l, f2); if (ground) c5.premultiply(q.lean); foot.parent.getWorldQuaternion(h); foot.quaternion.copy(h.invert().multiply(c5)); foot.updateWorldMatrix(false, true); }
  }
}
const UP = new THREE.Vector3(0, 1, 0), ZERO = V(), c5 = new THREE.Quaternion(), c4 = new THREE.Quaternion(), f2 = V(), c2 = V();
