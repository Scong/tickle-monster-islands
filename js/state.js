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
    v: 2,
    levels,
    open: unlocked,
    subject,
    voice,
    tricky,
    hist,
    slipped,
    own,
    stats,
    listens,
    purse,
    home,
    points,
    passed,
    tale,
    look: me.look,
    fits: saves[me.name]?.fits,
    owned,
    island: world?.island || saves[me.name]?.island || 1,
    best: Math.max(world?.island || 1, reached(me.name)),
  };
  persist();
}
function persist() {
  try {
    localStorage.wordhop = JSON.stringify(saves);
  } catch {}
}
// Two reading levels were added in version 2, so older saves move along with their words.
const MOVED = [0, 1, 2, 3, 4, 5, 6, 8, 9, 11, 12, 13];
function upgrade(s) {
  if (s.v === 2) return s;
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
  arg: 0,
  lvl: 1, // for shared puzzles
  sub: 0, // what I am playing: its place in SUBS, my level, and right answers in my last 10
  at: 1,
  climb: 0,
  home: 0, // what I have built and the pets I have, for visitors
  pets: 0,
  titles: 0,
  right: 0,
  top: 0,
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
  slipped = {}, // subjects with a miss, where the fast climb is over
  tools = [],
  voice = 'try',
  tricky = {},
  listens = 1, // times the voice may read a question for free
  purse = 0, // gems to spend at home
  home = 0, // what I have built, one bit for each item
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
let openedChest = 0; // the island whose chest I stepped on
const theme = () => THEMES[(world.island - 1) % THEMES.length];
const gemsLeft = () => map.items.filter((t, i) => t.kind === 'gem' && !world.taken.includes(i)).length;
const stage = () => world.quest[world.stage]; // the puzzle to solve now, if any
const solved = () => gemsLeft() === 0 && !stage();
const bossAwake = () => solved() && world.hp > 0;
const portalOpen = () => solved() && world.hp === 0;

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
function speak(text) {
  if (!window.speechSynthesis) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = 'en-US';
  u.rate = 0.8;
  speechSynthesis.speak(u);
}
let toastTimer;
function toast(text) {
  $('toast').textContent = text;
  $('toast').hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => ($('toast').hidden = true), 3000);
}
