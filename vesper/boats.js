// Folded paper boats with a candle in them. When a building gets its lights back, the people in it set a few on the water.
import * as THREE from 'three';
import { U, WET } from './look.js';
const EACH = 7, MOST = EACH * 9;
export function makeBoats(scene) {
  const v = [], tri = (...p) => v.push(...p.flat()), bow = [-.5, .24, 0], aft = [.5, .24, 0], k1 = [-.26, 0, 0], k2 = [.26, 0, 0], l1 = [-.2, .15, .17], l2 = [.2, .15, .17], r1 = [-.2, .15, -.17], r2 = [.2, .15, -.17], s1 = [-.21, .10, 0], s2 = [.21, .10, 0], top = [0, .47, 0];
  tri(bow, k1, l1); tri(l1, k1, k2); tri(l1, k2, l2); tri(l2, k2, aft); tri(bow, r1, k1); tri(r1, k2, k1); tri(r1, r2, k2); tri(r2, aft, k2); tri(s1, s2, top);
  const paper = new THREE.BufferGeometry(); paper.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); paper.computeVertexNormals();
  const at = new THREE.InstancedBufferAttribute(new Float32Array(MOST * 4), 4), own = new THREE.InstancedBufferAttribute(new Float32Array(MOST), 1); at.setUsage(THREE.DynamicDrawUsage); own.setUsage(THREE.DynamicDrawUsage);
  const mesh = (g, vert, frag, more) => { const q = new THREE.InstancedMesh(g, new THREE.ShaderMaterial({ uniforms: U, vertexShader: 'uniform float uTime; attribute vec4 at; attribute float own; varying vec3 o, n; varying float f; void main(){ f = .86 + .14 * sin(uTime * 9. + own * 50.) * sin(uTime * 5.3 + own * 20.); ' + vert + '}', fragmentShader: 'varying vec3 o, n; varying float f; void main(){ ' + frag + '}', ...more }), MOST); g.setAttribute('at', at); g.setAttribute('own', own); q.frustumCulled = false; q.count = 0; scene.add(q); return q; };
  const rock = 'float c = cos(at.w), s = sin(at.w), b = sin(uTime * 1.1 + own * 40.) * .05; vec3 p = position; o = p; p.xy = mat2(cos(b), sin(b), -sin(b), cos(b)) * p.xy; p.xz = mat2(c, s, -s, c) * p.xz; n = normal; n.xz = mat2(c, s, -s, c) * n.xz; ';
  const light = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, side: THREE.DoubleSide };
  const all = [
    mesh(paper, rock + 'gl_Position = projectionMatrix * viewMatrix * vec4(p * (1.7 + .7 * own) * min(1., at.y * 9.) + vec3(at.x, at.y - .20 + sin(uTime * .9 + own * 30.) * .03, at.z), 1.);',
      'float near = exp(-length(o - vec3(0., .22, .0)) * 5.6) * f, side = .5 + .5 * dot(normalize(n), normalize(vec3(.4, .8, .3))); vec3 c = mix(vec3(.50, .40, .62), vec3(.93, .80, .78), side); c = mix(c, vec3(1., .80, .50), min(1., near * 1.5)); c = mix(c, vec3(1., .95, .78), smoothstep(.42, .62, near)); gl_FragColor = vec4(c, .30 + near * .25);', { side: THREE.DoubleSide }),
    mesh(new THREE.PlaneGeometry(5.4, 5.4).rotateX(-Math.PI / 2), 'o = position / 2.7; n = normal; gl_Position = projectionMatrix * viewMatrix * vec4(position + vec3(at.x, at.y + .03, at.z), 1.);', 'float l = length(o.xz), g = pow(max(0., 1. - l), 2.4) * f; gl_FragColor = vec4(vec3(1., .56, .26) * g * .50, 0.);', light),
    mesh(new THREE.PlaneGeometry(2.6, 2.6), 'o = position / 1.3; n = normal; vec4 m = viewMatrix * vec4(at.x, at.y + .62, at.z, 1.); m.xy += position.xy; m.z += .3; gl_Position = projectionMatrix * m;', 'float l = length(o.xy), g = pow(max(0., 1. - l), 3.) * f; gl_FragColor = vec4(vec3(1., .66, .34) * g * .55, 0.);', light)];
  const boats = [], h = n => { const q = Math.sin(n * 91.73) * 43758.5; return q - Math.floor(q); };
  return {
    all, get count() { return boats.length; }, reset() { boats.length = 0; all.forEach(q => q.count = 0); },
    launch(g, from) {                                                     // on the side he is standing, spread along the wall
      const b = g.parts[0], out = { x: from.x - (b.x0 + b.x1) / 2, z: from.z - (b.z0 + b.z1) / 2 }, alongX = Math.abs(out.z) / (b.z1 - b.z0) > Math.abs(out.x) / (b.x1 - b.x0), s = Math.sign(alongX ? out.z : out.x) || 1;
      for (let i = 0; i < EACH && boats.length < MOST; i++) { const k = boats.length, t = (i + .2 + .6 * h(k)) / EACH; boats.push({ x: alongX ? b.x0 + (b.x1 - b.x0) * t : (s > 0 ? b.x1 : b.x0), z: alongX ? (s > 0 ? b.z1 : b.z0) : b.z0 + (b.z1 - b.z0) * t, dx: alongX ? 0 : s, dz: alongX ? s : 0, t: -h(k + 3) * 5, far: 2.6 + h(k + 7) * 7.5, turn: h(k + 9) * 6.28 }); own.setX(k, h(k + 5)); } own.needsUpdate = true;
    },
    tick(dt, time) {
      if (!boats.length) return; boats.forEach((q, i) => { q.t += dt; const a = Math.max(0, q.t), d = .8 + q.far * (1 - Math.exp(-a * .09)), w = Math.sin(time * .11 + i * 2.1) * 1.1; at.setXYZW(i, q.x + q.dx * d + q.dz * w, WET.H * Math.min(1, a * 1e3) + (a > 0 ? .02 : 0), q.z + q.dz * d + q.dx * w, q.turn + Math.sin(time * .13 + i) * .5); if (a <= 0) at.setY(i, -50); }); at.needsUpdate = true; all.forEach(q => q.count = boats.length);
    } };
}
