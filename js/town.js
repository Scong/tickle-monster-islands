// What makes a home island a town: how big things are, paths between them, room for everyone, plants, and stars for what you learn.

const SCALES = {
  tent: 1.35,
  globe: 0.72,
  bookshelf: 0.9,
  castle: 1.15,
  rocket: 1.1,
  treehouse: 1.1,
  'clock tower': 1.1,
  lab: 1.1,
  lighthouse: 1.15,
  waterfall: 1.25,
  'flying ship': 1.15,
};
// A bigger one has been made to grow (js/unlocks.js).
const sizeOf = (i, p) => SMALL * (SCALES[HOME[i]?.[0]] || 1) * (isBig(p, i) ? 1.22 : 1);

// ---------- learning lights up the town ----------
// Each subject has its own buildings. Right answers, first time and at any level, give them stars for good. The stars are for show.
const SUBJECT_OF = {
  bookshelf: 'read',
  'book nook': 'read',
  bridge: 'math',
  'clock tower': 'math',
  lab: 'science',
  telescope: 'science',
  rocket: 'science',
  globe: 'world',
  balloon: 'world',
  kitchen: 'read',
  'flying ship': 'math',
  waterfall: 'science',
  lighthouse: 'world',
};
const LIT = ['read', 'math', 'science', 'world'],
  STARS_AT = [25, 100, 300],
  STAR_GEMS = 10;
// Sounds is the start of reading, so it counts as reading.
const litBy = sub => (sub === 'sounds' ? 'read' : sub);
const rightIn = (levels, sub) =>
  Object.entries(levels || {}).reduce((n, [k, v]) => n + (litBy(k.split(':')[0]) === sub ? int(v?.[0], 1e6) : 0), 0);
const starsAt = n => STARS_AT.filter(x => n >= x).length;
// The stars of all four subjects as one number, for friends to see.
const shineOf = levels => LIT.reduce((n, sub, i) => n + starsAt(rightIn(levels, sub)) * 4 ** i, 0);
const starsOn = (p, i) => {
  const at = LIT.indexOf(SUBJECT_OF[HOME[i][0]]);
  return at < 0 ? 0 : Math.floor((p.shine || 0) / 4 ** at) % 4;
};
// After a right answer: was that the one that wins a star?
function newStar(subject) {
  const sub = litBy(subject),
    n = STARS_AT.indexOf(rightIn(stats.levels, sub)) + 1;
  if (!n || !LIT.includes(sub)) return;
  addGems(STAR_GEMS);
  const mine = HOME.findIndex(([name], i) => SUBJECT_OF[name] === sub && has(home, i)),
    name = HOME[mine < 0 ? HOME.findIndex(x => SUBJECT_OF[x[0]] === sub) : mine][0];
  tellNews(
    `⭐ ${SUBJECTS[sub].name} star ${n}! +${STAR_GEMS} 💎 ${mine < 0 ? `Build a ${name} at home to show it!` : `Look at your ${name} at home!`}`,
  );
}
function starRow(i) {
  const sub = SUBJECT_OF[HOME[i][0]];
  if (!sub) return [];
  const n = rightIn(stats.levels, sub),
    got = starsAt(n),
    { icon, name } = SUBJECTS[sub];
  return [
    wide(
      `${icon} ${name} lights this up: ${'⭐'.repeat(got)}${'☆'.repeat(3 - got)} ` +
        (got < 3 ? `${count(STARS_AT[got] - n, 'more right answer')} for the next star!` : 'All lit up!'),
    ),
  ];
}

// ---------- room for everyone ----------
const PIP_AT = [186, 88],
  FIG_AT = [212, 166],
  YOU_AT = [136, 128];
// What stands on the island, as { x, y, w, h }: the middle of its foot, and its size.
const builtOn = p => [
  ...HOME.flatMap(([, , , , w, h], i) => {
    const [x, y] = spotOf(p.decor, i);
    return has(p.home, i) ? [{ x, y, w: w * sizeOf(i, p), h: h * sizeOf(i, p) }] : [];
  }),
  ...(p.floors ? [{ x: spotOf(p.decor, TOWER_AT)[0], y: spotOf(p.decor, TOWER_AT)[1], w: 18, h: 6 * Math.min(p.floors, 9) + 14 }] : []),
  { x: PIP_AT[0], y: PIP_AT[1], w: 46, h: 58 },
  ...(livingHere(p) > 1 ? [{ x: GUEST_AT[1][0], y: GUEST_AT[1][1], w: 38, h: 28 }] : []), // the dragon is asleep
  ...PLANTS.flatMap(([, , , w, h], i) => {
    const [x, y] = spotOf(p.decor, PLANT_AT + i);
    return plantIn(p, i) ? [{ x, y, w: w * SMALL, h: h * SMALL, plant: true }] : [];
  }),
];
// How badly somebody standing at x, y is hidden by things, or hides them.
const crowded = (things, x, y) =>
  things.reduce((n, b) => n + (Math.abs(x - b.x) < b.w / 2 + 11 && y > b.y - b.h && y - 24 < b.y ? (b.y > y ? 3 : 2) : 0), 0);
