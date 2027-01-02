// The shared island. The host's browser owns it: guests send where they are, and get the whole world back.

// ---------- shared world ----------
// The host's browser owns the world. Guests send where they are; the host sends everything back.
// What the monster does while it can't be tickled.
const moodNow = () => moodOf(world.island, world.pops);
function setWorld(next) {
  const sailed = world?.layout === 'ship' && (pirateDay(world.seed) ? 'pirate' : 'bakery'); // finishing the boat means sailing it to the next island
  const from = world?.island,
    won = !!world && portalOpen(), // or we came by the sea map
    fresh = next.seed !== world?.seed;
  const before = fresh ? null : { ...world, awake: bossAwake(), portal: portalOpen() };
  world = next;
  if (!from) logEvent('start');
  if (fresh) enterIsland(from, sailed, won);
  else celebrate(before);
  timePuzzle();
  hud();
  drawNote();
}
// Island news is read aloud to someone who isn't reading yet.
function tellNews(text, still) {
  news(text, still);
  if (listening())
    speakNews(
      text
        .replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu, '')
        .trim()
        .replace(/\S+( · \S+)+/g, sayLine) + (stage()?.type === 'sort' ? ` ${stage().ask}.` : ''),
    );
}
const GUS_SISTER = 10; // the island where the one from the letters turns up
function enterIsland(from, sailed, won) {
  // from: the island we just left, if any
  map = makeMap(world.seed, world.gems, world.layout);
  for (const c of world.cut) map.blocked.delete(c);
  me = { ...me, cell: map.start, seed: world.seed, tickles: 0 };
  $('rest').hidden = true;
  if (won) trips++;
  const far = Math.max(0, Math.round((W * H - 150) / 20)); // big islands need more walking
  if (won) steps += far;
  else if (!from) steps = Math.max(steps, START_STEPS + far); // enough to begin with, but reloading adds none
  walking++;
  charmsOnIsland(won);
  turns = 0;
  zaps = [];
  bits = [];
  bossAt = null;
  paintGround();
  save();
  found = new Set();
  newGuest();
  newErrand();
  dial = [1, 1, 1];
  waiting = [];
  headline = null;
  $('toast').hidden = true;
  const hello = stage()
    ? (world.layout === 'ship'
        ? pirateDay(world.seed)
          ? `🏴‍☠️ ${BOAT_HELLO[1]} `
          : `🥐 ${BOAT_HELLO[0]} `
        : LAYOUTS[world.layout].hello || '') + QUEST_NEWS[stage().type](stage())
    : from || hasGoldAxe()
      ? `🏝️ Welcome to ${theme().name}!`
      : '🌪️ A storm blew the Big Book apart! Each monster has a page. Talk to it, and make it laugh!';
  let help = '';
  const greet = () => {
    if (!inRoom() && !portalOpen()) hail();
    tellNews(hello);
    if (help) tellNews(help);
    const things = seeking().map(x => x[1]);
    if (things.length) tellNews(`🎁 Look in the chest for ${things.join(' ')}!`);
    else if (stormy()) tellNews(`${snowy() ? '🌨️ A snow storm' : '⛈️ A storm'}! Befriend ${bossName()} to make it stop!`, stormy);
    else if (notes.includes(pageId(FIRST_READ)) && !notes.includes(SEEN_END))
      tellNews('🏮 The Big Book has a new end! Tap 🏠, and then Pip.');
    else if (from && hasMail()) tellNews('💌 A letter came! Tap 🏠 to read it.');
    if (guest) tellNews(`❗ ${newsOf(guest.n)}`, () => !!guest);
    if (errand) tellNews(`❗ ${lostNews(nameOf(errand.who))}`, () => errand && !errand.asked);
  };
  if (portalOpen()) offerRoom(); // back after a reload
  if (!from || inRoom()) return greet();
  if (won) {
    powersOnIsland();
    help = [wayOnIsland(), helpOnIsland() + eatSnack()].join(' ').trim();
  }
  drawTools();
  beep(523, 659, 784, 1047);
  const trip = TRIP + (sailed ? SAIL : 0);
  const near = world.island === from + 1 || roundOf(from) === roundOf(world.island); // else only show where we land
  openMap(near ? from : world.island, trip, sailed);
  const { seed } = world;
  setTimeout(() => world?.seed === seed && greet(), trip * 1000); // once the map is out of the way
}
// What everyone reads when a monster stops being tickled, and when it can be tickled again.
const MOOD_NEWS = {
  bubble: ['🫧 * made a bubble! Walk over and pop it!', '💥 Pop! Talk to it again!'],
  shy: ['🙈 * is hiding! Find the one that wiggles!', '👀 Found you! Talk to it again!'],
  sleepy: ['😴 * fell asleep! ROAR to wake it up!', '🦖 It is awake! Talk to it again!'],
  tag: ['🏃 * wants to play tag! Catch it to win gems!', '🎉 Tag! You got it! 3 gems for everyone!'],
};
// Compare with a moment ago, and show everyone what just happened.
function celebrate(before) {
  for (const c of world.cut) if (map.blocked.delete(c)) burst(X(c), Y(c) - 8, 16, ['#8a5a34', '#4d9e3f', '#a3a7b5']);
  const chest = map.items.findIndex(t => t.kind === 'chest');
  if (world.taken.includes(chest) && !before.taken.includes(chest)) {
    tellNews(`🎁 ${foundWishes()}${treasure('')}`.replace('  ', ' ')); // something for everyone, whoever opened it
    foundClue();
  }
  for (const i of world.taken)
    if (!before.taken.includes(i) && map.items[i])
      burst(X(map.items[i].cell), Y(map.items[i].cell) - 8, 14, [theme().gem, '#fff', '#ffe14d']);
  // Nobody stands there, so a magnet pulled it: show it fly.
  const all = Object.entries({ ...players, me }),
    puller = all.find(([, p]) => p.seed === world.seed && PARTS.hand[p.look.hand] === 'magnet')?.[0] || 'me';
  world.taken
    .filter(i => !before.taken.includes(i) && map.items[i] && !all.some(([, p]) => p.cell === map.items[i].cell))
    .forEach((i, k) => {
      const { cell, kind } = map.items[i];
      zaps.push({ x: X(cell), y: Y(cell), t: -k * 0.1, x0: X(cell), y0: Y(cell), to: puller, kind });
    });
  announceQuest(before);
  addGems(world.taken.filter(i => !before.taken.includes(i) && map.items[i]?.kind === 'gem').length); // gems are for everyone
  if (world.combo > before.combo) {
    const b = bossAt || bossSpot();
    const pay = comboPay(world.combo);
    burst(b.x, b.y - 20, 30 + pay * 15, PARTY, 120);
    steps += 2 + pay;
    toast(`🤝 TEAM COMBO x${world.combo}! You all got one right! +${2 + pay} steps`);
    beep(...[523, 659, 784, 988, 1319].map(n => n * (1 + pay / 20)));
    pop($('team'));
  }
  if (!before.awake && bossAwake()) {
    const was = world.quest[before.stage];
    tellNews(`${was ? solvedNews(was) : ''}💬 ${bossName()} woke up! Talk to it!`);
    beep(196, 165, 131, 196);
    shake = 0.6;
  }
  const rain = twistOf(world.island)?.rain;
  for (const c of before.splats)
    if (!world.splats.includes(c)) {
      burst(X(c), Y(c) - 4, 14, [theme().bossColor, '#fff']);
      bits.push({ x: X(c), y: Y(c) - 16, vx: 0, vy: -14, life: 1.4, text: rain ? '+1 💎' : '+1 giggle!' });
      if (rain) addGems(1); // for everyone
      beep(330, 262);
    }
  if (!before.splats.length && world.splats.length && !toldSplats) {
    toldSplats = true;
    tellNews(rain ? '💎 It drops gems! Run and grab them!' : '💦 Stomp the splats to make it giggle!');
  }
  if (!before.shield && world.shield) {
    const { seed, pops } = world; // old news once it has been solved
    tellNews(MOOD_NEWS[moodNow()][0].replace('*', bossName()), () => world?.seed === seed && world.shield && world.pops === pops);
    beep(262, 330, 392);
  }
  if (before.shield && !world.shield) {
    const b = bossAt || bossSpot();
    burst(b.x, b.y - 20, 40, ['#d5f6ff', '#fff', '#9fe3ff'], 100);
    const was = moodOf(world.island, before.pops);
    tellNews(MOOD_NEWS[was][1].replace('*', bossName()));
    if (was === 'tag') addGems(3);
    beep(988, 1319);
  }
  if (!before.door && world.door && !isHost) tellNews(`🗝️ A secret door! ${players.host?.name || 'Your friend'} can open it!`);
  if (!before.go && world.go) {
    tellNews('🌈 Time to go! Come to the rainbow!');
    beep(784, 988);
  }
  if (!before.portal && portalOpen() && inRoom()) leaveRoom(solvedNews(world.quest[before.stage]));
  else if (!before.portal && portalOpen()) {
    const b = bossAt || bossSpot();
    logEvent('won', `island ${world.island}, players ${Object.keys(players).length + 1}`);
    burst(b.x, b.y - 20, 70, PARTY, 110);
    beep(523, 659, 784, 1047, 1319);
    addGems(5 + (twistOf(world.island)?.gems || 0) + (hasPower('coin') ? 5 : 0) + (world.way === 'hill' ? 15 : 0));
    taleDue = true; // the next question is a page of the story
    const gift = treasure(
      `💖 ${bossName()} is your friend!${world.island === GUS_SISTER ? ' It is the little sister of Gum Gus! 💞' : ''}`,
    );
    tellNews((royal() ? treasure(gift) : gift) + (sailing() ? ' ⛵ Ride the rainbow to set sail!' : ' 🌈 Go to the rainbow!')); // a crowned monster gives two
    if (hasStorm()) tellNews('☀️ The storm is over!');
    if (world.island % ROUND === 0) winRound();
    else {
      charms.due++;
      drawPowers();
    }
    offerRoom() || offerRest();
  }
}
function announceQuest(before) {
  const was = world.quest[before.stage];
  if (world.stage > before.stage) {
    found = new Set();
    dial = [1, 1, 1];
    steps += 5;
    beep(523, 659, 784, 1047);
    for (const c of [me.cell, map.doors[before.stage] ?? me.cell]) burst(X(c), Y(c) - 10, 40, PARTY, 100);
    const page = addNote(noteOf(was));
    if (page) tellNews(page);
    if (stage()) tellNews(`${solvedNews(was)}🔓 The door is open! ${QUEST_NEWS[stage().type](stage())}`);
  } else if (was && world.done.length > before.done.length) {
    const n = world.done[world.done.length - 1];
    if (was.type === 'mystery') {
      const s = was.suspects[n];
      toast(`${s?.name}: Not me! ${found.has(s?.alibi) ? `Read it again: "${was.texts[s.alibi]}"` : 'Find more clues!'}`);
      beep(262, 220);
    } else {
      const c = was.cells[n];
      if (c) burst(X(c), Y(c) - 6, 18, ['#ffe14d', '#fff', '#5fd070']);
      beep(587, 784);
      if (was.type === 'trail' && was.texts[world.done.length]) {
        const { seed, stage: at, done } = world;
        tellNews(
          `✅ ${was.words[n]}. 🗝️ ${was.texts[done.length]}`,
          () => world?.seed === seed && world.stage === at && world.done.length === done.length,
        );
      }
      if (was.type === 'jobs') toast(`⭐ Star job done! ${was.cells.length - world.done.length} to go.`);
    }
  }
}
// Shared puzzles use the lowest reading level here, so everyone can join in.
const sharedLevel = () => Math.min(me.lvl, ...Object.values(players).map(p => p.lvl));
function newWorld(island, plan = adventure(island), way = '') {
  const n = Object.keys(players).length + 1, // whoever is really here
    max = bossSize(n, island);
  const { layout, stages } = plan,
    seed = 1 + Math.floor(Math.random() * 2 ** 31),
    gems = stages.length ? 0 : 3 + 3 * n;
  const level = sharedLevel();
  return {
    island,
    way,
    again: island < reached(me.name), // finished before
    seed,
    gems,
    layout,
    quest: makeQuest(stages, makeMap(seed, gems, layout), level, n, notes),
    stage: 0,
    done: [],
    taken: [],
    cut: [],
    boss: -1,
    splats: [],
    shield: false,
    pops: 0,
    combo: world?.combo || 0,
    team: world?.team || [0, 0], // how many have got one right for the next combo, out of how many
    go: false,
    hp: layout === 'room' ? 0 : max, // the monster is a friend already
    max,
  };
}
function tickle(n) {
  if (n <= 0 || !bossAwake()) return;
  const next = tickled(world, n);
  setWorld(next.shield && !world.shield && moodNow() !== 'sleepy' ? { ...next, boss: farCell() } : next); // it dashes off first
}
const bossCell = () => (world.boss < 0 ? map.portal : world.boss);
function farCell() {
  // somewhere players can walk to, away from all of them
  const here = [me, ...Object.values(players)].filter(p => p.seed === world.seed).map(p => p.cell);
  const cells = [...flood(map.blocked, map.start).keys()].filter(c => c && c !== map.portal);
  const gap = c => Math.min(...here.map(h => apart(h, c)));
  return cells.sort((a, b) => gap(b) - gap(a))[Math.floor(Math.random() * 8)];
}
const heardFrom = new Map(); // emotes seen from each player, to notice a new roar
// The team combo grows each time everyone has got one right first time. There is no clock and a miss costs nothing,
// so it never hurries a careful reader. Everyone answers at their own level, so all count the same.
const scored = new Map(), // id: { firsts, right, at, lit }
  TEAM_WAIT = 90000, // nobody waits for a friend who has stopped answering
  comboPay = n => Math.min(n, 5);
