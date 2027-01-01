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
  saves = JSON.parse(localStorage.tickle) || {};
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
    rung,
    slipped,
    marks,
    streak,
    prized,
    bestRun: { top: me.top, topSub: me.topSub, topAt: me.topAt },
    own,
    stats,
    listens,
    steps,
    tools,
    purse,
    home,
    gild,
    decor,
    floors,
    wins,
    powers,
    charms,
    gave,
    castleSeen,
    savedPlans,
    notes,
    friends: rememberFriends(),
    bonds,
    trips,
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
// A reload, a closed page or a phone put away: nothing earned is lost, not even the last step.
for (const e of ['pagehide', 'visibilitychange']) addEventListener(e, () => world && (e === 'pagehide' || document.hidden) && save());
// Only this reader is written. Everyone else is read again first, as they may be playing in another tab.
let saveFails = false; // said once, not after every answer
function persist(name) {
  try {
    if (name) saves = { ...saves, ...JSON.parse(localStorage.tickle || '{}'), [name]: saves[name] };
    localStorage.tickle = JSON.stringify(saves);
    saveFails = false;
  } catch {
    if (!saveFails) toast('⚠️ Your game could not be saved. Ask a grown-up: is the disk full?');
    saveFails = true;
  }
}
// What belongs to this reader but is not saved. Another reader starts with a fresh one.
const freshSession = () => ({
  pal: 0, // which friend is picked for plans, in palsOf()
  friend: null, // the monster whose letter is on show, or null for one with news
  jobs: [], // a plan each friend asked for, once its story is told
  page: 0, // of the Big Book on show, or 0 for the newest
  stuck: -1, // the monster whose letter was read wrong, so the voice may help
  thanks: null, // { who, text }
  joy: { who: -1, end: 0 },
  beforeAll: null, // everyone's plans before "All do this" or a saved plan, to undo it
  played: 0, // minutes since the last rest
  shieldUsed: 0, // the island where the shield power has done its work
  partyDue: -1, // a chapter that was just filled
  partyFor: -1, // the thank-you note on show
  partyEnd: 0,
  feast: '', // what is on the table, when it is not a cake
  cook: null, // what is being cooked
  wishMisses: 0, // wrong pictures for the letter that is open
  wishWait: 0, // the pictures rest until then
});
let session = freshSession();
// On the start screen, take in what another tab saved, or this old page would write over it.
function freshSaves() {
  if (world || document.hidden) return;
  try {
    const now = JSON.parse(localStorage.tickle || '{}');
    if (JSON.stringify(now) === JSON.stringify(saves)) return;
    const mine = JSON.stringify(saves[readerName()]);
    saves = now;
    if (JSON.stringify(now[readerName()]) !== mine) $('name').oninput();
    else drawReaders();
  } catch {}
}
addEventListener('storage', freshSaves);
addEventListener('focus', freshSaves);
document.addEventListener('visibilitychange', freshSaves);
// The name on the start screen. "sam" is the same reader as "Sam".
function readerName() {
  const typed = $('name').value.trim(),
    all = Object.keys(saves);
  return all.includes(typed) ? typed : all.find(n => n.toLowerCase() === typed.toLowerCase()) || typed;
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
  log: cleanLog(s?.log),
});
function record(sub, level, clean) {
  const k = `${sub}:${level}`,
    [r, n] = stats.levels[k] || [0, 0];
  if (level) {
    stats.levels[k] = [r + clean, n + 1]; // 0 for a grown-up's own words
    if (clean) newStar(sub);
  }
  stats.days[today()] = (stats.days[today()] || 0) + 1;
}
const stepOf = (sub, level) => `${sub}:${level}${sub === 'read' && level === levels.read && lastPart(level) ? '.' + rung : ''}`;
// One row for the learning curve (js/metrics.js).
function logRow(kind, sub, level, tenths = 0, missed = 0, notes = '', what = '', choices = 0, place = 0, path = '', heard = 0, words = '') {
  const step = stepOf(sub, level);
  stats.log = [
    ...stats.log,
    [nowMinute(), step, kind, Math.min(MAX_TENTHS, tenths), missed, notes, tidy(what), choices, place, path, heard, tidy(words)],
  ].slice(-MAX_LOG);
}
const logEvent = (kind, what, tenths, missed) => logRow(kind, subject, levels[subject], tenths, missed, '', what);
const nowMinute = () => Math.floor(Date.now() / 60000) - new Date().getTimezoneOffset();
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
  decor: { spots: [], land: 0, isle: 0, gifts: [], plans: [], ...cleanKitchen() },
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
  firsts: 0, // right first time, for the team combo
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
const cleanPassed = p => Object.fromEntries(['read', 'math', 'science', 'world'].map(k => [k, int(p?.[k], 1e5)]));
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
  rung = 0, // the part of my reading level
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
  notes = [], // pages of my detective notebook
  bonds = cleanBonds(), // how it goes with each monster at home
  trips = 0, // islands won, so letters and plants know when time has passed
  gave = 0, // my stones in the family castle, one for each right answer
  castleSeen = 0, // how much of the castle I have had a treasure for
  friends = [], // islands of people I have played with, newest first
  wins = 0, // rounds I have won, a trophy each
  gild = 0, // which of those are golden
  visit = null, // whose home is on screen: 'me', a friend's id, or null
  passed = {}, // the day I first passed each subject's top level
  tale = null, // my place in a chapter story
  taleDue = false,
  own = [], // extra words from a grown-up
  stats = cleanStats(),
  misses = 0;
// Someone playing Sounds isn't reading yet: puzzles are spoken, with pictures, and shared ones stay at level 1.
const listening = () => subject === 'sounds';
// Puzzles and tales use words from the level before until every part of this one has been taught.
const inPart = () => rung < lastPart(levels.read);
const puzzleLevel = () => (listening() ? 1 : Math.max(1, levels.read - inPart()));
// For the puzzles everyone shares. 0: still working on sounds or the first words, so pictures and sounds.
const questLevel = () => (listening() ? 0 : levels.read - inPart());
// Someone new gets whole levels until their first miss, so a strong reader climbs fast. After that it goes part by part.
const firstPart = () => (slipped.read ? 0 : lastPart(levels.read));
const cleanRung = n => Math.min(lastPart(levels.read), int(n ?? firstPart(), 9));
const today = () => {
  const d = new Date();
  return Math.floor((d - d.getTimezoneOffset() * 60000) / 864e5);
};
const dueNow = () =>
  Object.entries(tricky)
    .filter(([, t]) => t.due <= today())
    .map(([key, t]) => ({ key, level: t.level, sub: t.sub || 'read', box: t.box }));
let steps = 0,
  streak = 0,
  review = [],
  q = null,
  gold = false,
  clean = true,
  turns = 0, // of the talk with this island's monster
  walking = 0;
const theme = () => THEMES[(world.island - 1) % THEMES.length];
// After the first six come their families, whom the storm blew away too.
const KIN = ['Baby', 'Grandpa', 'Aunt', 'Cousin', 'Uncle', 'Grandma'];
const bossName = () => {
  const lap = Math.floor((world.island - 1) / THEMES.length);
  return (lap ? KIN[(lap - 1) % KIN.length] + ' ' : '') + theme().boss;
};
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
  onAir = null, // what the recorded voice is saying: { text, pieces, i }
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
    onAir = talking ? { text, pieces, i } : null;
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
  text = text.replace(/\/[a-z]+\/\.?/g, ''); // a device's voice can not say a letter sound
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
  if (world && $('note').hidden) clearOfMe();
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