const PLACES = Array.from({ length: 27 * 20 }, (_, i) => [50 + (i % 27) * 9.8, 70 + Math.floor(i / 27) * 7.6]);
// Places to stand for you, for Fig, and for n friends: in the open, and as far from each other as can be.
function findRoom(p, n) {
  const things = builtOn(p),
    best = score => PLACES.reduce((a, b) => (score(b) > score(a) ? b : a)),
    near = ([x, y]) => best(([a, b]) => -60 * crowded(things, a, b) - Math.hypot(a - x, b - y)),
    you = near(YOU_AT);
  things.push({ x: you[0], y: you[1], w: 22, h: 28 });
  const fig = near(FIG_AT);
  things.push({ x: fig[0], y: fig[1], w: 20, h: 28 });
  const friends = [];
  for (let i = 0; i < n; i++)
    friends.push(best(([x, y]) => Math.min(70, ...friends.map(([a, b]) => Math.hypot(a - x, (b - y) * 1.3))) - 45 * crowded(things, x, y)));
  return { you, fig, friends };
}
const rooms = new Map(); // it only changes when something is built or moved
function roomOn(p) {
  const n = petsOf(p).length + monstersOf(p) + 2, // two places stay free, to walk to
    key = [p.home, p.gild, p.decor.big, p.floors, p.plants, n, livingHere(p), p.decor.spots].join();
  if (rooms.size > 60) rooms.clear();
  if (!rooms.has(key)) rooms.set(key, findRoom(p, n));
  return rooms.get(key);
}
// Friend i stays a while, then walks to the next place. Everybody moves on in turn, so no two stop at the same one.
const STAY = 18;
function strolling({ friends }, i, t) {
  const clock = calm ? 0 : t / STAY + i * 0.04,
    turn = Math.floor(clock),
    k = Math.min(1, (clock - turn) / 0.4),
    ease = k * k * (3 - 2 * k),
    [[ax, ay], [bx, by]] = [0, 1].map(more => friends[(i + turn + more) % friends.length]),
    sway = calm ? 0 : Math.sin(t * 0.7 + i) * 2;
  return [ax + (bx - ax) * ease + sway, ay + (by - ay) * ease];
}

// ---------- paths ----------
// The shortest set of paths that joins up everything you have built.
function pathsOf(p) {
  const left = builtOn(p)
      .filter(b => !b.plant)
      .map(b => [b.x, Math.min(220, b.y + 2)]),
    joined = left.splice(0, 1),
    paths = [];
  while (left.length) {
    let found = { far: Infinity };
    for (const from of joined)
      left.forEach((to, i) => {
        const far = Math.hypot(from[0] - to[0], from[1] - to[1]);
        if (far < found.far) found = { far, from, to, i };
      });
    paths.push([found.from, found.to]);
    joined.push(...left.splice(found.i, 1));
  }
  return paths;
}
const pathArt = new Map();
function drawPaths(p) {
  const key = [p.home, p.floors, p.decor.land, p.decor.spots].join();
  if (pathArt.size > 30) pathArt.clear();
  if (!pathArt.has(key)) {
    const c = Object.assign(document.createElement('canvas'), { width: ISLE_W, height: ISLE_H }),
      g = c.getContext('2d'),
      dirt = LANDS[p.decor.land][2],
      dots = pathsOf(p).flatMap(([[ax, ay], [bx, by]]) => {
        const far = Math.hypot(bx - ax, by - ay) || 1,
          bend = Math.min(7, far * 0.12);
        return Array.from({ length: Math.ceil(far) + 1 }, (_, n) => {
          const k = Math.min(1, n / far),
            off = Math.sin(k * Math.PI) * bend;
          return [Math.round(ax + (bx - ax) * k - ((by - ay) / far) * off), Math.round(ay + (by - ay) * k + ((bx - ax) / far) * off), n];
        });
      });
    for (const [pad, col] of [
      [1, shade(dirt, -0.14)],
      [0, shade(dirt, 0.28)],
    ]) {
      g.fillStyle = col;
      for (const [x, y] of dots) {
        g.fillRect(x - 3 - pad, y - 1, 6 + 2 * pad, 3);
        g.fillRect(x - 2 - pad, y - 2 - pad, 4 + 2 * pad, 5 + 2 * pad);
      }
    }
    g.fillStyle = shade(dirt, 0.08); // a few small stones
    for (const [x, y, n] of dots) if (n % 9 === 4) g.fillRect(x - 2 + ((n * 5) % 4), y - 1 + (n % 3), 2, 1);
    pathArt.set(key, c);
  }
  ctx.drawImage(pathArt.get(key), 0, 0);
}