function teamCombo(here) {
  // host only
  const now = Date.now();
  for (const p of here) {
    const old = scored.get(p.id) || { ...p, at: now, lit: false };
    scored.set(p.id, {
      firsts: p.firsts,
      right: p.right,
      at: p.right > old.right ? now : old.at,
      lit: old.lit || p.firsts > old.firsts,
    });
  }
  const team = here.map(p => scored.get(p.id)).filter(x => now - x.at < TEAM_WAIT),
    lit = team.filter(x => x.lit).length;
  if (team.length > 1 && lit === team.length) {
    for (const x of scored.values()) x.lit = false;
    setWorld({ ...world, combo: world.combo + 1, team: [0, team.length] });
    tickle(team.length + comboPay(world.combo));
  } else if (String(world.team) !== String([lit, team.length])) setWorld({ ...world, team: [lit, team.length] });
}
// The first one on the rainbow calls the others. It goes once everyone is there, or after a short wait.
const LEAVE_WAIT = 12000;
const DOOR_WAIT = 40000; // how long everyone waits at the rainbow while the host picks: secret room or not
let leaveAt = 0,
  doorUntil = 0;
function leaveTogether(here) {
  // host only
  if (!portalOpen() || !(world.go || here.some(p => p.cell === map.portal))) return;
  if (world.door) {
    doorUntil = doorUntil || Date.now() + DOOR_WAIT;
    if (Date.now() < doorUntil) return;
    $('rest').hidden = true;
    setWorld({ ...world, door: false });
  }
  if (here.every(p => apart(p.cell, map.portal) <= 2) || (world.go && Date.now() >= leaveAt)) return chooseWay();
  if (world.go) return;
  leaveAt = Date.now() + LEAVE_WAIT;
  setWorld({ ...world, go: true });
}
// Someone left, so the monster needs fewer tickles. It never grows back.
function shrinkBoss() {
  const max = bossSize(Object.keys(players).length + 1, world.island);
  if (max < world.max) setWorld({ ...world, max, hp: Math.ceil((world.hp * max) / world.max) });
}
function climbNow() {
  const goal = goalNow(subject);
  return Math.min(8, Math.floor((8 * rightNow(subject, goal)) / goal.right));
}
function sync() {
  me = {
    ...me,
    home,
    gild,
    decor,
    floors,
    wins,
    powers,
    gave,
    best: Math.max(islandNow(), reached(me.name)),
    pets: bitsOf('pet'),
    shine: shineOf(stats.levels),
    plants: plantBits(bonds, trips, decor.beds),
    met: partsMet(notes),
    titles: bitsOf('cape'),
    sub: SUBS.indexOf(subject),
    at: levels[subject],
    climb: climbNow(), // in eighths
    mail: true, // this version can send its report
  };
  if (!isHost) {
    if (hostConn?.open) hostConn.send(me);
    return;
  }
  keepGame();
  const here = [['me', me], ...Object.entries(players)].map(([id, p]) => ({ ...p, id })).filter(p => p.seed === world.seed);
  const found = map.items.flatMap((t, i) => (!world.taken.includes(i) && here.some(p => p.cell === t.cell) ? [i] : []));
  if (found.length) setWorld({ ...world, taken: [...world.taken, ...found] });
  checkQuest(here);
  const stomped = world.shield ? [] : world.splats.filter(c => here.some(p => p.cell === c));
  if (stomped.length) {
    setWorld({ ...world, splats: world.splats.filter(c => !stomped.includes(c)) });
    tickle(stomped.length);
  }
  teamCombo(here);
  const roared = here.filter(p => p.emotes > (heardFrom.get(p.id) ?? p.emotes) && p.emote === ROAR).length > 0;
  for (const p of here) heardFrom.set(p.id, p.emotes);
  if (world.shield && (moodNow() === 'sleepy' ? roared : here.some(p => apart(p.cell, bossCell()) <= 2)))
    setWorld({ ...world, shield: false, pops: world.pops + 1 });
  leaveTogether(here);
  for (const [id, c] of guests)
    if (c.open) {
      const { [id]: _, ...others } = players;
      c.send({ world, players: { ...others, host: me } });
    }
}
// Everything from another browser is cleaned before use.
const cleanPlayer = p => ({
  name: String(p?.name ?? '').slice(0, 12) || 'Friend',
  look: cleanLook(p?.look),
  cell: int(p?.cell, MAX_CELLS - 1),
  seed: Number(p?.seed) || 0,
  tickles: int(p?.tickles, 1e6),
  emote: int(p?.emote, EMOTES.length - 1),
  emotes: int(p?.emotes, 1e6),
  streak: int(p?.streak, 1e6),
  act: int(p?.act, 2),
  arg: int(p?.arg, 999),
  lvl: int(p?.lvl ?? 1, LEVELS.length), // 0: not reading words yet
  sub: int(p?.sub, SUBS.length - 1),
  at: Math.max(1, int(p?.at, LEVELS.length)),
  climb: int(p?.climb, 10),
  mail: p?.mail === true,
  home: int(p?.home, 2 ** HOME.length - 1),
  gild: int(p?.gild, 2 ** HOME.length - 1),
  decor: cleanDecor(p?.decor),
  give: { to: String(p?.give?.to ?? '').slice(0, 60), n: int(p?.give?.n, 1e6), ...cleanGift(p?.give) },
  best: Math.max(1, int(p?.best, 1e6)),
  floors: int(p?.floors, 1e5),
  wins: int(p?.wins, 1e5),
  powers: int(p?.powers, 2 ** POWERS.length - 1),
  gave: int(p?.gave, 1e6),
  pets: int(p?.pets, 2 ** PARTS.pet.length - 1),
  shine: int(p?.shine, 4 ** LIT.length - 1),
  plants: int(p?.plants, 4 ** LETTERS.length - 1),
  met: int(p?.met, VISITS.length),
  titles: int(p?.titles, 2 ** PARTS.cape.length - 1),
  acts: int(p?.acts, 1e6),
  on: int(p?.on, 9),
  right: int(p?.right, 1e6),
  ...cleanTop(p),
  firsts: int(p?.firsts, 1e6),
  loot: int(p?.loot, 99),
});
// Every place on the map needs its text.
function fitCells(st) {
  const each = { lock: st.texts, order: st.texts, sort: st.words, trail: st.words, mystery: [0, 0, 0, ...st.suspects] }[st.type];
  if (each) st.cells.length = Math.min(st.cells.length, each.length);
  if (['secret', 'code', 'mystery'].includes(st.type)) while (st.texts.length < 3) st.texts.push('');
  return st;
}
function cleanStage(q) {
  const text = (v, n = 80) => String(v ?? '').slice(0, n),
    list = (v, f) => (Array.isArray(v) ? v.slice(0, 12).map(f) : []);
  return fitCells({
    type: Object.keys(STAGES).includes(q?.type) ? q.type : 'spell',
    cells: list(q?.cells, c => int(c, MAX_CELLS - 1)),
    word: text(q?.word, 12),
    pic: text(q?.pic),
    thing: text(q?.thing, 12),
    ask: text(q?.ask),
    letters: list(q?.letters, l => text(l, 20)),
    words: list(q?.words, l => text(l, 20)),
    texts: list(q?.texts, l => text(l)),
    good: list(q?.good, n => int(n, 20)),
    pics: q?.pics === true,
    code: int(q?.code, 999),
    who: int(q?.who, 4),
    suspects: list(q?.suspects, x => ({ name: text(x?.name, 12), look: cleanLook(x?.look), alibi: int(x?.alibi, 2) })),
  });
}
function cleanWorld(w) {
  const max = Math.max(1, int(w.max, 1000));
  return {
    seed: int(w.seed, 2 ** 31) || 1, // a map is never finished for half a number
    island: Math.max(1, int(w.island, 1e6)),
    way: Object.keys(WAYS).includes(w.way) ? w.way : '',
    picks: w.picks === true,
    again: w.again === true,
    door: w.door === true,
    gems: int(w.gems, 50),
    taken: Array.isArray(w.taken) ? w.taken.filter(Number.isInteger).slice(0, 50) : [],
    hp: Math.min(int(w.hp, 1000), max),
    max,
    cut: Array.isArray(w.cut) ? w.cut.filter(c => int(c, MAX_CELLS - 1) === c).slice(0, MAX_CELLS) : [],
    boss: int(w.boss, MAX_CELLS - 1) || -1,
    splats: Array.isArray(w.splats) ? w.splats.filter(c => int(c, MAX_CELLS - 1) === c).slice(0, 9) : [],
    shield: w.shield === true,
    pops: int(w.pops, 9),
    combo: int(w.combo, 1e6),
    team: [int(w.team?.[0], 9), int(w.team?.[1], 9)],
    go: w.go === true,
    layout: Object.keys(LAYOUTS).includes(w.layout) ? w.layout : 'meadow',
    stage: int(w.stage, 9),
    done: Array.isArray(w.done) ? w.done.filter(n => int(n, 20) === n).slice(0, 20) : [],
    quest: Array.isArray(w.quest) ? w.quest.slice(0, 3).map(cleanStage) : [],
  };
}
// How many new tickles this player has made since we last heard from them.
const newTickles = (old, p) => (!old || p.seed !== world.seed ? 0 : Math.max(0, p.tickles - (old.seed === p.seed ? old.tickles : 0)));

