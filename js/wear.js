// Things to wear that come from building and from mastering subjects. They look good and change nothing else.

const GIFTS = {
  // building: [slot, what you get]
  flag: ['extra', 'bow'],
  flowers: ['glow', 'petals'],
  pond: ['glow', 'bubbles'],
  tent: ['extra', 'scarf'],
  campfire: ['glow', 'sparks'],
  garden: ['extra', 'flower'],
  swing: ['extra', 'big'],
  slide: ['extra', 'jumpy'],
  treehouse: ['glow', 'leaves'],
  boat: ['extra', 'sailor'],
  castle: ['glow', 'golden'],
  bookshelf: ['glow', 'letters'],
  'book nook': ['extra', 'glasses'],
  bridge: ['glow', 'numbers'],
  'clock tower': ['extra', 'crown'],
  lab: ['glow', 'snow'],
  telescope: ['glow', 'moons'],
  rocket: ['glow', 'stars'],
  globe: ['extra', 'backpack'],
  balloon: ['extra', 'wings'],
  kitchen: ['extra', 'chef hat'],
  lighthouse: ['glow', 'rays'],
  waterfall: ['glow', 'drops'],
  'flying ship': ['extra', 'pilot hat'],
};
const giftOf = i => {
  const [slot, name] = GIFTS[HOME[i][0]];
  return { slot, name, n: PARTS[slot].indexOf(name) };
};
const hasGift = (slot, n) => HOME.some((_, i) => has(home, i) && giftOf(i).slot === slot && giftOf(i).n === n);

// ---------- titles ----------
// Each title is a cape. Reading level 8 is the first one; the others need the top level passed on two different days,
// because remembering it later is what shows it has been learned.
const TITLES = [
  null,
  ['🌟 Star Reader', '#f7d038'],
  ['📖 Reading Master', '#e8483f'],
  ['🔢 Math Master', '#4a90e2'],
  ['🔬 Science Master', '#46b080'],
  ['🌍 World Master', '#a070e8'],
  ['👑 Grand Master', '#ffc93c'],
  ['🔥 Streak Hero', '#ff7a2f'],
];
const STREAK_CAPE = TITLES.length - 1;
const MASTERS = ['read', 'math', 'science', 'world'],
  MASTER_LEVELS = 8; // a subject needs this many levels before it has a master
const hasCape = i => owned.includes('cape:' + i);
function giveCape(i) {
  if (hasCape(i)) return false;
  owned.push('cape:' + i);
  return true;
}
function wearCape(i) {
  if (!giveCape(i)) return;
  me = { ...me, look: { ...me.look, cape: i }, loot: owned.length };
  tellNews(`🎉 You are a ${TITLES[i][0]}! You got a cape!`);
  const at = actors.me;
  if (at) burst(at.x, at.y - 10, 80, PARTY, 120);
  beep(523, 659, 784, 1047, 1319);
}
// After each answer. Returns true when the last ten were a pass at the top level.
function checkTitles(sub) {
  if (unlocked.read > 8) wearCape(1);
  const top = SUBJECTS[sub].levels.length,
    last = hist[sub] || [];
  if (!MASTERS.includes(sub) || top < MASTER_LEVELS || levels[sub] < top || last.length < 10 || last.slice(-10).filter(Boolean).length < 8)
    return;
  hist[sub] = [];
  if (!passed[sub]) {
    passed[sub] = today();
    toast(`⭐ You passed the top level! Pass it again another day to be a ${TITLES[MASTERS.indexOf(sub) + 2][0]}!`);
  } else if (passed[sub] < today()) wearCape(MASTERS.indexOf(sub) + 2);
  if ([2, 3, 4, 5].every(hasCape)) wearCape(6);
}

// ---------- drawing ----------
const BITS = {
  // small shapes that float around a character
  petals: ['#ff9ac4', ['.##.', '####', '.##.']],
  bubbles: ['#bfeaff', ['.##.', '####', '####', '.##.']],
  sparks: ['#ff8a2f', ['.#.', '###', '.#.']],
  leaves: ['#5dbb4a', ['..##', '.###', '##..']],
  letters: ['#fff6da', ['.###.', '#...#', '#####', '#...#', '#...#']],
  numbers: ['#8fd0f5', ['###', '..#', '###', '#..', '###']],
  snow: ['#ffffff', ['#.#', '.#.', '#.#']],
  moons: ['#ffe9a8', ['.##', '##.', '##.', '.##']],
  stars: ['#ffe14d', ['..#..', '#####', '.###.', '.#.#.']],
  golden: ['#ffc93c', ['..#..', '.###.', '#####', '.###.', '..#..']],
  drops: ['#6fc4ff', ['.#.', '###', '###', '.#.']],
  rays: ['#fff3a8', ['#...#', '.###.', '.###.', '#...#']],
};
const bit = name =>
  sprite('bit' + name, BITS[name][1][0].length + 2, BITS[name][1].length + 2, r =>
    BITS[name][1].forEach((row, y) => [...row].forEach((c, x) => c === '#' && r(x + 1, y + 1, 1, 1, BITS[name][0]))),
  );
