// Before the game: half a minute about why he does it. Nobody plays it, and any key or tap skips it.
// The city is lit. Something gets into the walls and the lamps go out, street by street, until only his own building is left. He puts his hand on it to hold the dark back, and it goes into him.
// It is the same wall, the same hand and the same lamps coming back floor by floor that the player is about to use, so it is also the lesson.
import * as THREE from 'three';
import { U, WET } from './look.js';
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, soft = (a, b, x) => { const k = clamp((x - a) / (b - a), 0, 1); return k * k * (3 - 2 * k); };
export const WHY = { comic: 1.7, out: 8.6, last: 14.4, hand: 19.8, into: 22.2, safe: 25.8, end: 31.6, lamps: 3.0 };
const LINES = [[.7, "Every evening, Vesper lit this city's lamps.", 3.3], [4.5, 'After so many years, the light stayed in his hands.', 3.6], [9.1, 'Then the darkness came. Every window went out, and the streets flooded.', 4.6], [14.9, 'One building was left. His own.', 4.2], [20.2, 'He put his hand on the wall to stop it.', 1.9], [22.6, 'The darkness went into him, and the light in his hands held it there.', 3.2], [26.3, 'Now he has its strength, and it will fight him for control. He goes anyway.', 4.8]];   // why he can do it: the light holds the darkness, and the darkness makes him strong
// every lamp in the city, on or off
export const lamps = (W, g, on) => { g.on = on ? 2 : 0; g.lit = on ? g.h + 2 : g.h; W.set(g); };
// the home he starts beside: always lit, never one of the nine
export const own = W => W.own ||= W.groups.filter(g => g.parts.length).reduce((a, g) => { const b = g.parts[0], d = Math.hypot(Math.max(b.x0 - 27, 0, 27 - b.x1), Math.max(b.z0 - 312, 0, 312 - b.z1)) + (g.chaos ? 0 : 99); return d < a.d ? { d, g } : a; }, { d: 1e9 }).g;

