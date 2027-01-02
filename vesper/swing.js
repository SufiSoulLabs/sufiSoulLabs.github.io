// Somebody who holds on with one hand and flies round it: a post, a rope, a partner's hand. For any skeleton, over any move with one arm up.
// A recorded swing hangs straight down. This throws the whole body outwards by its own speed: the line from fist to feet lies along the pull, and the chest looks where it is going.
//   every picture, after the mixer, with the body upright and turned the way it goes:
//   swingOut(body, bones, 'R', out, lead, k);   body: what holds the skeleton; out: level, from the post to him; lead: level, where he is going; k: 0 to 1, how far he has swung out
//   pin(body, bones.R_Hand, point, k);          and the fist is on the point, whatever the rest of him does. Always last
// Which way round: the post is on the side of the hand that holds it. R: out = (cos a, sin a) and lead = (-sin a, cos a) in x and z. L: lead the other way
// Used in painting/game.js (seize, round, hang). Test: node library/parts/check/swing.cjs
import * as THREE from 'three';
const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), line = V(), limb = V(), chest = V(), a = V(), b = V(), turn = Q(), twist = Q(), part = Q(), own = Q(), I = Q();
export function swingOut(body, bones, side, out, lead, k = 1, { down = .34, back = .34 } = {}) {   // down: how low he hangs, 0 is level. back: how far his feet stay behind
  if (k <= 0) return; line.copy(out).multiplyScalar(.92).addScaledVector(UP, -down).addScaledVector(lead, -back).normalize();
  bones[side + '_Hand'].getWorldPosition(a); limb.copy(bones.L_Foot.getWorldPosition(b)); limb.add(bones.R_Foot.getWorldPosition(b)).multiplyScalar(.5).sub(a).normalize(); turn.setFromUnitVectors(limb, line);
  bones.R_Thigh.getWorldPosition(chest).sub(bones.L_Thigh.getWorldPosition(b)); a.copy(UP).applyQuaternion(body.getWorldQuaternion(own)); chest.crossVectors(a, chest).applyQuaternion(turn); chest.addScaledVector(line, -chest.dot(line)).normalize();
  b.copy(lead).addScaledVector(line, -lead.dot(line)).normalize(); turn.premultiply(twist.setFromAxisAngle(line, Math.atan2(limb.crossVectors(chest, b).dot(line), chest.dot(b))));
  body.quaternion.premultiply(part.slerpQuaternions(I, turn, k)); body.updateWorldMatrix(true, true);
}
export function pin(body, hand, point, k = 1) { body.position.addScaledVector(b.copy(point).sub(hand.getWorldPosition(a)), k); body.updateWorldMatrix(true, true); }   // the body's parent may move, but not turn or grow