// front: half of the ring floats behind the character, and half in front.
function drawGlow(draw, look, x, y, t, front) {
  const name = PARTS.glow[look.glow];
  if (!BITS[name]) return;
  const n = name === 'golden' ? 8 : 5;
  for (let i = 0; i < n; i++) {
    const a = (calm ? 0 : t * 1.3) + (i / n) * Math.PI * 2;
    if (Math.sin(a) > 0 === front) draw(bit(name), x + Math.cos(a) * 14, y - 6 + Math.sin(a) * 4 - ((i * 7) % 15));
  }
}
const cape = i =>
  sprite('cape' + i, 30, 17, r => {
    const c = TITLES[i][1];
    for (let y = 0; y < 14; y++) {
      const half = Math.min(13, 6 + y);
      r(15 - half, 1 + y, half * 2, 1, y > 11 ? shade(c, -0.3) : c);
      r(17 - half, 1 + y, 2, 1, shade(c, 0.3)); // a light fold on each side
      r(13 + half - 2, 1 + y, 2, 1, shade(c, -0.15));
    }
    if (i === 6) r(2, 12, 26, 2, '#fff');
  });
function drawCape(draw, look, x, y) {
  if (look.cape) draw(cape(look.cape), x, y - 1);
}
const EXTRAS = {
  bow: r => (r(5, 1, 3, 4, '#ff6fae'), r(10, 1, 3, 4, '#ff6fae'), r(8, 2, 2, 2, '#c93b7c')),
  flower: r => (r(8, 1, 2, 5, '#ff8a5c'), r(6, 3, 6, 1, '#ff8a5c'), r(8, 3, 2, 1, '#ffe14d')),
  sailor: r => (r(4, 4, 10, 2, '#fff'), r(6, 1, 6, 3, '#fff'), r(4, 5, 10, 1, '#4a90e2')),
  'chef hat': r => (r(5, 0, 8, 4, '#fff'), r(4, 1, 10, 2, '#fff'), r(6, 4, 6, 2, '#d5dbe8')),
  'pilot hat': r => (r(5, 1, 8, 4, '#8a5a34'), r(4, 4, 10, 2, '#6b3c18'), r(6, 4, 2, 1, '#a9dcf5'), r(10, 4, 2, 1, '#a9dcf5')),
  crown: r => (r(5, 3, 8, 3, '#ffc93c'), r(5, 1, 2, 2, '#ffc93c'), r(8, 1, 2, 2, '#ffc93c'), r(11, 1, 2, 2, '#ffc93c')),
};
// Where each pet's head starts, so hats sit on it.
const headOf = i => {
  const c = pet(i);
  headOf[i] ??= [...Array(c.height).keys()].find(y => c.getContext('2d').getImageData(6, y, 4, 1).data[3] > 0) ?? 3;
  return headOf[i];
};
function drawPet(draw, look, x, y, t, flip = false) {
  const extra = PARTS.extra[look.extra],
    img = pet(look.pet);
  if (extra === 'jumpy' && !calm) y -= Math.abs(Math.sin(t * 5)) * 7;
  if (extra === 'wings') {
    y -= calm ? 4 : 5 + Math.sin(t * 3) * 2;
    const up = !calm && Math.sin(t * 14) > 0;
    draw(
      sprite('wings' + up, 28, 14, r => {
        for (const s of [0, 1])
          for (let k = 0; k < 4; k++) r(s ? 18 + k * 2 : 8 - k * 2, up ? 7 - k * 2 : 4 + k, 3, 6 - k, k > 2 ? '#d5e8ff' : '#fff');
      }),
      x,
      y - 1,
    );
  }
  if (extra === 'backpack')
    draw(
      sprite('pack', 10, 10, r => (r(1, 1, 8, 8, '#46b080'), r(2, 5, 6, 3, '#2f8a5f'))),
      x + (flip ? 6 : -6),
      y - 3,
    );
  const k = extra === 'big' ? 1.5 : 1;
  draw(k > 1 ? grown(look.pet) : img, x, y, flip);
  if (extra === 'twin') drawTwin(draw, look, x, y);
  if (extra === 'scarf')
    draw(
      sprite('scarf', 12, 7, r => (r(1, 1, 10, 2, CLOTH), r(8, 3, 2, 3, CLOTH))),
      x,
      y - 1,
    );
  if (extra === 'glasses')
    draw(
      sprite('specs', 12, 6, r => (r(1, 1, 4, 4, '#d5f1ff'), r(7, 1, 4, 4, '#d5f1ff'), r(5, 2, 2, 1, INK))),
      x,
      y - 6,
    );
  if (EXTRAS[extra]) draw(sprite('extra' + extra, 18, 7, EXTRAS[extra]), x, y - 16 + headOf(look.pet) + 2);
}
// A twin wears the hat and the shirt color of its owner.
function drawTwin(draw, look, x, y) {
  const top = PARTS.top[look.top] || PARTS.top[0],
    hat = PARTS.hat[look.hat] || 'none',
    key = 'twin-' + hat;
  draw(
    sprite('vest' + top, 10, 5, r => (r(1, 1, 8, 3, top), r(1, 3, 8, 1, shade(top, -0.25)), r(4, 1, 2, 2, shade(top, 0.5)))),
    x,
    y,
  );
  if (!cache.has(key)) {
    const big = sprite('hat-' + hat, 20, 14, HATS[hat]),
      c = Object.assign(document.createElement('canvas'), { width: 14, height: 10 }),
      g = c.getContext('2d');
    g.imageSmoothingEnabled = false;
    g.drawImage(big, 0, 0, 14, 10);
    cache.set(key, c);
  }
  draw(cache.get(key), x, y - 9 + headOf(look.pet));
}
const grown = i => {
  const key = 'grown' + i;
  if (cache.has(key)) return cache.get(key);
  const c = Object.assign(document.createElement('canvas'), { width: 24, height: 24 }),
    g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.drawImage(pet(i), 0, 0, 24, 24);
  cache.set(key, c);
  return c;
};
