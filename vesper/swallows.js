// What he does with it. All that chaos goes into his hands, and it leaves them as light: small swallows that circle him once and fly home, one to a window, the low ones first.
// The chip flies them. Here we only say where they start, where each one is going, and when.
import * as THREE from 'three';
import { U, WET } from './look.js';
const MANY = 150, R = Math.random;
export function makeSwallows(scene) {
  const v = [], s = [], tri = (...p) => { for (const [x, z, w] of p) { v.push(x, 0, z); s.push(w); } };   // forward, sideways, how far out on the wing
  for (const k of [1, -1]) { tri([.13, 0, 0], [.17, .26 * k, .4], [-.08, 0, 0]); tri([.17, .26 * k, .4], [-.20, .68 * k, 1], [-.08, 0, 0]); tri([-.04, 0, 0], [-.42, .13 * k, 0], [-.18, 0, 0]); } tri([.30, 0, 0], [.10, .05, 0], [.10, -.05, 0]); tri([.10, .05, 0], [-.20, 0, 0], [.10, -.05, 0]);
  const g = new THREE.InstancedBufferGeometry(), to = new THREE.InstancedBufferAttribute(new Float32Array(MANY * 4), 4), seed = new THREE.InstancedBufferAttribute(new Float32Array(MANY * 3), 3); g.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); g.setAttribute('wing', new THREE.Float32BufferAttribute(s, 1)); g.setAttribute('to', to); g.setAttribute('seed', seed); g.instanceCount = MANY;
  const u = { uFrom: { value: new THREE.Vector3() }, uBorn: { value: -99 } };
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { ...U, ...u }, vertexShader: `uniform vec3 uFrom; uniform vec3 uCam; uniform float uBorn, uTime; attribute vec4 to; attribute vec3 seed; attribute float wing; varying float w_, k_;
vec3 way(float a){ float u = clamp(a / to.w, 0., 1.), e = smoothstep(.16, 1., u), t = seed.x * 6.283 + a * (3.4 + seed.y), r = (1.5 + 2.2 * seed.y) * smoothstep(0., .22, u) * (1. - smoothstep(.45, .95, u)); return mix(uFrom, to.xyz, e * e * (3. - 2. * e)) + vec3(cos(t), 0., sin(t)) * r + vec3(0., 1., 0.) * (sin(3.1416 * u) * (1.6 + 2.6 * seed.z) + sin(a * 5. + seed.x * 40.) * .16); }
void main(){ float a = uTime - uBorn - fract(seed.x * 7.3) * 1.0, u = a / to.w; vec3 c = way(max(a, 0.)), X = normalize(way(max(a, 0.) + .05) - c + vec3(1e-4, 1e-4, 0.)), Z = normalize(cross(X, vec3(0., 1., 0.)) + vec3(0., 0., 1e-4)), Y = cross(Z, X); float beat = sin(a * (17. + 6. * seed.y) + seed.x * 50.), size = step(0., a) * smoothstep(0., .10, u) * (1. - smoothstep(.94, 1., u)) * (.42 + .34 * seed.y) * smoothstep(1.2, 4.5, length(c - uCam)) * max(1., length(c - uCam) * .035); w_ = wing; k_ = u;
 vec3 p = position; p.y += wing * wing * (.30 + beat * .52); p.z *= 1. - .22 * abs(beat) * wing; gl_Position = size <= 0. ? vec4(2., 2., 2., 1.) : projectionMatrix * viewMatrix * vec4(c + (X * p.x + Y * p.y + Z * p.z) * size, 1.); }`,
    fragmentShader: 'varying float w_, k_; void main(){ vec3 c = mix(vec3(1., .97, .84), vec3(1., .74, .32), smoothstep(.1, .95, w_)); gl_FragColor = vec4(c, .30 - .16 * w_); }' }));
  m.frustumCulled = false; m.visible = false; scene.add(m);
  return { reset() { m.visible = false; }, tick(now) { if (m.visible && now - u.uBorn.value > 6) m.visible = false; },
    fly(from, g, n) {                                                    // n: the side of the house he stands at. Most go there, the rest round the corners
      u.uFrom.value.copy(from); u.uBorn.value = U.uTime.value; m.visible = true;
      for (let i = 0; i < MANY; i++) { const b = i % 4 ? g.parts[0] : g.parts[R() * g.parts.length | 0], front = R() < .72, x = front ? n.x : n.x ? 0 : R() < .5 ? 1 : -1, z = front ? n.z : n.z ? 0 : R() < .5 ? 1 : -1, low = Math.max(WET.H + 1.5, b.y0 + 1), h = R(), y = low + Math.max(0, b.y1 - 1.5 - low) * h;
        to.setXYZW(i, x ? (x > 0 ? b.x1 : b.x0) : b.x0 + (b.x1 - b.x0) * R(), y, z ? (z > 0 ? b.z1 : b.z0) : b.z0 + (b.z1 - b.z0) * R(), 1.5 + 1.7 * h); seed.setXYZ(i, R(), R(), R()); } to.needsUpdate = seed.needsUpdate = true; } };
}
