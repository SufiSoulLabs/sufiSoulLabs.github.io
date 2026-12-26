// The night moves on with him. Three homes in the last of the sun, three in the rain, three in the hour before dawn, and the end under a low moon.
// The colours are in `hour()` in look.js; here is the clock, the rain and its sound.
import * as THREE from 'three';
import { U, WET } from './look.js';
const RAIN = `float rain_ = smoothstep(.45, .9, uHour) * (1. - smoothstep(1.08, 1.5, uHour));`, MANY = 620, step = (a, b, x) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
export const raining = h => step(.45, .9, h) * (1 - step(1.08, 1.5, h));
export function makeHours(scene, Sound) {
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setAttribute('seed', new THREE.InstancedBufferAttribute(new Float32Array(Array.from({ length: MANY * 4 }, Math.random)), 4)); g.instanceCount = MANY;
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: U, vertexShader: `uniform float uTime, uHour; uniform vec3 uCam; attribute vec4 seed; varying float a, y; void main(){ ${RAIN}
 vec3 box = vec3(44., 30., 44.), fall = vec3(3.2, -27. - 9. * seed.w, 1.4), c = (fract((seed.xyz * box + fall * uTime - uCam) / box) - .5) * box + uCam, d = normalize(fall), e = c - uCam; float r = length(e); vec3 side = normalize(cross(d, e)); y = position.y;
 a = rain_ * smoothstep(2., 6., r) * (1. - smoothstep(15., 22., r)) * (.35 + .65 * seed.w); vec3 p = c + d * position.y * (.55 + .9 * seed.w) + side * position.x * (.004 + r * .00055); if (c.y < ${WET.H.toFixed(1)}) a = 0.; gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`,
    fragmentShader: 'varying float a, y; void main(){ if (a < .01) discard; gl_FragColor = vec4(.78, .82, 1., a * .42 * smoothstep(0., .5, y)); }' }));
  m.frustumCulled = false; m.renderOrder = 12; m.visible = false; scene.add(m); WET.under.push(m);
  let gain = null, said = 0; const hear = v => { const [ac, out, noise] = Sound.wire(); if (!ac || ac.state !== 'running') return; if (!gain) { if (v < .01) return; const s = ac.createBufferSource(), lo = ac.createBiquadFilter(), hi = ac.createBiquadFilter(); s.buffer = noise; s.loop = true; lo.type = 'lowpass'; lo.frequency.value = 3400; hi.type = 'highpass'; hi.frequency.value = 500; gain = ac.createGain(); gain.gain.value = 0; s.connect(lo).connect(hi).connect(gain).connect(out); s.start(); } gain.gain.setTargetAtTime(v * .05, ac.currentTime, .6); };
  return { reset(read = 0) { U.uHour.value = said = read >= 6 ? 2 : read >= 3 ? 1 : 0; }, tick(J, dt, playing, say) {
    const goal = !playing || J.star ? U.uHour.value : J.end || J.read >= 6 ? 2 : J.read >= 3 ? 1 : 0; if (!J.verse) U.uHour.value += Math.sign(goal - U.uHour.value) * Math.min(Math.abs(goal - U.uHour.value), dt / 9); const h = U.uHour.value, wet = raining(h); m.visible = wet > .01;
    if (h > .55 && said < 1) { said = 1; if (!J.foe && !J.end) say('It is starting to rain.', 3); } if (h > 1.6 && said < 2) { said = 2; if (!J.foe && !J.end) say('The rain has stopped. It will be morning soon.', 3.5); } hear(playing ? wet * (J.end === 'held' ? 0 : 1) : 0); } };
}
