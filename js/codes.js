// The 3 secret words that let friends find a game.

// Secret words forgive spelling: each typed word becomes the closest real one.
const CODE_WORDS = LEVELS.slice(0, 7).flatMap(l => l.words.map(x => x.word));
function typos(a, b) {
  // edit distance
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
const fixWord = t => (CODE_WORDS.includes(t) ? t : CODE_WORDS.reduce((best, c) => (typos(t, c) < typos(t, best) ? c : best)));
const parseCode = s =>
  s
    .toLowerCase()
    .trim()
    .split(/[^a-z]+/)
    .filter(Boolean)
    .map(fixWord)
    .join('-');
