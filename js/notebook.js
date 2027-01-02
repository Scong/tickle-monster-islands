// The Big Book at home: the story so far, the wet notes from the secret rooms, and the detective pages
// (a page for each secret message and each kind of mystery).

const HAT_PAGES = 5,
  DETECTIVE = PARTS.hat.indexOf('detective');
const CLUES = [
  ...SECRETS.flatMap((c, b) => c.map((_, i) => `s${b}-${i}`)),
  ...LOOT.map(([thing]) => `m-${thing}`),
  ...ADVENTURES.map((_, i) => `r-${i + 1}`),
];
const everyNote = [
  ...PAGE_TITLES.map((_, i) => pageId(i + 1)),
  ...CHEST.map((_, i) => clueId(i + 1)),
  ...VOTES,
  ...CLUES,
  ...VISITS,
  'e-0',
];
const clues = () => notes.filter(n => CLUES.includes(n));
const cleanNotes = list => (Array.isArray(list) ? everyNote.filter(n => list.includes(n)) : []);
const chapterOf = id => id.split('-')[0]; // 's0', 'm', 'r', or 'b' for the Big Book
// After a puzzle or a secret room. Returns the news, if this is a new page.
function addNote(id) {
  if (!everyNote.includes(id) || notes.includes(id)) return '';
  notes = [...notes, id];
  let news = id[0] === 'r' ? '☁️ You found a wet note! Read it in the Big Book at home.' : '📓 A new clue for your Big Book!';
  if (clues().length >= HAT_PAGES && !owned.includes(`hat:${DETECTIVE}`)) {
    owned.push(`hat:${DETECTIVE}`);
    me.look = { ...me.look, hat: DETECTIVE };
    news += ' 🕵️ You are a real detective! You got the hat!';
  }
  if (CLUES.every(n => chapterOf(n) !== chapterOf(id) || notes.includes(n))) {
    addGems(30);
    news += ' You filled a chapter! +30 💎';
    if (id[0] === 's') {
      session.partyDue = Number(id[1]);
      news += ' 🎉 There is a party on your home island!';
    }
  }
  save();
  return news;
}
// ---------- the story ----------
// The page that was just read goes back in the book. Some pages change home, and the world.
function turnBookPage(n) {
  notes = [...new Set([...notes, pageId(n), ...(n <= FIRST_READ ? [clueId(n)] : [])])]; // a clue nobody dug up comes with the page
  session.page = 0; // the book opens at the newest page
  addGems(n === FIRST_READ || n === PAGE_TITLES.length ? 30 : 5);
  $('say').textContent += ` 📖 Page ${n} is back in the Big Book!`;
  const news = {
    2: '🦊 Captain Fig moved to your home island!',
    10: '☁️ Puff can come home with us!',
    [FIRST_READ]: `📖 The Big Book, by ${me.name}!`,
    [PAGE_TITLES.length]: '☁️ Puff did a whole book! 📖',
  }[n];
  if (news) tellNews(news);
  if (n >= FIRST_READ) for (const cell of [me.cell, map.portal]) burst(X(cell), Y(cell) - 12, 80, PARTY, 120);
  if (n === FIRST_READ) setTimeout(openEnding, 2500); // after the cheers
  save();
}
// One page at a time, the newest first, with buttons to turn them. Reading a page again is how reading gets smooth.
function storyRows() {
  const read = PAGE_TITLES.map((_, i) => i + 1).filter(n => notes.includes(pageId(n))),
    whole = read.length === PAGE_TITLES.length,
    mine = read.includes(FIRST_READ);
  if (!read.length) return [wide('📖 The Big Book'), paper(FIRST_PAGE), button('🔊 Read it to me', () => speak(FIRST_PAGE))];
  const at = Math.min(session.page || read.length, read.length),
    n = read[at - 1],
    { told, prompt } = bookQuestion(n, letterBand()),
    turn = (icon, to, name) => {
      const b = button(icon, () => ((session.page = to), drawShop()), name);
      b.disabled = to < 1 || to > read.length;
      return b;
    };
  return [
    wide(`📖 The Big Book${mine ? `, by ${myName()}` : ''}`),
    rowOf(turn('◀', at - 1, 'Page before'), text(`${n}. ${PAGE_TITLES[n - 1]}`), turn('▶', at + 1, 'Next page')),
    ...(told ? [paper(told)] : []),
    paper(prompt),
    button('🔊 Read it to me', () => speak(told ? `${told} ${prompt}` : prompt)),
    ...(mine ? [button('🏮 The night on the rug', openEnding)] : []),
    ...(whole
      ? []
      : [
          wide(
            read.length < FIRST_READ ? `${FIRST_READ - read.length} pages to go!` : '☁️ Puff wants more! Win a round for the next page.',
          ),
        ]),
  ];
}
// ---------- who did it? ----------
// Somebody has something to say. It stays until it is put away, because reading has no clock.
// Meanwhile the question is out of sight (style.css), so there is one thing to read at a time.
const speaking = () => !$('rest').hidden && !!$('rest').querySelector('.said'),
  asking = () => !$('rest').hidden && !speaking(); // the box holds a question, not just somebody talking
