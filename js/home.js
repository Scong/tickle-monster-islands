// The home island: everyone has their own, where their monsters live. Gems build it, and friends can visit.

let choice = 0;
// ---------- making it yours ----------
const LANDS = [
  // name, icon, edge, beach, ground, specks, what is on it
  ['Grass', '🌱', '#c9b273', '#ecd7a2', '#93c25b', '#5f9440', 'tuft'],
  ['Sand', '🏖️', '#b8905a', '#e3bf78', '#f0d592', '#d3ae62', 'ripple'],
  ['Snow', '❄️', '#8fb4d6', '#cfe6f7', '#eef6fc', '#c6dcef', 'glint'],
  ['Moon', '🌙', '#5a5a86', '#8c8cb5', '#c3bfe0', '#a19bc8', 'crater'],
  ['Candy', '🍭', '#c9568a', '#ffb3d1', '#ffcfdf', '#ee93b6', 'tuft'],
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
// Until version 82 there were 20 buildings, and the tower and the plants came right after them.
const spotsNow = list => (list.length && list.length < ALL_SPOTS ? [...list.slice(0, 20), 0, 0, 0, 0, ...list.slice(20)] : list);
const cleanDecor = d => ({
  ...cleanKitchen(d),
  spots: Array.isArray(d?.spots)
    ? Array.from({ length: ALL_SPOTS }, (_, i) => {
        const n = int(spotsNow(d.spots)[i], 999999);
        return n ? placeAt(n % 1000, Math.floor(n / 1000)) : 0;
      })
    : [],
  land: int(d?.land, LANDS.length - 1),
  isle: int(d?.isle, ISLE_1.length * ISLE_2.length),
  plans: cleanPlans(d?.plans),
  beds: cleanBeds(d?.beds),
  big: int(d?.big, 2 ** HOME.length - 1), // what has been made bigger
  help: cleanHelp(d?.help), // the two that help on trips
  pal: int(d?.pal, LETTERS.length), // 1 + the monster that comes along, or 0
  gifts: Array.isArray(d?.gifts)
    ? d.gifts.slice(0, MAX_GIFTS).map(g => ({ from: String(g?.from ?? '').slice(0, 12), ...cleanGift(g) }))
    : [],
});
let moving = -1, // the item being moved
  homeTab = 'build', // or friends, look, plans, clues
  note = 0;
const gaveAt = {}; // friend's id: the island we were on, so it is one gift each for every island
function setDecor(change) {
  decor = { ...decor, ...change };
  saveHome();
  drawShop();
}
function moveTo(x, y) {
  const spots = Array.from({ length: ALL_SPOTS }, (_, i) => decor.spots[i] || 0);
  spots[moving] = placeAt(x, y);
  spreadFrom = null;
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
  if (visit === 'me' && homeTab === 'plans' && palsOf(myHome()).length) return tapPal(px, py) || setPlan({ at: placeAt(px, py + 6) });
  if (visit !== 'me' || ['look', 'plans'].includes(homeTab)) return;
  if (homeTab === 'friends' && (tapFriend(px, py) || tapStoryteller(px, py))) return;
  // tapping something you own picks it, the nearest in front first
  const hit = [
    ...HOME.flatMap(([, , , , w, h], i) => (has(home, i) ? [{ i, w, h }] : [])),
    ...PLANTS.flatMap(([, , , w, h], i) => (plantIn(myHome(), i) ? [{ i: PLANT_AT + i, w, h }] : [])),
  ]
    .map(x => ({ ...x, at: spotOf(d, x.i) }))
    .filter(({ i, w, h, at: [x, y] }) => Math.abs(px - x) <= (w / 2) * sizeOf(i, myHome()) && py <= y && py >= y - h * sizeOf(i, myHome()))
    .sort((a, b) => b.at[1] - a.at[1])[0];
  const [towerX, towerY] = spotOf(d, TOWER_AT);
  if (!hit && floors && Math.abs(px - towerX) < 14 && py <= towerY && py > towerY - 80 * SMALL) {
    choice = TOWER_AT;
    return toTab('build');
  }
  if (!hit) return tapFriend(px, py) || tapStoryteller(px, py);
  choice = hit.i;
  toTab('build');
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
// Everything I have, moved apart to fill the island, in the same order as before. Once more puts it back.
let spreadFrom = null;
function spreadOut() {
  const p = myHome(),
    mine = [...Array(ALL_SPOTS).keys()].filter(i => (i < TOWER_AT ? has(home, i) : i === TOWER_AT ? floors : plantIn(p, i - PLANT_AT))),
    at = mine.map(i => spotOf(p.decor, i)),
    // by their place in line, so a crowd in one corner gets room too
    fit = (k, from, to) => {
      const line = at.map((_, n) => n).sort((a, b) => at[a][k] - at[b][k]);
      return at.map((_, n) => from + (line.indexOf(n) / Math.max(1, at.length - 1)) * (to - from));
    };
  const spots = Array.from({ length: ALL_SPOTS }, (_, i) => decor.spots[i] || 0);
  if (!spreadFrom && mine.length > 1) {
    const xs = fit(0, 48, 298),
      ys = fit(1, 74, 214);
    spreadFrom = [...spots];
    mine.forEach((i, n) => (spots[i] = placeAt(...awayFromPip(xs[n], ys[n]))));
    setDecor({ spots });
  } else if (spreadFrom) {
    const back = spreadFrom;
    spreadFrom = null;
    setDecor({ spots: back });
  }
}
// Pip does not move, so things land beside it.
const awayFromPip = (x, y) =>
  Math.abs(x - PIP_AT[0]) < 40 && Math.abs(y - PIP_AT[1]) < 24 ? [x < PIP_AT[0] ? PIP_AT[0] - 42 : PIP_AT[0] + 42, y] : [x, y];
// The page for the island's name and ground, and the notes friends have left.
function decorRows() {
  const n = Math.max(0, decor.isle - 1),
    a = Math.floor(n / ISLE_2.length),
    b = n % ISLE_2.length,
    turn = (x, y) => () => setDecor({ isle: 1 + (x % ISLE_1.length) * ISLE_2.length + (y % ISLE_2.length) }),
    notes = decor.gifts.map(g => wide(giftText(g)));
  return [
    button(spreadFrom ? '↩️ Put it all back' : '↔️ Spread it all out', spreadOut),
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
    songRow(),
  ];
}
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
  [48, 'Kingdom of the Stars'],
];
const countBits = n => HOME.filter((_, i) => has(n, i)).length;
// When everything is golden the tower goes on giving crowns, and every few crowns are a star, so there is always a next thing.
const CROWN_FLOORS = 3,
  STAR_CROWNS = 4;
const crownsOf = p => countBits(p.home) + countBits(p.gild) + Math.floor((p.floors || 0) / CROWN_FLOORS);
function rankAt(crowns) {
  const [top, name] = RANKS.at(-1),
    stars = Math.floor((crowns - top) / STAR_CROWNS);
  return stars > 0 ? [top + stars * STAR_CROWNS, `${name} ⭐${stars}`] : RANKS.findLast(([n]) => crowns >= n);
}
const rankOf = p => rankAt(crownsOf(p))[1];
// The tower never ends: each floor costs a little more, up to a limit.
const TOWER_FROM = 8; // things to build before it opens
const floorPrice = () => Math.min(50, 20 + 2 * floors);
const nextRank = crowns => RANKS.find(([n]) => crowns < n) || rankAt(rankAt(crowns)[0] + STAR_CROWNS);
// How far along something is, from 0 to 1.
function meter(part, name) {
  const fill = document.createElement('i'),
    bar = Object.assign(document.createElement('div'), { className: 'bar' });
  fill.style.width = `${Math.round(Math.min(1, part) * 100)}%`;
  bar.append(fill);
  bar.setAttribute('role', 'img');
  bar.setAttribute('aria-label', name);
  return bar;
}
// What your island is now, what comes next, and how it works.
function rankRows(crowns, next) {
  const [from, now] = rankAt(crowns),
    how = document.createElement('details');
  how.append(
    Object.assign(document.createElement('summary'), { textContent: '👑 How do I get crowns?' }),
    para('🔨 Build a new thing: 👑 +1'),
    para('✨ Then make it golden: 👑 +1 more'),
    para(`🗼 Each ${CROWN_FLOORS} tower floors: 👑 +1, with no end`),
    para(RANKS.map(([n, name]) => `${crowns >= n ? '✅' : '🔒'} ${n} 👑 ${name}`).join('\n')),
  );
  how.className = 'how';
  return [
    wide(`Your island is a ${now}. ${next[0] - crowns} more 👑 to be a ${next[1]}!`),
    meter((crowns - from) / (next[0] - from), `${crowns} of ${next[0]} crowns`),
    how,
  ];
}
function addGems(n) {
  if (!n) return;
  purse = Math.min(purse + n, 9999);
  if (world) save(); // on the start screen the name may have changed, so there saveHome() does it
}
function openHome(id = 'me') {
  if (world && !visit) logEvent('home');
  setZoom(1);
  if (atlas) closeMap();
  showScore(null);
  $('toast').hidden = $('note').hidden = true;
  $('over').classList.remove('tall');
  visit = id;
  moving = -1;
  if (id === 'me') settlePlants();
  homeTab = id !== 'me' ? 'build' : neighbors().length ? 'friends' : 'clues';
  if (!world) {
    // from the start screen
    holdBack();
    $('lobby').hidden = true;
    $('game').hidden = false;
    $('game').classList.add('visiting');
    scrollTo(0, 0);
  }
  const next = HOME.findIndex((_, i) => !has(home, i));
  choice = next < 0 ? TOWER_AT : next; // the first thing still to build
  drawShop();
  if (session.partyDue >= 0 && id === 'me') startParty(session.partyDue);
}
// A game started or stopped while a home was on screen.
function leaveHome() {
  visit = null;
  moving = -1;
  homeTab = 'build';
  $('home').hidden = true;
  $('game').classList.remove('visiting');
}
function closeHome() {
  visit = null;
  moving = -1;
  homeTab = 'build';
  $('home').hidden = true;
  if (!world) {
    $('game').classList.remove('visiting');
    $('game').hidden = true;
    $('lobby').hidden = false;
    drawParts();
  } else {
    setZoom(1);
    showNote();
    drawNote();
  }
}
const text = t => Object.assign(document.createElement('span'), { textContent: t });
const wide = t => Object.assign(text(t), { className: 'wallet' }); // on a line of its own
// The panel beside the island. It shows one page at a time: a friend's home, moving, my island, or one thing to build.
function drawShop() {
  const back = button(world ? '◀\nGame' : '◀\nStart', closeHome, world ? 'Back to the game' : 'Back to the start page'),
    show = (...rows) => $('home').replaceChildren(...rows);
  $('home').hidden = false;
  if (moving >= 0) return show(...moveRows());
  const page = visit === 'kingdom' ? 'castle' : visit !== 'me' ? '' : homeTab,
    tab = (icon, name, id, ...inside) => {
      const b = button(`${icon}\n${name}`, () => {
        openHome(id === 'castle' ? 'kingdom' : 'me');
        homeTab = id;
        drawShop();
      });
      b.setAttribute('aria-pressed', [id, ...inside].includes(page));
      return b;
    },
    tabs = Object.assign(
      rowOf(
        tab(visit === 'me' && hasMail() ? '💌' : '💛', 'Friends', 'friends', 'clues'),
        tab('🔨', 'Build', 'build', 'look'),
        tab('📋', 'Plans', 'plans'),
        tab('🏰', 'Family', 'castle'),
        back,
      ),
      { className: 'tabs' },
    );
  const rows = { castle: kingdomRows, '': visitRows, friends: friendRows, plans: planRows, look: decorRows, clues: notebookRows }[page];
  if (rows) return show(tabs, ...rows());
  const crowns = crownsOf(myHome()),
    next = nextRank(crowns),
    isTower = choice === TOWER_AT,
    plant = choice - PLANT_AT,
    shift = button('✋ Move it', () => {
      moving = choice;
      drawShop();
    });
  shift.hidden = plant >= 0 ? !plantIn(myHome(), plant) : isTower ? !floors : !has(home, choice);
  show(
    tabs,
    wide(`💎\u00a0${purse}   👑\u00a0${crowns}`),
    shelf(),
    wide(capital(thingName(choice))),
    ...(plant >= 0 ? plantRows(plant) : isTower ? towerRows() : itemRows()),
    shift,
    ...rankRows(crowns, next),
    button('🎨 Name, ground and music', () => toTab('look')),
  );
}
const homeArt = name => textured('home-' + name, ...HOME.find(x => x[0] === name).slice(4, 7));
// A picture of thing i.
const thing = i => picture(homeArt(HOME[i][0]));
function picture(art) {
  const c = Object.assign(document.createElement('canvas'), { width: 64, height: 64 }),
    g = c.getContext('2d'),
    k = 60 / Math.max(art.width, art.height);
  g.imageSmoothingEnabled = false;
  g.drawImage(art, 32 - (art.width * k) / 2, 62 - art.height * k, art.width * k, art.height * k);
  return c;
}
// Everything there is to build, as pictures. Green is yours, gold is golden, and pale costs more than you have.
function shelf() {
  const e = Object.assign(document.createElement('div'), { className: 'shelf' });
  e.append(
    ...HOME.map(([name, price], i) => {
      const state = has(gild, i) ? 'golden' : has(home, i) ? 'mine' : purse < price ? 'later' : '',
        b = button('', () => pickItem(i), `${name}${{ golden: ', golden', mine: ', yours', later: ', not enough yet' }[state] || ''}`);
      b.append(thing(i));
      b.className = state;
      b.setAttribute('aria-pressed', i === choice);
      return b;
    }),
    button('🗼', () => pickItem(TOWER_AT), 'tower'),
    ...PLANTS.map(([name], i) => {
      const is = plantIn(myHome(), i),
        b = button('', () => pickItem(PLANT_AT + i), `${name}${['', ', growing', ', grown'][is]}`);
      b.append(picture(plantArt(i, 2)));
      b.className = is ? 'mine' : purse < PLANT_PRICE ? 'later' : '';
      b.setAttribute('aria-pressed', choice === PLANT_AT + i);
      return b;
    }),
  );
  const tower = e.children[TOWER_AT];
  tower.setAttribute('aria-pressed', choice === TOWER_AT);
  if (countBits(home) < TOWER_FROM) tower.className = 'later';
  return e;
}
function pickItem(i) {
  choice = i;
  drawShop();
  $('home').querySelectorAll('.shelf button')[i].focus();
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
    text(`✋ Tap where the ${thingName(moving)} goes!`),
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
function grew(was) {
  const now = rankOf(myHome());
  if (now === was) return;
  toast(`🎉 Your ${was} is now a ${now}!`);
  beep(523, 659, 784, 1047, 1319);
}
function towerRows() {
  const cost = floorPrice(),
    built = countBits(home),
    tower = text(built < TOWER_FROM ? `🗼 Build ${TOWER_FROM - built} more to start a tower!` : `🗼 Tower floor ${floors + 1}`),
    more = button(`Build it: 💎 ${cost}`, () => {
      const was = rankOf(myHome());
      if (!pay(cost)) return;
      floors++;
      beep(440 + (floors % 12) * 40, 660 + (floors % 12) * 40);
      if (floors % 10 === 0) toast(`🗼 ${floors} floors! What a tower!`);
      grew(was);
      saveHome();
      drawShop();
    });
  more.hidden = built < TOWER_FROM;
  return [tower, more, wide(`Each ${CROWN_FLOORS} floors: 👑 +1. It has no top!`)];
}
// Spend gems, or say how many are missing.
function pay(n) {
  if (purse < n) toast(`You need ${n - purse} more 💎. Go on a trip to get more!`);
  else {
    purse -= n;
    return true;
  }
}
// One thing to build, wear and turn to gold.
function itemRows() {
  const [, price] = HOME[choice],
    mine = has(home, choice),
    fan = neighbors().find(i => moodAt(i) === 'open' && wishOf(i).want === HOME[choice][0]);
  const gift = giftOf(choice),
    worn = me.look[gift.slot] === gift.n,
    what =
      { golden: '✨ gold stars around you', big: '🐾 a big pet', jumpy: '🐾 a jumpy pet' }[gift.name] ||
      (gift.slot === 'glow' ? `✨ ${gift.name} around you` : `🐾 ${gift.name} for your pet`),
    more = `👑 +1${SEATS[HOME[choice][0]] ? ', 🎈 a place for friends to play' : ''}`;
  const buy = button(mine ? `${worn ? 'Take off' : 'Put on'}: ${what}` : `Get it: 💎 ${price}`, () => {
    if (mine) {
      me = { ...me, look: { ...me.look, [gift.slot]: worn ? 0 : gift.n } };
      saveHome();
      return drawShop();
    }
    const was = rankOf(myHome());
    if (!pay(price)) return;
    home |= 1 << choice;
    const two = helpersOf({ decor, home });
    if (HELPS[HOME[choice][0]] && two.length < 2 && !two.includes(choice)) pickHelp(choice);
    me = { ...me, look: { ...me.look, [gift.slot]: gift.n } }; // put it on straight away
    beep(523, 659, 784, 1047);
    saveHome();
    drawShop();
    grew(was);
    if (fan !== undefined) {
      session.friend = fan;
      toTab('friends');
    }
  });
  const plate = button(`✨ Make it golden: 💎 ${price * 2}`, () => {
    const was = rankOf(myHome());
    if (!pay(price * 2)) return;
    gild |= 1 << choice;
    beep(659, 784, 988, 1319);
    saveHome();
    drawShop();
    grew(was);
  });
  plate.hidden = !isBig(myHome(), choice) || has(gild, choice);
  // what it does: the next thing to get, whether that is the building or its golden look
  const info = mine
    ? has(gild, choice)
      ? '🌟 Golden! You did it all here.'
      : plate.hidden
        ? ''
        : `Golden gives: 🌟 a gold shine, 👑 +1`
    : `It gives: ${what}, ${more}${HOME[choice][0] === 'kitchen' ? ', 🍲 a place to cook what you grow' : ''}`;
  if (mine && session.cook && HOME[choice][0] === 'kitchen') return cookRows(); // one thing to read at a time
  return [
    ...(mine && HOME[choice][0] === 'kitchen' ? kitchenRows() : []),
    ...(fan === undefined ? [] : [wide(`💌 ${nameOf(fan)} asked for this!`)]),
    ...starRow(choice),
    ...growRows(choice),
    buy,
    plate,
    ...helpRows(choice),
    ...(info ? [wide(info)] : []),
  ];
}
function saveHome() {
  if (world) {
    save();
    return sync();
  }
  const name = readerName();
  if (!name) return;
  saves[name] = {
    ...(Object.keys(saves).includes(name) ? saves[name] : {}),
    purse,
    home,
    gild,
    decor,
    savedPlans,
    stats,
    gave,
    floors,
    points: undefined, // gems now
    bonds,
    trips,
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
  const from = homeArt(name),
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
$('myHome').onclick = () => {
  if (!readerName()) return needName(); // with no name, nothing built there could be saved
  giveUp(); // or the next try to rejoin would close it
  openHome();
};
$('homeNow').onclick = () => openHome();
const SEA = '#3f9fb0';
function drawSea(t) {
  cam.x = cam.y = 0;
  ctx.fillStyle = SEA;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  for (let i = 0; i < 40; i++)
    crest(
      ((i * 71 + (calm ? 0 : t * 6)) % (VIEW_W + 14)) - 14,
      ((i * 37) % VIEW_H) + (calm ? 0 : Math.sin(t * 2 + i) * 1.5),
      12,
      i % 3 ? 2 : 3,
      '#8fcfd8',
    );
}
function drawHome(t) {
  if (visit === 'kingdom') return drawKingdom(t);
  const p = homeOf(visit);
  if (!p) return closeHome(); // they left
  drawSea(t);
  drawIsland(p, t);
  drawLight();
  drawAir(THEMES[0].air, t);
  label(
    `👑 ${isleName(p.decor.isle) || p.name || 'My'}: ${rankOf(p)}`,
    VIEW_W / 2,
    14,
    Math.max(8, (13 * VIEW_W) / $('map').clientWidth),
    '#ffe89a',
  );
}
// Anyone's island.
const lands = {};
// Painted once for each name. where: x, y, wide and tall, in pixels
function landOf(name, [, , , sand, a, dot, detail], where) {
  if (lands[name]) return lands[name];
  const c = Object.assign(document.createElement('canvas'), { width: ISLE_W, height: ISLE_H }),
    g = c.getContext('2d'),
    r = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(x, y, w, h);
    };
  paintLand(r, 5, { water: SEA, sand, a, b: shade(a, -0.1), dot: [dot, '#ffe28a', '#f9a9ba'], detail }, ...where);
  return (lands[name] = c);
}
function drawIsland(p, t) {
  p = withBeds(p);
  ctx.drawImage(landOf(p.decor.land, LANDS[p.decor.land], ISLE_LAND), 0, 0);
  drawPaths(p);
  const room = roomOn(p),
    roam = i => strolling(room, i, t);
  const list = HOME.flatMap(([name, , , , w, h], i) => {
    const [x, y] = spotOf(p.decor, i),
      size = sizeOf(i, p);
    const bob = name === 'balloon' && !calm ? Math.round(Math.sin(t) * 3) : 0,
      sway = name === 'flying ship' && !calm ? (drift(t) * size) / SMALL : 0;
    const ghost = visit === 'me' && homeTab === 'build' && i === choice && !has(p.home, i);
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
                  mini(golden(name), x + dx + sway, y + dy + bob, size);
              mini(homeArt(name), x + sway, y + bob, size);
              if (!ghost) LIVE[name]?.(x, y, size, calm ? 0 : t);
              if (!ghost && !miniature)
                for (let n = starsOn(p, i), k = 0; k < n; k++) mini(bit('golden'), x + (k - (n - 1) / 2) * 6, y - h * size - 2 + bob, 0.7);
              if (has(p.gild, i) && !calm && Math.sin(t * 2 + i * 2) > 0.3)
                put(bit('golden'), x + Math.sin(i + Math.floor(t)) * w * 0.4 * size, y - h * 0.6 * size);
              ctx.globalAlpha = 1;
            },
          ],
        ]
      : [];
  });
  const ripe = visit === 'me' && !miniature ? ripeNow() : [];
  PLANTS.forEach((_, i) => {
    const is = plantIn(p, i),
      [x, y] = spotOf(p.decor, PLANT_AT + i);
    if (is)
      list.push([
        y,
        () => {
          mini(plantArt(i, is), x, y, SMALL);
          if (visit === 'me' && ripe.includes(i))
            label('🧺', x, y - PLANTS[i][4] * SMALL - 3 - (calm ? 0 : Math.abs(Math.sin(t * 2 + i)) * 2), 8);
        },
      ]);
  });
  // the owner and every pet they have found wander about
  const found = petsOf(p),
    monsters = monstersOf(p),
    crowd = found.length + monsters;
  found.forEach((i, n) => {
    const planned = stepsOf(p, i).length,
      walk = roam(n),
      { x, y, front, sat, shout, turn = 1 } = planned ? following(p, i, walk, t) : playing(p, n, crowd, walk, t);
    list.push([
      front,
      () => {
        if (!sat) shadow(x, y, 8);
        const up = calm || sat || planned ? 0 : Math.abs(Math.sin(t * 5 + i)) * 2;
        drawPal(x, y, turn, shout, i, () => drawPet(put, { ...p.look, pet: i, extra: i === p.look.pet ? p.look.extra : 0 }, x, y - up, t));
      },
    ]);
  });
  addStorytellers(list, p, t);
  addGuestsAtHome(list, p, t);
  list.push([170, () => drawTrophies(p.wins)]);
  const [towerX, towerY] = spotOf(p.decor, TOWER_AT);
  if (p.floors) list.push([towerY, () => drawTower(p.floors, towerX, towerY, t)]);
  list.push([998, () => drawParty(t)]);
  if (partying()) list.push(session.feast ? [996, () => drawFeast(t)] : [CAKE_Y, () => drawCake(t)]);
  list.push([999, () => p.decor.gifts.forEach((g, i) => drawGift(g, giftX(i), 42, t + i))]);
  // monsters you have befriended move in, up to six. Befriend one again and it gets a crown.
  for (let i = 0; i < monsters; i++) {
    const planned = stepsOf(p, 100 + i).length,
      walk = roam(found.length + i),
      { x, y, front, size, sat, shout, turn = 1 } = planned ? following(p, 100 + i, walk, t) : playing(p, found.length + i, crowd, walk, t),
      img = boss(i, 'happy'),
      glad = visit === 'me' && !miniature && isJoyful(i),
      hop = calm || sat || planned ? 0 : Math.abs(Math.sin(t * (partying() || glad ? 6 : 3) + i)) * (partying() || glad ? 7 : 2);
    list.push([
      front,
      () => {
        if (!sat) shadow(x, y, 14);
        drawPal(x, y, turn, shout, 100 + i, () => {
          mini(img, x, y - hop, size / 2);
          const news = visit === 'me' && !miniature && homeTab === 'friends' && (glad ? '❤️' : { new: '💌', ready: '💝' }[moodAt(i)]);
          if (news) label(news, x, y - 28 - hop, 8);
          if (p.best - 1 > i + THEMES.length) mini(crown(), x, y - (img.height / 2) * size - hop + 3, 0.6);
        });
      },
    ]);
  }
  const you = heroSpot(p, t);
  list.push([
    you.front,
    () => {
      const hop = calm ? 0 : Math.abs(Math.sin(t * 2.5));
      if (you.size > 0.95) {
        // a soft ring of light, so you can find yourself in a crowd
        ctx.fillStyle = '#fff3b0b0';
        ctx.beginPath();
        ctx.ellipse(you.x, you.y - 1, 15, 6, 0, 0, 7);
        ctx.fill();
        shadow(you.x, you.y, 12);
      }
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
  label(p.name || 'You', you.x, you.y + 7, 8, '#ffe14d');
  if (homeTab === 'plans' && visit === 'me' && !miniature) showStep(p, t); // on top of everything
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
