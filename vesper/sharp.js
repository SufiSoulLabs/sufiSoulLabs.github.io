// How sharp the picture is, and how evenly pictures come. The eye forgives a softer picture long before it forgives an uneven one.
// But it never forgives a sudden change: it sharpens and softens in steps too small to see, and stays clear: when it cannot hold both, it shows a steady 30 first and only then goes softer. Lower it when one picture in eight is late, two seconds running. If even the softest is late, show every second beat of the screen, at worst every third: a steady 30 looks smoother than a ragged 45.
export function makeSharp(full, { start = full, low = full > 1.3 ? 1.2 : full * .85, step = .08, cool = false } = {}) {   // cool: a phone. Never more than about 60 a second, so it stays cool and keeps its speed
  let now = Math.min(start, full), top = full, beat = 1 / 60, every = 1, last = -1, rest = 0, n = 0, late = 0, sum = 0, good = 0, age = 0, tried = 0, worry = 0, call = -1, calls = 0; const raw = new Float32Array(48);
  const fewest = () => cool && beat < .0095 ? 2 : 1, want = () => Math.max(every * beat, cool ? 0 : 1 / 60), set = r => { now = Math.round(Math.max(low, Math.min(top, r)) * 100) / 100; rest = .35; n = late = sum = good = 0; return now; };
  return {
    get now() { return now; }, get every() { return every; }, get beat() { return beat; },
    idle(gaps) { const s = gaps.filter(g => g > .002).sort((a, b) => a - b); if (s.length > 4) beat = Math.min(.034, s[s.length >> 1]); every = fewest(); },   // the pace of an empty page: the beat of this screen. A phone that saves power already says 30 here
    due(ms) { if (call >= 0 && ms > call) { raw[calls++ % 48] = (ms - call) / 1000; if (calls > 47 && calls % 24 === 0) {   // a phone's screen speeds up when it is touched and slows down when it is left alone, so its beat is learned again and again. Never slower than 60 from this: that would be us being late, not the screen
        const b = Math.min(raw.slice().sort()[7], Math.max(beat, 1 / 60)); if (b > .004 && Math.abs(b / beat - 1) > .2) { const slower = every > fewest(), was = every * beat; beat = b; every = slower ? Math.max(fewest(), Math.round(was / b)) : fewest(); n = late = sum = 0; } } } call = ms;
      if (last >= 0 && ms > last && (ms - last) / 1000 < (every - .5) * beat) return false; last = ms; return true; },                         // is it time for the next picture?
    tick(gap) {                                                         // seconds since the last picture. Gives a new sharpness, or 0 for no change
      if (gap > 1) return 0; age += gap; if (rest > 0) { rest -= gap; return 0; } n++; sum += gap; if (gap > want() * 1.4) late++; if (sum < 1 || n < 12) return 0;
      const bad = late / n; n = late = sum = 0; if (bad <= .12) worry = 0; else if (!worry++ && bad < .5) return 0;   // one bad second is a hiccup, two are trouble
      if (bad > .12) { good = 0; if (tried) { top = now - step; tried = 0; }                                                       // we went up and it was too much: never again this evening
        if (now > low + .01) return set(now - step); if (every < 3 && every * beat < .032) { every++; top = full; worry = 0; return set(now); } if (low > .5) { low = low > 1 ? 1 : low > .7 ? .7 : .5; return set(now - step); }   /* the last resort, for very slow phones only */ if (every < 3 && every * beat < .034) { every++; worry = 0; } return 0; }   // half as many pictures leaves time for sharper ones
      good++; if (tried && good > 3) tried = 0; if (now < top - .01 && good >= (age < 40 ? 4 : 20)) { tried = 1; return set(now + step); } return 0;
    } };
}
