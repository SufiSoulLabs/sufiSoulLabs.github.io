// The people in the windows, heard. Every shout is made here: a voice sliding up or down through the shape of an open mouth, and hands clapping. No recordings
let due = 0;
const shout = (ac, out, vol, warm) => {
  const t = ac.currentTime + Math.random() * .1, high = Math.random() < .55, f = (high ? 235 : 130) * (.85 + Math.random() * .45), len = .35 + Math.random() * .75, o = ac.createOscillator(), g = ac.createGain(), pan = ac.createStereoPanner ? ac.createStereoPanner() : ac.createGain();
  o.type = 'sawtooth'; o.frequency.setValueAtTime(f * .86, t); o.frequency.linearRampToValueAtTime(f * (warm ? 1.32 : 1.18), t + len * .3); o.frequency.linearRampToValueAtTime(f * .92, t + len); if (pan.pan) pan.pan.value = Math.random() * 1.6 - .8;
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .06); g.gain.setTargetAtTime(0, t + len * .6, len * .16);
  for (const [hz, q, v] of Math.random() < .5 ? [[720, 6, 1], [1180, 8, .6], [2600, 9, .18]] : [[480, 6, 1], [1850, 9, .45], [2550, 9, .2]]) { const b = ac.createBiquadFilter(), w = ac.createGain(); b.type = 'bandpass'; b.frequency.value = hz * (high ? 1.14 : 1); b.Q.value = q; w.gain.value = v; o.connect(b).connect(w).connect(g); }
  g.connect(pan).connect(out); o.start(t); o.stop(t + len * 1.6);
};
const clap = (ac, out, noise, vol) => { const t = ac.currentTime + Math.random() * .1, s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; b.type = 'bandpass'; b.frequency.value = 900 + Math.random() * 1300; b.Q.value = 1.4; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0006, t + .07); s.connect(b).connect(g).connect(out); s.start(t, Math.random() * .8); s.stop(t + .09); };
// how many are calling: 0 nobody, 1 the whole street
export function crowd(Sound, dt, k) {
  if (k < .02 || !(due -= dt * (2 + k * 13), due < 0)) return; due = .5 + Math.random(); const [ac, out, noise] = Sound.wire(); if (!ac || ac.state !== 'running') return;
  shout(ac, out, .05 + .07 * k, k > .6); if (k > .3) for (let i = 0; i < 2; i++) clap(ac, out, noise, .10 * k);
}
