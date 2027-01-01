// The start screen: names, levels and dressing up.

// ---------- lobby ----------
function startGame() {
  leaveHome();
  $('report').hidden = true;
  stayAwake();
  $('lobby').hidden = true;
  $('game').hidden = false;
  $('msg').textContent = '';
  scrollTo(0, 0);
  holdBack();
  sync(); // so the name tag shows the right level from the start
  hud();
  drawPowers();
  ask();
}
// A sleeping screen would end the game for everyone. Browsers only allow this on https pages.
const stayAwake = () => navigator.wakeLock?.request('screen').catch(() => {});
addEventListener('visibilitychange', () => world && !document.hidden && stayAwake());
// The back button, or a swipe, must not throw a child out of the game. It goes back one page, as the buttons do.
const holdBack = () => history.state !== 'play' && history.pushState('play', ''); // something for it to use up
addEventListener('popstate', () => {
  if (!$('lobby').hidden) return;
  history.pushState('play', '');
  if (!$('report').hidden) $('report').querySelector('button').click();
  else if (visit) closeHome();
  else if (world) wantsOut();
});
function needName() {
  $('msg').textContent = $('namebox').hidden ? '👆 Tap who is playing first.' : 'Type your name first.';
  if (!$('namebox').hidden) $('name').focus();
  return false;
}
const START_STEPS = 6;
function ready() {
  const name = readerName();
  if (!name) return needName();
  adding = false;
  try {
    sessionStorage.who = name; // if this page is reloaded, the name is already filled in
  } catch {}
  const last = saves[name];
  streak = int(last?.streak, 1e6); // a streak goes on from last time
  prized = int(last?.prized, 1e6);
  marks = cleanMarks(last?.marks);
  me = { ...me, name, streak, lvl: 1, right: 0, firsts: 0, ...cleanTop(last?.bestRun), loot: owned.length };
  steps = Math.max(START_STEPS, int(last?.steps, 1e5)); // these go on from last time as well
  tools = TOOLS.map((_, i) => Math.max(1, int(last?.tools?.[i], 9)));
  hist = Object.fromEntries(
    SUBS.map(k => [k, Array.isArray(saves[name]?.hist?.[k]) ? saves[name].hist[k].slice(-20).map(x => (x === SAID ? x : !!x)) : []]),
  );
  review = [];
  subject = chosen;
  voice = $('voice').value;
  const level = Number($('level').value);
  if (level !== levels[subject]) hist[subject] = []; // a new level starts fresh
  if (subject === 'read' && level !== levels.read) {
    levels.read = level;
    rung = firstPart();
  }
  levels[subject] = level;
  climbTo(subject, level);
  me.lvl = questLevel();
  drawHand();
  save();
  return true;
}
const PART_NAMES = {
  kind: 'Kind',
  skin: 'Color',
  hair: 'Hair',
  hairColor: 'Hair color',
  top: 'Shirt',
  hat: 'Hat',
  pet: 'Pet',
  hand: 'Holding',
  glow: 'Glow',
  extra: 'Pet extra',
  cape: 'Cape',
};
const canWear = (k, i) =>
  owned.includes(`${k}:${i}`) ||
  (k === 'hat'
    ? i < FREE_HATS
    : k === 'pet'
      ? i === 0
      : k === 'hand'
        ? i !== GOLD_AXE
        : k === 'cape'
          ? i === 0
          : ['glow', 'extra'].includes(k)
            ? i === 0 || PARTS[k][i] === 'twin' || hasGift(k, i)
            : true);