// ---------- plants ----------
// One for each monster, in the same order as their letters, and anyone can plant them sooner: name, where it goes if no spot was picked,
// size, drawing. They can be moved like the buildings.
const SOIL = (r, w, h) => (r(2, h - 6, w - 4, 5, '#7a4a28'), r(4, h - 7, w - 8, 2, '#96603a')),
  PLANT_AT = TOWER_AT + 1,
  PLANT_PRICE = 5;
const PLANTS = [
  [
    'sunflower',
    30,
    78,
    26,
    42,
    (r, d) => {
      r(12, 18, 2, 18, LEAF);
      r(14, 26, 6, 3, LEAF);
      r(6, 30, 6, 3, LEAF);
      d(12.5, 11, 9, '#ffc93c');
      for (const [x, y] of [
        [12, 1],
        [12, 20],
        [2, 10],
        [22, 10],
        [5, 3],
        [19, 3],
        [5, 17],
        [19, 17],
      ])
        r(x - 1, y, 3, 2, '#f59a23');
      d(12.5, 11, 4, '#7a4a28');
      r(11, 9, 2, 2, '#96603a');
    },
  ],
  [
    'melon',
    30,
    98,
    38,
    24,
    (r, d) => {
      r(3, 13, 32, 2, LEAF);
      r(2, 10, 6, 4, '#5dbb4a');
      r(30, 9, 6, 4, '#5dbb4a');
      for (const y of [5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15]) {
        const half = 11 - Math.round(Math.abs(y - 10) ** 1.5 * 0.45);
        r(19 - half, y, half * 2, 1, '#2f8a45');
        for (const x of [-7, -1, 5]) if (Math.abs(x) < half - 1) r(19 + x + (y % 3 === 0 ? 1 : 0), y, 2, 1, '#9bdc74');
      }
      r(18, 2, 2, 3, LEAF);
    },
  ],
  [
    'carrots',
    30,
    118,
    36,
    26,
    r => {
      for (const x of [7, 17, 27]) {
        r(x, 5, 2, 9, LEAF);
        r(x - 3, 3, 2, 8, '#5dbb4a');
        r(x + 3, 4, 2, 7, '#5dbb4a');
        r(x - 2, 13, 6, 6, '#f58a1f');
        r(x - 1, 14, 2, 3, '#ffb066');
      }
    },
  ],
  [
    'strawberries',
    30,
    138,
    36,
    28,
    (r, d) => {
      d(11, 12, 7, LEAF);
      d(24, 12, 7, LEAF);
      d(17.5, 9, 7, '#5dbb4a');
      for (const [x, y] of [
        [8, 13],
        [16, 15],
        [25, 13],
        [13, 7],
        [22, 6],
      ]) {
        r(x - 2, y, 5, 3, CLOTH);
        r(x - 1, y + 3, 3, 2, CLOTH);
        r(x - 1, y - 1, 3, 1, '#8fd36b');
        r(x, y + 1, 1, 1, '#ffe89a');
      }
    },
  ],
  [
    'corn',
    30,
    158,
    36,
    44,
    r => {
      for (const [x, top] of [
        [8, 6],
        [18, 2],
        [28, 7],
      ]) {
        r(x, top, 2, 36 - top, LEAF);
        r(x - 4, top + 14, 4, 2, '#5dbb4a');
        r(x + 2, top + 18, 4, 2, '#5dbb4a');
        r(x + 2, top + 5, 4, 10, '#ffd34d');
        r(x + 3, top + 7, 1, 6, '#f59a23');
        r(x + 2, top + 14, 4, 3, '#8fd36b');
      }
    },
  ],
  [
    'apple tree',
    242,
    172,
    44,
    54,
    (r, d) => {
      r(19, 28, 6, 20, WOOD);
      d(21.5, 13, 11, LEAF);
      d(12, 21, 9, LEAF);
      d(31, 21, 9, LEAF);
      d(21.5, 24, 8, LEAF);
      for (const [x, y] of [
        [13, 19],
        [22, 9],
        [30, 17],
        [22, 23],
        [35, 24],
        [10, 26],
        [16, 11],
      ])
        r(x, y, 4, 4, CLOTH);
    },
  ],
];
const plantArt = (i, is) =>
  is > 1
    ? textured('plant-' + PLANTS[i][0], PLANTS[i][3], PLANTS[i][4], (r, d) => (SOIL(r, PLANTS[i][3], PLANTS[i][4]), PLANTS[i][5](r, d)))
    : textured('sprout', 26, 20, r => (SOIL(r, 26, 20), r(12, 6, 2, 8, LEAF), r(7, 4, 5, 3, '#5dbb4a'), r(14, 2, 5, 3, '#8fd36b')));
