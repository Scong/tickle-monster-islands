// What can be built on a home island: how each thing looks, what it costs and where it stands.

const LEAF = '#4d9e3f',
  WOOD = '#8a5a34',
  PLANK = '#c98f55',
  CLOTH = '#e8483f';
// Name, price in gems, place in the picture (middle, bottom), size, drawing. Bit n of a player's 'home' number means they have item n.
const HOME = [
  ['flag', 5, 104, 82, 18, 34, r => (r(4, 2, 2, 31, WOOD), r(6, 3, 10, 8, '#ffc93c'), r(9, 5, 4, 4, CLOTH))],
  [
    'flowers',
    8,
    62,
    164,
    34,
    14,
    r => {
      ['#ff6fae', '#ffe14d', '#a070e8', '#ff8a5c'].forEach((c, i) => {
        r(4 + i * 8, 7, 1, 6, LEAF);
        r(2 + i * 8, 3, 5, 5, c);
        r(4 + i * 8, 5, 1, 1, '#fff');
      });
    },
  ],
  [
    'pond',
    10,
    80,
    142,
    46,
    22,
    r => (
      r(6, 2, 34, 18, '#4aa3df'),
      r(2, 6, 42, 10, '#4aa3df'),
      r(10, 7, 9, 1, '#d5f1ff'),
      r(26, 12, 8, 1, '#d5f1ff'),
      r(29, 5, 6, 3, LEAF)
    ),
  ],
  [
    'tent',
    12,
    204,
    120,
    38,
    28,
    r => {
      for (let i = 0; i < 12; i++)
        r(18 - Math.round(i * 1.4), 3 + i * 2, 2 + 2 * Math.round(i * 1.4), 2, i % 4 < 2 ? '#f59a23' : '#ffd98a');
      r(16, 15, 6, 12, '#5d3a22');
    },
  ],
  [
    'campfire',
    15,
    152,
    142,
    22,
    20,
    r => (r(3, 15, 16, 3, WOOD), r(6, 7, 10, 8, '#f59a23'), r(8, 3, 5, 6, '#f59a23'), r(9, 9, 4, 6, '#ffe14d')),
  ],
  [
    'garden',
    18,
    146,
    164,
    44,
    20,
    r => {
      r(2, 4, 40, 14, '#7a4a28');
      for (let i = 0; i < 5; i++) {
        r(5 + i * 8, 4, 4, 3, LEAF);
        r(6 + i * 8, 8, 2, 5, '#f58a1f');
      }
    },
  ],
  [
    'swing',
    22,
    46,
    148,
    34,
    34,
    r => (
      r(3, 3, 3, 30, CLOTH),
      r(28, 3, 3, 30, CLOTH),
      r(3, 3, 28, 3, CLOTH),
      r(12, 6, 1, 18, INK),
      r(21, 6, 1, 18, INK),
      r(10, 23, 14, 3, PLANK)
    ),
  ],
  [
    'slide',
    26,
    212,
    152,
    42,
    34,
    r => {
      r(4, 4, 3, 29, WOOD);
      r(11, 4, 3, 29, WOOD);
      for (let i = 0; i < 4; i++) r(6, 10 + i * 6, 6, 2, PLANK);
      for (let i = 0; i < 13; i++) r(13 + i * 2, 5 + i * 2, 4, 3, '#4a90e2');
    },
  ],
  [
    'treehouse',
    35,
    78,
    96,
    52,
    66,
    (r, d) => {
      r(22, 34, 9, 31, WOOD);
      d(26, 15, 14, LEAF);
      d(13, 21, 9, LEAF);
      d(39, 21, 9, LEAF);
      r(12, 24, 28, 18, PLANK);
      r(10, 21, 32, 4, CLOTH);
      r(22, 30, 8, 12, '#5d3a22');
      r(15, 29, 5, 5, '#a9dcf5');
      r(33, 29, 5, 5, '#a9dcf5');
      for (let i = 0; i < 4; i++) r(33, 45 + i * 5, 8, 2, PLANK);
    },
  ],
  [
    'boat',
    40,
    246,
    182,
    44,
    40,
    r => (r(4, 28, 36, 5, PLANK), r(8, 33, 28, 4, WOOD), r(20, 3, 2, 25, WOOD), r(23, 5, 13, 18, '#fff6da'), r(23, 11, 13, 4, CLOTH)),
  ],
  // Things to read, count, test and explore with.
  [
    'castle',
    100,
    136,
    92,
    66,
    58,
    r => {
      for (const x of [3, 47]) {
        r(x, 18, 16, 39, '#a59db5');
        r(x - 1, 14, 18, 5, '#b3abc2');
        for (let i = 0; i < 6; i++) r(x + 1 + i, 12 - i * 2, 14 - i * 2, 2, CLOTH);
        r(x + 6, 26, 4, 8, '#3b3f58');
      }
      r(19, 28, 28, 29, '#b3abc2');
      for (let i = 0; i < 4; i++) r(19 + i * 8, 24, 4, 4, '#b3abc2');
      r(27, 40, 12, 17, '#5d3a22');
    },
  ],
  [
    'bookshelf',
    10,
    84,
    118,
    38,
    36,
    r => (
      r(3, 3, 32, 32, WOOD),
      ['#e8483f', '#ffc93c', '#4a90e2', '#46b080', '#a070e8', '#f59a23'].forEach((c, i) =>
        [0, 1, 2].forEach(k => r(6 + i * 4 + (k % 2), 6 + k * 10, 3, 7, i % 2 ? c : shade(c, 0.2))),
      ),
      [13, 23, 33].forEach(y => r(5, y, 28, 1, '#5d3a22'))
    ),
  ],
  [
    'book nook',
    40,
    108,
    152,
    44,
    34,
    r => (
      r(4, 12, 24, 14, CLOTH),
      r(4, 6, 6, 20, '#a82c28'),
      r(24, 14, 5, 12, '#a82c28'),
      r(6, 26, 3, 5, WOOD),
      r(24, 26, 3, 5, WOOD),
      r(12, 14, 10, 6, '#fff6da'),
      r(17, 14, 1, 6, INK),
      r(36, 9, 2, 22, WOOD),
      r(31, 3, 12, 7, '#ffe14d')
    ),
  ],
  [
    'bridge',
    15,
    246,
    134,
    50,
    20,
    r => (
      r(3, 8, 44, 7, PLANK),
      [6, 16, 26, 36].forEach(x => r(x, 8, 1, 7, WOOD)),
      r(3, 3, 44, 2, WOOD),
      [3, 14, 24, 34, 45].forEach(x => r(x, 3, 2, 15, WOOD))
    ),
  ],
  [
    'clock tower',
    40,
    44,
    94,
    30,
    66,
    (r, d) => (
      r(6, 20, 18, 45, '#d9a566'),
      r(6, 20, 4, 45, '#e9bd84'),
      r(3, 16, 24, 5, WOOD),
      [0, 1, 2, 3, 4, 5].forEach(i => r(5 + i * 2, 14 - i * 2, 20 - i * 4 || 1, 2, '#4a90e2')),
      d(14.5, 30, 6, '#fff'),
      r(14, 26, 1, 5, INK),
      r(14, 30, 4, 1, INK),
      r(11, 52, 8, 13, '#5d3a22')
    ),
  ],
  [
    'lab',
    10,
    50,
    120,
    44,
    32,
    r => (
      r(4, 10, 36, 21, '#d5f6ff'),
      r(4, 7, 36, 4, '#46b080'),
      r(12, 3, 20, 4, '#46b080'),
      [13, 22, 31].forEach(x => r(x, 11, 1, 20, '#7fb8c9')),
      r(18, 20, 9, 11, '#5d3a22'),
      r(6, 23, 6, 8, LEAF),
      r(33, 21, 5, 10, LEAF)
    ),
  ],
  [
    'telescope',
    25,
    158,
    120,
    34,
    32,
    r => (
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => r(6 + i * 3, 14 - i, 4, 6, i > 5 ? '#ffc93c' : '#5a55c9')),
      r(15, 17, 3, 5, '#3b3f58'),
      [0, 1, 2, 3].forEach(i => (r(14 - i * 2, 21 + i * 2, 2, 3, WOOD), r(17 + i * 2, 21 + i * 2, 2, 3, WOOD)))
    ),
  ],
  [
    'rocket',
    50,
    224,
    92,
    30,
    56,
    (r, d) => (
      [0, 1, 2, 3, 4].forEach(i => r(14 - i, 3 + i * 2, 2 + i * 2, 2, CLOTH)),
      r(9, 13, 12, 32, '#f3f0ff'),
      d(14.5, 22, 3, '#4a90e2'),
      r(4, 34, 5, 13, CLOTH),
      r(21, 34, 5, 13, CLOTH),
      r(11, 45, 8, 4, '#3b3f58'),
      r(12, 49, 6, 5, '#ffb347')
    ),
  ],
  [
    'globe',
    10,
    110,
    112,
    28,
    32,
    (r, d) => (
      d(13.5, 13, 10, '#4a90e2'),
      r(8, 7, 7, 6, '#5fd070'),
      r(15, 13, 6, 7, '#5fd070'),
      r(9, 16, 4, 3, '#5fd070'),
      r(12, 24, 4, 4, WOOD),
      r(7, 27, 14, 3, WOOD)
    ),
  ],
  [
    'balloon',
    30,
    186,
    168,
    38,
    52,
    (r, d) => (
      d(18.5, 17, 14, '#f59a23'),
      r(14, 3, 9, 28, CLOTH),
      r(13, 32, 1, 8, INK),
      r(23, 32, 1, 8, INK),
      r(12, 40, 13, 9, PLANK),
      r(12, 40, 13, 2, WOOD)
    ),
  ],
  // Big things to save up for. They move (LIVE in js/kitchen.js). New buildings go at the end: what a player has is kept by number.
  [
    'kitchen',
    150,
    120,
    176,
    48,
    46,
    r => {
      r(33, 2, 7, 12, '#a65a44');
      for (let i = 0; i < 10; i++) r(13 - i, 7 + i, 22 + i * 2, 1, CLOTH);
      r(5, 17, 38, 27, '#ffe9c4');
      r(3, 15, 42, 3, '#c93b32');
      r(9, 23, 17, 11, '#5d3a22');
      r(11, 25, 13, 7, '#ffb347');
      r(7, 34, 21, 3, PLANK);
      r(31, 25, 9, 19, WOOD);
      r(38, 34, 1, 2, '#ffc93c');
      r(7, 19, 21, 3, '#e8483f');
      for (let i = 0; i < 3; i++) r(10 + i * 7, 19, 3, 3, '#fff6e0');
    },
  ],
  [
    'lighthouse',
    250,
    18,
    180,
    36,
    74,
    (r, d) => {
      d(17.5, 65, 11, '#8f8d86');
      r(4, 66, 28, 7, '#8f8d86');
      for (let i = 0; i < 44; i++) r(12 - (i >> 4), 20 + i, 12 + (i >> 4) * 2, 1, Math.floor(i / 9) % 2 ? '#fff6e0' : CLOTH);
      r(9, 18, 18, 3, '#3b3f58');
      r(12, 9, 12, 9, '#ffe79a');
      r(17, 9, 2, 9, '#ffc93c');
      for (let i = 0; i < 5; i++) r(16 - i, 3 + i, 4 + i * 2, 1, CLOTH);
      r(15, 53, 6, 11, '#5d3a22');
    },
  ],
  [
    'waterfall',
    350,
    76,
    186,
    56,
    42,
    (r, d) => {
      d(11, 24, 9, '#8f8d86');
      d(45, 24, 9, '#8f8d86');
      d(16, 14, 8, '#a3a199');
      d(40, 14, 8, '#a3a199');
      r(4, 24, 48, 14, '#8f8d86');
      r(12, 5, 32, 5, '#6db044');
      r(18, 8, 20, 29, '#4aa3df');
      r(21, 9, 3, 28, '#8fd3f5');
      r(31, 9, 3, 28, '#8fd3f5');
      r(8, 35, 40, 5, '#4aa3df');
      r(14, 35, 28, 2, '#eefaff');
    },
  ],
  [
    'flying ship',
    500,
    62,
    64,
    62,
    74,
    (r, d) => {
      for (const [x, s] of [
        [18, 11],
        [43, 11],
        [30.5, 14],
      ])
        d(x, 16, s, CLOTH);
      for (const x of [12, 27, 42]) r(x, 9, 6, 15, '#fff6da');
      for (const x of [14, 30, 46]) r(x, 29, 1, 10, INK);
      for (let i = 0; i < 9; i++) r(7 + i, 39 + i, 48 - i * 2, 1, i < 2 ? '#ffc93c' : PLANK);
      r(54, 36, 5, 4, WOOD);
      for (const x of [18, 29, 40]) r(x, 42, 4, 3, '#3b3f58');
      r(30, 48, 1, 23, WOOD); // the anchor, down to the ground
      r(27, 68, 7, 2, '#3b3f58');
      r(26, 65, 2, 4, '#3b3f58');
      r(33, 65, 2, 4, '#3b3f58');
    },
  ],
];
const SMALL = 0.7; // things are drawn at this size, so that all of them fit on one island
// 'built' is one number for everything a player has: is thing i in it?
const has = (built, i) => ((built >> i) & 1) === 1;
const TOWER_AT = HOME.length; // the tower can be moved too, so it has the last place in the list
const spotOf = (d, i) =>
  d.spots[i]
    ? [d.spots[i] % 1000, Math.floor(d.spots[i] / 1000)]
    : i === TOWER_AT
      ? [184, 98]
      : i > TOWER_AT
        ? PLANTS[i - PLANT_AT].slice(1, 3)
        : [HOME[i][2], HOME[i][3]];
// A place on the island as one number, never out at sea.
const placeAt = (x, y) => Math.round(Math.min(246, Math.max(26, x))) + 1000 * Math.round(Math.min(182, Math.max(56, y)));