function drawParts() {
  $('parts').replaceChildren(
    ...Object.entries(PART_NAMES)
      .filter(([k]) => !k.startsWith('hair') || PARTS.kind[me.look.kind] === 'kid')
      .filter(([k]) => PARTS[k === 'extra' ? 'pet' : k].some((_, i) => i && canWear(k === 'extra' ? 'pet' : k, i))) // no empty rows for things not found yet
      .map(([k, title]) => {
        const row = document.createElement('div'),
          mid = document.createElement('span'),
          opts = PARTS[k],
          v = opts[me.look[k]];
        row.className = 'cycle';
        const turn = d => {
          let i = me.look[k];
          do i = (i + d + opts.length) % opts.length;
          while (!canWear(k, i));
          me.look = { ...me.look, [k]: i };
          drawParts();
          $('parts').querySelector(`[data-k="${k}${d}"]`).focus();
        };
        const l = button('◀', () => turn(-1), `${title}: back`),
          r = button('▶', () => turn(1), `${title}: next`);
        l.dataset.k = k + -1;
        r.dataset.k = k + 1;
        if (v[0] === '#') {
          const sw = document.createElement('i');
          sw.style.background = v;
          mid.append(title, sw);
        } else {
          const locked = opts.filter((_, i) => !canWear(k, i)).length;
          mid.textContent = `${title}: ${v}` + (locked ? ` (🔒${locked})` : '');
        }
        row.append(l, mid, r);
        return row;
      }),
  );
  drawFits();
  $('myHome').textContent = `🏠 My home island${readerName() && hasMail() ? ' 💌' : ''}`;
}
// Saved outfits: tap one to wear it, and then it can be removed.
const MAX_FITS = 8;
const fitsOf = name =>
  (Object.keys(saves).includes(name) && Array.isArray(saves[name]?.fits) ? saves[name].fits : []).slice(0, MAX_FITS).map(cleanLook);