// What grew, as one number, for friends to see: 0 nothing, 1 a sprout, 2 grown. beds: what was planted without a letter asking for it.
const grownUp = (b, trip) => today() > b.day || trip >= b.trip + 2; // overnight, or two trips for a long day of play
const plantOf = i => LETTERS[i].findIndex(x => x.kind === 'grow');
function plantState(i, bond, bed, trip) {
  const at = plantOf(i),
    sown = bed?.day ? bed : bond.n === at && bond.day ? bond : null;
  return bond.n > at ? 2 : !sown ? 0 : grownUp(sown, trip) ? 2 : 1;
}
const plantBits = (bonds, trip, beds = []) => bonds.reduce((n, b, i) => n + plantState(i, b, beds[i], trip) * 4 ** i, 0);
const plantIn = (p, i) => Math.floor((p.plants || 0) / 4 ** i) % 4;
const cleanBeds = list => PLANTS.map((_, i) => ({ day: int(list?.[i]?.day, 1e6), trip: int(list?.[i]?.trip, 1e6) }));
const thingName = i => (i === TOWER_AT ? 'tower' : i >= PLANT_AT ? PLANTS[i - PLANT_AT][0] : HOME[i][0]);
// Every place in the list of spots.
const ALL_SPOTS = PLANT_AT + PLANTS.length;
// A new plant picks an open place by the edge, and it stays there until you move it.
function findBed(p) {
  const things = [...builtOn(p), { x: YOU_AT[0], y: YOU_AT[1], w: 30, h: 30 }, { x: FIG_AT[0], y: FIG_AT[1], w: 20, h: 28 }],
    score = ([x, y]) => -60 * crowded(things, x, y) + 0.3 * Math.hypot(x - YOU_AT[0], y - YOU_AT[1]);
  return PLACES.filter(([x]) => x < 304).reduce((a, b) => (score(b) > score(a) ? b : a));
}
// The spots on an island, with a place for each plant that has none yet.
const beds = new Map();
function withBeds(p) {
  if (!PLANTS.some((_, i) => plantIn(p, i) && !p.decor.spots[PLANT_AT + i])) return p;
  const key = [p.home, p.floors, p.plants, p.decor.spots].join();
  if (beds.size > 60) beds.clear();
  if (!beds.has(key)) {
    const spots = Array.from({ length: ALL_SPOTS }, (_, n) => p.decor.spots[n] || 0),
      placed = () => PLANTS.reduce((n, _, k) => n + (spots[PLANT_AT + k] ? plantIn(p, k) * 4 ** k : 0), 0);
    PLANTS.forEach((_, i) => {
      if (plantIn(p, i) && !spots[PLANT_AT + i])
        spots[PLANT_AT + i] = placeAt(...findBed({ ...p, plants: placed(), decor: { ...p.decor, spots } }));
    });
    beds.set(key, spots);
  }
  return { ...p, decor: { ...p.decor, spots: beds.get(key) } };
}
const settlePlants = () => (decor = { ...decor, spots: withBeds(myHome()).decor.spots });
function sow(i) {
  const sown = cleanBeds(decor.beds);
  sown[i] = { day: today(), trip: trips };
  decor = { ...decor, beds: sown };
  settlePlants();
  beep(440, 554, 659);
  saveHome();
  drawShop();
}
function plantRows(i) {
  const is = plantIn(myHome(), i),
    name = PLANTS[i][0],
    plant = button(`🌱 Plant it: 💎 ${PLANT_PRICE}`, () => pay(PLANT_PRICE) && sow(i));
  return is
    ? [
        wide(
          is > 1
            ? `🌟 All grown! It has a new ${DISHES[i].crop} after each trip.`
            : '🌱 It is growing! Take two trips, or come back tomorrow.',
        ),
        ...pickRows(),
      ]
    : [plant, wide(`It grows in two trips, or in one night. Then you can pick from your ${name} after each trip.`)];
}