// Tell everyone about a friend's big streak, and take in their gifts.
function cheer(old, p) {
  if (old && p.give.n > old.give.n && p.give.to === (isHost ? 'host' : peer?.id)) gotGift(p);
  if (old && p.streak > old.streak && p.streak % 5 === 0) {
    toast(`🔥 ${p.name} got ${p.streak} in a row!`);
    beep(659, 880, 1047);
  }
}
// An awake monster wanders around the island. Bigger islands' monsters are quicker.
let nextMove = 0,
  toldSplats = false;
setInterval(() => {
  if (!isHost || !world || !bossAwake() || Date.now() < nextMove) return;
  const twist = twistOf(world.island);
  nextMove = Date.now() + Math.max(900, 2600 - world.island * 150) * (twist?.quick ? 0.7 : 1);
  const at = bossCell(),
    can = tricks(world.island);
  const mood = moodNow();
  if (world.shield && (mood === 'shy' || mood === 'sleepy' || Math.random() < (mood === 'tag' ? 0.2 : 0.6))) return; // easier to catch in its bubble
  const boss =
    can.dash && !world.shield && Math.random() < (twist?.quick ? 0.3 : 0.15)
      ? farCell()
      : (pick(near4(at).filter(c => c && !map.blocked.has(c))) ?? at);
  const drop =
    can.splats && at !== map.portal && world.splats.length < (twist?.rain ? 8 : 5) && !world.splats.includes(at) && Math.random() < 0.5;
  setWorld({ ...world, boss, splats: drop ? [...world.splats, at] : world.splats });
  sync();
}, 300);
