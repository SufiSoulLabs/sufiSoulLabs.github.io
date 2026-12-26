// The cape, and how it ends. Two films on open water in front of the sun, with one clock. First, straight after the last blow: Umbra kneels, gives the cape back, and he rises (`stage` to `end`). It is cut to cape-music.mjs: music starts at .7 and a bar is 2.5 s, so `land` is the first beat of bar 5 and `end` the first of bar 9.
// Last, when he has let everything go: he looks up, and leaves (`leap`).
// `stage` finds the place, `flight` moves the cloth, `shot` is the camera. shades.js runs the clock, game.js shows it.
import * as THREE from 'three';
import { SUN, U } from './look.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (x, a, b) => Math.min(b, Math.max(a, x)), soft = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); }, UP = V(0, 1, 0);
export const CUT = { stage: .45, face: 3.2, kneel: 4.0, hand: 5.7, tear: 6.95, sky: 7.3, home: 9.6, land: 10.7, back: 13.2, rise: 15.7, end: 20.7, last: 23.4, leap: 26 };
export const SKY = { gone: 6.8, blink: 7.6, title: 11.8, ride: .9, look: 3.7, far: 880, tilt: .50 };   // after he has left the water: when he is too small to see, when we go up with him and when we are back on the water, when the star lights, when his name comes, how far up he is by then and how steep we look
// his place in the sky, and a little round it
const PLACE = [[-.16, .44], [0, SKY.tilt], [.16, .44], [0, .34]];
export const across = (a, y) => { const s = V(SUN.x, 0, SUN.z).normalize(); return V(-s.z, 0, s.x).multiplyScalar(Math.sin(a)).addScaledVector(s, Math.cos(a)).multiplyScalar(Math.cos(y)).setY(Math.sin(y)); };
import { N, M } from './cape.js';                                         // the same net as the cape he wears, so the flying one can become it
// open water with nothing between him and the sun
export function stage(near, H, ray, floor) {
  const s = V(SUN.x, 0, SUN.z).normalize(), m = V(-s.z, 0, s.x), p = V(), d = V(), open_ = PLACE.map(a => across(...a)); let best = null, top = -1e9;
  for (let x = -168; x <= 168; x += 8) for (let z = -168; z <= 168; z += 8) { p.set(near.x + x, H + 2, near.z + z); if (floor(p.x, H + 80, p.z) > H + .2) continue; let l = ray(p, s, 160); if (l < 45) continue;
    let tight = 0; for (const [a, b, r] of [[0, -1, 13], [1, 0, 11], [-1, 0, 11], [.7, .7, 16], [-.7, .7, 16], [.7, -.7, 11], [-.7, -.7, 11]]) { d.copy(m).multiplyScalar(a).addScaledVector(s, b).normalize(); tight += Math.max(0, r - ray(p, d, r)); }
    K.copy(p).addScaledVector(s, -9); for (const a of [-.42, -.28, .28, .42]) { d.copy(s).applyAxisAngle(UP, a); l += Math.min(90, ray(K, d, 90)) * .9; }
    for (const a of [-.16, .16]) { d.copy(s).applyAxisAngle(UP, a); l += ray(p, d, 160) * .6; } for (const a of [-.35, 0, .35]) { d.copy(s).negate().applyAxisAngle(UP, a); l += ray(p, d, 70) * .9; }   // and sky behind him when he turns to it
    K.copy(p).addScaledVector(s, -6).addScaledVector(m, -2); for (const a of open_) l -= (420 - ray(K, a, 420)) * .9;   // and clear sky where he will be at the end
    const v = l - tight * 14 - Math.hypot(x, z) * .2; if (v > top) { top = v; best = p.clone().setY(H); } }
  const o = best || near.clone(); return { o, s, m, him: o.clone().addScaledVector(m, -1.6), it: o.clone().addScaledVector(m, 1.6) };
}
// where the cape goes: off its shoulders, out across the sun, over his head, down onto his back
export function path(q) { const p = (a, y, b) => q.o.clone().addScaledVector(q.m, a).addScaledVector(q.s, b).setY(q.o.y + y); return new THREE.CatmullRomCurve3([p(1.6, 1.1, 0), p(2.7, 2.2, 2), p(5.4, 4.6, 9), p(1, 6.6, 14), p(-5.6, 6.6, 10), p(-6, 5.8, 1), p(-2.6, 5, -4.2), p(-1.6, 3, -2.2), p(-1.6, 1.7, -.2)], false, 'centripetal'); }
const A = V(), B = V(), T = V(), W = V(), K = V();
export function flight(q, mine, its, time) {
  const t = q.t; if (t < CUT.tear) return; if (t > CUT.land + .25) return open(q, mine, time); const out = mine.g.attributes.position, o = out.array, from = its.userData.net.attributes.position.array, u0 = soft(CUT.tear - .5, CUT.land + .2, t) * 1.06, grow = soft(CUT.tear, CUT.sky + .9, t) * (1 - soft(CUT.home + .1, CUT.land, t)), long = 1.5 + 7.5 * grow, wide = .7 + 2.1 * grow, all = q.path.getLength();
  for (let r = 0; r < M; r++) { const f = r / (M - 1), u = clamp(u0 - f * long / all, 0, 1), leave = soft(f * .35, f * .35 + .5, t - CUT.tear), come = soft(CUT.home + .35 + f * .25, CUT.land + f * .2, t); q.path.getPointAt(u, A); q.path.getTangentAt(u, T); if (u >= 1 || u <= 0) A.y -= f * .8 * (1 - leave);
    W.crossVectors(T, K.set(q.s.x * .35, .4, q.s.z * .35).normalize()); if (W.lengthSq() < .01) W.copy(q.m); W.normalize().applyAxisAngle(T, Math.sin(time * 1.7 - f * 2.4) * .55); B.crossVectors(W, T).normalize();
    for (let c = 0; c < N; c++) { const i = (r * N + c) * 3, x = c / (N - 1) - .5, fold = Math.sin(f * 7 - time * 8 + x * 2.2) * .34 * grow * (.25 + f) + Math.sin(x * 15 + f * 3) * .09 * grow; for (let k = 0; k < 3; k++) { const e = 'xyz'[k], fly = A[e] + W[e] * x * wide * (.55 + f * .75) + B[e] * fold; o[i + k] = (from[i + k] * (1 - leave) + fly * leave) * (1 - come) + o[i + k] * come; } } }
  if (t > CUT.land - .35) open(q, mine, time); else
  out.needsUpdate = true;
}
// on his back it opens, wide as a sail, larger than cloth could be. It settles to its true size as he leaves
function open(q, mine, time) {
  const t = q.t, k = soft(CUT.land - .35, CUT.land + .18, t) * (1 - (q.last ? soft(CUT.leap - .35, CUT.leap, t) : soft(CUT.end - .5, CUT.end, t))), turn = !q.last && t >= CUT.back ? -1 : 1, at = mine.g.attributes.position, o = at.array, pop = 1 + .22 * Math.exp(-Math.max(0, t - CUT.land) * 2.2) * Math.cos((t - CUT.land) * 7), big = q.big || 1, L = 2.5 * pop * big, late = soft(CUT.back - .2, CUT.back, t), up = q.last ? 0 : soft(CUT.rise, CUT.rise + 1.6, t);
  for (let r = 1; r < M; r++) for (let c = 0; c < N; c++) { const i = (r * N + c) * 3, f = r / (M - 1), x = c / (N - 1) - .5, w = k * Math.min(1, f * 5), wave = Math.sin(f * 5.2 - time * 4.6 + x * 3) * .20 * f, fold = Math.sin(x * 19 + f * 2 + Math.sin(time * 1.3)) * .10 * f, spread = x * (.5 + 2.3 * f ** .7) * pop * big;
    // out to one side and behind, one corner high and one low
    A.copy(q.m).multiplyScalar(-f * L * .86 + spread * .30).addScaledVector(q.s, (-f * L * (.34 - .22 * late) - Math.abs(fold) * 1.4 - .12) * turn).addScaledVector(UP, -f * L * (.16 + .42 * up) - f * f * .25 + spread * -.86 + wave); A.x += o[c * 3]; A.y += o[c * 3 + 1]; A.z += o[c * 3 + 2]; A.addScaledVector(q.m, fold * .5); if (A.y < q.o.y + .08) A.y = q.o.y + .08 + (A.y - q.o.y) * .02;
    o[i] += (A.x - o[i]) * w; o[i + 1] += (A.y - o[i + 1]) * w; o[i + 2] += (A.z - o[i + 2]) * w; }
  at.needsUpdate = true;
}
// one low sun, or by the end of the night a moon, larger than the real one, for as long as the scene lasts. The water doubles it by itself
export function makeSun(scene) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, depthWrite: false, uniforms: { k: { value: 0 }, uHour: U.uHour }, vertexShader: 'varying vec2 u; void main(){ u = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform float k, uHour; float h(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); } float n(vec2 p){ vec2 i = floor(p), f = fract(p); f *= f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + 1.), f.x), f.y); } void main(){ float d = length(u) * 1.9 + (n(u * 9.) - .5) * .035 + (n(u * 31.) - .5) * .014, disc = 1. - smoothstep(.985, 1.01, d), halo = pow(max(0., 1. - (d - 1.) / .9), 3.) * .42; vec3 c = mix(vec3(.98, .52, .42), vec3(1., .84, .58), smoothstep(-.55, .35, u.y + (n(u * vec2(3., 13.)) - .5) * .22)); float mo = clamp(uHour - 1., 0., 1.), sea = smoothstep(.46, .56, n(u * 3.1 + 4.) * .7 + n(u * 7.3) * .3); c = mix(c, mix(vec3(1., .93, .80), vec3(.93, .80, .72), sea * .75), mo); gl_FragColor = vec4(mix(mix(vec3(1., .74, .55), vec3(.86, .70, .84), mo), c, disc), max(disc * .94, halo * .8) * k); if (gl_FragColor.a < .004) discard; }' }));
  m.visible = false; m.frustumCulled = false; scene.add(m); return q => { m.visible = !!(q && q.o); if (!m.visible) return; const up = q.t - CUT.leap; m.material.uniforms.k.value = 1 - soft(5.4, 7.2, up) * .9; if (up > 8) m.visible = false; m.position.copy(q.o).addScaledVector(q.s, 330); m.position.y += 47 + 34 * clamp(U.uHour.value - 1, 0, 1) - 175 * soft(2.4, 7.6, up); m.scale.setScalar(118); m.lookAt(q.o.x, m.position.y, q.o.z); };
}
// the wind on the water, as a speed: the cloth feels it, and nothing else does
export const wind = (q, o) => { const t = q.t, k = t < CUT.land ? 6 : 6 + 13 * Math.exp(-(t - CUT.land) * .8); return o.copy(q.m).multiplyScalar(-k * .8).addScaledVector(q.s, k * .62).addScaledVector(UP, t > CUT.land ? -5 - k * .1 : -3); };
// how high he hangs over the water once he has it
export const lift = t => { const u = clamp((t - CUT.rise) / (CUT.end - CUT.rise), 0, 1); return 4.4 * u * u * (3 - 2 * u) + (t > CUT.rise ? .12 * Math.sin((t - CUT.rise) * 2.2) * Math.min(1, u * 4) : 0); };
// the shots. Returns how wide the lens is
export function shot(q, eye, at) {
  const t = q.t, set = (o, a, y, b) => o.copy(q.o).addScaledVector(q.m, a).addScaledVector(q.s, b).setY(q.o.y + y), run = (a, b) => clamp((t - a) / (b - a), 0, 1);
  if (t < CUT.face) { const k = run(CUT.stage, CUT.face); set(eye, -.5 + k * .5, .55, -10.5 + k * 1.6); set(at, 0, 1.75, 0); return 34; }                                   // two of him, and the sun between them
  if (t < CUT.hand) { const k = soft(CUT.kneel - .1, CUT.kneel + .9, t); set(eye, -.35 + .1 * k, 1.5 - .62 * k, .85); set(at, 1.6, 1.5 - .72 * k, 0); return 32 - 3 * run(CUT.face, CUT.hand); }   // it has his face. It goes down on one knee
  if (t < CUT.sky) { const k = run(CUT.hand, CUT.sky); set(eye, .5 - k * .12, 1.05, 1.15); set(at, -1.55, 1.5, .05); return 36; }                                                    // he holds out his hand
  if (t < CUT.home) { const k = soft(CUT.sky, CUT.sky + .5, t); q.path.getPointAt(clamp(soft(CUT.tear - .5, CUT.land + .2, t) * 1.06 - .05, 0, 1), A); set(eye, -.4, .45, -7.4); set(at, 0, 2.6, 6).lerp(A, .5 * k); return 58; }   // it crosses the sun
  if (t < CUT.back) { const k = run(CUT.home, CUT.land), e = soft(CUT.land, CUT.back, t); set(eye, -.55 + .35 * e, .34, 2.9 + 1.0 * e); set(at, -1.75, 1.62 - .1 * k, 0); return 50; }            // it comes down on him
  if (t > CUT.leap) {   // we stay down here, and he does not. Our eyes go up with him, and come down again to the city with one new light over it
    const u = t - CUT.leap, k = soft(5.8, 10, u); if (u > SKY.ride && u < SKY.look) { const e = (u - SKY.ride) / (SKY.look - SKY.ride); rise(q, u + .02, T); T.sub(q.fly).normalize(); A.copy(q.fly); eye.copy(A).addScaledVector(T, 2.7 + 1.5 * e).addScaledVector(q.s, 1.2).addScaledVector(q.m, 1.5 - 2.2 * e); at.copy(A).addScaledVector(T, .5 - 1.4 * e); return 64; }   // up through the lanterns, ahead of him, with the whole city falling away under his feet
     set(eye, -2.15, .38 + .5 * k, -4.9 - 1.2 * k); at.copy(q.fly).setY(q.fly.y + 1); if (k > 0) { K.copy(q.s).setY(Math.tan(SKY.tilt - .23)).normalize().multiplyScalar(200).add(eye); A.subVectors(at, eye).setLength(200).add(eye); at.copy(A).lerp(K, k); } const w = Math.min(1, u / .5); return 44 + 18 * w * (2 - w) - 4 * k; }
  if (!q.last) {   // he has turned to us, and the sun is behind his head like a coin. First his face, then all of him, and then he is not standing on anything
    const a = soft(CUT.back, CUT.rise, t), b = soft(CUT.rise - .5, CUT.end - .4, t), h = lift(t); set(eye, -1.35 - .1 * b, 1.18 - .72 * a + .5 * b, -1.75 - 2.3 * a - 9.5 * b); set(at, -1.62, 1.52 - .22 * a + h * .92, 0); return 40 - 6 * a - 2 * b; }
  const e = soft(CUT.last, CUT.leap, t); set(eye, -2.15, .38, -4.4 - .5 * e); set(at, -1.6, 1.62 + .25 * e, 0); return 44;                                                             // and he looks at the sun
}

