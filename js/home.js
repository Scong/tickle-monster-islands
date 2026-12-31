// The home island: everyone has their own, builds it with gems, and can visit friends' homes.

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
  // From here on: each subject's points build its own things. Reading has the most.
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
    'read',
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
    'read',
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
    'read',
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
    'math',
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
    'math',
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
    'science',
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
    'science',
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
    'science',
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
    'world',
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
    'world',
  ],
];
const SMALL = 0.7; // things are drawn at this size, so that all of them fit on one island
let choice = 0;
// What an item costs: gems, or points from one subject.
const coin = i => {
  const sub = HOME[i][7];
  return sub
    ? { icon: SUBJECTS[sub].icon, have: points[sub], how: `Play ${SUBJECTS[sub].name} to get more!` }
    : { icon: '💎', have: purse, how: 'Tickle monsters to get more!' };
};
// ---------- making it yours ----------
const TOWER_AT = HOME.length; // the tower can be moved too, so it has the last place in the list
const spotOf = (d, i) =>
  d.spots[i] ? [d.spots[i] % 1000, Math.floor(d.spots[i] / 1000)] : i === TOWER_AT ? [184, 98] : [HOME[i][2], HOME[i][3]];
const LANDS = [
  // name, icon, edge, beach, ground, specks
  ['Grass', '🌱', '#c9b273', '#f2dc9b', '#8ccf5f', '#6db044'],
  ['Sand', '🏖️', '#b8905a', '#e3bf78', '#f7e3a8', '#d9b877'],
  ['Snow', '❄️', '#8fb4d6', '#cfe6f7', '#f4fbff', '#b9d6ea'],
  ['Moon', '🌙', '#5a5a86', '#8c8cb5', '#b9b7dd', '#908dc4'],
  ['Candy', '🍭', '#c9568a', '#ffb3d1', '#ffe3ef', '#f593bb'],
];
const ISLE_1 = [
    'Happy',
    'Sunny',
    'Red',
    'Big',
    'Magic',
    'Lost',
    'Golden',
    'Secret',
    'Silly',
    'Brave',
    'Frosty',
    'Dragon',
    'Pirate',
    'Star',
  ],
  ISLE_2 = ['Hill', 'Land', 'Rock', 'Bay', 'Camp', 'Nest', 'Cove', 'Forest', 'Castle', 'Town', 'Garden'];
// isle: 0 for no name yet, or 1 + first word * 11 + second word
const isleName = n => (n ? `${ISLE_1[Math.floor((n - 1) / ISLE_2.length)]} ${ISLE_2[(n - 1) % ISLE_2.length]}` : '');
// Gifts to leave on a friend's island. The notes are ready-made, so nobody can be unkind.
const GIFT_KINDS = ['🌷', '🎈', '🐚', '⭐'];
const NOTES = [
  'I like your island!',
  'You are a good friend!',
  'I had fun with you!',
  'You read so well!',
  'What a big job! Well done!',
  'Your pets are the best!',
  'Come and see my island!',
  'Let us play again soon!',
];
const MAX_GIFTS = 6;
const cleanGift = g => ({ kind: int(g?.kind, GIFT_KINDS.length - 1), note: int(g?.note, NOTES.length - 1) });
const cleanDecor = d => ({
  spots: Array.isArray(d?.spots)
    ? Array.from({ length: HOME.length + 1 }, (_, i) => {
        const n = int(d.spots[i], 999999);
        return n ? placeAt(n % 1000, Math.floor(n / 1000)) : 0;
      })
    : [],
  land: int(d?.land, LANDS.length - 1),
  isle: int(d?.isle, ISLE_1.length * ISLE_2.length),
  plans: cleanPlans(d?.plans),
  gifts: Array.isArray(d?.gifts)
    ? d.gifts.slice(0, MAX_GIFTS).map(g => ({ from: String(g?.from ?? '').slice(0, 12), ...cleanGift(g) }))
    : [],
});
// A place on the island as one number, never out at sea.
const placeAt = (x, y) => Math.round(Math.min(246, Math.max(26, x))) + 1000 * Math.round(Math.min(182, Math.max(56, y)));
let moving = -1, // the item being moved
  decorating = false,
  note = 0;
