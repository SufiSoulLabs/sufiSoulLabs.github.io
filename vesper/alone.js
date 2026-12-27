// What he does when nothing is asked of him and nobody is watching. He lit the lamps of this city, and his hand still knows it.
// First the light: a fist comes up, opens, and there it is. The wind takes at it, and the other hand comes round. The next time he goes along the gold in his arm, where he was mended. No key, no word, and it is over the moment he is needed.
import * as THREE from 'three';
import { U } from './look.js';
const V = () => new THREE.Vector3(), soft = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const ALONE = { first: 6, again: 11, lit: 1.35, wind: 3.75, held: 4.5, out: 7.75 };   // seconds of standing before the first, and between them; then the times inside "lamp", as its poses have them
export function makeAlone(scene, bones) {
  const u = { k: { value: 0 }, wild: { value: 0 }, uTime: U.uTime }, m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: u,
    vertexShader: 'varying vec2 u; void main(){ u = position.xy * 2.; vec4 v = modelViewMatrix * vec4(0., 0., 0., 1.); v.xy += position.xy * length(modelMatrix[0].xyz); gl_Position = projectionMatrix * v; }',   // always upright, always facing whoever looks
    fragmentShader: 'varying vec2 u; uniform float k, wild, uTime; float drop(vec2 p, float r, float tall){ float h = p.y / tall; if (h < 0.) return length(p) - r * .25; if (h > 1.) return length(p - vec2(0., tall)); return abs(p.x) - r * 2.1 * sqrt(h + .03) * pow(1. - h, 1.15); } void main(){ float t = floor(uTime * 12.) / 12., up = clamp((u.y + .5) / 1.1, 0., 1.), tall = (.86 + .07 * sin(t * 9.) + .05 * sin(t * 23.)) * (1. - wild * .35); vec2 p = vec2(u.x - up * up * (.07 * sin(t * 5.1) + wild * (.50 + .16 * sin(t * 13.))), u.y + .46); float d = drop(p, .25, tall), in_ = drop(p - vec2(0., .02), .15, tall * .62), a = fwidth(u.y) * 1.3; float rim = 1. - smoothstep(-a, a, d - .035), body = 1. - smoothstep(-a, a, d), core = 1. - smoothstep(-a, a, in_), glow = exp(-length(u + vec2(0., .22)) * 3.6) * (.52 + .05 * sin(t * 7.)) * (1. - smoothstep(.5, .78, length(u + vec2(0., .1)))); vec3 c = mix(vec3(1., .68, .30), mix(vec3(.90, .33, .08), mix(vec3(1., .71, .22), vec3(1., .97, .84), core), body), rim);   /* over his white coat a light that only adds would not be seen */ gl_FragColor = vec4(c, k * max(glow, rim * .97)); }' }));
  m.visible = false; m.frustumCulled = false; m.renderOrder = 13; scene.add(m); const at = V(), palm = V(), up = V();
  const A = { still: 0, next: 'lamp', on: '', t: 0, k: 0, at, count: 0,
    reset() { A.still = 0; A.next = 'lamp'; A.on = ''; A.k = 0; },
    // free: he stands, and nobody wants anything of him. long: how long each move is. Gives the move to play, or nothing
    pose(dt, free, long) {
      if (!free) { A.still = Math.min(A.still, 0); A.on = ''; return ''; }
      if (A.on) { A.t += dt; if (A.t < long(A.on)) return A.on; A.next = A.on === 'lamp' ? 'seam' : 'lamp'; A.on = ''; A.still = ALONE.first - ALONE.again; return ''; }
      if ((A.still += dt) < ALONE.first) return ''; A.on = A.next; A.t = 0; A.count++; return A.on; },
    // after his body stands: the light lies in the hollow of his hand, whatever the hand does
    after(dt) {
      const q = A.t, want = A.on === 'lamp' ? soft(ALONE.lit, ALONE.lit + .5, q) * (1 - soft(ALONE.out - .25, ALONE.out, q)) : 0; A.k += (want - A.k) * (1 - Math.exp(-(want < A.k ? 14 : 9) * dt)); m.visible = A.k > .01; u.wild.value = A.on === 'lamp' ? soft(ALONE.wind, ALONE.wind + .3, q) * (1 - soft(ALONE.held, ALONE.held + .5, q)) : 0;
      if (A.on) { bones.R_Hand.getWorldPosition(palm); bones.R_Middle1.getWorldPosition(at); at.lerp(palm, .30); } if (!m.visible) { U.uEmber.value.w = 0; return; }
      at.y += .14; m.position.copy(at); m.scale.setScalar(.32 * (.6 + .4 * A.k)); u.k.value = A.k; const f = Math.floor(U.uTime.value * 12); U.uEmber.value.set(at.x, at.y, at.z, A.k * (1 + .08 * Math.sin(f * 2.3)) * (1 - .35 * u.wild.value)); },
    // where his eyes are, and how warm his face is
    get look() { return A.on ? at : null; }, get warm() { return !A.on ? 0 : A.on === 'lamp' ? soft(1.2, 2.2, A.t) * (1 - .7 * soft(ALONE.wind, ALONE.wind + .2, A.t) * (1 - soft(ALONE.held + .3, ALONE.held + 1, A.t))) : .25 * soft(1, 2, A.t); }, get sorrow() { return A.on === 'seam' ? .6 * soft(1, 1.8, A.t) * (1 - soft(3.6, 4.6, A.t)) : 0; } };
  return A;
}
