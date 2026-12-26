// The city that keeps going. Every district is worked out from its two map numbers, so it is the same place every time you come back.
// The trick against sameness: five kinds are laid out so the four neighbours of any district are always the four other kinds.
const mix = n => { n = Math.imul(n ^ n >>> 16, 0x45d9f3b); n = Math.imul(n ^ n >>> 16, 0x45d9f3b); return (n ^ n >>> 16) >>> 0; };
export const hash = (x, z, k = 0) => mix(mix(mix(x + 5000) + z + 5000 | 0) + k * 7919 | 0);   // whole numbers only, so every machine agrees
const from = (list, x, z, k) => list[hash(x, z, k) % list.length];

// sky: horizon away from the sun, horizon at the sun, middle away, middle at, top. hues: five wall colours.
const KINDS = [
  { kind: 'uptown', scale: 1, high: 86, cages: 9, boss: true, ship: true, foes: [0, 0, 0, 0, 1, 0, 2, 1, 2], tint: [1, 1, 1], sky: [[.50, .25, .56], [1, .56, .38], [.21, .17, .45], [.62, .25, .52], [.07, .07, .23]], hues: [[.24, .29, .60], [.42, .23, .55], [.16, .40, .55], [.58, .25, .45], [.62, .36, .36]],
    a: ['Upper', 'Grand', 'Royal', 'Old', 'High'], b: ['Meridian', 'Exchange', 'Parade', 'Crescent', 'Terrace'], rule: 'Uptown. Everything here is tall, and everything is watched.' },
  { kind: 'slips', scale: .55, high: 62, rail: 46, cages: 6, boss: false, ship: true, foes: [0, 0, 1, 0, 0, 2], tint: [.94, 1.04, 1.02], sky: [[.16, .46, .54], [1, .72, .42], [.08, .27, .42], [.86, .42, .38], [.02, .11, .22]], hues: [[.12, .42, .50], [.80, .42, .32], [.16, .30, .50], [.82, .60, .34], [.52, .26, .34]],
    a: ['Cable', 'Salt', 'Ferry', 'Tin', 'Gull'], b: ['Slips', 'Wharf', 'Landing', 'Docks', 'Reach'], rule: 'Low roofs, fast cables. Drop onto one and stay off the ground.' },
  { kind: 'garden', scale: 1, high: 60, cages: 6, boss: false, ship: false, foes: [2, 0, 2, 0, 2, 2], tint: [.96, 1.05, .94], sky: [[.24, .46, .44], [1, .84, .46], [.09, .27, .32], [.60, .54, .36], [.03, .09, .16]], hues: [[.18, .46, .40], [.36, .54, .34], [.14, .32, .42], [.74, .52, .40], [.50, .30, .46]],
    a: ['Moss', 'Orchard', 'Willow', 'Lark', 'Fern'], b: ['Gardens', 'Heights', 'Commons', 'Green', 'Rise'], rule: 'Warm air climbs off the parks. Glide into the rings and it lifts you.' },
  { kind: 'stacks', scale: .7, high: 70, cages: 6, boss: true, ship: false, foes: [0, 1, 0, 1, 0, 2], tint: [1.06, .98, .86], sky: [[.44, .30, .18], [1, .80, .24], [.23, .14, .23], [.74, .38, .18], [.08, .05, .13]], hues: [[.46, .26, .26], [.32, .24, .40], [.62, .38, .22], [.26, .28, .42], [.54, .20, .26]],
    a: ['Cinder', 'Brick', 'Kiln', 'Furnace', 'Soot'], b: ['Stacks', 'Yard', 'Works', 'Row', 'Foundry'], rule: 'The chimneys still blow. Land on one and it throws you.' },
  { kind: 'blackout', scale: 1.05, high: 84, cages: 9, boss: false, ship: false, foes: [1, 0, 0, 2, 0, 1, 0, 2, 1], tint: [.80, .93, 1.16], sky: [[.18, .25, .54], [.62, .76, 1], [.09, .12, .34], [.28, .38, .72], [.02, .03, .12]], hues: [[.17, .22, .46], [.26, .22, .46], [.12, .28, .42], [.34, .24, .44], [.22, .26, .38]],
    a: ['Quiet', 'Hollow', 'Blind', 'Cold', 'Lost'], b: ['Quarter', 'Mile', 'Ward', 'Hill', 'End'], rule: 'They took all of it here. Save the few lit walls for when you need to fly.' }];
const STREETS = ['Tallow Row', 'Candle Street', 'Harrow Lane', 'Wick Street', 'Copper Lane', 'Matchmaker Row', 'Pearl Street', 'Ember Lane', 'Violet Street', 'Tinder Row', 'Saint Elmo Street', 'Halfmoon Lane', 'Bellows Street', 'Glasshouse Row', 'Lamplit Lane', 'Eleventh Street', 'Nightjar Lane', 'Beacon Row', 'Sundown Street', 'Little Comet Lane'];
const THANKS = ['Mr. Adeyemi sent up soup. It was too hot. He ate it anyway.', 'A girl called Ines asked if the cape was heavy.', 'Somebody put a record on. Nobody told them to turn it down.', 'Old Teodor shook his hand and would not let go of it.', 'The baker on the corner lit her ovens at midnight.', 'Two brothers argued over whose window came on first.', 'Nurse Halloran went back to work with both hands free.', 'A man on the fourth floor finally found his glasses.', 'Someone had painted his crescent on a bedsheet.', 'Mrs. Lindqvist said her late husband would have liked him.'];
const keyOf = (x, z) => `${x},${z}`;
export function placeAt(x, z) {
  const home = !x && !z, i = ((x + 2 * z) % 5 + 5) % 5, K = KINDS[i], far = Math.max(Math.abs(x), Math.abs(z)), name = home ? 'Ninth Ward' : `${from(K.a, x, z, 1)} ${from(K.b, x, z, 2)}`;
  return { ...K, x, z, home, key: keyOf(x, z), name, street: home ? 'Ninth Street' : STREETS[i * 4 + hash(x, z, 3) % 4], thanks: home ? 'Mrs. Okafor from 4B says he is too thin.' : THANKS[i * 2 + hash(x, z, 4) % 2], seed: home ? 7 : hash(x, z, 5) % 2147483645 + 1, boss: K.boss || far > 2, ship: K.ship || far > 3, more: Math.min(2, far >> 1), hash: k => hash(x, z, k) };
}
