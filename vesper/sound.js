// All sound is made here as it plays: a driving bass line that opens up in a fight, and the noises of light.
window.Sound = (() => {
  let ac, master, music, sfx, filt, noise, on = true, next = 0, step = 0, heat = 0, mood = '', big = false, soft, s0, wf, wg, score, fightOn = 0, fightAt = 0, heatAt = 0;
  // ---- the score, written in score/score.mjs: a calm layer, a fight layer over the same bars, the Collector, and two endings
  const LEN = { calm: 32.512, fight: 32.512, boss: 32.512, ship: 29.088, give: 22.848, keep: 15.48, cape: 30 }, LOUD = { calm: 1.15, fight: .78, boss: .62, ship: .66, give: 1.35, keep: 2.1, cape: .85 }, buf = {}, layer = {}; let skip = 0, t0 = 0, scoreOut, playing = '';
  function load() { for (const n of ['calm', 'fight', 'boss', 'give', 'keep', 'cape']) fetch(`score/${n}.mp3`).then(r => { if (!r.ok) throw r.status; return r.arrayBuffer(); }).then(b => ac.decodeAudioData(b)).then(b => { buf[n] = b; if (buf.calm && buf.fight && !score) begin(); }).catch(e => console.warn('music', n, e)); }   // until it arrives, or if it never does, the little tune below plays
  function voice(n, at, vol) { const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = buf[n]; s.loop = true; s.loopStart = .25; s.loopEnd = .25 + LEN[n]; g.gain.value = vol; s.connect(g).connect(scoreOut); s.start(at, .25 + (n === 'cape' ? skip : 0)); if (layer[n]) try { layer[n].s.stop(at + 4); layer[n].g.gain.setTargetAtTime(0, at, .4); } catch {} layer[n] = { s, g, to: vol }; }
  function begin() { scoreOut = ac.createGain(); scoreOut.gain.value = .62; scoreOut.connect(master); t0 = ac.currentTime + .12; voice('calm', t0, 0); voice('fight', t0, 0); score = true; music.gain.setTargetAtTime(0, t0, .3); mix(); }
  const fade = (n, v, at, k) => { const q = layer[n]; if (!q || q.to === v) return; q.to = v; q.g.gain.setTargetAtTime(v, at, k); };
  function mix() {                                                      // who should be heard now. Changes wait for the next bar, except the endings
    const now = ac.currentTime, bar = LEN.calm / 16, next = t0 + Math.ceil((now - t0 + .03) / bar) * bar, want = mood && buf[mood] ? mood : big && buf[big] ? big : 'city';
    if (want !== playing) { const at = mood ? now + .05 : next; if (want !== 'city') voice(want, mood ? now + .7 : next, LOUD[want]); for (const n of ['boss', 'ship', 'give', 'keep', 'cape']) if (n !== want) fade(n, 0, at, want === 'city' ? .9 : .25); if (want !== 'city') { fade('calm', 0, at, .25); fade('fight', 0, at, .25); } playing = want; }
    if (now > fightAt) { const w = heat > .62 ? 1 : heat < .34 ? 0 : fightOn; if (w !== fightOn) { fightOn = w; fightAt = now + 4; } }   // two thresholds and a rest, so the layer never flaps
    if (playing === 'city') { fade('calm', LOUD.calm, next, .12); fade('fight', fightOn ? LOUD.fight : 0, next, fightOn ? .10 : .9); }
  }
  const duck = () => { if (!score || low) return; const g = scoreOut.gain, t = ac.currentTime; g.cancelScheduledValues(t); g.setValueAtTime(.30, t); g.setTargetAtTime(.62, t + .10, .22); };
  const hz = n => 440 * 2 ** ((n - 69) / 12), beat = 60 / 118 / 4;
  function start() {
    if (ac) return ac.resume();
    const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
    ac = new A(); master = ac.createGain(); master.gain.value = on ? .55 : 0;
    const comp = ac.createDynamicsCompressor(); master.connect(comp).connect(ac.destination);
    music = ac.createGain(); music.gain.value = .5; music.connect(master); sfx = ac.createGain(); sfx.gain.value = .8; sfx.connect(master);
    filt = ac.createBiquadFilter(); filt.type = 'lowpass'; filt.frequency.value = 300; filt.Q.value = 7; filt.connect(music);
    soft = ac.createBiquadFilter(); soft.frequency.value = 2600; soft.connect(music);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    next = ac.currentTime + .1; setInterval(tick, 60); load();
    document.addEventListener('visibilitychange', () => document.hidden ? ac.suspend() : ac.resume());
    for (const e of ['pointerdown', 'touchend', 'keydown']) addEventListener(e, () => { if (ac.state !== 'running' && !document.hidden) ac.resume().catch(() => {}); }, true);   // a phone call stops the sound, and only a touch may start it again
  }
  function tone(t, f, len, type, vol, out, to) {
    const o = ac.createOscillator(), g = ac.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .006); g.gain.exponentialRampToValueAtTime(.0008, t + len); o.connect(g).connect(out); o.start(t); o.stop(t + len + .02);
  }
  function hiss(t, len, vol, f, type, out, to) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.0008, t + len); s.connect(b).connect(g).connect(out); s.start(t, Math.random()); s.stop(t + len);
  }
  // One tune: a climb of four notes (1 - 2 - 3 - 5, somebody taking off) over D minor chords that never quite land (i - VI - III - VII).
  // A fight adds a second layer to the same bars. The end turns it to D major, or drops its second note a half step.
  const CH = [[38, 62, 65, 69], [34, 62, 65, 70], [41, 60, 65, 69], [36, 60, 64, 67]], E = { give: [[38, 62, 66, 69], [43, 62, 67, 71], [47, 62, 66, 71], [45, 61, 64, 69]], keep: [[38, 62, 65, 69], [39, 63, 67, 70], [38, 62, 65, 69], [39, 63, 67, 70]] };
  const TUNE = { 64: [74, 2], 66: [76, 2], 68: [77, 2], 70: [81, 8], 80: [79, 4], 84: [77, 4], 88: [74, 7], 96: [86, 2], 98: [88, 2], 100: [89, 2], 102: [93, 8], 112: [91, 6], 118: [88, 4], 122: [84, 5] };
  const END = { give: { 0: 74, 3: 76, 6: 78, 10: 81, 16: 83, 22: 81, 26: 78, 32: 74, 35: 76, 38: 78, 42: 81, 48: 88, 56: 86 }, keep: { 0: 74, 3: 75, 6: 77, 10: 81, 32: 74, 35: 75, 38: 77, 42: 81, 48: 75, 56: 74 } };
  const pad = (t, notes, len, vol) => { for (const n of notes) for (const c of [-9, 9]) { const o = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.value = hz(n - 12); o.detune.value = c; b.frequency.value = 900 + heat * 700; g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + len * .3); g.gain.linearRampToValueAtTime(0, t + len * 1.15); o.connect(b).connect(g).connect(music); o.start(t); o.stop(t + len * 1.2); } };
  const lead = (t, n, len, vol) => { for (const [k, v] of [[0, 1], [.38, .35], [.76, .14]]) { tone(t + k, hz(n), len + .12, 'square', vol * v * .5, soft); tone(t + k, hz(n) * 1.004, len + .12, 'sawtooth', vol * v * .5, soft); } };   // two echoes
  function tick() {
    if (ac.state !== 'running') return; if (score) return mix();
    if (next < ac.currentTime - .3) next = ac.currentTime + .05;
    while (next < ac.currentTime + .18) {
      const t = next, s = step % 16;
      if (mood) {
        const len = 60 / (mood === 'give' ? 84 : 62) / 4, q = step % 64, c = E[mood][q >> 4]; if (s === 0) { pad(t, c.slice(1), len * 16, .035); tone(t, hz(c[0]), len * 15, 'triangle', .22, music); }
        const n = END[mood][q]; if (n) { tone(t, hz(n), 1.9, 'sine', .17, music); tone(t, hz(n) * 3.5, .3, 'sine', .03, music); } next += len; step++; continue;
      }
      const q = step % 128, c = CH[(q >> 4) % 4], hot = heat > .4;
      filt.frequency.setTargetAtTime(330 + heat * 1300 + 140 * Math.sin(step / 21), t, .12);
      const b = { 0: 0, 2: 0, 3: 0, 6: 12, 8: 0, 10: 0, 11: 0, 14: 12 }[s]; if (b !== undefined) tone(t, hz(c[0] + b), .17, 'sawtooth', s ? .26 : .36, filt);
      if ([0, 7, 10].includes(s) || (hot && s % 4 === 0)) tone(t, 150, .19, 'sine', s === 7 ? .4 : .7, music, 42);
      if (s % 8 === 4 || (hot && q % 64 > 60)) { hiss(t, .15, .26, 1900, 'bandpass', music); tone(t, 210, .08, 'triangle', .14, music, 140); }
      if (s % 4 === 2) hiss(t, .045, .1, 8000, 'highpass', music); else if (hot) hiss(t, .025, .05, 9000, 'highpass', music);
      if (s === 0) pad(t, c.slice(1), beat * 16, .026);
      if ([0, 3, 6, 8, 11, 14].includes(s)) tone(t, hz(c[1 + step % 3] + (s === 14 ? 12 : 0)), .24, 'triangle', .075, music);
      if (hot) tone(t, hz(c[1 + step % 3] + (s > 7 ? 12 : 0)), .09, 'square', .03, music);
      if (big) { const m = [0, 0, 1, 0, 0, 3, 1, 0][(q >> 1) % 8]; if (s % 2 === 0) tone(t, hz(26 + m), .16, 'sawtooth', .20, soft); if (s % 4 === 0) tone(t, 120, .16, 'sine', .5, music, 38); if (q % 32 === 0) { tone(t, hz(50), 1.5, 'sawtooth', .10, soft, hz(49)); tone(t, hz(56), 1.5, 'sawtooth', .08, soft, hz(55)); } }   // the Collector: a half step that will not sit still
      const n = big ? 0 : TUNE[q]; if (n) lead(t, n[0], n[1] * beat, .13);
      next += beat; step++;
    }
  }
  const p = () => .94 + Math.random() * .12;
  // How many times louder than written, measured with soundlevels.mjs. The music sits near -28, warnings and blows belong beside it, small sounds 6 to 12 below
  const LIFT = { aim: 7, near: 2, hit: 6.5, hurt: 3.6, blast: 2, jump: 1.8, empty: 3.5, step: 14, birds: 2, dark: 1.5, dash: 1.2 };
  const cue = (n, side) => { if (!cues[n]) return; const out = sfx, g = ac.createGain(); g.gain.value = LIFT[n] || 1; if (side && ac.createStereoPanner) { const q = ac.createStereoPanner(); q.pan.value = side * .8; g.connect(q).connect(out); } else g.connect(out); sfx = g; try { cues[n](ac.currentTime + .005); } finally { sfx = out; } };
  const cues = {
    jump: t => { tone(t, 210 * p(), .14, 'triangle', .22, sfx, 430); hiss(t, .12, .3, 1300, 'bandpass', sfx, 2200); },
    land: t => { tone(t, 95 * p(), .13, 'sine', .4, sfx, 45); hiss(t, .09, .16, 500, 'lowpass', sfx); hiss(t, .10, 1.05, 1300 * p(), 'bandpass', sfx, 720); },
    step: t => hiss(t, .035, .06, 700 * p(), 'bandpass', sfx),
    blast: t => { hiss(t, .3, .42, 4200, 'bandpass', sfx, 300); tone(t, 880 * p(), .22, 'sawtooth', .2, sfx, 90); tone(t, 1700 * p(), .06, 'square', .09, sfx, 500); },
    tink: t => { for (const [f, v] of [[1870, .16], [2790, .10], [4310, .06]]) tone(t, f * p(), .5, 'sine', v, sfx); hiss(t, .05, .3, 5200, 'highpass', sfx); tone(t, 190, .12, 'square', .1, sfx, 90); },
    page: t => { hiss(t, .18, 1.25, 1400, 'bandpass', sfx, 5200); tone(t + .10, 130, .12, 'sine', .4, sfx, 60); },
    zap: t => { for (let i = 0; i < 5; i++) { const k = t + i * .034 + Math.random() * .02; tone(k, 2400 * p() - i * 300, .06, 'sawtooth', .11, sfx, 180); hiss(k, .05, .30, 5200 - i * 600, 'bandpass', sfx, 900); } tone(t, 62, .30, 'square', .10, sfx, 48); },
    burn: t => { hiss(t, .9, .62, 6200, 'bandpass', sfx, 420); tone(t, 74, .9, 'sine', .7, sfx, 26); for (const n of [62, 63, 69]) tone(t, hz(n), .8, 'sawtooth', .07, sfx, hz(n - 12)); },
    cheer: t => { for (let i = 0; i < 16; i++) { const k = t + Math.random() * .9, f = 210 + Math.random() * 330; const o = ac.createOscillator(), g = ac.createGain(), b = ac.createBiquadFilter(); o.type = 'sawtooth'; o.frequency.setValueAtTime(f, k); o.frequency.linearRampToValueAtTime(f * 1.35, k + .22); o.frequency.linearRampToValueAtTime(f * .9, k + .9); b.type = 'bandpass'; b.frequency.value = 760 + Math.random() * 500; b.Q.value = 3; g.gain.setValueAtTime(0, k); g.gain.linearRampToValueAtTime(.07, k + .1); g.gain.exponentialRampToValueAtTime(.001, k + 1); o.connect(b).connect(g).connect(sfx); o.start(k); o.stop(k + 1.05); } for (let i = 0; i < 26; i++) hiss(t + .3 + Math.random() * 1.8, .03, .13, 1500 + Math.random() * 900, 'bandpass', sfx); },
    horn: t => { for (const [n, v] of [[26, .34], [33, .20], [38, .16], [39, .10]]) { tone(t, hz(n), 2.9, 'sawtooth', v * .5, sfx, hz(n) * .97); tone(t + .05, hz(n) * 1.006, 2.8, 'square', v * .22, sfx); } hiss(t, 2.4, .12, 240, 'lowpass', sfx, 90); },   // a very large thing saying good evening
    honk: t => { for (const k of [0, .24]) for (const [f, v] of [[311, .10], [392, .09], [466, .06]]) tone(t + k, f, k ? .5 : .16, 'sawtooth', v, sfx, f * .985); },
    skid: t => { hiss(t, .7, .26, 2600, 'bandpass', sfx, 1500); for (const f of [980, 1240]) tone(t, f * p(), .6, 'sawtooth', .035, sfx, f * .7); },
    birds: t => { for (let i = 0; i < 14; i++) hiss(t + i * .045 + Math.random() * .03, .035, .10, 1500 + Math.random() * 900, 'bandpass', sfx); },
    empty: t => tone(t, 150, .1, 'square', .08, sfx, 110),
    drain: t => { tone(t, 160, .75, 'sine', .3, sfx, 960); tone(t, 242, .75, 'triangle', .15, sfx, 1450); hiss(t, .7, .40, 800, 'bandpass', sfx, 4000); },
    dark: t => { tone(t, 120, .5, 'sawtooth', .16, sfx, 40); hiss(t, .06, .3, 2500, 'highpass', sfx); },
    hit: t => { hiss(t, .1, .3, 1800, 'bandpass', sfx); tone(t, 320 * p(), .1, 'square', .1, sfx, 120); },
    boom: t => { hiss(t, .6, .55, 900, 'lowpass', sfx, 80); tone(t, 110, .5, 'sine', .55, sfx, 30); hiss(t, .5, .75, 1900, 'bandpass', sfx, 520); },
    hurt: t => { tone(t, 300, .25, 'sawtooth', .22, sfx, 80); hiss(t, .15, .25, 900, 'bandpass', sfx); },
    dash: t => { hiss(t, .26, .34, 900, 'bandpass', sfx, 5200); tone(t, 520 * p(), .2, 'sawtooth', .1, sfx, 1400); tone(t, 95, .16, 'sine', .4, sfx, 50); },
    roll: t => { hiss(t, .32, .55, 800, 'bandpass', sfx, 1700); tone(t, 120, .2, 'sine', .4, sfx, 48); },
    spring: t => { tone(t, 180, .3, 'triangle', .3, sfx, 760); tone(t + .03, 360, .3, 'sine', .16, sfx, 1520); hiss(t, .2, .16, 1400, 'bandpass', sfx, 5000); },
    near: t => { for (const k of [0, .09]) { tone(t + k, k ? 1180 : 880, .08, 'square', .06, sfx); tone(t + k, 230, .07, 'sine', .2, sfx, 120); } },   // two quick knocks, from the side it comes from
    aim: t => tone(t, 620, .16, 'square', .045, sfx, 900),
    give: t => [50, 57, 62, 66, 69, 74].forEach((n, i) => tone(t + i * .11, hz(n + 12), 1.5, 'triangle', .16, sfx)),
    keep: t => [50, 49, 45, 38].forEach((n, i) => tone(t + i * .16, hz(n), 1.4, 'sawtooth', .13, sfx)),
  };
  const note = n => { if (!ac || ac.state !== 'running') return; const k = [0, 3, 5, 7, 10], m = 74 + k[(n - 1) % 5] + 12 * Math.min(2, (n - 1) / 5 | 0), t = ac.currentTime + .005; tone(t, hz(m), .7, 'triangle', .22, sfx); tone(t, hz(m + 12), .4, 'sine', .1, sfx); tone(t + .07, hz(m + 7), .6, 'triangle', .12, sfx); };   // sparks caught in a row climb a scale
  let low = false; const dim = v => { low = v; if (scoreOut) scoreOut.gain.setTargetAtTime(v ? .02 : .62, ac.currentTime, v ? .25 : .6); };   // the music goes out with the lights
  return { wire: () => [ac, sfx, noise], clock: () => score ? ac.currentTime - t0 : -1, note, start, dim, play: (n, side = 0) => { if (ac && ac.state === 'running') { if (n === 'boom' || n === 'burn') duck(); cue(n, side); } }, heat: v => { const n = performance.now(), dt = Math.min(.5, (n - heatAt) / 1000); heatAt = n; heat += (v - heat) * (1 - Math.exp(-1.2 * dt)); }, wind: v => { if (!ac) return; if (!s0) { s0 = ac.createBufferSource(); s0.buffer = noise; s0.loop = true; wf = ac.createBiquadFilter(); wf.type = 'bandpass'; wf.Q.value = .8; wg = ac.createGain(); wg.gain.value = 0; s0.connect(wf).connect(wg).connect(sfx); s0.start(); } wg.gain.setTargetAtTime(v * .5, ac.currentTime, .12); wf.frequency.setTargetAtTime(260 + v * 1500, ac.currentTime, .12); }, mood: (v, from = 0) => { skip = from; if (v && v === playing) playing = ''; mood = v; step = 0; heat = 0; if (ac) next = Math.max(next, ac.currentTime + (v ? .9 : .1)); },
    boss: v => { big = v === true ? 'boss' : v; }, toggle() { on = !on; if (master) master.gain.setTargetAtTime(on ? .55 : 0, ac.currentTime, .03); return on; }, state: () => ac ? ac.state : 'none', now: () => ({ score: !!score, playing, fight: fightOn, layers: Object.fromEntries(Object.entries(layer).map(([n, q]) => [n, q.to])) }) };
})();
