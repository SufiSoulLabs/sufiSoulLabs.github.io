// The one district of the painting, and the hash that lets every machine build the same city from the same numbers. Colours of the walls: `place` in game.js.
// sky: horizon away from the sun, horizon at the sun, middle away, middle at, top.
const mix = n => { n = Math.imul(n ^ n >>> 16, 0x45d9f3b); n = Math.imul(n ^ n >>> 16, 0x45d9f3b); return (n ^ n >>> 16) >>> 0; };
export const hash = (x, z, k = 0) => mix(mix(mix(x + 5000) + z + 5000 | 0) + k * 7919 | 0);   // whole numbers only, so every machine agrees
export const HOME = { kind: 'uptown', scale: 1, home: true, seed: 7, sky: [[.5, .25, .56], [1, .56, .38], [.21, .17, .45], [.62, .25, .52], [.07, .07, .23]] };
