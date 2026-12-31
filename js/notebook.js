// The detective notebook: a page for each secret message and each kind of mystery. It opens from home.

const HAT_PAGES = 5,
  DETECTIVE = PARTS.hat.indexOf('detective');
const everyNote = [...SECRETS.flatMap((c, b) => c.map((_, i) => `s${b}-${i}`)), ...LOOT.map(([thing]) => `m-${thing}`)];
const cleanNotes = list => (Array.isArray(list) ? everyNote.filter(n => list.includes(n)) : []);
const chapterOf = id => id.split('-')[0]; // 's0' or 'm'
// After a puzzle is solved. Returns the news, if this is a new page.
function addNote(st) {
  const id = noteOf(st);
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
function notebookRows() {
  const left = HAT_PAGES - notes.length,
    cases = LOOT.filter(([thing]) => notes.includes(`m-${thing}`));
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
  ];
}
