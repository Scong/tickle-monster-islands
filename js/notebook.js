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
  }
  save();
  return news;
}
// ---------- secret rooms ----------
// Finish an island you had already finished, and there is a door to a secret room under it.
let again = false; // this island was finished before
const inRoom = () => world?.layout === 'room';
function offerRoom() {
  if (!isHost || !again || inRoom()) return false;
  const say =
      secretPages(notes).length < LOCKS
        ? 'There is a secret door, but it will not open. Find more secret messages!'
        : 'You found the door to a secret room!',
    later = button(secretPages(notes).length < LOCKS ? 'OK' : 'Not now', () => ($('rest').hidden = true));
  $('rest').replaceChildren(
    Object.assign(document.createElement('b'), { textContent: `🗝️ ${say}` }),
    ...(secretPages(notes).length < LOCKS ? [] : [button('🗝️ Go in', () => setWorld(newWorld(world.island, secretRoom())))]),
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
  return [
    wide(`📓 Detective notebook: ${notes.length} of ${everyNote.length} pages`),
    ...(left > 0 ? [wide(`Read secret messages and solve mysteries. ${left} more and you get a detective hat!`)] : []),
    ...SECRETS.flatMap((all, b) => {
      const mine = all.map((x, i) => [x, i]).filter(([, i]) => notes.includes(`s${b}-${i}`));
      if (!mine.length) return [];
      return [
        wide(`🔣 Secret plan, part ${b + 1} (${mine.length} of ${all.length})`),
        ...mine.map(([x, i]) => {
          const row = button(`${i + 1}. ${secretText(x)}`, () => speak(secretText(x)));
          row.className = 'page';
          return row;
        }),
      ];
    }),
    ...(cases.length ? [wide(`🔎 Found: ${cases.map(([, pic]) => pic).join(' ')} (${cases.length} of ${LOOT.length})`)] : []),
    wide(
      rooms.length
        ? `🗝️ Secret rooms: ${rooms.join(', ')} (${rooms.length} of ${ROUND})`
        : '🗝️ Finish an island again to find its secret room!',
    ),
  ];
}
