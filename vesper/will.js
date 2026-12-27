// The dark he took in has a will of its own, and it grows with every building. The player feels it in the hands: he does something nobody asked for, and holding the same key that takes the dark holds him back.
// It is never a broken control. It always calls first (a sound, his arms go black, a line that says what to hold), and holding on always works. How long that takes is `grip`.
//   in a fight   from the fifth on, it wants to fight for him: twice as hard, and nothing can hurt him. The price comes after the last blow: it wants light, and takes it from people he freed
//   between them from the sixth building on, a lit house is enough to wake it
//   at a wall    three ways to empty a building. The first three: hold on. The next three: it runs, and he has to catch it. The last three: it holds HIM, and he has to let go in time
// It is not a test of character: wanting control is what the darkness is. Every time it wins, holding gets harder (`w.yes`). Every time he holds, he wins one step back. It always asks: taking him without asking was tried and thrown out.
// What it takes stays dark until he comes back and gives it back. Nothing counts that but the windows.
import * as THREE from 'three';
import { U, WET } from './look.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), UP = V(0, 1, 0), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, k) => a + (b - a) * k, ease = (r, dt) => 1 - Math.exp(-r * dt), R = Math.random;
const HOT = [1, .80, .42], RED = [1, .24, .32], TELL = [1, .95, .85];
// every number that decides how strong it is. n is how many buildings he has taken in, 1 to 9
export const WILL = { call: 1.9, grip: (n, yes) => (.55 + .10 * n) * (1 + .14 * yes), most_yes: 7, loose: n => 3 + .35 * n, first: 2, city: 6, wait: 7, near: 62, fast: 34, drink: 6.5, floor: .38, mend: 2.6, push: 13,
  at: n => n > 9 ? [.45] : n > 6 ? [.22, .62] : n > 4 ? [.30] : [],                        // how far into a fight it calls. The first four fights are his own: he must be somebody before anything can take him over
  way: taken => taken > 5 ? 'cling' : taken > 2 ? 'run' : 'hold', cuts: taken => [[.5], [.38, .7], [.3, .55, .8]][taken - 3], late: .5, most: 3 };

// the dark when it runs: a flock of black birds with embers on their wings. In his hands they become the swallows
function flock(scene) {
  const N = 34, v = [], s = [], tri = (...p) => { for (const [x, z, w] of p) { v.push(x, 0, z); s.push(w); } };
  for (const k of [1, -1]) { tri([.16, 0, 0], [.10, .34 * k, .5], [-.14, 0, 0]); tri([.10, .34 * k, .5], [-.26, .80 * k, 1], [-.10, .16 * k, .2]); tri([-.05, 0, 0], [-.44, .16 * k, 0], [-.30, 0, 0]); } tri([.36, 0, 0], [.12, .07, 0], [.12, -.07, 0]); tri([.12, .07, 0], [-.22, 0, 0], [.12, -.07, 0]);
  const g = new THREE.InstancedBufferGeometry(), seed = new Float32Array(N * 3).map(R); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('wing', new THREE.Float32BufferAttribute(s, 1)); g.setAttribute('seed', new THREE.InstancedBufferAttribute(seed, 3)); g.instanceCount = N;
  const u = { at: { value: V() }, old: { value: V() }, k: { value: 0 } }, m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, ...u }, vertexShader: `uniform vec3 at, old, uCam; uniform float k, uTime; attribute vec3 seed; attribute float wing; varying float w_;
vec3 way(float t){ float a = seed.x * 6.283 + t * (2.6 + 1.8 * seed.y), r = .35 + 1.35 * seed.z; return mix(at, old, seed.y * .9) + vec3(cos(a) * r, (seed.y - .5) * 2.1 + sin(a * 1.7) * .3, sin(a) * r); }
void main(){ vec3 c = way(uTime), X = normalize(way(uTime + .04) - c + (at - old) * .02 + vec3(1e-4)), Z = normalize(cross(X, vec3(0., 1., 0.)) + vec3(0., 0., 1e-4)), Y = cross(Z, X); float beat = sin(uTime * (15. + 7. * seed.y) + seed.x * 50.), size = k * (.80 + .6 * seed.z) * max(1., length(c - uCam) * .042); w_ = wing;
 vec3 p = position; p.y += wing * wing * (.30 + beat * .52); gl_Position = projectionMatrix * viewMatrix * vec4(c + (X * p.x + Y * p.y + Z * p.z) * size, 1.); }`,
    fragmentShader: 'varying float w_; void main(){ float e = smoothstep(.30, .62, w_); gl_FragColor = vec4(mix(vec3(.05, .015, .07), mix(vec3(.95, .16, .22), vec3(1., .66, .34), smoothstep(.6, 1., w_)), e), mix(.05, .75, e)); }' }));
  m.frustumCulled = false; m.visible = false; m.renderOrder = 3; scene.add(m);
  const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { ...U, ...u }, vertexShader: 'uniform vec3 at; varying vec2 q; void main(){ q = position.xy * 2.; vec4 o = viewMatrix * vec4(at, 1.); o.xy += q * max(3.4, -o.z * .11); gl_Position = projectionMatrix * o; }', fragmentShader: 'uniform float uTime, k; varying vec2 q; void main(){ float d = max(0., 1. - length(q)); gl_FragColor = vec4(vec3(.62, .10, .13) * d * d * k * (.85 + .15 * sin(uTime * 7.)), d * d * .25); }' })); glow.frustumCulled = false; m.add(glow);   /* black birds on black glass cannot be seen: they burn, and light the wall behind them */ return { m, u };
}

