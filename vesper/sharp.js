// How sharp the picture is. A phone that saves power draws 30 pictures a second on purpose, and blurring the game does not make it faster.
// So: lower it only for a machine that struggles, check that it helped, put it back if it did not, and try full sharpness again later.
export function makeSharp(full, low = .75, step = .25) {
  let now = full, rest = 0, was = 0, from = 0, n = 0, sum = 0, good = 0, wait = 20, skip = 0; const mean = [];
  const set = r => { now = Math.max(low, Math.min(full, r)); skip = .4; return now; };
  return {
    get now() { return now; }, get rest() { return rest; },
    idle(gaps) { const s = gaps.filter(g => g > .002).sort((a, b) => a - b); if (s.length > 4) rest = Math.min(.034, s[s.length >> 1]); },   // the pace of an empty page: the fastest this screen will go
    tick(gap) {                                                         // seconds since the last picture. Gives a new sharpness, or 0 for no change
      if (gap > 1) return 0; if (skip > 0) { skip -= gap; return 0; } mean.push(gap); sum += gap; n++; if (sum < 1 || n < 8) return 0;
      mean.sort((a, b) => a - b); const t = mean[n >> 1], span = sum; mean.length = n = sum = 0;                                               // the middle one, so a single hitch counts for nothing
      if (!rest || t < rest) rest = t;
      if (was) {                                                        // we lowered it a moment ago. Did that help?
        if (t < was * .88) { was = 0; good = 0; wait = Math.min(480, wait * 2); return t > Math.max(.024, rest * 1.35) && now > low ? (was = t, from = now, set(now - step)) : 0; }
        if (now > low && now > from - step * 2 + .01) return set(now - step);                                                                    // one more step before giving up: a screen shows only every whole beat
        rest = Math.min(was, t); was = 0; good = 0; return set(from);                                                                               // no: this is simply how fast it goes
      }
      if (t > Math.max(.024, rest * 1.35)) { good = 0; if (now > low) { was = t; from = now; return set(now - step); } return 0; }
      good += span; if (now < full && good > wait) { good = 0; return set(now + step); } return 0;
    } };
}
