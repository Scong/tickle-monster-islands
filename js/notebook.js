// The detective notebook: a page for each secret message, each kind of mystery and each secret room. It opens from home.

const HAT_PAGES = 5,
  DETECTIVE = PARTS.hat.indexOf('detective');
const everyNote = [
  ...SECRETS.flatMap((c, b) => c.map((_, i) => `s${b}-${i}`)),
  ...LOOT.map(([thing]) => `m-${thing}`),
  ...ADVENTURES.map((_, i) => `r-${i + 1}`),
];
const cleanNotes = list => (Array.isArray(list) ? everyNote.filter(n => list.includes(n)) : []);
const chapterOf = id => id.split('-')[0]; // 's0', 'm' or 'r'
// After a puzzle or a secret room. Returns the news, if this is a new page.
function addNote(id) {
  if (!everyNote.includes(id) || notes.includes(id)) return '';
  notes = [...notes, id];
  let news = '📓 A new page for your notebook!';
  if (notes.length >= HAT_PAGES && !owned.includes(`hat:${DETECTIVE}`)) {
    owned.push(`hat:${DETECTIVE}`);
    me.look = { ...me.look, hat: DETECTIVE };
    news += ' 🕵️ You are a real detective! You got the hat!';
  }
  if (everyNote.every(n => chapterOf(n) !== chapterOf(id) || notes.includes(n))) {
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
// ---------- the party ----------
// The secret messages plan a party for the reader. Each full chapter brings one, and the last one is the biggest.
const fullChapters = () => SECRETS.map((_, b) => b).filter(b => SECRETS[b].every((_, i) => notes.includes(`s${b}-${i}`)));
const partying = () => visit === 'me' && performance.now() < session.partyEnd;
function startParty(chapter) {
  session.partyDue = -1;
  session.partyFor = chapter;
  session.partyEnd = performance.now() + 30000;
  noting = true;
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
const canLock = () =>
  ![me, ...Object.values(players)].some(p => SUBS[p.sub] === 'sounds') && lockPages(notes, sharedLevel()).length >= LOCKS;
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
  noting = true;
  drawShop();
}
function notebookRows() {
  const left = HAT_PAGES - notes.length,
    cases = LOOT.filter(([thing]) => notes.includes(`m-${thing}`)),
    rooms = ADVENTURES.map((_, i) => i + 1).filter(n => notes.includes(`r-${n}`));
  const again = b => button('🎉 Party!', () => startParty(b));
  return [
    ...(partying() ? [wide(`🎉 ${THANKS[session.partyFor]}`), button('🔊', () => speak(THANKS[session.partyFor]), 'Hear it')] : []),
    wide(`📓 Detective notebook: ${notes.length} of ${everyNote.length} pages`),
    ...(left > 0 ? [wide(`Read secret messages and solve mysteries. ${left} more and you get a detective hat!`)] : []),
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
    wide(
      rooms.length
        ? `🗝️ Secret rooms: ${rooms.join(', ')} (${rooms.length} of ${ROUND})`
        : '🗝️ Go back to an island with 🗺️ or from the start screen. Finish it again to find its secret room!',
    ),
  ];
}
