// The shared island. The host's browser owns it: guests send where they are, and get the whole world back.

// ---------- shared world ----------
// The host's browser owns the world. Guests send where they are; the host sends everything back.
function setWorld(next) {
  const sailed = world?.layout === 'ship'; // finishing the pirate ship means sailing it to the next island
  const from = world?.island,
    fresh = next.seed !== world?.seed;
  const before = fresh ? null : { ...world, awake: bossAwake(), portal: portalOpen() };
  world = next;
  if (fresh) enterIsland(from, sailed);
  else celebrate(before);
  hud();
  drawNote();
}
// Island news is read aloud to someone who isn't reading yet.
function tellNews(news) {
  toast(news);
  if (listening()) speak(news.replace(/\p{Extended_Pictographic}/gu, '') + (stage()?.type === 'sort' ? ` ${stage().ask}.` : ''));
}
function enterIsland(from, sailed) {
  // from: the island we just left, if any
  map = makeMap(world.seed, world.gems, world.layout);
  for (const c of world.cut) map.blocked.delete(c);
  me = { ...me, cell: map.start, seed: world.seed, tickles: 0 };
  steps += Math.round((W * H - 150) / 20); // big islands need more walking
  walking++;
  zaps = [];
  bits = [];
  bossAt = null;
  paintGround();
  save();
  found = new Set();
  dial = [1, 1, 1];
  const news = stage()
    ? (LAYOUTS[world.layout].hello || '') + QUEST_NEWS[stage().type](stage())
    : from || hasGoldAxe()
      ? `🏝️ Welcome to ${theme().name}!`
      : `🏆 Befriend all ${ADVENTURES.length} monsters to win the golden axe!`;
  if (!from) return tellNews(news);
  beep(523, 659, 784, 1047);
  const trip = TRIP + (sailed ? SAIL : 0);
  openMap(from, trip, sailed);
  const { seed } = world;
  setTimeout(() => world?.seed === seed && tellNews(news), trip * 1000); // once the map is out of the way
}
// What everyone reads when a monster stops being tickled, and when it can be tickled again.
const MOOD_NEWS = {
  bubble: ['🫧 * made a bubble! Walk over and pop it!', '💥 Pop! Tickle it again!'],
  shy: ['🙈 * is hiding! Find the one that wiggles!', '👀 Found you! Tickle it again!'],
  sleepy: ['😴 * fell asleep! ROAR to wake it up!', '🦖 It is awake! Tickle it again!'],
  thief: ['💎 * took a gem and ran! Catch it!', '💎 You got it back! 3 gems for everyone!'],
};
// Compare with a moment ago, and show everyone what just happened.
function celebrate(before) {
  for (const c of world.cut) if (map.blocked.delete(c)) burst(X(c), Y(c) - 8, 16, ['#8a5a34', '#4d9e3f', '#a3a7b5']);
  const chest = map.items.findIndex(t => t.kind === 'chest');
  if (openedChest === world.seed && world.taken.includes(chest) && !before.taken.includes(chest)) toast(treasure('🎁'));
  for (const i of world.taken)
    if (!before.taken.includes(i) && map.items[i])
      burst(X(map.items[i].cell), Y(map.items[i].cell) - 8, 14, [theme().gem, '#fff', '#ffe14d']);
  announceQuest(before);
  addGems(world.taken.filter(i => !before.taken.includes(i) && map.items[i]?.kind === 'gem').length); // gems are for everyone
  if (world.combo > before.combo) {
    const b = bossAt || bossSpot();
    burst(b.x, b.y - 20, 50, PARTY, 120);
    steps += 3;
    toast('🤝 TEAM MOVE! Right at the same time! +3 steps');
    beep(659, 784, 988, 1319);
  }
  if (!before.awake && bossAwake()) {
    const was = world.quest[before.stage];
    toast(`${was ? solvedNews(was) : ''}😈 ${theme().boss} woke up! Answer to tickle it!`);
    beep(196, 165, 131, 196);
    shake = 0.6;
  }
  for (const c of before.splats)
    if (!world.splats.includes(c)) {
      burst(X(c), Y(c) - 4, 14, [theme().bossColor, '#fff']);
      bits.push({ x: X(c), y: Y(c) - 16, vx: 0, vy: -14, life: 1.4, text: '+1 tickle!' });
      beep(330, 262);
    }
  if (!before.splats.length && world.splats.length && !toldSplats) {
    toldSplats = true;
    toast('💦 Stomp the splats to tickle it!');
  }
  if (!before.shield && world.shield) {
    tellNews(MOOD_NEWS[moodOf(world.island)][0].replace('*', theme().boss));
    beep(262, 330, 392);
  }
  if (before.shield && !world.shield) {
    const b = bossAt || bossSpot();
    burst(b.x, b.y - 20, 40, ['#d5f6ff', '#fff', '#9fe3ff'], 100);
    tellNews(MOOD_NEWS[moodOf(world.island)][1].replace('*', theme().boss));
    if (moodOf(world.island) === 'thief') addGems(3);
    beep(988, 1319);
  }
  if (!before.portal && portalOpen()) {
    const b = bossAt || bossSpot();
    burst(b.x, b.y - 20, 70, PARTY, 110);
    beep(523, 659, 784, 1047, 1319);
    addGems(5);
    taleDue = true; // the next question is a page of the story
    const news = treasure(`💖 ${theme().boss} is your friend!`);
    toast((royal() ? treasure(news) : news) + (sailing() ? ' ⛵ Ride the rainbow to set sail!' : '')); // a crowned monster gives two
    if (world.island >= ADVENTURES.length && !hasGoldAxe()) winGoldAxe();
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
    if (stage()) toast(`${solvedNews(was)}🔓 The door is open! ${QUEST_NEWS[stage().type](stage())}`);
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
      if (was.type === 'jobs') toast(`⭐ Star job done! ${was.cells.length - world.done.length} to go.`);
    }
  }
}
function newWorld(island) {
  const n = guests.size + 1,
    max = bossSize(n, island);
  const { layout, stages } = adventure(island),
    seed = 1 + Math.floor(Math.random() * 2 ** 31),
    gems = stages.length ? 0 : 3 + 3 * n;
  // Shared puzzles use the lowest reading level here, so everyone can join in.
  const level = Math.min(me.lvl, ...Object.values(players).map(p => p.lvl));
  return {
    island,
    seed,
    gems,
    layout,
    quest: makeQuest(stages, makeMap(seed, gems, layout), level, n),
    stage: 0,
    done: [],
    taken: [],
    cut: [],
    boss: -1,
    splats: [],
    shield: false,
    pops: 0,
    combo: world?.combo || 0,
    hp: max,
    max,
  };
}
function tickle(n) {
  if (n <= 0 || !bossAwake()) return;
  const next = tickled(world, n);
  setWorld(next.shield && !world.shield && moodOf(world.island) !== 'sleepy' ? { ...next, boss: farCell() } : next); // it dashes off first
}
const bossCell = () => (world.boss < 0 ? map.portal : world.boss);
function farCell() {
  // somewhere players can walk to, away from all of them
  const here = [me, ...Object.values(players)].filter(p => p.seed === world.seed).map(p => p.cell);
  const cells = [...flood(map.blocked, map.start).keys()].filter(c => c && c !== map.portal);
  const gap = c => Math.min(...here.map(h => apart(h, c)));
  return cells.sort((a, b) => gap(b) - gap(a))[Math.floor(Math.random() * 8)];
}
// Two or more players right first time within a few seconds make a team move. Everyone answers at their own level, so all count the same.
const heardFrom = new Map(), // emotes seen from each player, to notice a new roar
  scored = new Map(); // id: { right, streak, at }
