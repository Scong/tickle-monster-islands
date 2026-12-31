// Shared state, saving, sound and pop-up messages. Loaded before anything that plays.

const $ = id => document.getElementById(id);
const button = (text, onclick, label) => {
  const b = document.createElement('button');
  b.textContent = text;
  b.onclick = onclick;
  if (label) b.setAttribute('aria-label', label);
  return b;
};
const EMOTES = ['👋', '❤️', '😂', '🎉', '🦖', '✨']; // the last one shows when a tool is used
const ROAR = EMOTES.indexOf('🦖');
const HAND_ICONS = ['✋', '🪓', '🧲', '🪶', '💡', '📖', '🏆']; // matches PARTS.hand
const MAX_PLAYERS = 6;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------- saved readers (this browser only) ----------
let saves = {};
try {
  saves = JSON.parse(localStorage.wordhop) || {};
} catch {}
const reached = name => Math.max(1, int(saves[name]?.best, 1e6), int(saves[name]?.island, 1e6)); // the furthest island so far
function save() {
  saves[me.name] = {
    v: 3,
    levels,
    open: unlocked,
    subject,
    voice,
    tricky,
    hist,
    slipped,
    marks,
    streak,
    prized,
    bestRun: { top: me.top, topSub: me.topSub, topAt: me.topAt },
    own,
    stats,
    listens,
    purse,
    home,
    gild,
    decor,
    floors,
    wins,
    powers,
    gave,
    castleSeen,
    jobsPaid,
    savedPlans,
    friends: rememberFriends(),
    points,
    passed,
    tale,
    taleDue,
    look: me.look,
    fits: saves[me.name]?.fits,
    owned,
    island: islandNow() || saves[me.name]?.island || 1,
    best: Math.max(islandNow(), reached(me.name)),
  };
  persist(me.name);
}
// Only this reader is written. Everyone else is read again first, as they may be playing in another tab.
function persist(name) {
  try {
    if (name) saves = { ...saves, ...JSON.parse(localStorage.wordhop || '{}'), [name]: saves[name] };
    localStorage.wordhop = JSON.stringify(saves);
  } catch {}
}
// The name on the start screen. "sam" is the same reader as "Sam".
function readerName() {
  const typed = $('name').value.trim(),
    all = Object.keys(saves);
  return all.includes(typed) ? typed : all.find(n => n.toLowerCase() === typed.toLowerCase()) || typed;
}
// Two reading levels were added in version 2, so older saves move along with their words.
const MOVED = [0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13];
// Science and World grew from 4 levels to 8 in version 3.
const GREW = { science: [0, 1, 4, 5, 8], world: [0, 1, 3, 5, 8] };
function upgrade(s) {
  if (s.v === 3) return s;
  s = s.v === 2 ? s : upgrade1(s);
  const math = n => (n === 10 ? 12 : n), // two more levels before the last one
    move = (o = {}) => ({
      ...o,
      ...(o.math && { math: math(o.math) }),
      science: GREW.science[o.science] || 1,
      world: GREW.world[o.world] || 1,
    });
  return {
    ...s,
    v: 3,
    // the first group of stories is new, so the others moved up one
    tale: s.tale && { ...s.tale, band: s.tale.band + 1, read: (s.tale.read || []).map(x => String(x).replace(/^\d+/, n => Number(n) + 1)) },
    levels: move(s.levels),
    open: move(s.open),
    tricky: Object.fromEntries(
      Object.entries(s.tricky || {}).map(([k, t]) => [k, t?.sub ? { ...t, level: GREW[t.sub]?.[t.level] || 1 } : t]),
    ),
    stats: s.stats && {
      ...s.stats,
      levels: Object.fromEntries(
        Object.entries(s.stats.levels || {}).map(([k, v]) => {
          const [sub, n] = k.split(':');
          return [GREW[sub] ? `${sub}:${GREW[sub][n] || 0}` : k === 'math:10' ? 'math:12' : k, v];
        }),
      ),
    },
  };
}
function upgrade1(s) {
  const move = n => MOVED[n] || 1,
    levels = s.levels || { read: s.level };
  return {
    ...s,
    v: 2,
    levels: { ...levels, read: move(levels.read) },
    open: { ...s.open, read: move(s.open?.read) },
    tricky: Object.fromEntries(Object.entries(s.tricky || {}).map(([k, t]) => [k, { ...t, level: move(t?.level) }])),
  };
}
// Words to practice that are still in the game.
const cleanTricky = (t, own) =>
  Object.fromEntries(
    Object.entries(t && typeof t === 'object' ? t : {})
      .filter(([k, x]) => {
        const l = LEVELS[int(x?.level, LEVELS.length) - 1];
        if (['science', 'world'].includes(x?.sub)) return SUBJECTS[x.sub].levels[int(x.level, 8) - 1]?.facts.some(f => f.text === k);
        return (
          own.includes(k) ||
          (l && ['words', 'more', 'heart', 'fill', 'silly', 'riddles'].some(p => l[p]?.some(i => (i.text || i.word) === k)))
        );
      })
      .map(([k, x]) => [
        k,
        { ...(x.sub && { sub: x.sub }), level: Math.max(1, int(x.level, LEVELS.length)), box: int(x.box, 3), due: int(x.due, 1e6) },
      ]),
  );
