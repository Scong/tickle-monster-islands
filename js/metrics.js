// How the climb is going: one short row for each answer, and what the rows add up to. It never leaves this device by itself.

// A row: [day, step, kind, tenths of a second to the first try (0: not known), misses, notes].
// step: 'read:3.1' is part 2 of reading level 3. notes: l free listen, h hear it, s help me start, b an older level, c a missed word again.
const KINDS = {
  hear: 'Hear a word, tap it',
  picture: 'Match words and pictures',
  letter: 'Missing letter',
  heart: 'Heart words',
  spell: 'Spell with letter tiles',
  type: 'Type the word',
  rhyme: 'Rhymes',
  real: 'Real or made-up words',
  means: 'Word meanings',
  gap: 'Missing word in a sentence',
  silly: 'True or silly',
  riddle: 'Riddles',
  story: 'Short stories',
  book: 'Story pages',
  talk: 'Talks with monsters',
  own: 'Their own words',
  sounds: 'Sounds',
  math: 'Math',
  facts: 'Science and world',
  easier: 'Tapped −',
  harder: 'Tapped +',
};
const ASKS = [
  [/missing word/, 'gap'],
  [/riddle/, 'riddle'],
  [/true or silly/, 'silly'],
  [/rhymes/, 'rhyme'],
  [/missing letter/, 'letter'],
  [/real word/, 'real'],
  [/mean/, 'means'],
  [/picture|matches/, 'picture'],
  [/Listen/, 'hear'],
];
function kindOf(q) {
  if (q.chat) return 'talk';
  if (q.tale) return 'book';
  if (q.own) return 'own';
  if (q.subject === 'sounds' || q.subject === 'math') return q.subject;
  if (q.subject !== 'read') return 'facts';
  if (q.story) return 'story';
  if (q.heart) return 'heart';
  if (q.tiles) return 'spell';
  if (q.input) return 'type';
  return ASKS.find(([ask]) => ask.test(q.ask))?.[1];
}
// ponytail: the newest 2,000 answers, a few weeks of play. Add totals for each week if older ones are ever missed.
const MAX_LOG = 2000;
const cleanLog = log =>
  (Array.isArray(log) ? log : [])
    .filter(r => Array.isArray(r) && /^(sounds|read|math|science|world):\d{1,2}(\.\d)?$/.test(r[1]) && Object.hasOwn(KINDS, r[2]))
    .map(r => [int(r[0], 1e6), r[1], r[2], int(r[3], 3000), int(r[4], 99), String(r[5] || '').replace(/[^lhsbc]/g, '')])
    .slice(-MAX_LOG);

// ---------- what the rows say ----------
const midOf = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
// Right first time, with nothing read aloud.
const sumUp = rows => ({
  n: rows.length,
  pct: Math.round((rows.filter(r => !r[4] && !/[lh]/.test(r[5])).length / rows.length) * 100),
  help: Math.round((rows.filter(r => /[lhs]/.test(r[5])).length / rows.length) * 100),
  secs: Math.round(midOf(rows.flatMap(r => (r[3] ? [r[3]] : []))) / 10),
  days: new Set(rows.map(r => r[0])).size,
});
const rowsBy = (rows, at) => [...new Set(rows.map(r => r[at]))].map(k => ({ k, ...sumUp(rows.filter(r => r[at] === k)) }));
const isAnswer = r => !['easier', 'harder'].includes(r[2]);
// Only what counts towards moving up: not stories, talks, own words or repeats.
const climbRows = log =>
  rowsBy(
    log.filter(r => isAnswer(r) && !['book', 'talk', 'own'].includes(r[2]) && !/[bc]/.test(r[5])),
    1,
  );
const kindRows = log => rowsBy(log.filter(isAnswer), 2).sort((a, b) => a.pct - b.pct);
const fitOf = ({ n, pct }) =>
  n < 10
    ? 'too few answers to tell'
    : pct < 60
      ? '🧗 too hard?'
      : n >= 40
        ? '🐢 a long stay'
        : n >= 20 && pct >= 95
          ? '🏃 too easy?'
          : '👍 good fit';
const stepName = step => {
  const [sub, at] = step.split(':'),
    [level, part] = at.split('.').map(Number),
    L = SUBJECTS[sub].levels[level - 1];
  return !L ? step : SUBJECTS[sub].icon + ' ' + (part === undefined ? `Level ${level}: ${L.name}` : partName(level, part));
};
// A wrong tap in under two seconds is more likely a guess than a try.
const fastWrong = log => {
  const wrong = log.filter(r => r[4] && r[3]);
  return [wrong.filter(r => r[3] < 20).length, wrong.length];
};
const notedBy = (log, flag) => {
  const rows = log.filter(r => isAnswer(r) && r[5].includes(flag));
  return rows.length ? `${sumUp(rows).pct}% of ${rows.length}` : 'none yet';
};
const taps = (log, kind) => log.filter(r => r[2] === kind).length;
const rowText = (name, r) => `${name}: ${r.n} answers, ${r.pct}% right first time, ${r.secs} s, help ${r.help}%`;
// Everything above as plain text to copy, with no names and none of the reader's own words.
const numbersText = (st, extra = []) =>
  [
    'Tickle Monster Islands: how the climb is going',
    `${st.log.filter(isAnswer).length} answers on ${new Set(st.log.map(r => r[0])).size} days`,
    '',
    'STEPS, in the order they were reached',
    ...climbRows(st.log).map(r => `${rowText(stepName(r.k), r)}, days ${r.days}, ${fitOf(r)}`),
    '',
    'KINDS OF QUESTION, hardest first',
    ...kindRows(st.log).map(r => rowText(KINDS[r.k], r)),
    '',
    `Older levels still right: ${notedBy(st.log, 'b')}`,
    `Missed words right when they came back: ${notedBy(st.log, 'c')}`,
    `Wrong taps in under 2 seconds: ${fastWrong(st.log).join(' of ')}`,
    `Tapped easier ${taps(st.log, 'easier')}, harder ${taps(st.log, 'harder')}`,
    ...extra,
  ].join('\n');