// where he is, u seconds after he left: straight up at first, then away over the sun
export function rise(q, u, o) { const k = Math.min(1, u / SKY.gone), y = SKY.far * Math.sin(SKY.tilt), d = SKY.far * Math.cos(SKY.tilt); return o.copy(q.at).addScaledVector(q.s, d * k ** 3).setY(q.at.y + y * k ** 1.95 + .3 * Math.min(1, u * 6)); }
// the evening star. Vesper is its old name. It goes out of sight for a moment, and then it is there
export function makeStar(scene, other = false) {   // other: the second one, silver and cool, and houses can stand in front of it
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthTest: other, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { k: { value: 0 }, t: { value: 0 }, warm: { value: other ? V(.55, .66, 1) : V(1, .72, .36) }, heart: { value: other ? V(.92, .96, 1) : V(1, .97, .88) } }, vertexShader: 'varying vec2 u; void main(){ u = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform float k, t; uniform vec3 warm, heart; void main(){ float d = length(u), tw = .86 + .14 * sin(t * 7.) * sin(t * 2.3), a = abs(u.x), b = abs(u.y); float core = exp(-d * d * 900.) * 1.6, ray = (exp(-b * 90.) * pow(max(0., 1. - a / .62), 3.) + exp(-a * 90.) * pow(max(0., 1. - b), 3.)) * .9, thin = (exp(-abs(u.x - u.y) * 110.) + exp(-abs(u.x + u.y) * 110.)) * pow(max(0., 1. - d / .34), 3.) * .5, halo = exp(-d * 9.) * .34 * smoothstep(1., .5, d); float s = (core + (ray + thin) * tw + halo) * k; vec3 c = mix(warm, heart, min(1., core + ray)); gl_FragColor = vec4(c, min(1., s)); }' }));
  m.visible = false; m.frustumCulled = false; m.renderOrder = 40; scene.add(m); const at = V();
  const still = (d, eye, time, k, big = 175) => { m.visible = k > 0; m.material.uniforms.k.value = k; m.material.uniforms.t.value = time; m.position.copy(eye).addScaledVector(d, 700); m.scale.setScalar(big); m.lookAt(eye); };   // on the page after the end, where he only stands and shines
  return Object.assign((q, eye, time) => { const u = q ? q.t - CUT.leap : -1; m.visible = u > 1 && !!q.o; if (!m.visible) return; const small = soft(SKY.look, SKY.look + 1, u) * (1 - soft(SKY.gone - .5, SKY.gone, u)) * .42, b = u - SKY.blink, star = b < 0 ? 0 : b < .5 ? 1.9 * soft(0, .07, b) * (1 - .55 * soft(.1, .5, b)) : .86 + .5 * Math.exp(-(((b - 1.3) / .16) ** 2)); m.material.uniforms.k.value = Math.max(small, star); m.material.uniforms.t.value = time;
    rise(q, u, at); if (b > 0) at.y += b * 1.2; at.sub(eye).setLength(700).add(eye); m.position.copy(at); m.scale.setScalar(b < 0 ? 34 : 175 * (b < .5 ? .7 + .6 * soft(0, .1, b) - .3 * soft(.1, .5, b) : 1)); m.lookAt(eye); }, { still });
}
