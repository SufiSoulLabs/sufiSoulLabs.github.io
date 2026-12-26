// Setting off, stopping and turning round, with a body and not only a speed. Out of standing he falls into the run; out of a run he throws himself side on and skids; pulled back, he pushes off the other way from there.
//   const feet = new Footwork();   on the ground, every step, before the speed is changed:
//   const r = feet.tick(dt, v, wish, now, busy);   v: his speed, wish: where the player pushes (length 0 to 1), now: the footwork move that is playing, or null, busy: some other move is playing
//   r is null, 'end' (stop the move: he runs on), or a move to start: { n: 'skid' | 'skidR' | 'burst', secs, dir, turn }. Keep that object while it plays and count its clip in now.t: that is `now`
//   Speed:  v.lerp(wish * top, ease(feet.grip(now, edge, usual), dt))     edge: true if there is a drop just ahead     Facing:  if (feet.free(now)) face(lead, wish, ease(now ? 9 : 16, dt), feet.side)
// The moves are recorded people: `skid`, `skidR` and `burst` in library/motion/parkour.json. Tested by painting/check/slide.cjs in a game and by check/body.cjs on another body
const TAU = Math.PI * 2;
// Which way he faces goes round by its angle. Never mix two directions: ahead and behind cancel out, and he runs backwards
export function face(lead, to, k, side = 1) { const a = Math.atan2(lead.x, lead.z), d = (Math.atan2(to.x, to.z) - a + Math.PI * 5) % TAU - Math.PI, b = a + (Math.abs(d) > 2.9 ? Math.PI * side : d) * k; lead.x = Math.sin(b); lead.y = 0; lead.z = Math.cos(b); return lead; }
export class Footwork {
  constructor({ fast = 6.5, slow = 3.5 } = {}) { Object.assign(this, { fast, slow, side: 1, brisk: 0, still: 0 }); }        // fast: only somebody who has been this fast skids. slow: and still is, when he stops
  tick(dt, v, wish, now, busy = false) {
    const s = Math.hypot(v.x, v.z), go = Math.hypot(wish.x, wish.z) > .14, back = s > .1 ? (wish.x * v.x + wish.z * v.z) / s : 0; let r = null;
    this.brisk = s > this.fast && !now ? .12 : Math.max(0, this.brisk - dt);
    if (now && now.dir) {                                             // skidding. Pushed on: he runs on. Pushed back: over the leg that is already out there, and away
      if (go && !now.turn) { if (now.dir.x * wish.x + now.dir.z * wish.z > .25) r = 'end'; else { now.turn = true; now.rate = 1.7; } }
      if (!r && now.turn && now.t > .56) { r = 'end'; this.brisk = 0; }
    } else if (this.brisk > 0 && s > this.slow && (!go || back < -.55) && !busy && !now) { this.brisk = 0; this.side *= -1; r = { n: this.side > 0 ? 'skid' : 'skidR', secs: go ? .72 : .95, dir: { x: v.x / s, y: 0, z: v.z / s }, turn: go }; }
    else if (go && s < 3 && !busy && !now && this.still > .12) r = { n: 'burst', secs: .34 };
    this.still = s < 1.5 && !go ? this.still + dt : 0; return r;
  }
  grip(now, edge, usual) { return !now || !now.dir ? usual : edge ? 16 : now.turn ? 9 : 8; }                                // near a drop he brakes as hard as he can
  free(now) { return !(now && now.dir && now.t < .46); }                                                                      // while he throws himself round, the move turns him and nothing else
}