const gaveAt = {}; // friend's id: the island we were on, so it is one gift each for every island
function setDecor(change) {
  decor = { ...decor, ...change };
  saveHome();
  drawShop();
}
function moveTo(x, y) {
  const spots = Array.from({ length: HOME.length + 1 }, (_, i) => decor.spots[i] || 0);
  spots[moving] = placeAt(x, y);
  beep(660);
  setDecor({ spots });
}
// Arrow keys move an item too.
function nudgeItem(key) {
  if (visit !== 'me' || moving < 0) return false;
  const [x, y] = spotOf(decor, moving);
  moveTo(x + ({ ArrowLeft: -8, ArrowRight: 8 }[key] || 0), y + ({ ArrowUp: -8, ArrowDown: 8 }[key] || 0));
  return true;
}
function tapHome(px, py) {
  if (visit === 'kingdom') return tapKingdom(px, py);
  const d = homeOf(visit)?.decor;
  if (!d) return;
  if (moving >= 0) return moveTo(px, py + 8); // things stand on the spot, so aim for their middle
  const gift = d.gifts.findIndex((_, i) => Math.hypot(px - giftX(i), py - 36) < 10);
  if (gift >= 0) return toast(giftText(d.gifts[gift]));
  if (visit !== 'me' || decorating || planning) return;
  // tapping something you own picks it, the nearest in front first
  const hit = HOME.map(([, , , , w, h], i) => ({ i, w, h, at: spotOf(d, i) }))
    .filter(({ i, w, h, at: [x, y] }) => has(home, i) && Math.abs(px - x) <= (w / 2) * SMALL && py <= y && py >= y - h * SMALL)
    .sort((a, b) => b.at[1] - a.at[1])[0];
  const [towerX, towerY] = spotOf(d, TOWER_AT);
  if (!hit && floors && Math.abs(px - towerX) < 14 && py <= towerY && py > towerY - 80 * SMALL) {
    choice = TOWER_AT;
    return drawShop();
  }
  if (!hit) return;
  choice = hit.i;
  drawShop();
}
const giftText = g => `${GIFT_KINDS[g.kind]} ${g.from}: ${NOTES[g.note]}`;
const giftX = i => 46 + i * 36;
function gotGift(p) {
  decor = { ...decor, gifts: [{ from: p.name, kind: p.give.kind, note: p.give.note }, ...decor.gifts].slice(0, MAX_GIFTS) };
  save();
  if (visit === 'me' && moving < 0) drawShop();
  tellNews(`🎁 ${p.name} left a gift at your home!`);
  beep(784, 988, 1175);
}
function leaveGift(kind) {
  gaveAt[visit] = world.seed;
  me = { ...me, give: { to: visit, n: me.give.n + 1, kind, note } };
  toast(`${GIFT_KINDS[kind]} You left a gift for ${players[visit].name}!`);
  beep(784, 988, 1175);
  sync();
  drawShop();
}
const rowOf = (...items) => {
  const e = Object.assign(document.createElement('div'), { className: 'actions' });
  e.append(...items);
  return e;
};
// The page for the island's name and ground, and the notes friends have left.
function decorRows() {
  const n = Math.max(0, decor.isle - 1),
    a = Math.floor(n / ISLE_2.length),
    b = n % ISLE_2.length,
    turn = (x, y) => () => setDecor({ isle: 1 + (x % ISLE_1.length) * ISLE_2.length + (y % ISLE_2.length) }),
    notes = decor.gifts.map(g => wide(giftText(g)));
  return [
    text('Name your island:'),
    rowOf(
      button(`${decor.isle ? ISLE_1[a] : '?'} ▶`, turn(decor.isle ? a + 1 : 0, b), 'Change the first word'),
      button(`${decor.isle ? ISLE_2[b] : '?'} ▶`, turn(a, decor.isle ? b + 1 : 0), 'Change the last word'),
    ),
    text('Pick the ground:'),
    rowOf(
      ...LANDS.map(([name, icon], i) => {
        const e = button(icon, () => setDecor({ land: i }), name);
        e.setAttribute('aria-pressed', i === decor.land);
        return e;
      }),
    ),
    text(notes.length ? '🎁 From your friends:' : '🎁 Friends can leave gifts here when they visit!'),
    ...notes,
  ];
}
const has = (built, i) => ((built >> i) & 1) === 1;
const bitsOf = (kind, list = owned) =>
  list.reduce((n, x) => (String(x).startsWith(kind + ':') ? n | (1 << Number(x.split(':')[1])) : n), 0); // which pets or capes I have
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
  moving = -1;
  decorating = planning = false;
  if (!world) {
    // from the start screen
    $('lobby').hidden = true;
    $('game').hidden = false;
    $('game').classList.add('visiting');
    scrollTo(0, 0);
  }
  const next = HOME.findIndex((_, i) => !has(home, i));
  choice = next < 0 ? TOWER_AT : next; // the first thing still to build
  drawShop();
}
// A game started or stopped while a home was on screen.
function leaveHome() {
  visit = null;
  moving = -1;
  decorating = planning = false;
  $('home').hidden = true;
  $('game').classList.remove('visiting');
}
function closeHome() {
  visit = null;
  moving = -1;
  decorating = planning = false;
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
const text = t => Object.assign(document.createElement('span'), { textContent: t });
const wide = t => Object.assign(text(t), { className: 'wallet' }); // on a line of its own
const myWallet = () => wide(['💎\u00a0' + purse, ...Object.entries(points).map(([k, n]) => `${SUBJECTS[k].icon}\u00a0${n}`)].join('  '));
// The panel beside the island. It shows one page at a time: a friend's home, moving, my island, or one thing to build.
function drawShop() {
  const back = button(world ? 'Back to the game' : 'Back', closeHome),
    show = (...rows) => $('home').replaceChildren(...rows);
  $('home').hidden = false;
  const kingdom = button('🌉 Kingdom', () => openHome('kingdom'));
  if (visit === 'kingdom')
    return show(
      myWallet(),
      ...kingdomRows(),
      rowOf(
        button('🏠 My home', () => openHome()),
        back,
      ),
    );
  if (visit !== 'me') return show(...visitRows(), rowOf(kingdom, back));
  if (moving >= 0) return show(...moveRows());
  const swap = button(decorating ? '🔨 Build' : '🎨 My island', () => {
      decorating = !decorating;
      planning = false;
      drawShop();
    }),
    plans = button(planning ? '🔨 Build' : '📋 Plans', () => {
      planning = !planning;
      decorating = false;
      drawShop();
    }),
    foot = rowOf(swap, plans, kingdom, back);
  if (planning) return show(...planRows(), foot);
  if (decorating) return show(...decorRows(), foot);
  const turn = d => () => {
      choice = (choice + d + HOME.length + 1) % (HOME.length + 1);
      drawShop();
    },
    next = nextRank(),
    left = next && next[0] - countBits(home) - countBits(gild),
    isTower = choice === TOWER_AT,
    shift = button('✋ Move it', () => {
      moving = choice;
      drawShop();
    });
  shift.hidden = isTower ? !floors : !has(home, choice);
  show(
    wide(`👑 ${rankOf({ home, gild })}` + (next ? `. ${left} more to be a ${next[1]}!` : '. You did it all!')),
    myWallet(),
    rowOf(button('◀', turn(-1), 'Back one'), text(isTower ? 'tower' : HOME[choice][0]), button('▶', turn(1), 'Next one')),
    ...(isTower ? towerRows() : itemRows()),
    shift,
    foot,
  );
}
// Visiting a friend: leave a gift.
function visitRows() {
  if (!players[visit]) return [text(`🏠 This is ${homeOf(visit)?.name}'s home!`), wide('This is how it was the last time you met.')];
  const who = players[visit].name,
    left = gaveAt[visit] === world?.seed;
  return [
    text(`🏠 This is ${who}'s home!`),
    ...(left
      ? [text('🎁 You left a gift! You can leave one more on the next island.')]
      : [
          text('Pick a note, then leave a gift:'),
          button(`💬 ${NOTES[note]} ▶`, () => {
            note = (note + 1) % NOTES.length;
            drawShop();
          }),
          rowOf(...GIFT_KINDS.map((g, i) => button(g, () => leaveGift(i), `Leave ${['a flower', 'a balloon', 'a shell', 'a star'][i]}`))),
        ]),
  ];
}
function moveRows() {
  return [
    text(`✋ Tap where the ${moving === TOWER_AT ? 'tower' : HOME[moving][0]} goes!`),
    button('✅ Done', () => {
      moving = -1;
      drawShop();
    }),
    button('↩ Put it back', () => {
      const spots = decor.spots.map((n, i) => (i === moving ? 0 : n));
      moving = -1;
      setDecor({ spots });
    }),
  ];
}
// One button for each thing you can pay with: gems, or any subject's points.
function payRow(cost, then) {
  return rowOf(
    ...['gems', ...Object.keys(points)].map(k => {
      const icon = SUBJECTS[k]?.icon || '💎',
        have = SUBJECTS[k] ? points[k] : purse;
      return button(
        icon,
        () => {
          if (have < cost) return toast(`You need ${cost - have} more ${icon}.`);
          SUBJECTS[k] ? (points[k] -= cost) : (purse -= cost);
          then();
          saveHome();
          drawShop();
        },
        `Pay with ${SUBJECTS[k] ? SUBJECTS[k].name + ' points' : 'gems'}`,
      );
    }),
  );
}
function towerRows() {
  const cost = floorPrice(),
    built = countBits(home),
    tower = text(
      built < TOWER_FROM ? `🗼 Build ${TOWER_FROM - built} more to start a tower!` : `🗼 Tower floor ${floors + 1}. Pay ${cost} with:`,
    ),
    coins = payRow(cost, () => {
      floors++;
      beep(440 + (floors % 12) * 40, 660 + (floors % 12) * 40);
      if (floors % 10 === 0) toast(`🗼 ${floors} floors! What a tower!`);
    });
  coins.hidden = built < TOWER_FROM;
  return [tower, coins, wide('It has no top. Each floor makes it taller for all to see!')];
}
// One thing to build, wear and turn to gold.
function itemRows() {
  const [, price] = HOME[choice],
    mine = has(home, choice),
    money = coin(choice);
  const pay = n => (HOME[choice][7] ? (points[HOME[choice][7]] -= n) : (purse -= n)),
    grew = was => {
      const now = rankOf({ home, gild });
      if (now === was) return;
      toast(`🎉 Your ${was} is now a ${now}!`);
      beep(523, 659, 784, 1047, 1319);
    };
  const gift = giftOf(choice),
    worn = me.look[gift.slot] === gift.n,
    what =
      { golden: '✨ gold stars around you', big: '🐾 a big pet', jumpy: '🐾 a jumpy pet' }[gift.name] ||
      (gift.slot === 'glow' ? `✨ ${gift.name} around you` : `🐾 ${gift.name} for your pet`),
    more = `👑 +1 for your kingdom${SEATS[HOME[choice][0]] ? ', 🎈 a place for friends to play' : ''}`;
  const buy = button(mine ? `${worn ? 'Take off' : 'Put on'}: ${what}` : `Get it: ${money.icon} ${price}`, () => {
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
  plate.hidden = !mine || has(gild, choice);
  // what it does: the next thing to get, whether that is the building or its golden look
  const info = mine
    ? plate.hidden
      ? '🌟 Golden! You did it all here.'
      : `Golden gives: 🌟 a gold shine, 👑 +1 for your kingdom`
    : `It gives: ${what}, ${more}`;
  return [buy, plate, wide(info)];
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
    decor,
    gave,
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
      ctx.fillRect(dx, dy, w, h);
    };
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(SMALL, SMALL);
  shadow(0, 0, 26);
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
  mini(held('golden axe'), 0, -8 * seen + (calm ? 0 : Math.sin(t * 2)), 0.7);
  ctx.restore();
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
// Gifts stand in a row on the far beach, each with the name of who left it.
const GIFT_ART = [
  r => (r(5, 0, 4, 2, '#e8483f'), r(4, 2, 6, 4, '#ff6fae'), r(6, 6, 2, 8, LEAF), r(3, 9, 3, 2, LEAF), r(8, 8, 3, 2, LEAF)),
  r => (r(4, 0, 6, 1, '#5a55c9'), r(3, 1, 8, 6, '#7a75ee'), r(5, 7, 4, 1, '#5a55c9'), r(4, 2, 2, 2, '#ffffff'), r(6, 8, 1, 6, '#ffffff')),
  r => (
    r(5, 4, 4, 1, '#f59a23'),
    r(3, 5, 8, 3, '#ffc98a'),
    r(1, 8, 12, 4, '#ffb066'),
    r(4, 6, 1, 6, '#e0812f'),
    r(9, 6, 1, 6, '#e0812f'),
    r(5, 12, 4, 2, '#f59a23')
  ),
  r => (
    r(6, 1, 2, 3, '#ffc93c'),
    r(1, 4, 12, 3, '#ffe14d'),
    r(3, 7, 8, 3, '#ffe14d'),
    r(2, 10, 4, 3, '#ffc93c'),
    r(8, 10, 4, 3, '#ffc93c')
  ),
];
function drawGift(g, x, y, t) {
  put(sprite('gift-' + g.kind, 14, 14, GIFT_ART[g.kind]), x, y - 4 - (calm ? 0 : Math.abs(Math.sin(t * 2))));
  label(g.from, x, y + 3, 5.5, '#ffe89a');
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
function drawSea(t) {
  cam.x = cam.y = 0;
  ctx.fillStyle = '#4aa3df';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 40; i++)
    crest(
      ((i * 71 + (calm ? 0 : t * 6)) % (VIEW_W + 14)) - 14,
      ((i * 37) % VIEW_H) + (calm ? 0 : Math.sin(t * 2 + i) * 1.5),
      12,
      i % 3 ? 2 : 3,
      '#8fd0f5',
    );
}
function drawHome(t) {
  if (visit === 'kingdom') return drawKingdom(t);
  const p = homeOf(visit);
  if (!p) return closeHome(); // they left
  drawSea(t);
  drawIsland(p, t);
  label(
    `👑 ${isleName(p.decor.isle) || p.name || 'My'}: ${rankOf(p)}`,
    VIEW_W / 2,
    14,
    Math.max(8, (13 * VIEW_W) / $('map').clientWidth),
    '#ffe89a',
  );
}
// Anyone's island.
function drawIsland(p, t) {
  const [, , edge, beach, soil, specks] = LANDS[p.decor.land];
  const box = (x, y, w, h, c) => {
    ctx.fillStyle = c;
    ctx.fillRect(x, y, w, h);
  };
  for (const [m, c] of [
    [0, edge],
    [3, beach],
    [10, soil],
  ]) {
    box(14 + m, 26 + m, 236 - 2 * m, 148 - 2 * m, c);
    box(22 + m, 20 + m, 220 - 2 * m, 160 - 2 * m, c);
  }
  for (let i = 0; i < 50; i++) box(34 + ((i * 47) % 200), 40 + ((i * 29) % 118), 2, 1, specks);
  const list = HOME.flatMap(([name, , , , w, h, draw], i) => {
    const [x, y] = spotOf(p.decor, i);
    const bob = name === 'balloon' && !calm ? Math.round(Math.sin(t) * 3) : 0;
    const ghost = visit === 'me' && !decorating && !planning && i === choice && !has(p.home, i);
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
                  mini(golden(name), x + dx, y + dy + bob, SMALL);
              mini(sprite('home-' + name, w, h, draw), x, y + bob, SMALL);
              if (has(p.gild, i) && !calm && Math.sin(t * 2 + i * 2) > 0.3)
                put(bit('golden'), x + Math.sin(i + Math.floor(t)) * w * 0.4 * SMALL, y - h * 0.6 * SMALL);
              ctx.globalAlpha = 1;
            },
          ],
        ]
      : [];
  });
  // the owner and every pet they have found wander about
  const roam = (i, speed) => [136 + Math.sin(t * speed + i * 2.3) * (46 + ((i * 17) % 40)), 118 + Math.cos(t * speed * 0.8 + i * 1.7) * 30];
  const found = petsOf(p),
    monsters = monstersOf(p),
    crowd = found.length + monsters;
  found.forEach((i, n) => {
    const steps = planOf(p, i),
      walk = roam(i, calm ? 0 : 0.3 + (i % 3) * 0.08),
      { x, y, front, sat, nap } = steps ? following(p, steps, walk, t) : playing(p, n, crowd, walk, t);
    list.push([
      front,
      () => {
        if (!sat) shadow(x, y, 8);
        drawPet(
          put,
          { pet: i, extra: i === p.look.pet ? p.look.extra : 0 },
          x,
          y - (calm || sat ? 0 : Math.abs(Math.sin(t * 5 + i)) * 2),
          t,
        );
        if (nap) label('zzz', x + 8, y - 18, 6);
        showStep(p, x, y, i, t);
      },
    ]);
  });
  list.push([170, () => drawTrophies(p.wins)]);
  const [towerX, towerY] = spotOf(p.decor, TOWER_AT);
  if (p.floors) list.push([towerY, () => drawTower(p.floors, towerX, towerY, t)]);
  list.push([999, () => p.decor.gifts.forEach((g, i) => drawGift(g, giftX(i), 42, t + i))]);
  // monsters you have befriended move in, up to six. Befriend one again and it gets a crown.
  for (let i = 0; i < monsters; i++) {
    const steps = planOf(p, 100 + i),
      walk = roam(i + 11, calm ? 0 : 0.16),
      { x, y, front, size, sat, nap } = steps ? following(p, steps, walk, t) : playing(p, found.length + i, crowd, walk, t),
      img = boss(i, 'happy'),
      hop = calm || sat ? 0 : Math.abs(Math.sin(t * 3 + i)) * 2;
    list.push([
      front,
      () => {
        if (!sat) shadow(x, y, 14);
        mini(img, x, y - hop, size / 2);
        if (p.best - 1 > i + THEMES.length) mini(crown(), x, y - (img.height / 2) * size - hop + 3, 0.6);
        if (nap) label('zzz', x + 10, y - 26, 6);
        showStep(p, x, y, 100 + i, t);
      },
    ]);
  }
  const you = heroSpot(p, t);
  list.push([
    you.front,
    () => {
      const hop = calm ? 0 : Math.abs(Math.sin(t * 2.5));
      if (you.size > 0.95) shadow(you.x, you.y, 12);
      ctx.save();
      ctx.translate(you.x, you.y - hop);
      ctx.scale(you.size, you.size);
      drawGlow(put, p.look, 0, 0, t, false);
      drawCape(put, p.look, 0, 0);
      put(hero(p.look), 0, 0);
      drawGlow(put, p.look, 0, 0, t, true);
      ctx.restore();
    },
  ]);
  list.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  if (visit === 'me' && moving >= 0) {
    // a ring under the thing being moved
    const [x, y] = spotOf(p.decor, moving);
    ctx.strokeStyle = '#e8483f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(x, y, 20 + (calm ? 0 : Math.sin(t * 5) * 2), 8, 0, 0, 7);
    ctx.stroke();
  }
}