export function makeWhy({ P, W, Sound, fx, hand, end }) {
  const home = own(W), b = home.parts[0], H = WET.H, z = Math.min(b.z1 - 9, Math.max(b.z0 + 9, 313)), at = V(b.x0 - .70, H, z), far = Math.max(...W.groups.map(g => Math.hypot(g.x - 27, g.z - 340))), S = { on: true, t: 0, anim: 'rest' }; let line = 0;
  const out = W.groups.filter(g => g !== home).map(g => { lamps(W, g, true); return { g, t: WHY.out + 5 * (1 - Math.hypot(g.x - 27, g.z - 340) / far) ** 1.4 + Math.random() * .5 }; }); home.chaos = true; lamps(W, home, true);
  P.p.copy(at); P.old.copy(at); P.show.copy(at); P.v.set(0, 0, 0); P.lead.set(1, 0, 0); P.mode = 'ground'; Sound.mood('');
  const was = (t, dt, k) => t >= k && t - dt < k;
  S.finish = () => { if (!S.on) return; S.on = false; U.uDusk.value = 0; U.uHot.value.w = 0; fx.hush(); Sound.dim(false); Sound.mood(''); end(); };
  S.tick = (dt, cam) => {
    if (!S.on) return; const t = S.t += dt; if (t > WHY.end) return S.finish();
    { const k = 1 - soft(.1, WHY.comic, t), c = cam.position; U.uHot.value.set(c.x + .5, c.y, c.z - 4, 2.4 * k); }   // the comic of the first page drains out of the picture, and leaves the painting
    U.uDusk.value = .52 * soft(0, 2, t) * (1 - soft(WHY.safe + 1, WHY.end, t)); U.uPeople.value = 1; U.uWave.value = soft(WHY.safe - .3, WHY.safe + .6, t);
    if (line < LINES.length && t > LINES[line][0]) { fx.say(LINES[line][1], LINES[line][2]); line++; }
    for (let i = out.length - 1; i >= 0; i--) if (t > out[i].t) { lamps(W, out[i].g, false); out.splice(i, 1); }
    if (was(t, dt, WHY.out)) { Sound.play('dark'); Sound.mood('keep'); } if (was(t, dt, WHY.out + 3.4)) Sound.play('boom');
    if (t > WHY.last && t < WHY.into) { home.on = 0; home.lit = mix(H + 1, b.y1 - 5.5, soft(WHY.last + .4, WHY.hand + .6, t)); W.set(home); }   // it climbs his building one floor at a time
    if (was(t, dt, WHY.hand)) Sound.play('drain');
    if (was(t, dt, WHY.into)) { home.on = 2; fx.shake(.35); fx.flash(.05); Sound.play('give'); Sound.mood('give'); fx.ring(at, V(0, 1, 0), 14, [1, .78, .42], 1.4); }
    if (t > WHY.into) { home.lit = mix(H, home.h + 2, clamp((t - WHY.into) / WHY.lamps, 0, 1)); W.set(home); }
    S.anim = t > WHY.hand - .5 && t < WHY.safe - .4 ? 'drain' : 'rest'; P.lead.set(1, 0, 0); if (t > WHY.safe - .4) P.lead.set(-.92, 0, .38);
    if (t > WHY.hand + .5 && t < WHY.safe - .5) for (let i = 0; i < 4; i++) { const y = Math.random() * 7, x = (Math.random() - .5) * 9; fx.dot(b.x0 - .1, H + .4 + y, z + x, -1.2, 0, 0, .7 + Math.random() * .4, .26, i % 4 ? [.40, .28, .74] : [1, .34, .36], 1); }   // home = 1: it finds his hand
  };
  // five pictures. Each moves a little, and only one way
  S.shot = (eye, to) => {
    const t = S.t, k = (a, c) => clamp((t - a) / (c - a), 0, 1);
    if (t < WHY.last) { const u = k(0, WHY.last), e = u * u * (3 - 2 * u); eye.set(mix(16, 21, e), mix(47, 33, e), mix(392, 362, e)); to.set(mix(26, 28, e), mix(40, 36, e), 240); return 52; }
    if (t < WHY.hand) { const u = k(WHY.last, WHY.hand); eye.set(mix(3.5, 7.5, u), H + mix(2.2, 1.7, u), z + mix(12.5, 9.5, u)); to.set(b.x0, H + mix(8.6, 7.2, u), z + mix(2.5, 1, u)); return 56; }
    if (t < WHY.safe) { const u = k(WHY.hand, WHY.safe); eye.set(at.x - mix(2.0, 1.5, u), H + mix(1.75, 1.55, u), z + mix(2.7, 2.1, u)); to.set(at.x + .15, H + 1.36, z - .1); return 46; }
    const u = k(WHY.safe, WHY.end), e = u * (2 - u); eye.set(at.x - mix(6, 21, e), H + mix(1.5, 4.2, e), z + mix(3.6, 14, e)); to.set(b.x0, H + mix(2.2, 8.4, e), z + mix(0, 1.5, e)); return 54;
  };
  return S;
}

// the big moon of the first page, as in the first game: printed, with its edge breaking up into dots
export function makeMoon(scene) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor, uniforms: { k: { value: 1 }, uDot: U.uDot }, vertexShader: 'varying vec2 u; void main(){ u = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
    fragmentShader: 'varying vec2 u; uniform float k, uDot; void main(){ float r = length(u); vec2 q = gl_FragCoord.xy / uDot / 7.; q = mat2(.7071, -.7071, .7071, .7071) * q; float d = length(fract(q) - .5), rim = smoothstep(.70, .97, r), a = 1. - step(.72 * (1. - rim) + .02, d) * step(.70, r); a *= 1. - step(.985, r); float shade = smoothstep(-.4, .9, dot(u, vec2(.6, -.7))); vec3 c = mix(vec3(1., .96, .82), vec3(1., .72, .42), smoothstep(.35, .4, shade) * (1. - step(shade * .62, d))); gl_FragColor = vec4(c, a * k * .96); }' }));
  m.renderOrder = 11; m.frustumCulled = false; scene.add(m); const d = V(-.30, .46, -.84).normalize();
  return (on, eye) => { m.visible = on; if (!on) return; m.position.copy(eye).addScaledVector(d, 420); m.scale.setScalar(128); m.lookAt(eye); };
}
