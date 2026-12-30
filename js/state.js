// Shared state, saving, sound and pop-up messages. Loaded before anything that plays.

const $ = id => document.getElementById(id);
const button = (text, onclick, label) => {
  const b = document.createElement('button');
  b.textContent = text;
  b.onclick = onclick;
  if (label) b.setAttribute('aria-label', label);
  return b;
};
const EMOTES = ['👋', '❤️', '😂', '🎉', '✨']; // the last one shows when a tool is used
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
    levels,
    open: unlocked,
    subject,
    voice,
    tricky,
    hist,
    slipped,
    look: me.look,
    owned,
    island: world?.island || saves[me.name]?.island || 1,
    best: Math.max(world?.island || 1, reached(me.name)),
  };
  try {
    localStorage.wordhop = JSON.stringify(saves);
  } catch {}
}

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
  lvl: 1,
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
  misses = 0;
const today = () => {
  const d = new Date();
  return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5);
};
const dueNow = () =>
  Object.entries(tricky)
    .filter(([, t]) => t.due <= today())
    .map(([key, t]) => ({ key, level: t.level }));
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
