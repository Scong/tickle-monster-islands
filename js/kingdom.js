// The family kingdom: everyone's home islands around one castle that all of us build.
// There is no server, so each player only counts their own stones, one for each right answer. They cost nothing. The castle adds up everyone we know about,
// and two players' castles match again as soon as they play together.

const OUR_CASTLE = [
  // stones in all, what it adds
  [40, 'stones'],
  [120, 'walls'],
  [250, 'a gate'],
  [400, 'a tower'],
  [600, 'one more tower'],
  [900, 'a great hall'],
  [1200, 'flags'],
  [1600, 'a garden'],
  [2100, 'golden roofs'],
  [2800, 'a dragon'],
];
const MAX_KIN = 30;

// ---------- who is in it ----------
// What we remember about a friend's island after they leave.
const kinOf = ({ name, look, home, gild, decor, floors, wins, best, pets, gave, shine, plants, met }) => ({
  name,
  look,
  home,
  gild,
  decor,
  floors,
  wins,
  best,
  pets,
  gave,
  shine,
  plants,
  met,
});
const cleanKin = list => (Array.isArray(list) ? list.slice(0, MAX_KIN).map(p => kinOf(cleanPlayer(p))) : []);
// Called on every save: friends in this game go to the front of the list.
function rememberFriends() {
  const now = Object.values(players).map(kinOf),
    old = friends.filter(f => !now.some(p => p.name === f.name));
  friends = [...now, ...old].slice(0, MAX_KIN);
  return friends;
}
const myName = () => me.name || readerName();
const myHome = () => ({
  ...me,
  name: myName(),
  home,
  gild,
  decor,
  floors,
  wins,
  gave,
  best: Math.max(me.best, reached(myName())),
  pets: bitsOf('pet'),
  shine: shineOf(stats.levels),
  met: partsMet(notes),
  plants: plantBits(bonds, trips, decor.beds),
  notes,
});
// Me first, then friends playing now, friends from before, and other readers on this device. One island for each name.
function family() {
  const all = [
    { ...myHome(), id: 'me' },
    ...Object.entries(players).map(([id, p]) => ({ ...p, id, here: true })),
    ...friends.map(p => ({ ...p, id: 'kin:' + p.name })),
    ...Object.keys(saves).map(name => {
      const s = saves[name] || {};
      return {
        ...cleanPlayer({
          ...s,
          name,
          best: reached(name),
          pets: bitsOf('pet', Array.isArray(s.owned) ? s.owned : []),
          shine: shineOf(s.stats?.levels),
          met: partsMet(cleanNotes(s.notes)),
          plants: plantBits(cleanBonds(s.bonds), int(s.trips, 1e6), cleanBeds(s.decor?.beds)),
        }),
        id: 'kin:' + name,
      };
    }),
  ];
  return all.flatMap((p, i) => {
    if (!p.name || all.findIndex(x => x.name === p.name) !== i) return [];
    return [{ ...p, gave: Math.max(...all.filter(x => x.name === p.name).map(x => x.gave || 0)) }];
  });
}
// The picture asks many times a second, and half a second old is fresh enough for it.
let kin = { at: -1000, list: [] };
function familyNow() {
  if (performance.now() - kin.at > 500) kin = { at: performance.now(), list: family() };
  return kin.list;
}
// Whose home is on the screen: mine, a friend's who is here, or one we remember.
const homeOf = id => (id === 'me' ? myHome() : id.startsWith('kin:') ? familyNow().find(p => 'kin:' + p.name === id) : players[id]);

// ---------- the castle ----------
const givenBy = kin => kin.reduce((n, p) => n + p.gave, 0);
// It never gets smaller, whoever is away.
const castleLevel = given => Math.max(castleSeen, OUR_CASTLE.filter(([n]) => given >= n).length);
// Everyone gets a treasure when the castle grows, the next time they are out on an island.
setInterval(() => {
  if (!world || visit || !me.name) return;
  const level = castleLevel(givenBy(family()));
  if (level <= castleSeen) return;
  castleSeen = level;
  tellNews(treasure(`🏰 Our castle has ${OUR_CASTLE[level - 1][1]}!`));
  beep(523, 659, 784, 1047, 1319);
  save();
  sync();
}, 3000);
function kingdomRows() {
  const kin = family(),
    given = givenBy(kin),
    level = castleLevel(given),
    next = OUR_CASTLE[level],
    from = level ? OUR_CASTLE[level - 1][0] : 0,
    helpers = kin.filter(p => p.gave).sort((a, b) => b.gave - a.gave),
    names = list => list.map(x => x[1]).join(', ');
  return [
    wide(
      next
        ? `🏰 Our castle needs ${next[1]}! 🧱 ${Math.min(given, next[0] - 1)} of ${next[0]}`
        : '🏰 Our castle is done! It is the best in the land!',
    ),
    ...(next ? [meter((given - from) / (next[0] - from), `${given} of ${next[0]} stones`)] : []),
    wide('We all build it. Each right answer puts in 1 🧱. It costs no 💎.'),
    ...(helpers.length ? [wide(helpers.map(p => `${p.name} 🧱 ${p.gave}`).join('   '))] : []),
    ...(level ? [wide(`✅ We have: ${names(OUR_CASTLE.slice(0, level))}`)] : []),
    ...(level + 1 < OUR_CASTLE.length ? [wide(`🔒 After that: ${names(OUR_CASTLE.slice(level + 1))}`)] : []),
    wide(kin.length > 1 ? '👆 Tap an island to visit it.' : '👆 Tap your island. Friends you play with will be here too!'),
  ];
}

