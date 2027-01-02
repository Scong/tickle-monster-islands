// All pixel art, drawn in code. Every sprite is a small canvas with an automatic dark outline.
const INK = '#2b2140';
function shade(hex, f) {
  // f < 0 darker, f > 0 lighter
  const n = parseInt(hex.slice(1), 16);
  return (
    '#' +
    [n >> 16, (n >> 8) & 255, n & 255]
      .map(v =>
        Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f)
          .toString(16)
          .padStart(2, '0'),
      )
      .join('')
  );
}
const cache = new Map();
function sprite(key, w, h, draw) {
  if (cache.has(key)) return cache.get(key);
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d', { willReadFrequently: true });
  const r = (x, y, w, h, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  const disc = (cx, cy, rad, col) => {
    for (let y = Math.floor(cy - rad); y <= cy + rad; y++)
      for (let x = Math.floor(cx - rad); x <= cx + rad; x++) if ((x - cx) ** 2 + (y - cy) ** 2 <= rad * rad + rad * 0.3) r(x, y, 1, 1, col);
  };
  draw(r, disc);
  const { data } = g.getImageData(0, 0, w, h),
    solid = (x, y) => x >= 0 && y >= 0 && x < w && y < h && data[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (!solid(x, y) && (solid(x - 1, y) || solid(x + 1, y) || solid(x, y - 1) || solid(x, y + 1))) r(x, y, 1, 1, INK);
  cache.set(key, c);
  return c;
}
// What things are made of, by color: how much lighter or darker each dot is. Bricks, wood, cloth, leaves and glass.
const MATTER = [
  [
    '#b3abc2 #a59db5 #c6bfd3 #8d8598 #b3abc2 #d9a566 #e9bd84',
    (x, y) => (y % 5 === 4 || (x + (Math.floor(y / 5) % 2) * 4) % 8 === 0 ? -0.13 : (x * 7 + y * 13) % 17 === 0 ? 0.14 : 0),
  ],
  ['#8a5a34 #c98f55 #5d3a22 #7a4a28', (x, y) => (y % 4 === 3 ? -0.14 : (x * 5 + y * 3) % 13 === 0 ? 0.12 : 0)],
  ['#e8483f #a82c28 #f59a23 #ffd98a #fff6da', (x, y) => (y % 4 === 3 && (x + (Math.floor(y / 4) % 2) * 2) % 4 ? -0.12 : 0)],
  ['#4d9e3f #46b080', (x, y) => ((x * 3 + y * 5) % 7 === 0 ? 0.2 : (x * 5 + y * 2) % 9 === 0 ? -0.16 : 0)],
  ['#d5f6ff #a9dcf5 #4a90e2 #4aa3df #f3f0ff', (x, y) => ((x + y) % 14 < 2 ? 0.3 : 0)],
];
// A picture with texture, lit from the top left. Small pictures stay plain.
function textured(key, w, h, draw) {
  const old = cache.get(key);
  if (old) return old;
  const c = sprite(key, w, h, draw),
    g = c.getContext('2d'),
    img = g.getImageData(0, 0, w, h),
    from = Uint32Array.from(img.data.slice()),
    hex = at => '#' + [0, 1, 2].map(k => from[at + k].toString(16).padStart(2, '0')).join(''),
    edge = (x, y) => x < 0 || y < 0 || x >= w || y >= h || hex((y * w + x) * 4) === INK;
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const at = (y * w + x) * 4;
      if (!from[at + 3] || edge(x, y)) continue;
      const by =
        (MATTER.find(([cols]) => cols.includes(hex(at)))?.[1](x, y) || 0) +
        (edge(x, y - 1) || edge(x - 1, y) ? 0.16 : edge(x + 1, y) || edge(x, y + 1) ? -0.16 : 0);
      for (let k = 0; k < 3; k++)
        img.data[at + k] = Math.round(by < 0 ? from[at + k] * (1 + by) : from[at + k] + (255 - from[at + k]) * by);
    }
  g.putImageData(img, 0, 0);
  return c;
}

// ---------- characters ----------
const PARTS = {
  kind: ['kid', 'cat', 'bunny', 'frog', 'bear', 'dino', 'robot'],
  skin: [
    '#ffd9b8',
    '#eeb98a',
    '#c98a5a',
    '#94603a',
    '#5f3b26',
    '#ffb347',
    '#8fd16a',
    '#7cc4f0',
    '#f59ac0',
    '#b89af0',
    '#f2f2f2',
    '#8d97a8',
  ],
  hair: ['short', 'long', 'curly', 'buns', 'spiky', 'ponytail'],
  hairColor: ['#2e2230', '#5d3a22', '#a8622c', '#e9b949', '#d9512c', '#f07ab8', '#4a90e2', '#46b080'],
  top: ['#e8483f', '#f59a23', '#f7d038', '#4caf50', '#2f9fd8', '#5a55c9', '#e46db0', '#3b3f58'],
  hat: ['none', 'cap', 'bow', 'party', 'crown', 'wizard', 'pirate', 'viking', 'headphones', 'chef', 'detective'],
  pet: ['none', 'chick', 'slime', 'ghost', 'kitten', 'dragon', 'bee', 'penguin', 'unicorn'],
  hand: ['none', 'axe', 'magnet', 'feather', 'light', 'book', 'golden axe'],
  // from building at home, and from mastering subjects: see wear.js
  glow: ['none', 'petals', 'bubbles', 'sparks', 'leaves', 'letters', 'numbers', 'snow', 'moons', 'stars', 'golden', 'drops', 'rays'],
  extra: [
    'none',
    'bow',
    'scarf',
    'flower',
    'big',
    'jumpy',
    'sailor',
    'crown',
    'glasses',
    'backpack',
    'wings',
    'chef hat',
    'pilot hat',
    'twin',
  ],
  cape: ['none', 'star reader', 'reading', 'math', 'science', 'world', 'grand master', 'streak'],
};
const FREE_HATS = 4; // the first four hats are free, the rest are treasure
const HATS = {
  none() {},
  cap(r) {
    r(4, 4, 12, 3, '#e8483f');
    r(5, 3, 10, 1, '#ff7468');
    r(12, 6, 6, 1, '#a82c28');
  },
  bow(r) {
    r(10, 3, 3, 4, '#ff6fae');
    r(15, 3, 3, 4, '#ff6fae');
    r(13, 4, 2, 2, '#c93b7c');
  },
  party(r) {
    for (let i = 0; i < 6; i++) r(9 - (i >> 1), 1 + i, 2 + 2 * (i >> 1), 1, i % 2 ? '#ffd447' : '#3fa7f0');
    r(9, 0, 2, 1, '#ff6fae');
  },
  crown(r) {
    r(5, 4, 10, 3, '#ffc93c');
    r(5, 2, 2, 2, '#ffc93c');
    r(9, 1, 2, 3, '#ffe27a');
    r(13, 2, 2, 2, '#ffc93c');
    r(9, 4, 2, 2, '#e8483f');
  },
  wizard(r) {
    for (let i = 0; i < 5; i++) r(9 - i, 1 + i, 3 + 2 * i, 1, '#5a45c0');
    r(2, 6, 16, 1, '#7d68e8');
    r(9, 3, 1, 1, '#ffe27a');
    r(12, 5, 1, 1, '#ffe27a');
  },
  pirate(r) {
    r(2, 5, 16, 2, '#33304a');
    r(4, 3, 12, 2, '#33304a');
    r(7, 2, 6, 1, '#33304a');
    r(9, 3, 2, 2, '#fff');
    r(4, 6, 12, 1, '#ffc93c');
  },
  viking(r) {
    r(4, 4, 12, 3, '#a9b2c3');
    r(6, 3, 8, 1, '#d3dae6');
    r(2, 2, 2, 4, '#fff3d6');
    r(16, 2, 2, 4, '#fff3d6');
    r(9, 3, 2, 4, '#ffc93c');
  },
  headphones(r) {
    r(4, 4, 12, 1, '#3b3f58');
    r(2, 8, 3, 5, '#ff5d73');
    r(15, 8, 3, 5, '#ff5d73');
    r(3, 5, 1, 3, '#3b3f58');
    r(16, 5, 1, 3, '#3b3f58');
  },
  chef(r) {
    r(5, 4, 10, 3, '#f4f4fa');
    r(3, 1, 14, 3, '#fff');
    r(5, 6, 10, 1, '#cfd3e2');
  },
  detective(r) {
    r(5, 2, 10, 4, '#b07a3f');
    r(7, 1, 6, 1, '#c99555');
    r(2, 6, 16, 1, '#8a5a2b');
    for (const x of [6, 9, 12]) r(x, 2, 1, 4, '#8a5a2b');
    r(5, 4, 10, 1, '#d9b27a');
  },
};
const HAIR = {
  short(r, d, c) {
    r(4, 5, 12, 3, c);
    r(5, 4, 10, 1, shade(c, 0.2));
    r(4, 8, 1, 2, c);
    r(15, 8, 1, 2, c);
    r(5, 8, 3, 1, c);
  },
  long(r, d, c) {
    HAIR.short(r, d, c);
    r(3, 6, 2, 12, c);
    r(15, 6, 2, 12, c);
  },
  curly(r, d, c) {
    for (const x of [4, 7, 10, 13, 15]) d(x, 5, 2, c);
    d(3, 9, 1.5, c);
    d(16, 9, 1.5, c);
    r(7, 4, 1, 1, shade(c, 0.35));
    r(12, 4, 1, 1, shade(c, 0.35));
  },
  buns(r, d, c) {
    d(4, 4, 2.4, c);
    d(15, 4, 2.4, c);
    HAIR.short(r, d, c);
  },
  spiky(r, d, c) {
    for (const x of [4, 7, 10, 13]) {
      r(x, 3, 2, 2, c);
      r(x + 1, 2, 1, 1, c);
    }
    HAIR.short(r, d, c);
  },
  ponytail(r, d, c) {
    r(16, 6, 2, 3, c);
    r(17, 8, 2, 6, c);
    HAIR.short(r, d, c);
  },
};
function hero(look, frame = 0) {
  const L = Object.fromEntries(Object.entries(PARTS).map(([k, v]) => [k, v[look[k]] ?? v[0]]));
  return sprite(['hero', L.kind, L.skin, L.hair, L.hairColor, L.top, L.hat, frame].join(), 20, 26, (r, d) => {
    const s = L.skin,
      dark = shade(s, -0.18),
      light = shade(s, 0.45),
      t = L.top;
    if (L.kind === 'cat') {
      r(14, 19, 4, 2, s);
      r(17, 17, 1, 3, s);
    }
    if (L.kind === 'dino') {
      r(13, 19, 5, 4, s); // a fat tail with spikes
      r(16, 17, 3, 4, s);
      r(18, 15, 1, 3, s);
      r(13, 22, 4, 1, dark);
      r(15, 17, 1, 2, '#ff8a5c');
      r(17, 15, 1, 2, '#ff8a5c');
    }
    r(7, 21, 2, frame === 1 ? 2 : 3, shade(t, -0.45));
    r(11, 21, 2, frame === 2 ? 2 : 3, shade(t, -0.45));
    r(6, 15, 8, 7, t);
    r(6, 20, 8, 2, shade(t, -0.2));
    r(9, 17, 2, 2, shade(t, 0.55));
    r(4, 16 - (frame === 1), 2, 4, t);
    r(14, 16 - (frame === 2), 2, 4, t);
    r(4, 19 - (frame === 1), 2, 1, s);
    r(14, 19 - (frame === 2), 2, 1, s);
    ({
      kid() {},
      robot() {
        r(9, 2, 2, 4, '#8d97a8');
        d(9.5, 1.5, 1, '#ff5d73');
        r(2, 9, 2, 4, dark);
        r(16, 9, 2, 4, dark);
      },
      cat() {
        for (const x of [4, 13]) {
          r(x, 4, 3, 3, s);
          r(x + 1, 3, 1, 1, s);
          r(x + 1, 5, 1, 2, '#f7a0b4');
        }
      },
      bunny() {
        for (const x of [5, 12]) {
          r(x, 1, 3, 6, s);
          r(x + 1, 2, 1, 4, '#f7a0b4');
        }
      },
      frog() {
        d(5.5, 5, 2.4, s);
        d(13.5, 5, 2.4, s);
      },
      bear() {
        for (const x of [4, 15]) {
          d(x, 5, 2, s);
          r(x, 5, 1, 1, '#f7a0b4');
        }
      },
      dino() {
        r(9, 2, 2, 4, '#ff8a5c');
        r(5, 4, 2, 2, '#ff8a5c');
        r(13, 4, 2, 2, '#ff8a5c');
        for (const y of [7, 10, 13]) r(3, y, 1, 2, '#ff8a5c');
      },
    })[L.kind]();
    r(4, 7, 12, 8, s);
    r(5, 6, 10, 10, s);
    r(5, 15, 10, 1, dark);
    r(6, 6, 6, 1, shade(s, 0.25));
    if (L.kind === 'robot') {
      r(5, 9, 10, 4, '#29324a');
      r(6, 10, 2, 2, '#6ff0e6');
      r(12, 10, 2, 2, '#6ff0e6');
      r(8, 14, 4, 1, '#29324a');
    } else if (L.kind === 'frog') {
      r(6, 12, 8, 1, INK);
      r(5, 11, 1, 1, INK);
      r(14, 11, 1, 1, INK);
    } else if (L.kind === 'dino') {
      for (const x of [6, 12]) {
        r(x, 8, 2, 3, INK);
        r(x, 8, 1, 1, '#fff');
      }
      r(5, 11, 10, 5, light); // a big snout
      r(7, 11, 1, 1, dark);
      r(12, 11, 1, 1, dark);
      r(5, 13, 10, 1, INK);
      for (const x of [6, 9, 12]) r(x, 13, 2, 1, '#fff');
      for (const x of [6, 9, 13]) r(x, 14, 1, 1, '#fff');
    } else {
      for (const x of [6, 12]) {
        r(x, 10, 2, 3, INK);
        r(x, 10, 1, 1, '#fff');
      }
      if (L.kind === 'kid') r(9, 13, 2, 1, '#b04a4a');
      else {
        r(8, 12, 4, 3, light);
        r(9, 12, 2, 1, INK);
      }
      if (L.kind === 'bunny') r(9, 14, 2, 1, '#fff');
    }
    if (L.kind !== 'robot' && L.kind !== 'dino') {
      r(4, 13, 2, 1, '#ff9d9d');
      r(14, 13, 2, 1, '#ff9d9d');
    }
    if (L.kind === 'kid') HAIR[L.hair](r, d, L.hairColor);
    HATS[L.hat](r);
    if (L.kind === 'frog')
      for (const x of [5, 13]) {
        r(x - 1, 4, 4, 4, s);
        r(x, 4, 2, 3, INK);
        r(x, 4, 1, 1, '#fff');
      } // eyes sit on top, so hats must not hide them
  });
}
const pet = i =>
  sprite('pet' + i, 16, 16, (r, d) => {
    const eyes = (y = 7) => {
      r(5, y, 1, 2, INK);
      r(10, y, 1, 2, INK);
    };
    ({
      chick() {
        d(7.5, 9, 4, '#ffd84d');
        eyes();
        r(7, 9, 2, 1, '#f58a1f');
        r(7, 3, 1, 2, '#ffd84d');
        r(6, 13, 1, 2, '#f58a1f');
        r(9, 13, 1, 2, '#f58a1f');
      },
      slime() {
        d(7.5, 9, 4, '#62d26f');
        r(3, 11, 10, 3, '#62d26f');
        r(5, 6, 2, 1, '#c5f7c4');
        eyes(8);
        r(7, 10, 2, 1, INK);
      },
      ghost() {
        d(7.5, 7, 4, '#f3f0ff');
        r(4, 8, 8, 5, '#f3f0ff');
        r(4, 13, 2, 1, '#f3f0ff');
        r(8, 13, 2, 1, '#f3f0ff');
        eyes(6);
        r(7, 9, 2, 2, INK);
      },
      kitten() {
        r(3, 3, 3, 3, '#f59a4a');
        r(10, 3, 3, 3, '#f59a4a');
        d(7.5, 9, 4, '#f59a4a');
        eyes();
        r(7, 10, 2, 1, '#fff');
        r(7, 4, 1, 2, '#c46a24');
        r(9, 4, 1, 2, '#c46a24');
      },
      dragon() {
        r(1, 6, 3, 4, '#ffb347');
        r(12, 6, 3, 4, '#ffb347');
        r(5, 2, 1, 3, '#ffe9b0');
        r(10, 2, 1, 3, '#ffe9b0');
        d(7.5, 9, 4, '#a267e0');
        eyes();
        r(6, 11, 4, 2, '#e6c8ff');
      },
      bee() {
        d(5, 4, 2, '#d5f1ff');
        d(10, 4, 2, '#d5f1ff');
        d(7.5, 9, 4, '#ffcf33');
        r(4, 11, 8, 1, INK);
        r(5, 6, 6, 1, INK);
        eyes(8);
      },
      penguin() {
        d(7.5, 8, 4, '#38415e');
        r(5, 7, 6, 6, '#fff');
        eyes();
        r(7, 9, 2, 1, '#f58a1f');
        r(5, 13, 2, 1, '#f58a1f');
        r(9, 13, 2, 1, '#f58a1f');
      },
      unicorn() {
        r(7, 1, 2, 4, '#ffd447');
        r(3, 4, 2, 3, '#fff');
        r(11, 4, 2, 3, '#fff');
        d(7.5, 9, 4, '#fff');
        eyes();
        r(3, 7, 2, 5, '#ff8ac4');
        r(6, 11, 4, 1, '#ffc4d8');
      },
    })[PARTS.pet[i]]?.();
  });

// ---------- islands ----------
const THEMES = [
  {
    name: 'Pip Wood',
    water: '#3f9fb0',
    sand: '#ecd7a2',
    a: '#93c25b',
    b: '#80b04f',
    dot: ['#5f9440', '#ffe28a', '#f9a9ba'],
    detail: 'tuft',
    air: { colors: ['#f0b04a', '#e07b3c', '#c9d36a'], rise: 9 },
    blocks: [
      ['oak', 'amber', 'russet'],
      ['pine', 'toadstool', 'cottage'],
      ['rock', 'stump'],
    ],
    gem: '#ff4d6d',
    boss: 'Mud Blob',
    bossColor: '#9a6b45',
  },
  {
    name: 'Sandy Cove',
    water: '#2fa9bd',
    sand: '#fff0c9',
    a: '#f0d592',
    b: '#e6c67c',
    dot: ['#d3ae62', '#fff6da', '#f79b7f'],
    detail: 'ripple',
    air: { colors: ['#fff3cf', '#ffffff'], rise: 2, drift: 14 },
    blocks: [['palm'], ['cactus', 'palm'], ['rock', 'log']],
    gem: '#29c5f6',
    boss: 'Sand Grump',
    bossColor: '#e39a3b',
  },
  {
    name: 'Snowy Pines',
    water: '#5585c4',
    sand: '#c4dcf0',
    a: '#eef6fc',
    b: '#e3eff9',
    dot: ['#c6dcef', '#ffffff', '#b8d2ea'],
    detail: 'glint',
    air: { colors: ['#ffffff', '#dcebf8'], rise: 12, drift: 4 },
    blocks: [
      ['snowpine', 'snowpine', 'snowcottage'],
      ['snowpine', 'snowman'],
      ['ice', 'snowrock'],
    ],
    gem: '#8a6cff',
    boss: 'Frost Chomp',
    bossColor: '#6fb7e8',
  },
  {
    name: 'Candy Hill',
    water: '#a97fd6',
    sand: '#fff2dc',
    a: '#ffcfdf',
    b: '#fbbcd1',
    dot: ['#ee93b6', '#ffffff', '#9be0d0'],
    detail: 'tuft',
    air: { colors: ['#ffffff', '#ff9cc2', '#ffe07a'], rise: 8 },
    blocks: [['lolly'], ['gumdrop', 'cake'], ['candytree']],
    gem: '#34d1a5',
    boss: 'Gum Gus',
    bossColor: '#f0649c',
  },
  {
    name: 'Lava Hill',
    water: '#ef6a35',
    sand: '#8a6a62',
    a: '#a89287',
    b: '#9f887d',
    dot: ['#85695f', '#ffb347', '#c7b2a6'],
    detail: 'crack',
    air: { colors: ['#ffb347', '#ff7a3d'], rise: -14, drift: 3, glow: true },
    blocks: [['volcano'], ['rock', 'embers'], ['deadtree']],
    gem: '#ffd23f',
    boss: 'Lava Lump',
    bossColor: '#d9432f',
  },
  {
    name: 'Moon Hollow',
    water: '#2a2352',
    sand: '#8a84b8',
    a: '#c3bfe0',
    b: '#bab5da',
    dot: ['#a19bc8', '#e2dff5', '#fff3a8'],
    detail: 'crater',
    air: { colors: ['#fff3a8', '#ffffff', '#c9b8ff'], rise: -3, drift: 2, glow: true },
    blocks: [['crystal'], ['moonstool', 'glowstools'], ['rock']],
    gem: '#ff7ae0',
    boss: 'Moon Munch',
    bossColor: '#6a58c9',
  },
];
const ball = (d, x, y, rad, c) => {
  d(x, y, rad, shade(c, -0.22));
  d(x - 0.5, y - 1, rad - 1, c);
  d(x - rad * 0.35, y - rad * 0.4, rad * 0.35, shade(c, 0.35));
};
// A round top, lit from the left, as for a toadstool. y is the top, and it is ry rows high.
const dome = (r, cx, y, rx, ry, c) => {
  for (let i = 0; i < ry; i++) {
    const half = rx * Math.sqrt(1 - (1 - (i + 1) / ry) ** 2),
      left = Math.round(cx - half),
      wide = Math.round(half * 2);
    r(left, y + i, wide, 1, i > ry * 0.78 ? shade(c, -0.24) : c);
    r(left + 1, y + i, Math.max(0, Math.round(half * 0.5) - 1), i > ry * 0.6 ? 0 : 1, shade(c, 0.2));
    r(left + Math.round(wide * 0.82), y + i, Math.round(wide * 0.18), 1, shade(c, -0.18));
  }
};
const cone = (r, c, snow) => {
  for (let k = 0; k < 4; k++)
    for (let i = 0; i < 7; i++) {
      const wide = 2 + 2 * i + k * 2,
        left = 11 - (wide >> 1),
        y = -3 + k * 5 + i;
      r(left, y, wide, 1, i > 4 ? shade(c, -0.25) : c);
      r(left, y, Math.max(1, wide >> 2), 1, i > 4 ? c : shade(c, 0.22));
      if (snow && i < 3) r(left, y, wide - (i > 1 ? 3 : 0), 1, '#fff');
    }
};
const trunk = r => {
  r(9, 15, 4, 8, '#8a5a34');
  r(9, 15, 1, 8, '#a8764a');
  r(12, 15, 1, 8, '#6b4226');
  r(8, 22, 6, 1, '#6b4226');
};
// Leaves in clumps, with light on the top left and loose leaves around.
const leafy = (r, d, c) => {
  const clumps = [
    [4.5, 11, 4.6],
    [16.5, 11, 4.6],
    [10.5, 13, 5],
    [6.5, 5, 5],
    [14.5, 4.5, 5],
    [10.5, 1.5, 4.6],
  ];
  for (const [x, y, s] of clumps) d(x, y + 1, s, shade(c, -0.3));
  for (const [x, y, s] of clumps) d(x - 0.4, y - 0.4, s - 0.9, c);
  for (const [x, y, s] of clumps) d(x - 1.4, y - 1.6, s * 0.42, shade(c, 0.2));
  for (let i = 0; i < 16; i++) r(2 + ((i * 7) % 17), -1 + ((i * 5) % 16), 2, 1, shade(c, i % 3 ? -0.16 : 0.34));
};
const stool = (r, d, x, y, rx, ry, tall, c) => {
  r(x - 1.5 - (rx > 6), y + ry, 3 + (rx > 6) * 2, tall, '#f4e6c8');
  r(x + 0.5 + (rx > 6), y + ry, 1, tall, '#d9c6a0');
  dome(r, x, y, rx, ry, c);
  r(x - rx * 0.45, y + ry * 0.35, 2, 2, '#fff6e0');
  r(x + rx * 0.2, y + ry * 0.2, 2, 1, '#fff6e0');
  if (rx > 6) r(x + rx * 0.45, y + ry * 0.55, 2, 2, '#fff6e0');
};
// A home in a toadstool, with a light on.
const cottage = (r, d, c, snow) => {
  r(4, 10, 14, 13, '#f4e6c8');
  r(15, 10, 3, 13, '#d9c6a0');
  r(15, -4, 3, 6, '#9a8f8a');
  dome(r, 10.5, -2, 12, 13, c);
  if (snow) dome(r, 10.5, -3, 9, 6, '#ffffff');
  else
    for (const [x, y, w] of [
      [4, 4, 3],
      [11, 1, 3],
      [16, 6, 3],
      [9, 7, 2],
    ])
      r(x, y, w, w - 1, '#fff6e0');
  r(6, 15, 4, 8, '#7a4a2a');
  r(7, 14, 2, 1, '#7a4a2a');
  r(9, 19, 1, 1, '#ffd447');
  r(12, 14, 4, 4, '#ffd76a');
  r(12, 16, 4, 1, '#a8713d');
  r(14, 14, 1, 4, '#a8713d');
  r(3, 22, 16, 1, snow ? '#ffffff' : '#6f9d45');
};
const boulder = (r, d, c, top) => {
  ball(d, 9.5, 17, 6, c);
  ball(d, 15.5, 19, 3.4, shade(c, -0.08));
  r(7, 18, 4, 1, shade(c, -0.35));
  r(10, 19, 1, 2, shade(c, -0.35));
  r(6, 11, 6, 2, top);
  r(5, 13, 3, 1, top);
  r(14, 15, 3, 1, top);
};
const BLOCKS = {
  oak: (r, d) => (trunk(r), leafy(r, d, '#5a9e48')),
  amber: (r, d) => (trunk(r), leafy(r, d, '#e0a63c')),
  russet: (r, d) => (trunk(r), leafy(r, d, '#cf6a3a')),
  toadstool(r, d) {
    stool(r, d, 9.5, 3, 9, 10, 10, '#d8573f');
    stool(r, d, 18, 13, 4, 4, 6, '#e2a13d');
    r(3, 22, 16, 1, '#6f9d45');
  },
  cottage: (r, d) => cottage(r, d, '#c9503c'),
  snowcottage: (r, d) => cottage(r, d, '#5e7fb5', true),
  stump(r) {
    r(4, 13, 13, 9, '#8a5a34');
    r(3, 20, 15, 3, '#7a4c2a');
    r(4, 11, 13, 4, '#dcb27c');
    r(6, 12, 9, 2, '#b98a55');
    r(8, 12, 5, 1, '#dcb27c');
    r(6, 16, 1, 5, '#6b4226');
    r(12, 15, 1, 6, '#6b4226');
    dome(r, 17, 13, 3.4, 3, '#e2a13d');
    r(16, 16, 2, 3, '#f4e6c8');
  },
  log(r, d) {
    r(3, 14, 15, 7, '#b99a72');
    r(3, 14, 15, 1, '#d8bd94');
    r(3, 19, 15, 2, '#94754f');
    d(17, 17, 3, '#e2caa0');
    d(17, 17, 1.4, '#b99a72');
    r(8, 10, 2, 4, '#b99a72');
  },
  candytree(r, d) {
    r(9, 15, 4, 8, '#fff');
    for (const y of [16, 19, 22]) r(9, y, 4, 1, '#ff6f91');
    leafy(r, d, '#ff9cc8');
    for (const [x, y] of [
      [4, 9],
      [14, 3],
      [16, 12],
      [8, 1],
    ])
      d(x, y, 1.4, '#fff6b8');
  },
  cake(r, d) {
    r(4, 13, 13, 9, '#c98f55');
    for (let x = 5; x < 17; x += 3) r(x, 14, 1, 8, '#a8713d');
    dome(r, 10.5, 4, 8, 10, '#fff1f6');
    r(3, 12, 15, 2, '#f7c4d8');
    d(10.5, 3, 1.8, '#e8483f');
    r(6, 9, 1, 1, '#4aa8f0');
    r(12, 8, 1, 1, '#ffb347');
    r(14, 11, 1, 1, '#5fd070');
  },
  pine(r) {
    r(9, 18, 4, 5, '#8a5a34');
    r(12, 18, 1, 5, '#6b4226');
    cone(r, '#3c8557');
  },
  snowpine(r) {
    r(9, 18, 4, 5, '#7a5a4a');
    cone(r, '#3f8580', true);
  },
  rock: (r, d) => boulder(r, d, '#a3a4ae', '#86a862'),
  snowrock: (r, d) => boulder(r, d, '#8f9ab0', '#ffffff'),
  embers(r, d) {
    boulder(r, d, '#6d5458', '#8a6a68');
    r(6, 16, 5, 1, '#ff8a3c');
    r(10, 17, 1, 3, '#ff8a3c');
    r(14, 19, 3, 1, '#ffc24a');
  },
  ice(r, d) {
    ball(d, 10, 17, 6, '#a5dcf5');
    for (const [x, y, w, h] of [
      [5, 9, 4, 13],
      [9, 4, 5, 18],
      [14, 11, 4, 11],
    ]) {
      r(x, y + 2, w, h - 2, '#a5dcf5');
      r(x + 1, y, w - 2, 2, '#a5dcf5');
      r(x + 1, y + 2, 1, h - 4, '#ffffff');
      r(x + w - 1, y + 3, 1, h - 3, '#7db8dc');
    }
  },
  moonstool(r, d) {
    stool(r, d, 10, 3, 9, 9, 11, '#4bb8a4');
  },
  glowstools(r, d) {
    stool(r, d, 6, 9, 5, 6, 8, '#e08ad8');
    stool(r, d, 15, 5, 5, 6, 12, '#4bb8a4');
    stool(r, d, 11, 14, 3.4, 4, 5, '#ffd76a');
  },
  palm(r, d) {
    for (let i = 0; i < 13; i++) r(9 + (i < 6 ? 1 : 0), 10 + i, 3, 1, i % 3 ? '#b07a45' : '#8d5c30');
    for (const [x, y] of [
      [4, 8],
      [16, 8],
      [6, 5],
      [14, 5],
      [3, 11],
      [18, 11],
    ])
      d(x, y, 2.6, '#3fae5a');
    d(10.5, 7, 3.4, '#57c76d');
    d(9, 11, 1.2, '#7a4a2a');
    d(13, 11, 1.2, '#7a4a2a');
  },
  cactus(r) {
    r(8, 6, 6, 17, '#4aa564');
    r(9, 6, 1, 17, '#7fd08f');
    r(3, 10, 3, 6, '#4aa564');
    r(3, 14, 5, 3, '#4aa564');
    r(16, 8, 3, 6, '#4aa564');
    r(14, 12, 5, 3, '#4aa564');
    r(9, 4, 4, 2, '#ff7fa8');
  },
  snowman(r, d) {
    ball(d, 10.5, 17, 6, '#f4f8ff');
    ball(d, 10.5, 9, 4.5, '#ffffff');
    r(8, 8, 1, 2, INK);
    r(12, 8, 1, 2, INK);
    r(10, 10, 4, 1, '#f58a1f');
    r(7, 12, 8, 2, '#e8483f');
    r(7, 3, 8, 2, '#33304a');
    r(8, 1, 6, 2, '#33304a');
  },
  lolly(r, d) {
    r(10, 13, 2, 10, '#fff');
    d(10.5, 8, 7, '#ff5d8f');
    d(10.5, 8, 5, '#fff');
    d(10.5, 8, 3.4, '#ff5d8f');
    d(10.5, 8, 1.4, '#fff');
  },
  gumdrop(r, d) {
    ball(d, 10.5, 15, 6, '#8f7bf0');
    r(4, 16, 14, 6, '#8f7bf0');
    for (const [x, y] of [
      [7, 13],
      [12, 11],
      [14, 17],
      [9, 18],
      [6, 19],
    ])
      r(x, y, 1, 1, '#fff');
  },
  volcano(r) {
    for (let i = 0; i < 15; i++) r((8 - i * 0.5) | 0, 8 + i, 6 + i, 1, i % 4 === 3 ? '#5d4446' : '#75565a');
    r(8, 8, 6, 2, '#ffb347');
    r(9, 9, 2, 6, '#ff6a2f');
    r(12, 9, 1, 4, '#ff6a2f');
    r(9, 5, 2, 2, '#ff6a2f');
    r(12, 3, 1, 2, '#ffb347');
  },
  deadtree(r) {
    r(9, 8, 4, 15, '#5a4144');
    r(4, 7, 2, 5, '#5a4144');
    r(5, 11, 5, 2, '#5a4144');
    r(15, 4, 2, 7, '#5a4144');
    r(12, 10, 5, 2, '#5a4144');
    r(10, 8, 1, 14, '#7d5d60');
  },
  crystal(r) {
    const c = (x, y, w, h, k) => {
      r(x, y + 2, w, h, k);
      r(x + 1, y, w - 2, 2, k);
      r(x + 1, y + 2, 1, h - 2, shade(k, 0.6));
    };
    c(3, 13, 5, 8, '#5fd6e8');
    c(13, 11, 5, 10, '#f07ae0');
    c(7, 4, 6, 17, '#8f7bf0');
  },
};
// Taller than its square, so the drawings can reach up to 5 above the top and 2 past each side.
const block = name =>
  sprite('block' + name, 26, 30, (r, d) =>
    BLOCKS[name](
      (x, y, w, h, c) => r(Math.round(x) + 2, Math.round(y) + 5, w, h, c),
      (x, y, s, c) => d(x + 2, y + 5, s, c),
    ),
  );
// What stands on a square: k is its kind, and the place decides between the ones that look alike.
const blockAt = (th, k, cell) => block(th.blocks[k][(cell * 7 + (cell >> 3)) % th.blocks[k].length]);
// Things to hold. The bottom middle is where the hand grips.
const held = name =>
  sprite('held' + name, 13, 16, (r, d) => {
    const axe = (handle, head, edge) => {
      r(5, 2, 2, 13, handle);
      r(7, 2, 3, 5, head);
      r(10, 1, 1, 7, edge);
    };
    ({
      axe: () => axe('#a8622c', '#cfd3e2', '#ffffff'),
      'golden axe': () => axe('#5a55c9', '#ffc93c', '#fff3a8'),
      magnet() {
        r(2, 5, 3, 7, '#e8483f');
        r(8, 5, 3, 7, '#e8483f');
        r(3, 11, 7, 3, '#e8483f');
        r(2, 2, 3, 3, '#f2f2f2');
        r(8, 2, 3, 3, '#f2f2f2');
      },
      feather() {
        r(5, 2, 4, 8, '#7cc4f0');
        r(4, 4, 4, 7, '#7cc4f0');
        r(6, 3, 1, 12, '#ffffff');
      },
      light() {
        d(6, 6, 4, '#ffe14d');
        r(4, 4, 2, 2, '#ffffff');
        r(5, 11, 3, 3, '#8d97a8');
      },
      book() {
        r(1, 4, 11, 9, '#5a55c9');
        r(2, 4, 4, 8, '#fff6da');
        r(7, 4, 4, 8, '#fff6da');
        for (const x of [3, 8]) for (const y of [6, 8, 10]) r(x, y, 2, 1, '#8d97a8');
      },
    })[name]();
  });
const gem = col =>
  sprite('gem' + col, 14, 14, r => {
    r(4, 2, 6, 1, shade(col, 0.5));
    r(3, 3, 8, 2, shade(col, 0.25));
    r(2, 5, 10, 2, col);
    for (let i = 0; i < 4; i++) r(3 + i, 7 + i, 8 - 2 * i, 1, shade(col, -0.15));
    r(4, 4, 2, 2, '#fff');
  });
const sign = () =>
  sprite('sign', 18, 20, r => {
    r(8, 11, 2, 8, '#8a5a34');
    r(1, 2, 16, 10, '#d9a05b');
    r(1, 10, 16, 2, '#b57a3a');
    r(4, 4, 10, 1, '#6b3c18');
    r(4, 6, 8, 1, '#6b3c18');
    r(4, 8, 9, 1, '#6b3c18');
  });
const vault = () =>
  sprite('vault', 20, 22, r => {
    r(2, 6, 16, 15, '#8d97a8');
    r(2, 6, 16, 2, '#c3cbd8');
    r(5, 1, 2, 6, '#c3cbd8');
    r(13, 1, 2, 6, '#c3cbd8');
    r(5, 1, 10, 2, '#c3cbd8');
    r(6, 10, 8, 7, '#29324a');
    r(7, 11, 2, 2, '#6ff0e6');
    r(11, 11, 2, 2, '#6ff0e6');
    r(7, 14, 2, 2, '#ffc93c');
    r(11, 14, 2, 2, '#ff5d73');
  });
const station = done =>
  sprite('station' + done, 18, 18, r => {
    r(2, 11, 14, 6, '#8b8399');
    r(2, 11, 14, 2, '#b3abc2');
    r(4, 7, 10, 4, '#b3abc2');
    const c = done ? '#5fd070' : '#ffc93c';
    r(8, 1, 2, 7, c);
    r(6, 3, 6, 3, c);
    r(8, 3, 1, 1, '#fff');
  });
const wall = () =>
  sprite('wall', 18, 24, r => {
    r(1, 1, 16, 22, '#8b8399');
    r(1, 1, 16, 6, '#b3abc2');
    for (let y = 0; y < 4; y++) {
      r(1, 7 + y * 4, 16, 1, '#645c74');
      r(y % 2 ? 5 : 11, 8 + y * 4, 1, 3, '#645c74');
    }
  });
const rail = () =>
  sprite('rail', 18, 18, r => {
    r(1, 1, 16, 16, '#8a5a34');
    r(1, 1, 16, 4, '#c98f55');
    r(1, 10, 16, 1, '#6b3c18');
    r(4, 7, 2, 2, '#ffc93c');
    r(12, 7, 2, 2, '#ffc93c');
  });
const mast = (pirate = false) =>
  sprite('mast' + pirate, 52, 72, (r, d) => {
    r(24, 2, 4, 69, '#8a5a34');
    r(3, 8, 46, 3, '#6b3c18');
    r(5, 11, 42, 34, '#fff6da');
    r(5, 41, 42, 4, '#e6d6ab');
    r(8, 45, 36, 2, '#e6d6ab');
    r(28, 1, 10, 6, '#d1495b');
    if (!pirate) {
      // a big bun, with a cross on top
      d(25.5, 27, 11, '#a8622c');
      d(25.5, 25, 10.5, '#dd9a4f');
      d(22, 21, 4, '#f0c080');
      r(24, 16, 3, 20, '#fff0d8');
      r(16, 24, 20, 3, '#fff0d8');
      return;
    }
    // a friendly skull
    r(19, 17, 14, 12, INK);
    r(22, 29, 8, 5, INK);
    r(21, 21, 4, 4, '#fff6da');
    r(27, 21, 4, 4, '#fff6da');
    r(22, 30, 2, 2, '#fff6da');
    r(25, 31, 2, 2, '#fff6da');
    r(28, 30, 2, 2, '#fff6da');
  });
const cannon = () =>
  sprite('cannon', 18, 18, (r, d) => {
    r(6, 3, 6, 9, '#3b3f58');
    r(5, 2, 8, 2, '#565b7a');
    r(3, 11, 12, 4, '#a8622c');
    d(4.5, 14, 2, '#6b3c18');
    d(13.5, 14, 2, '#6b3c18');
  });
const oven = () =>
  sprite('oven', 20, 24, (r, d) => {
    r(13, 1, 4, 8, '#8b8399'); // chimney
    r(12, 1, 6, 2, '#b3abc2');
    d(9.5, 14, 8, '#c4625a');
    r(2, 14, 16, 8, '#c4625a');
    for (const [x, y] of [
      [3, 12],
      [14, 11],
      [2, 17],
      [15, 18],
      [8, 7],
    ])
      r(x, y, 3, 1, '#e08d7c');
    d(9.5, 16, 4.6, INK);
    r(5, 16, 10, 5, INK);
    r(6, 18, 8, 3, '#ff7a3d');
    r(8, 16, 4, 4, '#ffd447');
    r(1, 21, 18, 2, '#8b8399');
  });
const crate = () =>
  sprite('crate', 20, 16, (r, d) => {
    for (const x of [5, 10, 15]) d(x, 5, 3, '#c98d4a');
    for (const x of [4, 9, 14]) r(x, 3, 2, 1, '#f0c684');
    r(1, 6, 18, 9, '#a8713d');
    r(1, 9, 18, 1, '#6b3c18');
    r(1, 12, 18, 1, '#6b3c18');
  });
const sack = () =>
  sprite('sack', 16, 18, (r, d) => {
    d(7.5, 11, 6.5, '#f4ead2');
    r(2, 11, 12, 6, '#f4ead2');
    r(5, 2, 6, 4, '#e0d2ae');
    r(4, 5, 8, 1, '#a8713d');
    r(5, 10, 6, 4, '#c98d4a');
  });
const croc = side =>
  sprite('croc' + side, side ? 36 : 16, 15, (r, d) => {
    const c = '#5fa34a',
      dark = shade(c, -0.25);
    if (!side) {
      // coming or going: just the top of its head
      r(3, 4, 10, 9, c);
      r(4, 10, 8, 4, shade(c, 0.15));
      for (const x of [2, 10]) {
        r(x, 1, 4, 4, c);
        r(x + 1, 2, 2, 2, '#fff');
        r(x + 1, 3, 1, 1, INK);
      }
      r(5, 12, 1, 1, INK);
      r(10, 12, 1, 1, INK);
      return;
    }
    r(1, 9, 8, 3, c); // tail
    r(8, 7, 15, 6, c);
    for (let x = 4; x < 22; x += 4) r(x, 5 + (x < 8) * 2, 2, 2, dark);
    r(21, 6, 14, 5, c); // the long grin
    r(22, 11, 12, 1, '#fff');
    for (let x = 23; x < 34; x += 3) r(x, 10, 1, 1, '#fff');
    r(21, 12, 13, 2, shade(c, 0.15));
    r(20, 2, 5, 5, c);
    r(22, 3, 2, 2, '#fff');
    r(23, 4, 1, 1, INK);
    r(33, 5, 1, 1, INK);
  });
const tower = () =>
  sprite('tower', 28, 58, r => {
    r(4, 22, 20, 35, '#8b8399');
    r(4, 22, 5, 35, '#a59db5');
    r(20, 22, 4, 35, '#736b85');
    for (let y = 0; y < 7; y++) r(y % 2 ? 8 : 15, 28 + y * 4, 5, 1, '#645c74');
    r(2, 18, 24, 6, '#b3abc2');
    for (const x of [2, 9, 16, 23]) r(x, 15, 3, 3, '#b3abc2');
    r(12, 34, 4, 7, INK);
    for (let i = 0; i < 9; i++) r(13 - i, 7 + i, 2 + 2 * i, 1, i % 3 ? '#d1495b' : '#e8707f');
    r(13, 1, 1, 7, '#645c74');
    r(14, 1, 7, 4, '#ffc93c');
  });
const banner = () =>
  sprite('banner', 12, 18, r => {
    r(1, 1, 10, 2, '#ffc93c');
    r(2, 3, 8, 10, '#d1495b');
    r(2, 13, 3, 3, '#d1495b');
    r(7, 13, 3, 3, '#d1495b');
    r(4, 6, 4, 4, '#ffc93c');
  });
const door = () =>
  sprite('door', 18, 24, r => {
    r(1, 1, 16, 22, '#645c74');
    r(3, 3, 12, 20, '#a8642d');
    r(6, 3, 1, 20, '#7d4519');
    r(11, 3, 1, 20, '#7d4519');
    r(3, 8, 12, 2, '#c3cbd8');
    r(3, 17, 12, 2, '#c3cbd8');
    r(7, 12, 4, 4, '#ffc93c');
    r(8, 13, 2, 2, INK);
  });
const crown = () =>
  sprite('crown', 20, 12, r => {
    r(3, 6, 14, 5, '#ffc93c');
    for (const x of [3, 9, 15]) r(x, 2, 2, 5, '#ffe27a');
    r(9, 8, 2, 2, '#e8483f');
    r(5, 8, 1, 1, '#4aa8f0');
    r(14, 8, 1, 1, '#4aa8f0');
  });
const chest = () =>
  sprite('chest', 18, 16, r => {
    r(2, 4, 14, 10, '#a8642d');
    r(2, 3, 14, 4, '#c47f3c');
    r(3, 2, 12, 1, '#dd9b55');
    r(2, 7, 14, 1, '#6b3c18');
    r(4, 3, 2, 11, '#ffc93c');
    r(12, 3, 2, 11, '#ffc93c');
    r(8, 6, 2, 4, '#ffe27a');
  });
const rainbow = () =>
  sprite('rainbow', 30, 20, (r, d) => {
    ['#ff5d6c', '#ffa53d', '#ffe14d', '#5fd070', '#4aa8f0', '#a070e8'].forEach((c, i) => d(14.5, 16, 13 - i * 1.6, c));
    d(14.5, 16, 4, '#fff');
  });
// mood: sleep, awake or happy
const boss = (themeIndex, mood) =>
  sprite(`boss${themeIndex}${mood}`, 46, 42, (r, d) => {
    const c = THEMES[themeIndex].bossColor,
      horn = '#fff0cf',
      cx = 22.5;
    if (themeIndex % 3 === 0) {
      r(9, 4, 3, 9, horn);
      r(34, 4, 3, 9, horn);
    }
    if (themeIndex % 3 === 1) for (const x of [12, 18, 25, 31]) r(x, (3 + Math.abs(x - 22) / 3) | 0, 3, 8, shade(c, -0.3));
    if (themeIndex % 3 === 2) {
      r(22, 1, 2, 8, shade(c, -0.3));
      d(22.5, 2, 2, '#ffe14d');
    }
    d(5, 27, 4, shade(c, -0.12));
    d(40, 27, 4, shade(c, -0.12));
    d(14, 36, 4, shade(c, -0.3));
    d(31, 36, 4, shade(c, -0.3));
    ball(d, cx, 23, 16, c);
    for (let i = 0; i < 46; i++) {
      // fur
      const turn = i * 2.4,
        far = 4 + ((i * 7) % 11);
      r(Math.round(cx + Math.cos(turn) * far), Math.round(23 + Math.sin(turn) * far), 1, 2, shade(c, i % 3 ? -0.13 : 0.2));
    }
    for (let i = 0; i < 9; i++) r(9 + i * 3, 37 + (i % 2), 2, 2, shade(c, -0.22));
    d(cx, 29, 8, shade(c, 0.3));
    const xs = themeIndex % 3 === 1 ? [22] : themeIndex % 3 === 2 ? [13, 22, 31] : [15, 29];
    for (const x of xs) {
      if (mood === 'sleep') r(x - 2, 18, 5, 1, INK);
      else if (mood === 'happy') {
        r(x - 3, 18, 2, 1, INK);
        r(x - 1, 16, 3, 1, INK);
        r(x - 2, 17, 1, 1, INK);
        r(x + 2, 17, 1, 1, INK);
        r(x + 3, 18, 1, 1, INK);
      } else {
        d(x, 17, 3.6, '#fff');
        d(x, 18, 1.8, INK);
        r(x - 1, 17, 1, 1, '#fff');
      }
    }
    if (mood === 'sleep') r(20, 27, 5, 2, INK);
    else {
      r(14, 25, 17, 2, INK);
      r(16, 27, 13, mood === 'happy' ? 4 : 3, INK);
      r(16, 25, 3, 2, '#fff');
      r(26, 25, 3, 2, '#fff');
      r(20, 28, 5, 2, '#ff6f7d');
    }
    if (mood === 'happy') {
      r(8, 23, 4, 2, '#ff9db0');
      r(33, 23, 4, 2, '#ff9db0');
    }
  });