// For the grown-up page. days: answers per day. levels: [right first time, all] per level. mix: words picked by mistake.
const MAX_ASKED = 100;
const cleanStats = s => ({
  days: Object.fromEntries(
    Object.entries(s?.days || {})
      .map(([d, n]) => [Number(d) || 0, int(n, 1e5)])
      .slice(-60),
  ),
  levels: Object.fromEntries(
    Object.entries(s?.levels || {})
      .filter(([, v]) => Array.isArray(v))
      .map(([k, v]) => [k, [int(v[0], 1e6), int(v[1], 1e6)]]),
  ),
  mix: (Array.isArray(s?.mix) ? s.mix : [])
    .filter(Array.isArray)
    .map(m => m.slice(0, 2).map(x => String(x).slice(0, 20)))
    .slice(-80),
  // mystery words: month and band: [right, all]. asked: the ones this reader has had. time: seconds each day.
  fresh: Object.fromEntries(
    Object.entries(s?.fresh || {})
      .filter(([k, v]) => /^\d{5}:[0-3]$/.test(k) && Array.isArray(v))
      .map(([k, v]) => [k, [int(v[0], 1e5), int(v[1], 1e5)]]),
  ),
  asked: (Array.isArray(s?.asked) ? s.asked : []).map(x => String(x).slice(0, 20)).slice(-MAX_ASKED),
  time: Object.fromEntries(
    Object.entries(s?.time || {})
      .filter(([, v]) => Array.isArray(v))
      .map(([d, v]) => [Number(d) || 0, [0, 1, 2].map(i => int(v[i], 86400))])
      .slice(-60),
  ),
});
// Points from before points existed: one for each question that was right first time.
function pointsFrom(stats) {
  const p = {};
  for (const [k, [right]] of Object.entries(stats.levels)) p[pointsFor(k.split(':')[0])] = (p[pointsFor(k.split(':')[0])] || 0) + right;
  return p;
}
function record(sub, level, clean) {
  const k = `${sub}:${level}`,
    [r, n] = stats.levels[k] || [0, 0];
  if (level) stats.levels[k] = [r + clean, n + 1]; // 0 for a grown-up's own words
  stats.days[today()] = (stats.days[today()] || 0) + 1;
}
const recordMix = (want, got) => (stats.mix = [...stats.mix, [want, got]].slice(-80));