// ---------- the picture ----------
const SPOTS = [
  [136, 164],
  [46, 160],
  [226, 160],
  [36, 98],
  [236, 98],
  [46, 34],
  [226, 34],
  [136, 28],
]; // mine is at the front, in the middle
const MINI = 0.2;
let miniature = false; // no name tags inside the little islands
function castleArt(level) {
  return textured('our-castle-' + level, 112, 88, r => {
    const wall = '#b3abc2',
      dark = '#8d8598',
      gold = '#ffc93c',
      teeth = (x, y, n, c) => {
        for (let i = 0; i < n; i++) r(x + i * 8, y, 5, 4, c);
      },
      roof = (x, y, w, c) => {
        for (let i = 0; i * 4 < w; i++) r(x + i * 2, y - i * 2, w - i * 4, 2, c);
      };
    if (level < 1) return (r(20, 80, 30, 5, dark), r(54, 78, 22, 7, dark), r(80, 81, 14, 4, dark));
    if (level >= 6) {
      r(34, 32, 44, 28, '#c6bfd3');
      teeth(35, 28, 6, '#c6bfd3');
      for (const x of [41, 53, 65]) r(x, 40, 6, 9, '#3b3f58');
    }
    r(8, 78, 96, 8, dark);
    for (let i = 0; i < 12; i++) r(10 + i * 8, 80, 5, 2, '#a59db5');
    if (level >= 2) {
      r(12, 56, 88, 23, wall);
      teeth(13, 52, 11, wall);
      for (let i = 0; i < 9; i++) r(16 + i * 10, 61 + (i % 3) * 5, 5, 1, dark);
    }
    if (level >= 3) {
      r(47, 61, 18, 19, '#5d3a22');
      r(49, 59, 14, 2, '#5d3a22');
      r(55, 61, 2, 19, '#3d2616');
      r(59, 70, 2, 2, gold);
    }
    [4, 5].forEach((n, i) => {
      if (level < n) return;
      const x = i ? 88 : 6;
      r(x, 40, 18, 40, '#a59db5');
      teeth(x - 1, 36, 3, '#a59db5');
      r(x - 1, 39, 20, 3, '#a59db5');
      r(x + 6, 48, 6, 9, '#3b3f58');
      if (level >= 9) roof(x - 2, 37, 22, gold);
      if (level >= 7) {
        r(x + 8, 14, 2, 14, '#8a5a34');
        r(x + 10, 14, 9 - i * 4, 6, i ? '#2f9fd8' : '#e8483f');
      }
    });
    if (level >= 9) roof(32, 30, 48, gold);
    if (level >= 8)
      for (const [x, c] of [
        [2, '#ff6fae'],
        [26, '#ffe14d'],
        [36, '#ff8a5c'],
        [70, '#a070e8'],
        [80, '#ff6fae'],
        [104, '#ffe14d'],
      ]) {
        r(x, 80, 6, 6, '#4d9e3f');
        r(x + 2, 78, 3, 3, c);
      }
    if (level >= 10) {
      const green = '#4caf50';
      r(46, 8, 16, 9, green); // body
      r(60, 2, 9, 7, green); // head
      r(69, 5, 3, 3, green);
      r(65, 4, 2, 2, INK);
      r(40, 13, 8, 3, green); // tail
      r(36, 11, 5, 3, green);
      for (let i = 0; i < 5; i++) r(44 + i * 2, 1 + i * 2, 12 - i * 2, 2, '#8fd36b'); // wing
      r(48, 11, 10, 5, '#c9ef9a');
    }
  });
}
function drawKingdom(t) {
  const all = familyNow(),
    kin = all.slice(0, SPOTS.length),
    level = castleLevel(givenBy(all)),
    small = Math.max(6, (10 * VIEW_W) / $('map').clientWidth);
  drawSea(t);
  // bridges from the castle to every island
  kin.forEach((_, i) => {
    const [x, y] = SPOTS[i],
      steps = Math.round(Math.hypot(x - 136, y - 104) / 4);
    for (let n = 0; n < steps; n++) {
      const bx = Math.round(136 + ((x - 136) * n) / steps),
        by = Math.round(104 + ((y - 104) * n) / steps);
      ctx.fillStyle = '#5d3a22';
      ctx.fillRect(bx - 4, by - 3, 9, 7);
      ctx.fillStyle = n % 2 ? '#c98f55' : '#a9713b';
      ctx.fillRect(bx - 3, by - 2, 7, 5);
    }
  });
  ctx.drawImage(landOf('castle', LANDS[0], [84, 76, 104, 58]), 0, 0);
  put(castleArt(level), 136, 131);
  miniature = true;
  kin.forEach((p, i) => {
    const [x, y] = SPOTS[i];
    ctx.save();
    ctx.translate(x - 170 * MINI, y - 127 * MINI);
    ctx.scale(MINI, MINI);
    drawIsland(p, t + i * 7);
    ctx.restore();
  });
  miniature = false;
  kin.forEach((p, i) => label(p.name, SPOTS[i][0], SPOTS[i][1] + 22, small, p.id === 'me' ? '#ffe14d' : p.here ? '#9be3a5' : '#fffdf7'));
}
function tapKingdom(px, py) {
  const kin = familyNow(),
    i = SPOTS.findIndex(([x, y], n) => kin[n] && Math.abs(px - x) < 34 && Math.abs(py - y) < 28);
  if (i >= 0) openHome(kin[i].id);
}