export function makeWill({ scene, W, P, C, J, Sound, touch, fx, held, stats }) {
  const birds = flock(scene), a = V(), b = V(), X = V(), Y = V(), key = touch ? 'HOLD ON' : 'E', once = {}, w = { state: '', t: 0, grip: 0, k: 0, calls: 0, asked: -1, roam: 0, spent: 0, held: 0, let: 0, yes: 0 };
  w.speaks = () => /call|loose|thirst|drink|chase/.test(w.state) || w.over > 0;
  const tell = (t, s) => fx.say(t, s, true), say = (k, first, later, s = 3) => { if (!once[k]) { once[k] = 1; tell(first, s + 1.5); } else if (later) tell(later, s); };
  const go = s => { w.state = s; w.t = 0; if (s !== 'drink') w.grip = 0; }, n = () => Math.max(1, J.taken), top = g => g.h + 1.5;
  w.reset = () => { go(''); Object.assign(w, { k: 0, calls: 0, asked: -1, roam: 0, chase: null, last: null, home: null, held: 0, let: 0, yes: 0 }); for (const k in once) delete once[k]; birds.m.visible = false; for (const g of W.groups) { delete g.short; g.hops = 0; g.dead = 0; g.spared = false; } };
  Object.defineProperty(w, 'busy', { get: () => !!w.state || !!w.last });
  w.call = on => call(on);
  w.fight = () => { w.calls = 0; if (w.state && w.state !== 'chase') go(''); };                     // a new fight begins
  w.fierce = () => w.state === 'loose' && J.n < 10;

  // ---- a house whose light it wants: one he can reach in a straight line, so he never goes through a wall
  const clear = (from, to) => { const d = a.subVectors(to, from).length(); return d < .1 || fx.ray(b.copy(from).setY(from.y + 1), a.divideScalar(d), d) > d - .6; };
  const painted = g => { const i = J.freed.indexOf(g); return i >= 0 && i < J.read && !(J.verse && J.verse.g === g) ? g.view : null; };
  const goal = reach => { const all = []; for (const g of J.freed) { if (g.short !== undefined && g.short < mix(WET.H, g.h, .6)) continue; const q = g.parts[0], y = clamp(P.p.y, WET.H + 7, Math.max(WET.H + 7, q.y1 - 5));
      for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const k = V(x, 0, z), at = V(x ? (x > 0 ? q.x1 : q.x0) + x * 3.2 : clamp(P.p.x, q.x0 + 4, q.x1 - 4), y, z ? (z > 0 ? q.z1 : q.z0) + z * 3.2 : clamp(P.p.z, q.z0 + 4, q.z1 - 4)), d = at.distanceTo(P.p); if (d < reach && fx.ray(at.clone().setY(y + 1), k, 6) >= 5.5) all.push({ g, at, n: k, d, s: d }); }
      const v = painted(g); if (v) { const k = [V(1), V(-1), V(0, 0, 1), V(0, 0, -1)][v.wall - 1], at = v.at.clone().addScaledVector(k, 3.2).setY(WET.H + 6.5), d = at.distanceTo(P.p); if (d < reach && fx.ray(at.clone(), k, 6) >= 5.5) all.push({ g, at, n: k, d, s: d - 45 }); } }   // the wall with the painting first: what it costs must be seen
    all.sort((p, q) => p.s - q.s); for (const s of all) if (clear(P.p, s.at)) return s; for (const up of [16, 34]) { const via = P.p.clone().setY(P.p.y + up); if (clear(P.p, via)) for (const s of all) if (clear(via, s.at)) return { ...s, via }; } return null; };
  const thirst = () => { const s = goal(WILL.near); if (!s) { go(''); return false; } w.home = s; w.eased = false; w.from = P.p.clone(); w.way = Math.max(.7, (s.via ? s.via.distanceTo(P.p) + s.via.distanceTo(s.at) : s.d) / WILL.fast); fx.leave(); P.move = ''; P.combo = null; P.trick = null; P.hitT = P.dashT = P.fly = 0; go('thirst'); Sound.play('dark'); say('thirst', `The darkness is hungry! It wants their light. Hold ${key} to stop it!`, `It is stealing their light! Hold ${key}!`); return true; };
  const free = () => {                                                                             // he has it in hand again. That must feel as good as letting it loose
    const was = w.state; w.held++; if (was !== 'drink' && was !== 'thirst') w.yes = Math.max(0, w.yes - 1); Sound.play('blast'); Sound.note(2); fx.shake(.3); fx.freeze(.07); fx.ring(P.p, UP, 9, TELL, .4); fx.ring(P.p, UP, WILL.push * 1.6, HOT, .8); fx.burst(P.p, 40, 13, HOT, .5); P.kick = 1; fx.refill(); if (J.foe) J.shove(WILL.push);
    if (was === 'drink') { P.v.copy(w.home.n).multiplyScalar(13).setY(15); P.lead.copy(w.home.n); fx.leave(); fx.flip(.7, 'back'); const art = painted(w.home.g); say(art ? 'spared' : 'drunk', `You ${art ? 'saved the painting' : 'stopped it'}, but some rooms are dark. Hold ${touch ? 'CLEANSE' : 'E'} there to light them.`, art ? 'You saved the painting, but some rooms are dark.' : 'You stopped it, but some rooms are dark.', 4); }
    else say('free' + (J.foe ? 1 : 0), J.foe ? 'You held it back, and it knocked them off balance. Hit them!' : 'You held it back.', '', 2); go(''); };
  const leaves = () => { P.v.copy(w.home.n).multiplyScalar(9).setY(8); P.lead.copy(w.home.n); fx.leave(); const art = painted(w.home.g), dead = art && !w.home.g.spared; if (art && !dead) say('kept', 'You saved the painting, but the top floors are dark.', '', 4); else say(dead ? 'dead' : 'full', dead ? `The darkness is full. The painting is gone. Hold ${touch ? 'CLEANSE' : 'E'} there to bring it back.` : 'The darkness is full. It left the top floors dark.', dead ? 'It is full. Another painting is gone.' : 'It is full. More rooms are dark.', 4); go(''); };

  // ---- at the wall. Says what to do with a building that is being emptied: nothing, 'gone' (it ran), 'wait' (his hand will not come off) or 'done'
  w.drain = (g, dt) => {
    const way = WILL.way(J.taken); if (way === 'run') { const cut = WILL.cuts(J.taken)[g.hops || 0]; if (cut && P.charge >= cut) { g.got = P.charge; flee(g); return 'gone'; } }
    if (P.charge < 1) { w.over = 0; if (way === 'cling' && P.charge > .72) say('soon', 'Careful, it is grabbing him. Let go once the building is empty.', '', 2.5); return ''; }
    if (way !== 'cling' || !held.E) { if (w.over) g.spared = true; return 'done'; }   // he let go: the painting is safe
    if (!w.over) { Sound.play('dark'); tell(touch ? 'LET GO! It is stealing their light!' : 'Let go of E! It is stealing their light!', 2.4); } w.over += dt; w.k = Math.max(w.k, .5); const k = clamp((w.over - WILL.late) / (WILL.most - WILL.late), 0, 1); if (k > 0) { g.on = 2; g.lit = mix(top(g), mix(WET.H, g.h, .45), k); g.short = g.lit; W.set(g); drops(g, 2); }
    return w.over >= WILL.most ? 'done' : 'wait'; };
  // ---- it runs. Always round the same building, so he never has to search for it, and the last place is the roof
  const crosses = (p, r, q) => { let lo = 0, hi = 1; for (const [s, d, m, n] of [[p.x, r.x - p.x, q.x0 - 1, q.x1 + 1], [p.z, r.z - p.z, q.z0 - 1, q.z1 + 1]]) { if (Math.abs(d) < 1e-6) { if (s < m || s > n) return false; continue; } const u = (m - s) / d, v = (n - s) / d; lo = Math.max(lo, Math.min(u, v)); hi = Math.min(hi, Math.max(u, v)); } return lo < hi; };
  // round the corners, never through the wall: seen going, it can be followed
  function route(from, to, q) { if (to.y > q.y1) return [V(from.x, q.y1 + 3, from.z), to]; const c = [[q.x0, q.z0], [q.x1, q.z0], [q.x1, q.z1], [q.x0, q.z1]].map(([x, z], i) => V(x + (i === 1 || i === 2 ? 2.6 : -2.6), 0, z + (i > 1 ? 2.6 : -2.6))); let best = [to], len = 1e9;
    const go = way => { let l = 0, p = from; const all = [...way, to]; all.slice(0, -1).forEach((v, i) => v.y = mix(from.y, to.y, (i + 1) / all.length)); for (const v of all) { if (crosses(p, v, q)) return; l += p.distanceTo(v); p = v; } if (l < len) { len = l; best = all.map(v => v.clone()); } };
    go([]); for (let i = 0; i < 4; i++) { go([c[i]]); go([c[i], c[(i + 1) % 4]]); go([c[i], c[(i + 3) % 4]]); } return best; }
  function flee(g) {
    const last = (g.hops || 0) + 1 >= WILL.cuts(J.taken).length, q = g.parts[0], open = []; g.on = 0; W.set(g);
    if (!last) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) for (const h of [.35, .6, .85]) { const y = mix(WET.H + 5, Math.min(q.y1 - 3, WET.H + 34), h), at = V(x ? (x > 0 ? q.x1 : q.x0) + x * 2.4 : (q.x0 + q.x1) / 2, y, z ? (z > 0 ? q.z1 : q.z0) + z * 2.4 : (q.z0 + q.z1) / 2); if (fx.ray(at, V(x, 0, z), 9) < 7 || fx.floor(at.x, at.y + .5, at.z) > at.y - 2) continue; const l = at.distanceTo(P.p); if (l > 9) open.push({ at, s: -Math.abs(l - 26) + R() * 9 + (!g.hops && !crosses(P.p, at, q) ? 16 : 0) }); }
    open.sort((x, y) => y.s - x.s); const cx = (q.x0 + q.x1) / 2, cz = (q.z0 + q.z1) / 2;
    // on the roof itself, beside a mast or a spire and never on its tip
    const roof = () => { for (const r of [0, 3, 5, 7]) for (const [x, z] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const y = fx.floor(cx + x * r, 1e4, cz + z * r); if (Math.abs(y - g.h) < 5) return V(cx + x * r, y + 2.2, cz + z * r); } return V(cx, fx.floor(cx, 1e4, cz) + 2.2, cz); }, to = open.length ? open[0].at : roof();
    const from = P.p.clone().setY(P.p.y + 1.2), path = route(from, to, q); w.chase = { g, path, at: from, to, lag: P.p.clone().setY(P.p.y + 1.2) }; P.drain = null; P.charge = 0; go('chase'); Sound.play('dark'); Sound.play('blast'); fx.shake(.35); fx.burst(P.p, 24, 11, RED, .5); fx.refill();
    tell(once.run ? open.length ? 'There it goes!' : 'It is on the roof!' : open.length ? 'The darkness got away! Go after it and dash into it.' : 'The darkness got away! It is on the roof. Catch it.', 3.4); once.run = 1; }
  function caught() { const q = w.chase, g = q.g; g.hops = (g.hops || 0) + 1; Sound.play('hit'); Sound.note(1 + g.hops * 2); fx.freeze(.07); fx.shake(.3); fx.ring(q.at, UP, 8, HOT, .5); fx.burst(q.at, 34, 12, RED, .5); P.kick = 1; if (P.dashT > 0) { P.hitT = .24; P.done = false; fx.word && fx.word('POW!', a.copy(P.p).setY(P.p.y + 2.6), .8, '#ff5b4a', .5); } P.dashT = 0; P.hunt = null; P.v.multiplyScalar(.4); const cuts = WILL.cuts(J.taken); w.chase = null; go(''); if (g.hops >= cuts.length) { birds.m.visible = false; if (P.hitT > 0) w.last = { g, t: .30 }; else fx.empty(g); } else { P.charge = cuts[g.hops] || 1; g.lit = mix(g.h, WET.H, P.charge); W.set(g); flee(g); } }
  const lose = () => { const g = w.chase.g; g.hops = 0; g.lit = g.h; g.on = 0; W.set(g); w.chase = null; go(''); tell('It got away. The darkness is back in the building.', 2.5); };

  // ---- giving it back
  w.mend = g => { w.home = { g }; fx.leave(); P.v.set(0, 0, 0); P.trick = null; go('mend'); Sound.play('give'); };
  const drops = (g, many, back) => { const q = g.parts[0]; for (let i = 0; i < many; i++) { const s = R() < .5, x = s ? (R() < .5 ? q.x0 : q.x1) : mix(q.x0, q.x1, R()), z = s ? mix(q.z0, q.z1, R()) : R() < .5 ? q.z0 : q.z1, y = Math.min(q.y1, g.lit) - R() * 4; if (!back) fx.dot(x, y, z, 0, 0, 0, .8, 1.1, HOT, 1); else fx.dot(P.p.x, P.p.y + 1.2, P.p.z, (x - P.p.x) * 1.4, (y - P.p.y) * 1.4 + 6, (z - P.p.z) * 1.4, .7, .9, HOT); } };

  // ---- every step. True: he is not the player's just now
  w.step = (dt, hit) => {
    w.t += dt; const s = w.state, E = held.E, fight = !!J.foe && !J.scene, wants = s === 'call' || s === 'loose' || s === 'thirst' || s === 'drink';
    if (w.last) { hit.E = 0; return false; }   // the darkness is on its way into him: nothing new begins
    if (s === 'chase') { const q = w.chase; if (P.drain || J.foe || Math.hypot(P.p.x - q.to.x, P.p.z - q.to.z) > 130) lose(); /* along the streets only: the roof of a tall tower is further than that from its foot */ else if (w.t > .5 && q.at.distanceTo(a.copy(P.p).setY(P.p.y + 1)) < (P.dashT > 0 ? P.hunt ? 2.2 : 5 : 3.4)) caught(); return false; }
    if (wants) {
      if (hit.E) { hit.E = 0; if (!w.grip) Sound.play('charge'); }
      if (E && (s === 'thirst' || s === 'drink')) { w.eased = true; if (s === 'drink') w.home.g.spared = true; }   // one press, however short, saves the painting. Only the lights are lost
      if (E) { w.grip += dt / (WILL.grip(n(), w.yes) * (s === 'loose' ? 1.25 : 1)); J.safe = Math.max(J.safe || 0, .25); if (R() < .5) { const u = R() * 6.283, r = 1.6 + R(); fx.dot(P.p.x + Math.cos(u) * r, P.p.y + R() * 1.9, P.p.z + Math.sin(u) * r, -Math.cos(u) * r * 3, 0, -Math.sin(u) * r * 3, .3, .3, HOT); } if (w.grip >= 1) { free(); return false; } } else w.grip = Math.max(0, w.grip - dt * .7); }
    if (s === 'call') { const wrest = E && !P.combo && P.dashT <= 0; if (wrest) { P.v.multiplyScalar(1 - ease(12, dt)); if (P.mode === 'ground') P.v.y = 0; hit.X = 0; }
      if (w.fighting && !fight) { go(''); return false; } if (w.t > WILL.call && !E) { w.let++; J.heard = true; w.yes = Math.min(WILL.most_yes, w.yes + 1); if (w.fighting) { go('loose'); w.next = 0; Sound.play('boom'); Sound.play('blast'); fx.shake(.5); fx.flash(.05); fx.freeze(.08); fx.ring(P.p, UP, 14, RED, .7); fx.burst(P.p, 40, 14, RED, .5); } else return thirst(); } return wrest; }
    if (s === 'loose') { J.safe = Math.max(J.safe || 0, .3); hit.X = hit.J = 0; P.buffer = 0;
      if (!fight) { if (P.combo || P.hitT > 0) return false; if (J.taken < WILL.first || J.n > 9 || !thirst()) go(''); return false; }
      if (w.t > WILL.loose(n()) && !P.combo) { go(''); say('spent', 'The darkness is quiet again. For now.', '', 2.2); return false; }
      if (P.combo || P.dashT > 0 || (w.next -= dt) > 0) return false; const F = J.prey(); if (F) { fx.lunge(F); w.next = .16; w.idle = 0; } else if ((w.idle = (w.idle || 0) + dt) > 2.4) go(''); return false; }
    if (s === 'thirst') { const k = clamp(w.t / w.way, 0, 1), e = k * k * (3 - 2 * k), q = w.home; hit.X = hit.J = hit.E = 0; P.buffer = 0; a.copy(P.p); if (q.via) { X.lerpVectors(w.from, q.via, e); Y.lerpVectors(q.via, q.at, e); P.p.lerpVectors(X, Y, e); } else P.p.lerpVectors(w.from, q.at, e);   /* up and over, in one bend */ P.v.subVectors(P.p, a).divideScalar(Math.max(dt, .001)); if (E) w.t -= dt * .55;   /* he drags his heels */ P.old.copy(a); P.lead.lerp(a.copy(q.n).negate(), ease(6, dt)).normalize(); if (k >= 1) { const g = q.g; J.still(g); if (g.short === undefined) g.short = top(g); g.on = 2; g.lit = g.short; W.set(g); const was = w.grip; go('drink'); w.grip = was; Sound.play('drain'); fx.shake(.3); } return true; }
    if (s === 'drink') { const q = w.home, g = q.g, low = mix(WET.H, g.h, WILL.floor); hit.X = hit.J = 0; P.buffer = 0; P.v.set(0, 0, 0); P.p.lerp(q.at, ease(6, dt)); P.lead.lerp(a.copy(q.n).negate(), ease(9, dt)).normalize(); g.lit -= dt * (g.h - WET.H) / WILL.drink * (E ? .45 : 1); g.short = g.lit; g.spared = w.eased; W.set(g); if (R() < .35) drops(g, 1); w.spent += dt; if (g.lit <= low) leaves(); return true; }
    if (s === 'mend') { const g = w.home.g; P.v.set(0, 0, 0); hit.X = hit.J = 0; if (!E || J.foe) { go(''); return false; } const q = g.parts[0]; P.lead.lerp(a.set((q.x0 + q.x1) / 2 - P.p.x, 0, (q.z0 + q.z1) / 2 - P.p.z).normalize(), ease(9, dt)).normalize(); g.lit += dt * (g.h - WET.H) / WILL.mend; g.short = g.lit; W.set(g); if (R() < .5) drops(g, 1, true);
      if (g.lit >= top(g)) { const died = painted(g) && !g.spared; g.spared = false; delete g.short; g.lit = -9; g.on = 0; W.set(g); J.thanks(g); Sound.play('give'); Sound.note(3); setTimeout(() => Sound.note(5), 200); fx.ring(P.p, UP, 14, HOT, .9); P.v.copy(P.lead).multiplyScalar(-6).setY(27); P.rise = .4; P.kick = 1; fx.refill(); fx.flip(.7); say(died ? 'mended' : 'relit', died ? 'You gave the light back. The painting is alive again.' : 'You gave the light back. Every room is lit again.', died ? 'The painting is alive again.' : 'Every room is lit again.'); go(''); } return true; }
    // nothing wants anything. Does it wake?
    if (P.sink || P.drain || J.end || J.verse || J.scene || J.launch || !J.taken) return false;
    if (fight) { w.roam = 0; const at = WILL.at(J.n)[w.calls]; if (at !== undefined && J.part >= at && J.prey() && !P.combo && P.dashT <= 0) { w.calls++; call(true); } }
    else if (J.taken >= WILL.city && J.taken === J.beaten && w.asked < J.taken && J.read >= Math.min(J.beaten, 9) && !J.gaze) { if ((w.roam += dt) > WILL.wait && P.mode !== 'wall' && (w.look = (w.look || 0) - dt) <= 0) { w.look = .5; if (goal(WILL.near)) { w.asked = J.taken; call(false); } } }
    return false; };
  function call(fighting) { w.fighting = fighting; go('call'); Sound.play('dark'); fx.shake(.18); fx.ring(P.p, UP, 6, RED, .6); if (fighting) say('fight', `The darkness wants to fight for him. Hold ${key} to keep control.`, `It wants to take over again. Hold ${key} to keep control.`, 2.4); else say('city', `The darkness has seen a lit window. Hold ${key} to stop it!`, `It is hungry again! Hold ${key}!`); }

  // ---- every picture: the black on him is the only gauge there is
  w.tick = (dt, time) => {
    if (w.state && w.state !== 'chase' && (J.scene || J.launch || J.end || P.sink)) go('');   // a film is never his
    const s = w.state, to = s === 'call' ? .34 + .10 * Math.sin(time * 9) + .12 * Math.min(1, w.t / WILL.call) : s === 'loose' ? .80 : s === 'thirst' || s === 'drink' ? .70 : 0; w.k += ((w.over > 0 && P.drain ? .55 : to * (1 - .75 * Math.min(1, w.grip))) - w.k) * ease(s ? 8 : 3.5, dt); if (w.k < .004) w.k = 0; if (!P.drain) w.over = 0;
    w.heat = s === 'loose' ? .95 : s === 'drink' || s === 'thirst' ? .7 : s === 'call' ? .30 : 0;
    if (w.last && (w.last.t -= dt) <= 0) { const g = w.last.g; w.last = null; fx.empty(g); }   // the last blow is seen before the darkness goes into him
    const q = w.chase; birds.m.visible = !!q; if (q) { let go = 24 * dt; while (go > 0 && q.path.length) { const l = q.at.distanceTo(q.path[0]); if (l <= go) { q.at.copy(q.path.shift()); go -= l; } else { q.at.lerp(q.path[0], go / l); go = 0; } } q.lag.lerp(q.at, ease(3.2, dt)); birds.u.at.value.copy(q.at); birds.u.old.value.copy(q.lag); birds.u.k.value = Math.min(1, w.t * 4 + .2); if (R() < dt * 26) fx.dot(q.at.x + (R() - .5) * 2, q.at.y + (R() - .5) * 2, q.at.z + (R() - .5) * 2, (R() - .5) * 3, 2, (R() - .5) * 3, .8, .5, RED); if ((q.beat = (q.beat || 0) - dt) <= 0) { q.beat = 1.1; fx.ring(q.at, a.subVectors(C.at, q.at).normalize(), 5, RED, .9); } }
  };
  w.pose = () => w.state === 'mend' ? 'drain' : w.state === 'drink' ? held.E ? 'coil' : 'drain' : w.state === 'thirst' ? 'fly' : w.state === 'call' && held.E && !P.combo && P.dashT <= 0 && P.hurtT <= 0 ? 'coil' : '';
  return w;
}