// ---------- state ----------
const cleanLook = l => Object.fromEntries(Object.entries(PARTS).map(([k, v]) => [k, int(l?.[k], v.length - 1)]));
let me = {
  name: '',
  look: cleanLook(),
  cell: 0,
  seed: 0,
  tickles: 0,
  emote: 0,
  emotes: 0,
  streak: 0,
  act: 0,
  acts: 0,
  on: 0, // the puzzle stage the action was for
  arg: 0,
  lvl: 1, // for shared puzzles
  sub: 0, // what I am playing: its place in SUBS, my level, and right answers in my last 10
  at: 1,
  climb: 0,
  home: 0, // what I have built and the pets I have, for visitors
  gild: 0,
  decor: { spots: [], land: 0, isle: 0, gifts: [], plans: [] },
  give: { to: '', n: 0, kind: 0, note: 0 }, // a gift for a friend's island
  floors: 0,
  wins: 0,
  powers: 0,
  gave: 0,
  best: 1, // the furthest island I have reached
  pets: 0,
  titles: 0,
  right: 0,
  top: 0, // best streak, and the subject and level it was at
  topSub: 0,
  topAt: 1,
  firsts: 0, // right first time, for team moves
  loot: 0,
};
let owned = []; // treasure this reader has found, such as 'hat:4' or 'pet:2'
let world = null; // { seed, island, gems, taken: [item index], hp, max }, owned by the host
let players = {}; // everyone else, by connection id
let map = null,
  isHost = false,
  peer = null,
  hostConn = null,
  guests = new Map();
const pointsFor = sub => (sub === 'sounds' ? 'read' : sub);
const cleanPoints = p => Object.fromEntries(['read', 'math', 'science', 'world'].map(k => [k, int(p?.[k], 1e5)]));
// Each subject keeps its own level.
const SUBS = Object.keys(SUBJECTS),
  cleanLevels = l => Object.fromEntries(SUBS.map(k => [k, Math.max(1, int(l?.[k], SUBJECTS[k].levels.length))]));
// unlocked: the highest level unlocked in each subject. It only ever goes up.
const cleanUnlocked = o => Object.fromEntries(SUBS.map(k => [k, Math.max(levels[k], int(o?.[k], SUBJECTS[k].levels.length))]));
let levels = cleanLevels(),
  unlocked = cleanUnlocked(),
  subject = 'read',
  hist = {},
  marks = { ...levels }, // my own level in each subject, where a streak grows
  prized = 0, // the last streak prize in this run
  slipped = {}, // subjects with a miss, where the fast climb is over
  tools = [],
  voice = 'try',
  tricky = {},
  listens = 1, // times the voice may read a question for free
  purse = 0, // gems to spend at home
  home = 0, // what I have built, one bit for each item
  floors = 0, // floors in my tower
  decor = me.decor, // how I have arranged my island, and gifts from friends
  powers = 0, // kept from rounds won, one bit for each
  savedPlans = [], // lists of steps to use again
  jobsPaid = [0, 0], // the day, and how many plan jobs were done on it
  gave = 0, // my stones in the family castle, one for each right answer
  castleSeen = 0, // how much of the castle I have had a treasure for
  friends = [], // islands of people I have played with, newest first
  wins = 0, // rounds I have won, a trophy each
  gild = 0, // which of those are golden
  visit = null, // whose home is on screen: 'me', a friend's id, or null
  passed = {}, // the day I first passed each subject's top level
  points = cleanPoints(), // earned in each subject, to build with. Sounds counts as reading.
  tale = null, // my place in a chapter story
  taleDue = false,
  own = [], // extra words from a grown-up
  stats = cleanStats(),
  misses = 0;
// Someone playing Sounds isn't reading yet: puzzles are spoken, with pictures, and shared ones stay at level 1.
const listening = () => subject === 'sounds';
const puzzleLevel = () => (listening() ? 1 : levels.read);
const today = () => {
  const d = new Date();
  return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5);
};
const dueNow = () =>
  Object.entries(tricky)
    .filter(([, t]) => t.due <= today())
    .map(([key, t]) => ({ key, level: t.level, sub: t.sub || 'read' }));
let steps = 0,
  streak = 0,
  review = [],
  q = null,
  gold = false,
  clean = true,
  walking = 0;
const theme = () => THEMES[(world.island - 1) % THEMES.length];
const gemsLeft = () => map.items.filter((t, i) => t.kind === 'gem' && !world.taken.includes(i)).length;
const stage = () => world.quest[world.stage]; // the puzzle to solve now, if any
const solved = () => gemsLeft() === 0 && !stage();
const bossAwake = () => solved() && world.hp > 0;
const portalOpen = () => solved() && world.hp === 0;
// The furthest island this game has opened: once the monster is a friend, the next one.
const islandNow = () => (world ? world.island + portalOpen() : 0);

