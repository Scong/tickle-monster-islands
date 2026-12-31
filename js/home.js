// The home island: everyone has their own, builds it with gems, and can visit friends' homes.

const LEAF = '#4d9e3f',
  WOOD = '#8a5a34',
  PLANK = '#c98f55',
  CLOTH = '#e8483f';
// Name, price in gems, place in the picture (middle, bottom), size, drawing. Bit n of a player's 'home' number means they have item n.
const HOME = [
  ['flag', 5, 200, 72, 18, 34, r => (r(4, 2, 2, 31, WOOD), r(6, 3, 10, 8, '#ffc93c'), r(9, 5, 4, 4, CLOTH))],
  [
    'flowers',
    8,
    92,
    150,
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
    62,
    118,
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
    218,
    112,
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
    172,
    132,
    22,
    20,
    r => (r(3, 15, 16, 3, WOOD), r(6, 7, 10, 8, '#f59a23'), r(8, 3, 5, 6, '#f59a23'), r(9, 9, 4, 6, '#ffe14d')),
  ],
  [
    'garden',
    18,
    132,
    166,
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
    48,
    88,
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
    206,
    160,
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
    92,
    92,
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
  // From here on: the learning island. Each subject's points build its own things. Reading has the most.
  [
    'castle',
    100,
    150,
    88,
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
    'read',
  ],
  [
    'bookshelf',
    10,
    60,
    88,
    38,
    36,
    r => (
      r(3, 3, 32, 32, WOOD),
      ['#e8483f', '#ffc93c', '#4a90e2', '#46b080', '#a070e8', '#f59a23'].forEach((c, i) =>
        [0, 1, 2].forEach(k => r(6 + i * 4 + (k % 2), 6 + k * 10, 3, 7, i % 2 ? c : shade(c, 0.2))),
      ),
      [13, 23, 33].forEach(y => r(5, y, 28, 1, '#5d3a22'))
    ),
    'read',
  ],
  [
    'book nook',
    40,
    96,
    156,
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
    'read',
  ],
  [
    'bridge',
    15,
    246,
    132,
    50,
    20,
    r => (
      r(3, 8, 44, 7, PLANK),
      [6, 16, 26, 36].forEach(x => r(x, 8, 1, 7, WOOD)),
      r(3, 3, 44, 2, WOOD),
      [3, 14, 24, 34, 45].forEach(x => r(x, 3, 2, 15, WOOD))
    ),
    'math',
  ],
  [
    'clock tower',
    40,
    212,
    92,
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
    'math',
  ],
  [
    'lab',
    10,
    52,
    136,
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
    'science',
  ],
  [
    'telescope',
    25,
    172,
    148,
    34,
    32,
    r => (
      [0, 1, 2, 3, 4, 5, 6, 7].forEach(i => r(6 + i * 3, 14 - i, 4, 6, i > 5 ? '#ffc93c' : '#5a55c9')),
      r(15, 17, 3, 5, '#3b3f58'),
      [0, 1, 2, 3].forEach(i => (r(14 - i * 2, 21 + i * 2, 2, 3, WOOD), r(17 + i * 2, 21 + i * 2, 2, 3, WOOD)))
    ),
    'science',
  ],
  [
    'rocket',
    50,
    214,
    166,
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
    'science',
  ],
  [
    'globe',
    10,
    134,
    164,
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
    'world',
  ],
  [
    'balloon',
    30,
    34,
    62,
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
    'world',
  ],
];
const LEARNING = HOME.findIndex(x => x[0] === 'castle'); // items before this are on the first island
const sideOf = i => (i < LEARNING ? 0 : 1);
let choice = 0,
  side = 0; // which of the two islands is on screen
// What an item costs: gems, or points from one subject.
const coin = i => {
  const sub = HOME[i][7];
  return sub
    ? { icon: SUBJECTS[sub].icon, have: points[sub], how: `Play ${SUBJECTS[sub].name} to get more!` }
    : { icon: '💎', have: purse, how: 'Tickle monsters to get more!' };
};
const has = (built, i) => ((built >> i) & 1) === 1;
const bitsOf = kind => owned.reduce((n, x) => (x.startsWith(kind + ':') ? n | (1 << Number(x.split(':')[1])) : n), 0); // which pets or capes I have
// The more you build and the more of it is golden, the grander your island.
const RANKS = [
  [0, 'Camp'],
  [3, 'Village'],
  [8, 'Town'],
  [14, 'City'],
  [20, 'Kingdom'],
  [30, 'Golden Kingdom'],
  [40, 'Kingdom of Legends'],
];
const countBits = n => HOME.filter((_, i) => has(n, i)).length;
const rankOf = p => RANKS.findLast(([n]) => countBits(p.home) + countBits(p.gild) >= n)[1];
// The tower never ends: each floor costs a little more, up to a limit.
const TOWER_FROM = 8; // things to build before it opens
const floorPrice = () => Math.min(50, 20 + 2 * floors);
const nextRank = () => RANKS.find(([n]) => countBits(home) + countBits(gild) < n);
function addGems(n) {
  if (!n) return;
  purse = Math.min(purse + n, 9999);
  if (me.name) save();
}
function openHome(id = 'me') {
  setZoom(1);
  if (atlas) closeMap();
  showScore(null);
  $('toast').hidden = $('note').hidden = true;
  visit = id;
  if (!world) {
    // from the start screen
    $('lobby').hidden = true;
    $('game').hidden = false;
    $('game').classList.add('visiting');
    scrollTo(0, 0);
  }
  choice = Math.max(
    0,
    HOME.findIndex((_, i) => !has(home, i)),
  );
  side = id === 'me' ? sideOf(choice) : 0;
  drawShop();
}
// A game started or stopped while a home was on screen.
function leaveHome() {
  visit = null;
  $('home').hidden = true;
  $('game').classList.remove('visiting');
}
function closeHome() {
  visit = null;
  $('home').hidden = true;
  if (!world) {
    $('game').classList.remove('visiting');
    $('game').hidden = true;
    $('lobby').hidden = false;
    drawParts();
  } else {
    noteKey = '';
    drawNote();
  }
}
function drawShop() {
  const back = button(world ? 'Back to the game' : 'Back', closeHome),
    [name, price] = HOME[choice],
    mine = has(home, choice),
    money = coin(choice),
    text = t => Object.assign(document.createElement('span'), { textContent: t }),
    turn = d => () => {
      choice = (choice + d + HOME.length) % HOME.length;
      side = sideOf(choice);
      drawShop();
    },
    cross = button('⛵ Other island', () => {
      side = 1 - side;
      if (visit === 'me') choice = side ? LEARNING : 0;
      drawShop();
    });
  $('home').hidden = false;
  if (visit !== 'me') return $('home').replaceChildren(text(`🏠 This is ${players[visit]?.name}'s home!`), cross, back);
  const pay = n => (HOME[choice][7] ? (points[HOME[choice][7]] -= n) : (purse -= n)),
    grew = was => {
      const now = rankOf({ home, gild });
      if (now === was) return;
      toast(`🎉 Your ${was} is now a ${now}!`);
      beep(523, 659, 784, 1047, 1319);
    };
  const gift = giftOf(choice),
    worn = me.look[gift.slot] === gift.n,
    what = gift.slot === 'glow' ? `✨ ${gift.name} around you` : `🐾 ${gift.name} for your pet`;
  const buy = button(mine ? (worn ? 'Take it off' : 'Wear it') : `Get it: ${money.icon} ${price}`, () => {
    if (mine) {
      me = { ...me, look: { ...me.look, [gift.slot]: worn ? 0 : gift.n } };
      saveHome();
      return drawShop();
    }
    if (money.have < price) return toast(`You need ${price - money.have} more ${money.icon}. ${money.how}`);
    const was = rankOf({ home, gild });
    pay(price);
    home |= 1 << choice;
    me = { ...me, look: { ...me.look, [gift.slot]: gift.n } }; // put it on straight away
    beep(523, 659, 784, 1047);
    saveHome();
    drawShop();
    grew(was);
  });
  const plate = button(`✨ Make it golden: ${money.icon} ${price * 2}`, () => {
    if (money.have < price * 2) return toast(`You need ${price * 2 - money.have} more ${money.icon}. ${money.how}`);
    const was = rankOf({ home, gild });
    pay(price * 2);
    gild |= 1 << choice;
    beep(659, 784, 988, 1319);
    saveHome();
    drawShop();
    grew(was);
  });
  // A floor can be paid for with gems or with any subject's points.
  const cost = floorPrice(),
    built = countBits(home),
    tower = text(built < TOWER_FROM ? `🗼 Build ${TOWER_FROM - built} more to start a tower!` : `🗼 Tower floor ${floors + 1}: ${cost} of`),
    coins = Object.assign(document.createElement('div'), { className: 'actions' });
  coins.hidden = built < TOWER_FROM;
  coins.append(
    ...['gems', ...Object.keys(points)].map(k => {
      const icon = SUBJECTS[k]?.icon || '💎',
        have = SUBJECTS[k] ? points[k] : purse;
      return button(
        icon,
        () => {
          if (have < cost) return toast(`You need ${cost - have} more ${icon}.`);
          SUBJECTS[k] ? (points[k] -= cost) : (purse -= cost);
          floors++;
          side = 0; // where it stands
          beep(440 + (floors % 12) * 40, 660 + (floors % 12) * 40);
          saveHome();
          drawShop();
          if (floors % 10 === 0) toast(`🗼 ${floors} floors! What a tower!`);
        },
        `Pay with ${SUBJECTS[k] ? SUBJECTS[k].name + ' points' : 'gems'}`,
      );
    }),
  );
  plate.hidden = !mine || has(gild, choice);
  const extra = text(mine ? what : `You also get: ${what}`);
  extra.className = 'wallet';
  const next = nextRank(),
    left = next && next[0] - countBits(home) - countBits(gild),
    rank = text(`👑 ${rankOf({ home, gild })}` + (next ? `. ${left} more to be a ${next[1]}!` : '. You did it all!'));
  rank.className = 'wallet';
  const wallet = text(['💎\u00a0' + purse, ...Object.entries(points).map(([k, n]) => `${SUBJECTS[k].icon}\u00a0${n}`)].join('  '));
  wallet.className = 'wallet';
  $('home').replaceChildren(
    rank,
    wallet,
    button('◀', turn(-1), 'Back one'),
    text(name),
    button('▶', turn(1), 'Next one'),
    buy,
    extra,
    plate,
    tower,
    coins,
    cross,
    back,
  );
}
function saveHome() {
  if (world) {
    save();
    return sync();
  }
  const name = readerName();
  if (!name) return;
  saves[name] = {
    ...(Object.keys(saves).includes(name) ? saves[name] : { v: 3, slipped: {} }),
    purse,
    home,
    gild,
    floors,
    points,
    look: me.look,
  };
  persist(name);
}
// The newest floors, with the rest hidden in a cloud at the bottom.
const FLOORS = ['#e8483f', '#f59a23', '#f7d038', '#4caf50', '#2f9fd8', '#5a55c9', '#e46db0'];
function drawTower(n, x, y, t) {
  const seen = Math.min(n, 9),
    box = (dx, dy, w, h, c) => {
      ctx.fillStyle = c;
      ctx.fillRect(x + dx, y + dy, w, h);
    };
  shadow(x, y, 26);
  for (let i = 0; i < seen; i++) {
    const top = -8 * (i + 1);
    box(-12, top - 1, 24, 9, INK);
    box(-11, top, 22, 7, FLOORS[(n - seen + i) % FLOORS.length]);
    for (const w of [-7, 0, 7]) box(w - 1, top + 2, 3, 3, '#fff6da');
  }
  if (n > seen)
    for (const [dx, w] of [
      [-18, 14],
      [-6, 16],
      [6, 13],
    ])
      box(dx, -5, w, 7, '#ffffff');
  mini(held('golden axe'), x, y - 8 * seen + (calm ? 0 : Math.sin(t * 2)), 0.7);
  label(`${n}`, x, y + 5, 7, '#ffe89a');
}
// One cup on the beach for every round won, each in its own color. They are numbered.
function drawTrophies(won) {
  const from = Math.max(0, won - 9); // the newest ones, if there are very many
  for (let i = from; i < won; i++) {
    const x = 46 + (i - from) * 17,
      cup = FLOORS[(i + 2) % FLOORS.length];
    mini(
      sprite('cup-' + cup, 16, 18, r => {
        r(1, 2, 14, 5, '#ffe89a');
        r(3, 1, 10, 8, cup);
        r(5, 9, 6, 2, cup);
        r(7, 10, 2, 4, '#ffe89a');
        r(4, 13, 8, 4, '#8a5a34');
      }),
      x,
      172,
      1,
    );
    label(`${i + 1}`, x, 178, 6, '#ffe89a');
  }
}
// A gold shape that peeks out from behind a golden building.
function golden(name) {
  const key = 'gold-' + name;
  if (cache.has(key)) return cache.get(key);
  const from = cache.get('home-' + name) || sprite('home-' + name, ...HOME.find(x => x[0] === name).slice(4, 7)),
    c = Object.assign(document.createElement('canvas'), { width: from.width, height: from.height }),
    g = c.getContext('2d');
  g.drawImage(from, 0, 0);
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = '#ffc93c';
  g.fillRect(0, 0, c.width, c.height);
  cache.set(key, c);
  return c;
}
$('goHome').onclick = () => openHome();
$('myHome').onclick = () => openHome();
function drawHome(t) {
  const p =
    visit === 'me'
      ? { ...me, home, gild, floors, wins, best: Math.max(me.best, reached(me.name || readerName())), pets: bitsOf('pet') }
      : players[visit];
  if (!p) return closeHome(); // they left
  cam.x = cam.y = 0;
  const box = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  box(0, 0, VIEW_W, VIEW_H, '#4aa3df');
  for (let i = 0; i < 40; i++) box(Math.round((i * 71 + (calm ? 0 : t * 3)) % VIEW_W), (i * 37) % VIEW_H, 6, 1, '#8fd0f5');
  for (const [m, c] of [
    [0, '#c9b273'],
    [3, '#f2dc9b'],
    [10, '#8ccf5f'],
  ]) {
    box(14 + m, 26 + m, 236 - 2 * m, 148 - 2 * m, c);
    box(22 + m, 20 + m, 220 - 2 * m, 160 - 2 * m, c);
  }
  for (let i = 0; i < 50; i++) box(34 + ((i * 47) % 200), 40 + ((i * 29) % 118), 2, 1, '#6db044');
  const list = HOME.flatMap(([name, , x, y, w, h, draw], i) => {
    if (sideOf(i) !== side) return [];
    const bob = name === 'balloon' && !calm ? Math.round(Math.sin(t) * 3) : 0;
    const ghost = visit === 'me' && i === choice && !has(p.home, i);
    return has(p.home, i) || ghost
      ? [
          [
            y,
            () => {
              ctx.globalAlpha = ghost ? 0.45 + (calm ? 0 : Math.sin(t * 4) * 0.15) : 1; // a see-through look at what you could get
              if (has(p.gild, i))
                for (const [dx, dy] of [
                  [-2, 0],
                  [2, 0],
                  [0, -2],
                  [0, 2],
                ])
                  put(golden(name), x + dx, y + dy + bob);
              put(sprite('home-' + name, w, h, draw), x, y + bob);
              if (has(p.gild, i) && !calm && Math.sin(t * 2 + i * 2) > 0.3)
                put(bit('golden'), x + Math.sin(i + Math.floor(t)) * w * 0.4, y - h * 0.6);
              ctx.globalAlpha = 1;
            },
          ],
        ]
      : [];
  });
  // the owner and every pet they have found wander about
  const roam = (i, speed) => [136 + Math.sin(t * speed + i * 2.3) * (46 + ((i * 17) % 40)), 118 + Math.cos(t * speed * 0.8 + i * 1.7) * 30];
  PARTS.pet.forEach((_, i) => {
    if (!i || !has(p.pets, i)) return;
    const [x, y] = roam(i, calm ? 0 : 0.3 + (i % 3) * 0.08);
    list.push([
      y,
      () => (
        shadow(x, y, 8),
        drawPet(put, { pet: i, extra: i === p.look.pet ? p.look.extra : 0 }, x, y - (calm ? 0 : Math.abs(Math.sin(t * 5 + i)) * 2), t)
      ),
    ]);
  });
  if (!side) list.push([170, () => drawTrophies(p.wins)]);
  if (!side && p.floors) list.push([106, () => drawTower(p.floors, 158, 106, t)]);
  // monsters you have befriended move in, three on each side of the sea. Befriend one again and it gets a crown.
  for (let i = side * 3; i < side * 3 + 3 && i < p.best - 1; i++) {
    const [x, y] = roam(i + 11, calm ? 0 : 0.16),
      img = boss(i, 'happy'),
      hop = calm ? 0 : Math.abs(Math.sin(t * 3 + i)) * 2;
    list.push([
      y,
      () => (
        shadow(x, y, 14),
        ctx.drawImage(img, Math.round(x - img.width / 4), Math.round(y - img.height / 2 - hop), img.width / 2, img.height / 2),
        p.best - 1 > i + THEMES.length && mini(crown(), x, y - img.height / 2 - hop + 3, 0.6)
      ),
    ]);
  }
  list.push([
    128,
    () => {
      const y = 128 - (calm ? 0 : Math.abs(Math.sin(t * 2.5)));
      shadow(136, 128, 12);
      drawGlow(put, p.look, 136, y, t, false);
      drawCape(put, p.look, 136, y);
      put(hero(p.look), 136, y);
      drawGlow(put, p.look, 136, y, t, true);
    },
  ]);
  list.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  label(`👑 ${p.name || readerName() || 'My'}: ${rankOf(p)}`, VIEW_W / 2, 14, Math.max(8, (13 * VIEW_W) / $('map').clientWidth), '#ffe89a');
}