const TEAM_TIME = 6000,
  TEAM_REST = 15000;
let lastTeam = 0;
function teamMove(here) {
  // host only
  const now = Date.now();
  for (const p of here) {
    const old = scored.get(p.id);
    scored.set(p.id, { right: p.right, streak: p.streak, at: old && p.right > old.right && p.streak > old.streak ? now : old?.at || 0 });
  }
  const team = here.filter(p => now - scored.get(p.id).at < TEAM_TIME);
  if (team.length < 2 || now - lastTeam < TEAM_REST) return;
  lastTeam = now;
  for (const x of scored.values()) x.at = 0;
  setWorld({ ...world, combo: world.combo + 1 });
  tickle(team.length * 2);
}
function sync() {
  me = {
    ...me,
    home,
    pets: bitsOf('pet'),
    titles: bitsOf('cape'),
    sub: SUBS.indexOf(subject),
    at: levels[subject],
    climb: (hist[subject] || []).slice(-10).filter(Boolean).length,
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
  teamMove(here);
  const roared = here.filter(p => p.emotes > (heardFrom.get(p.id) ?? p.emotes) && p.emote === ROAR).length > 0;
  for (const p of here) heardFrom.set(p.id, p.emotes);
  if (world.shield && (moodOf(world.island) === 'sleepy' ? roared : here.some(p => apart(p.cell, bossCell()) <= 2)))
    setWorld({ ...world, shield: false, pops: world.pops + 1 });
  if (portalOpen() && here.some(p => p.cell === map.portal)) setWorld(newWorld(world.island + 1));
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
  lvl: Math.max(1, int(p?.lvl, LEVELS.length)),
  sub: int(p?.sub, SUBS.length - 1),
  at: Math.max(1, int(p?.at, LEVELS.length)),
  climb: int(p?.climb, 10),
  home: int(p?.home, 2 ** HOME.length - 1),
  pets: int(p?.pets, 2 ** PARTS.pet.length - 1),
  titles: int(p?.titles, 2 ** PARTS.cape.length - 1),
  acts: int(p?.acts, 1e6),
  right: int(p?.right, 1e6),
  top: int(p?.top, 1e6),
  loot: int(p?.loot, 99),
});
function cleanStage(q) {
  const text = (v, n = 80) => String(v ?? '').slice(0, n),
    list = (v, f) => (Array.isArray(v) ? v.slice(0, 12).map(f) : []);
  return {
    type: Object.keys(STAGES).includes(q?.type) ? q.type : 'spell',
    cells: list(q?.cells, c => int(c, MAX_CELLS - 1)),
    word: text(q?.word, 12),
    pic: text(q?.pic, 8),
    thing: text(q?.thing, 12),
    ask: text(q?.ask),
    letters: list(q?.letters, l => text(l, 1)),
    words: list(q?.words, l => text(l, 14)),
    texts: list(q?.texts, l => text(l)),
    good: list(q?.good, n => int(n, 20)),
    code: int(q?.code, 999),
    who: int(q?.who, 4),
    suspects: list(q?.suspects, x => ({ name: text(x?.name, 12), look: cleanLook(x?.look), alibi: int(x?.alibi, 2) })),
  };
}
function cleanWorld(w) {
  const max = Math.max(1, int(w.max, 1000));
  return {
    seed: Number(w.seed) || 1,
    island: Math.max(1, int(w.island, 1e6)),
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
    layout: Object.keys(LAYOUTS).includes(w.layout) ? w.layout : 'meadow',
    stage: int(w.stage, 9),
    done: Array.isArray(w.done) ? w.done.filter(n => int(n, 20) === n).slice(0, 20) : [],
    quest: Array.isArray(w.quest) ? w.quest.slice(0, 3).map(cleanStage) : [],
  };
}
// How many new tickles this player has made since we last heard from them.
const newTickles = (old, p) => (!old || p.seed !== world.seed ? 0 : Math.max(0, p.tickles - (old.seed === p.seed ? old.tickles : 0)));

// Tell everyone about a friend's big streak.
function cheer(old, p) {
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
  nextMove = Date.now() + Math.max(900, 2600 - world.island * 150);
  const at = bossCell(),
    can = tricks(world.island);
  const mood = moodOf(world.island);
  if (world.shield && (mood === 'shy' || mood === 'sleepy' || Math.random() < (mood === 'thief' ? 0.2 : 0.6))) return; // easier to catch in its bubble
  const boss =
    can.dash && !world.shield && Math.random() < 0.15 ? farCell() : (pick(near4(at).filter(c => c && !map.blocked.has(c))) ?? at);
  const drop = can.splats && at !== map.portal && world.splats.length < 5 && !world.splats.includes(at) && Math.random() < 0.5;
  setWorld({ ...world, boss, splats: drop ? [...world.splats, at] : world.splats });
  sync();
}, 300);