function speakUp(who, text, img, quiet = false) {
  if (asking()) return tellNews(text); // a question is open there, and it comes first
  const face = img
    ? Object.assign(new Image(), { src: img.toDataURL(), alt: '', className: 'face' })
    : Object.assign(document.createElement('span'), { textContent: '🔎', className: 'face' });
  $('rest').replaceChildren(
    face,
    Object.assign(document.createElement('b'), { textContent: who }),
    para(text),
    Object.assign(
      button('👍 OK', () => {
        $('rest').hidden = true;
        backToAsking();
      }),
      { className: 'said' },
    ),
    ...(quiet ? [] : [button('🔊', () => speak(text), 'Hear it')]),
  );
  $('rest').hidden = false;
  if (listening()) speak(text);
}
const clueDue = () => {
  const n = nextPage(notes, wins);
  return n && n <= FIRST_READ && !notes.includes(clueId(n)) && !inRoom() ? n : 0;
};
function foundClue() {
  const n = clueDue();
  if (!n) return;
  notes = [...notes, clueId(n)];
  save();
  speakUp('A clue!', CHEST[n - 1][letterBand()]);
}
function hail() {
  const n = nextPage(notes, wins);
  speakUp(n === 1 ? 'Pip' : 'Captain Fig', hailFor(n, notes, trips)[letterBand()], n === 1 ? pip(true) : fig());
}
function caseRows() {
  const found = CHEST.map((_, i) => i).filter(i => notes.includes(clueId(i + 1)));
  if (!found.length || metPuff()) return [];
  return [
    wide('🔎 Who did it? What we know:'),
    ...found.map(i => {
      const words = CHEST[i][letterBand()];
      return Object.assign(
        button(words, () => speak(words)),
        { className: 'page' },
      );
    }),
  ];
}
// Notes someone left in the secret rooms, in the order they were found.
function wetNoteRows() {
  const found = clues().filter(n => n[0] === 'r').length,
    kind = Math.min(1, letterBand());
  if (!found && furthest() < 3) return []; // first things first
  if (!found) return [wide('🗝️ There are secret rooms! Go back to an island with 🗺️ and finish it again.')];
  return [
    wide(`☁️ ${metPuff() ? "Puff's notes" : 'Wet notes. Who is it from?'} (${found} of ${WET_NOTES.length})`),
    ...WET_NOTES.slice(0, found).map(x =>
      Object.assign(
        button(x[kind], () => speak(x[kind])),
        { className: 'page' },
      ),
    ),
  ];
}
// ---------- the party ----------
// The secret messages plan a party for the reader. Each full chapter brings one, and the last one is the biggest.
const fullChapters = () => SECRETS.map((_, b) => b).filter(b => SECRETS[b].every((_, i) => notes.includes(`s${b}-${i}`)));
const partying = () => visit === 'me' && performance.now() < session.partyEnd;
function startParty(chapter) {
  session.partyDue = -1;
  session.partyFor = chapter;
  session.feast = '';
  session.partyEnd = performance.now() + 30000;
  homeTab = 'clues';
  beep(523, 523, 659, 784, 659, 784, 1047);
  drawShop();
  if (listening()) speak(THANKS[chapter]);
}
const CAKE_Y = 88; // everyone stands in front of it
function drawCake(t) {
  const tiers = fullChapters().length === SECRETS.length ? 3 : 2;
  for (let k = 0; k < tiers; k++) {
    const w = 34 - k * 9,
      y = CAKE_Y - 9 - k * 9;
    ctx.fillStyle = k % 2 ? '#fff6e0' : '#ff9fc0';
    ctx.fillRect(136 - w / 2, y, w, 9);
    ctx.fillStyle = '#fff';
    ctx.fillRect(136 - w / 2, y, w, 2);
  }
  ctx.fillStyle = '#4aa8f0';
  ctx.fillRect(135, CAKE_Y - 6 - tiers * 9, 2, 6);
  ctx.fillStyle = '#ffe14d';
  ctx.fillRect(135, CAKE_Y - 9 - tiers * 9 - (calm ? 0 : Math.round(Math.sin(t * 9) + 1) % 2), 2, 3);
}
// Flags for each full chapter stay up. At the party there is confetti too.
function drawParty(t) {
  const full = visit === 'me' ? fullChapters() : [],
    grand = full.length === SECRETS.length;
  if (!full.length) return;
  for (let i = 0; i < 22; i++) {
    const x = 38 + i * 9,
      y = 32 + Math.round(Math.sin((i / 21) * Math.PI) * 6);
    ctx.fillStyle = INK;
    ctx.fillRect(x, y, 9, 1);
    ctx.fillStyle = PARTY[full[i % full.length]];
    for (let k = 0; k < 3; k++) ctx.fillRect(x + 1 + k, y + 1 + k * 2, 6 - k * 2, 2);
  }
  if (!partying()) return;
  if (grand) {
    ctx.fillStyle = '#ff7a3d30'; // sunset
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
  for (let i = 0; i < (calm ? 12 : grand ? 70 : 35); i++) {
    ctx.fillStyle = PARTY[i % PARTY.length];
    ctx.fillRect((i * 67 + Math.sin(t + i) * 8 + VIEW_W) % VIEW_W, (i * 41 + (calm ? 0 : t * (18 + (i % 5) * 5))) % VIEW_H, 2, 3);
  }
}
// ---------- secret rooms ----------
// Finish an island you had already finished, and there is a door to a secret room under it.
const inRoom = () => world?.layout === 'room';
// Everyone here reads whole pages, and there are enough that nobody finds too hard. Friends can come and go, so ask late.
const canLock = () => sharedLevel() > 0 && lockPages(notes, sharedLevel()).length >= LOCKS;
function offerRoom() {
  if (!isHost || !world.again || inRoom()) return false;
  const shut = secretPages(notes).length < LOCKS,
    say = shut ? 'There is a secret door, but it will not open. Find more secret messages!' : 'You found the door to a secret room!',
    later = button(shut ? 'OK' : 'Not now', () => {
      $('rest').hidden = true;
      world = { ...world, door: false };
      hud();
      sync();
      offerRest(); // it waited for this
    });
  doorUntil = 0;
  world = { ...world, door: !shut }; // friends hear about it, and nobody leaves without us
  $('rest').replaceChildren(
    Object.assign(document.createElement('b'), { textContent: `🗝️ ${say}` }),
    ...(shut ? [] : [button('🗝️ Go in', () => setWorld(newWorld(world.island, secretRoom(canLock()))))]),
    later,
    button('🔊', () => speak(say), 'Hear it'),
  );
  $('rest').hidden = false;
  return true;
}
function leaveRoom(solved) {
  beep(523, 659, 784, 1047, 1319);
  addGems(10);
  tellNews(`${solved}🗝️ You got out! +10 💎 🌈 Go to the rainbow!`);
  const page = addNote(`r-${placeOf(world.island)}`);
  if (page) tellNews(page);
}
function openNotebook() {
  openHome();
  homeTab = 'clues';
  drawShop();
}
function notebookRows() {
  const left = HAT_PAGES - clues().length,
    cases = LOOT.filter(([thing]) => notes.includes(`m-${thing}`)),
    found = clues();
  const again = b => button('🎉 Party!', () => startParty(b));
  return [
    ...(partying() && !session.feast
      ? [wide(`🎉 ${THANKS[session.partyFor]}`), button('🔊', () => speak(THANKS[session.partyFor]), 'Hear it')]
      : []),
    ...storyRows(),
    ...caseRows(),
    ...visitorRows(),
    ...wetNoteRows(),
    ...(found.length ? [wide(`📓 Clues: ${found.length} of ${CLUES.length}`)] : []),
    ...(found.length && left > 0
      ? [wide(`The monsters have a secret plan! Read their messages. ${left} more and you get a detective hat!`)]
      : []),
    ...SECRETS.flatMap((all, b) => {
      const mine = all.map((x, i) => [x, i]).filter(([, i]) => notes.includes(`s${b}-${i}`));
      if (!mine.length) return [];
      return [
        wide(`🔣 Secret plan, part ${b + 1} (${mine.length} of ${all.length})`),
        ...mine.map(([x, i]) => {
          const row = button(`${i + 1}. ${secretText(x)}`, () =>
            // not a way around reading it for a lock
            world && stage()?.type === 'lock' && voice === 'try' ? toast('📖 Read this one yourself!') : speak(secretText(x)),
          );
          row.className = 'page';
          return row;
        }),
        ...(mine.length === all.length ? [again(b)] : []),
      ];
    }),
    ...(cases.length ? [wide(`🔎 Found: ${cases.map(([, pic]) => pic).join(' ')} (${cases.length} of ${LOOT.length})`)] : []),
  ];
}