const sameLook = (a, b) => Object.keys(PARTS).every(k => a[k] === b[k]);
function drawFits() {
  const fits = fitsOf(readerName()),
    worn = fits.some(f => sameLook(f, me.look));
  $('keep').textContent = worn ? '🗑️ Remove this outfit' : '⭐ Save outfit';
  $('fits').replaceChildren(
    ...fits.map((f, i) => {
      const b = button(
          '',
          () => {
            me.look = Object.fromEntries(Object.entries(f).map(([k, v]) => [k, canWear(k, v) ? v : 0]));
            drawParts();
            $('fits').children[i].focus();
          },
          `Wear outfit ${i + 1}`,
        ),
        c = Object.assign(document.createElement('canvas'), { width: 60, height: 39 });
      portrait(c, f, 0, 0);
      b.setAttribute('aria-pressed', sameLook(f, me.look));
      b.append(c);
      return b;
    }),
  );
}
$('keep').onclick = () => {
  const name = readerName();
  if (!name) return needName();
  $('msg').textContent = '';
  // The one being worn can be removed. It stays on, so saving it again brings it back. A ninth outfit pushes out the oldest.
  const old = fitsOf(name),
    left = old.filter(f => !sameLook(f, me.look)),
    fits = left.length < old.length ? left : [me.look, ...old].slice(0, MAX_FITS);
  saves[name] = { ...(Object.keys(saves).includes(name) ? saves[name] : {}), look: me.look, fits };
  persist(name);
  drawFits();
};
function surprise() {
  me.look = Object.fromEntries(Object.entries(PARTS).map(([k, v]) => [k, pick([...v.keys()].filter(i => canWear(k, i)))]));
  if (me.look.kind) me.look.skin = 5 + Math.floor(Math.random() * 5);
  else me.look.skin = Math.floor(Math.random() * 5);
  drawParts();
}
$('dice').onclick = surprise;
let chosen = 'read';
$('adventures').append(
  ...SUBS.map(k => {
    const b = button(`${SUBJECTS[k].icon} ${SUBJECTS[k].name}${k === 'read' ? ' Adventure' : ''}`, () => chooseAdventure(k));
    b.dataset.k = k;
    return b;
  }),
);
function chooseAdventure(k) {
  chosen = k;
  for (const b of $('adventures').children) b.setAttribute('aria-pressed', b.dataset.k === k);
  drawLevels();
  drawPlan();
}
// What Play will start, on the button that opens the choices.
function drawPlan() {
  const { icon, name } = SUBJECTS[chosen];
  $('plan').textContent = `⚙️ ${icon} ${name}, Level ${$('level').value}${$('wherebox').hidden ? '' : `, Island ${$('where').value}`}`;
}
$('level').onchange = $('where').onchange = drawPlan;
// A new subject in the middle of a game.
function switchSubject(k) {
  showScore(null);
  chooseAdventure(k);
  subject = k;
  me = { ...me, lvl: questLevel() };
  save();
  sync();
  ask();
}
function drawLevels() {
  const k = chosen;
  $('level').replaceChildren(
    ...SUBJECTS[k].levels.map(
      (l, i) =>
        new Option(
          `${i + 1}. ${l.name}` +
            (l.words
              ? ` (${l.words
                  .slice(0, 2)
                  .map(x => x.word)
                  .join(', ')})`
              : ''),
          i + 1,
          false,
          i + 1 === levels[k],
        ),
    ),
  );
  [...$('level').options].forEach((o, i) => {
    if (i >= unlocked[k]) {
      o.disabled = true;
      o.text = `🔒 ${i + 1}. ${SUBJECTS[k].levels[i].name}`;
    }
  });
}
chooseAdventure('read');
$('emotes').append(...EMOTES.slice(0, -1).map((e, i) => button(e, () => emote(i), i === ROAR ? 'Roar' : 'Send ' + e)));
// On a phone the faces and the secret words wait behind a button each, to leave room for reading.
$('faces').onclick = () => $('faces').setAttribute('aria-expanded', $('emotes').classList.toggle('open'));
$('addFriend').onclick = () => $('addFriend').setAttribute('aria-expanded', $('invite').classList.toggle('open'));
$('hand').onclick = () => {
  const next = (me.look.hand + 1) % PARTS.hand.length;
  emote(1, canWear('hand', next) ? next : 0); // hold the new thing up high
  save();
};
// Go back to any island you have reached. New players start at the first one.
function drawIslands() {
  const name = readerName(),
    best = reached(name),
    first = Math.max(0, best - 60), // the newest ones, if there are very many
    now = Math.min(int(saves[name]?.island, 1e6) || 1, best);
  $('where').replaceChildren(
    ...[...Array(best).keys()].slice(first).map(i => {
      return new Option(
        `${i + 1}. ${THEMES[i % THEMES.length].name}${LAYOUTS[ADVENTURES[i]?.layout]?.icon || ''}`,
        i + 1,
        false,
        i + 1 === now,
      );
    }),
  );
  $('wherebox').hidden = best < 2;
}
// Everyone who has played here, the latest first, so nobody has to type their name again.
let adding = !Object.keys(saves).length; // a new player is typing a name
// A new player dresses up first. Only one part is open at a time, so the page stays short.
const unfold = open => {
  $('setup').open = false;
  $('dress').open = open;
};
const lastDay = name => Math.max(0, ...Object.keys(cleanStats(saves[name]?.stats).days));
function pickReader(name) {
  adding = !name;
  $('msg').textContent = '';
  $('name').value = name;
  $('name').oninput();
  unfold(adding);
  if (adding) $('name').focus();
}
function drawReaders() {
  const now = readerName(),
    names = Object.keys(saves).sort((a, b) => lastDay(b) - lastDay(a));
  $('who').hidden = !names.length;
  $('namebox').hidden = !adding && (!now || names.includes(now));
  $('readers').replaceChildren(
    ...names.map(name => {
      const b = button('', () => pickReader(name)),
        c = Object.assign(document.createElement('canvas'), { width: 42, height: 39 }); // just the reader, no pet
      portrait(c, name === now ? me.look : cleanLook(saves[name]?.look), 0, 0);
      b.append(c, name);
      b.setAttribute('aria-pressed', name === now);
      return b;
    }),
    button('➕ New player', () => pickReader('')),
  );
}
// Another child on this device. Whatever is not in a save, and is about the last reader, is forgotten here.
function newReader() {
  giveUp();
  me = { ...me, name: '', best: 1 };
  session = freshSession();
}
let fromSave = false; // the start panel shows someone's saved choices
$('name').oninput = () => {
  // Someone else's name while a game is still being looked for: stop, or their progress would be saved under the wrong name.
  if (readerName() !== me.name) newReader();
  drawIslands();
  const name = readerName(),
    s = Object.keys(saves).includes(name) ? saves[name] || {} : null;
  owned = Array.isArray(s?.owned) ? s.owned : [];
  levels = cleanLevels(s?.levels);
  unlocked = cleanUnlocked(s?.open);
  if (unlocked.sounds === BLEND - 1) unlocked.sounds = BLEND; // Sounds used to end there, so they may go straight on
  slipped = Object.fromEntries(SUBS.map(k => [k, !!s?.slipped?.[k]]));
  rung = cleanRung(s?.rung);
  if (s) me.look = cleanLook(s.look);
  if (s || fromSave) {
    $('voice').value = s?.voice === 'any' ? 'any' : 'try';
    chooseAdventure(SUBS.includes(s?.subject) ? s.subject : 'read');
  }
  fromSave = !!s;
  listens = int(s?.listens ?? 1, MAX_LISTENS);
  // Points from each subject used to be money too. They are gems now.
  purse = Math.min(9999, int(s?.purse, 9999) + Object.values(s?.points || {}).reduce((n, x) => n + int(x, 1e5), 0));
  tale = cleanTale(s?.tale) || null;
  taleDue = s?.taleDue === true;
  own = cleanWords(s?.own);
  tricky = cleanTricky(s?.tricky, own);
  stats = cleanStats(s?.stats);
  home = int(s?.home, 2 ** HOME.length - 1);
  decor = cleanDecor(s?.decor);
  floors = int(s?.floors, 1e5);
  wins = int(s?.wins, 1e5);
  powers = int(s?.powers, 2 ** POWERS.length - 1);
  charms = cleanCharms(s?.charms);
  gave = int(s?.gave, 1e6);
  savedPlans = cleanSaved(s?.savedPlans);
  notes = cleanNotes(s?.notes);
  trips = int(s?.trips, 1e6);
  bonds = cleanBonds(s?.bonds);
  castleSeen = int(s?.castleSeen, OUR_CASTLE.length);
  friends = cleanKin(s?.friends);
  gild = int(s?.gild, 2 ** HOME.length - 1) & home;
  passed = cleanPassed(s?.passed);
  if (unlocked.read > 8) giveCape(1);
  for (const k in PARTS) if (!canWear(k, me.look[k])) me.look = { ...me.look, [k]: 0 };
  drawParts();
  drawPlan();
  drawReaders();
};
$('host').onclick = () => {
  if (ready()) host();
};
$('join').onclick = () => {
  const code = parseCode($('code').value);
  if (!code) {
    $('msg').textContent = 'Type the 3 secret words first.';
    $('code').focus();
    return;
  }
  $('code').value = code.replaceAll('-', ' '); // show the fixed spelling
  if (ready()) join(code);
};
$('resume').onclick = () => {
  if (ready()) resume();
};
if (keptGame()) {
  $('resume').hidden = false;
  $('resume').textContent = `▶ Go back to my game: ${keptGame().code.replaceAll('-', ' ')}`;
}
surprise();
try {
  $('name').value = sessionStorage.who || '';
} catch {}
if (!$('name').value && Object.keys(saves).length === 1) $('name').value = Object.keys(saves)[0];
if ($('name').value) $('name').oninput();
drawPlan();
drawReaders();
unfold(adding);
$('code').value = parseCode(location.hash).replaceAll('-', ' ');
$('friend').open = !!$('code').value;