// ---------- sound ----------
let audio;
function beep(...notes) {
  try {
    audio = audio || new (window.AudioContext || webkitAudioContext)();
    notes.forEach((hz, i) => {
      const o = audio.createOscillator(),
        g = audio.createGain(),
        t = audio.currentTime + i * 0.09;
      o.type = 'square';
      o.frequency.value = hz;
      g.gain.setValueAtTime(0.04, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.18);
      o.connect(g).connect(audio.destination);
      o.start(t);
      o.stop(t + 0.2);
    });
  } catch {}
}
function roar() {
  try {
    audio = audio || new (window.AudioContext || webkitAudioContext)();
    const t = audio.currentTime,
      g = audio.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(0.09, t + 0.12);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
    g.connect(audio.destination);
    for (const hz of [150, 163, 231]) {
      const o = audio.createOscillator(); // three rough notes sliding down make a growl
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(hz, t);
      o.frequency.exponentialRampToValueAtTime(hz * 0.45, t + 0.9);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.9);
    }
  } catch {}
}
// polite: wait for island news to finish. Anything else starts right away.
let newsVoice = null,
  cutOff = false; // a question was being read out when the news came
// The recorded voice says what it can, one clip after another. Anything else, such as a name, is said by the device's own voice.
const clip = new Audio(); // only ever one, as a phone lets a page start sound by itself only where a tap has started it before
let saying = 0,
  talking = false; // clips are still to come
function speak(text, polite = false) {
  const mine = ++saying,
    pieces = piecesOf(text || ''),
    files = pieces.map(p => `audio/${codeOf(p)}.mp3`);
  clip.pause();
  talking = false;
  if ((polite && newsVoice) || !pieces.length || !pieces.every(p => CLIPS.has(codeOf(p)))) return sayIt(text, polite);
  window.speechSynthesis?.cancel();
  newsVoice = null;
  cutOff = false;
  for (const f of files.slice(1)) fetch(f).catch(() => {}); // so there is no wait in between
  const play = i => {
    if (mine !== saying) return;
    talking = i < files.length;
    if (!talking) return;
    clip.src = files[i];
    clip.onended = () => play(i + 1);
    clip.play().catch(e => {
      if (mine !== saying || e.name === 'AbortError') return;
      talking = false; // a clip is lost: better the device's voice than none
      sayIt(pieces.slice(i).join(' '));
    });
  };
  play(0);
}
function sayIt(text, polite) {
  text = text.replace(/\/[a-z]\/\.?/g, ''); // a device's voice can not say a letter sound
  if (!window.speechSynthesis) return;
  if (!(polite && newsVoice)) {
    newsVoice = null; // cut short, so it must not start anything when it ends
    cutOff = false;
    speechSynthesis.cancel();
  }
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.8;
  speechSynthesis.speak(u);
  return u;
}
function speakNews(text) {
  const cut = cutOff || !(clip.paused || clip.ended) || (!!window.speechSynthesis && (speechSynthesis.speaking || speechSynthesis.pending));
  const u = speak(text);
  newsVoice = u || null;
  cutOff = cut;
  if (u)
    u.onend = u.onerror = () => {
      if (newsVoice !== u) return;
      newsVoice = null;
      if (cutOff && world && q?.talk && !q.done) speak(q.say);
      cutOff = false;
    };
}
// Messages stay long enough for a slow reader. Island news waits its turn, and comes back if a quick message covers it.
let toastTimer,
  headline = null, // the news on screen: { text, still }, where still() says if it is worth telling
  waiting = [];
const readTime = text => Math.max(3000, text.split(' ').length * 450);
function toast(text) {
  if (headline) waiting = [headline, ...waiting].slice(0, 3);
  headline = null;
  showToast(text);
}
function news(text, still = () => true) {
  if (!$('toast').hidden) waiting = [...waiting, { text, still }].slice(-3);
  else {
    headline = { text, still };
    showToast(text);
  }
}
function showToast(text) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    $('toast').hidden = true;
    headline = null;
    waiting = waiting.filter(n => n.still());
    const next = waiting.shift();
    if (next) news(next.text, next.still);
  }, readTime(text));
}
