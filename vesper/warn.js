// Danger you cannot see: an inked spike around the hero, pointing at whatever is about to hurt, growing as it gets close and turning white when it is time to move.
//   const warn = makeWarn({ cam, onNew: side => sound });   every picture: warn.show([{ key: enemy, p: position, heat: 0 to 1 }], dt)   side: -1 left, 1 right
// Anything already on the screen is left out by itself. The nearest to hurting come first. Restyle .warn to suit the game.
import * as THREE from 'three';
export function makeWarn({ cam, most = 2, wide = .34, tall = .37, hot = .7, colour = '#ff3f7f', ink = '#0d0b1e', ready = '#fff', onNew = () => {} }) {
  const v = new THREE.Vector3(), css = document.createElement('style'), marks = [], known = new Map(); let clock = 0;
  css.textContent = `.warn{position:fixed;left:0;top:0;width:96px;height:64px;margin:-32px 0 0 -48px;z-index:5;pointer-events:none;opacity:0;will-change:transform}.warn path{fill:${colour};stroke:${ink};stroke-width:5;stroke-linejoin:miter;paint-order:stroke}.warn.hot path{fill:${ready}}`; document.head.prepend(css);
  for (let i = 0; i < most; i++) { const e = document.createElement('div'); e.className = 'warn'; e.setAttribute('aria-hidden', 'true'); e.innerHTML = '<svg viewBox="0 0 96 64" width="96" height="64"><path d="M12 58L24 36L36 42L48 3L60 42L72 36L84 58L48 50Z"/></svg>'; document.body.append(e); marks.push(e); }
  const inView = (p, edge) => { v.copy(p).project(cam); return v.z < 1 && Math.abs(v.x) < edge && Math.abs(v.y) < edge; };
  const angle = p => { v.copy(p).applyMatrix4(cam.matrixWorldInverse); const back = Math.min(1, Math.max(0, v.z / (Math.hypot(v.x, v.y, v.z) * .35 + .001))); return Math.atan2(v.x, v.y * (1 - back) - Math.abs(v.z) * back); };   // ahead: where it is on the picture. Behind: straight down
  return {
    has: key => !!known.get(key)?.on, inView,
    show(list, dt) {
      clock += dt; for (const k of known.values()) k.live = false;
      for (const t of list) { let k = known.get(t.key); if (!k) known.set(t.key, k = { on: false, heat: 0, hold: 0 }); const off = !inView(t.p, k.on ? .9 : 1); k.live = off; k.heat = t.heat; if (off) { const a = angle(t.p); if (!k.on) { k.on = true; k.at = a; k.age = 0; onNew(Math.sin(a)); } else k.at += Math.atan2(Math.sin(a - k.at), Math.cos(a - k.at)) * (1 - Math.exp(-14 * dt)); k.hold = .12; } }
      for (const [key, k] of known) { k.age += dt; if (!k.live) { k.hold -= dt; if (k.hold <= 0) known.delete(key); } }                                      // a short hold, so it never flickers at the edge of the picture
      const top = [...known.values()].filter(k => k.on).sort((a, b) => b.heat - a.heat).slice(0, most), beat = Math.floor(clock * 12) % 2;
      marks.forEach((e, i) => { const k = top[i]; if (!k) { e.style.opacity = 0; return; } const size = (.75 + k.heat * .55) * (k.age < .09 ? 1.35 : 1) * (1 + beat * .06), r = Math.min(innerWidth * wide, innerHeight * .75), x = innerWidth / 2 + Math.sin(k.at) * r, y = innerHeight / 2 - Math.cos(k.at) * innerHeight * (Math.cos(k.at) > 0 ? tall * .7 : tall);   // lower at the top, where the counters are
        e.style.opacity = 1; e.classList.toggle('hot', k.heat > hot); e.style.transform = `translate(${x.toFixed(1)}px,${y.toFixed(1)}px) rotate(${k.at.toFixed(3)}rad) scale(${size.toFixed(2)})`; });
    } };
}
