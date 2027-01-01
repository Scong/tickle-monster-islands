// How the climb is going: one short row for each answer, and what the rows add up to. It never leaves this device by itself.

// A row: [minute, step, kind, tenths of a second to the first try (0: not known), misses, notes, what, choices, place].
// choices: how many buttons there were. place: which one was tapped first, from 1. 0: not known, or there were none.
// minute: since 1970, by this device's own clock. what: for a miss, the question > the answer > the first wrong pick. Never a reader's own words.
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
  blend: 'First words, sound by sound',
  sounds: 'Sounds',
  math: 'Math',
  facts: 'Science and world',
};
// Rows that are not answers. open and puzzle: an island puzzle came up, and was solved. won: a monster became a friend.
const EVENTS = ['start', 'stop', 'home', 'open', 'puzzle', 'won', 'easier', 'harder', 'cook'];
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
  if (q.key?.startsWith('blend')) return 'blend';
  if (q.heart) return 'heart';
  if (q.tiles) return 'spell';
  if (q.input) return 'type';
  return ASKS.find(([ask]) => ask.test(q.ask))?.[1];
}
// ponytail: the newest 2,000 answers, a few weeks of play. Add totals for each week if older ones are ever missed.
const MAX_LOG = 2000;
const DAY = 1440, // minutes
  MAX_TENTHS = 36000,
  tidy = x =>
    String(x ?? '')
      .replace(/[\s;]+/g, ' ')
      .slice(0, 130);
const cleanLog = log =>
  (Array.isArray(log) ? log : [])
    .filter(
      r =>
        Array.isArray(r) &&
        /^(sounds|read|math|science|world):\d{1,2}(\.\d)?$/.test(r[1]) &&
        (Object.hasOwn(KINDS, r[2]) || EVENTS.includes(r[2])),
    )
    .map(r => [
      r[0] < 1e6 ? int(r[0], 1e6) * DAY : int(r[0], 1e8), // versions 64 to 67 kept only the day
      r[1],
      r[2],
      int(r[3], MAX_TENTHS),
      int(r[4], 99),
      String(r[5] || '').replace(/[^lhsbc]/g, ''),
      tidy(r[6]),
      int(r[7], 9),
      int(r[8], 9),
    ])
    .slice(-MAX_LOG);

// ---------- what the rows say ----------
const dayOf = r => Math.floor(r[0] / DAY);
const midOf = a => [...a].sort((x, y) => x - y)[Math.floor(a.length / 2)] || 0;
// Right first time, with nothing read aloud.
const sumUp = rows => ({
  n: rows.length,
  pct: Math.round((rows.filter(r => !r[4] && !/[lh]/.test(r[5])).length / rows.length) * 100),
  help: Math.round((rows.filter(r => /[lhs]/.test(r[5])).length / rows.length) * 100),
  secs: Math.round(midOf(rows.flatMap(r => (r[3] ? [r[3]] : []))) / 10),
  days: new Set(rows.map(dayOf)).size,
});
const rowsBy = (rows, at) => [...new Set(rows.map(r => r[at]))].map(k => ({ k, ...sumUp(rows.filter(r => r[at] === k)) }));
const isAnswer = r => !EVENTS.includes(r[2]);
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
    : n >= 20 && pct <= 40
      ? '🎲 no better than guessing'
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
// One play after another: a new one begins with a start, or after half an hour of nothing.
const playsOf = log =>
  log.reduce((all, r, i) => {
    if (!i || r[2] === 'start' || r[0] - log[i - 1][0] > 30) all.push([]);
    all.at(-1).push(r);
    return all;
  }, []);
// 'Dec 31 16:05'
const whenOf = minute => {
  const d = new Date(minute * 60000),
    two = n => String(n).padStart(2, '0');
  return `${MONTHS[d.getUTCMonth()]} ${d.getUTCDate()} ${two(d.getUTCHours())}:${two(d.getUTCMinutes())}`;
};
// How a play went, and how it ended: leaving after many misses, or with a puzzle open, may mean it was too hard.
function playText(rows) {
  const answers = rows.filter(isAnswer),
    last = answers.slice(-5),
    lastPuzzle = rows.findLast(r => ['open', 'puzzle'].includes(r[2])),
    won = taps(rows, 'won');
  return [
    `${whenOf(rows[0][0])}: ${rows.at(-1)[0] - rows[0][0]} minutes, ${answers.length} answers, ${sumUp(answers).pct}% right first time`,
    ...(won ? [`${won} ${won === 1 ? 'island' : 'islands'} won`] : []),
    `missed ${last.filter(r => r[4]).length} of the last ${last.length}`,
    ...(lastPuzzle?.[2] === 'open' ? [`left with a puzzle open (${lastPuzzle[6]})`] : []),
    rows.at(-1)[2] === 'stop' ? 'tapped Stop' : 'closed the page',
  ].join(', ');
}
const playRows = log =>
  playsOf(log)
    .filter(rows => rows.some(isAnswer))
    .map(playText);
// Each sort of island puzzle: how often it came up, and how long it took.
const puzzleRows = log => {
  const opened = log.filter(r => r[2] === 'open');
  return [...new Set(opened.map(r => r[6]))].map(type => {
    const done = log.filter(r => r[2] === 'puzzle' && r[6] === type);
    return `${type}: came up ${opened.filter(r => r[6] === type).length}, solved ${done.length}, about ${Math.round(midOf(done.map(r => r[3])) / 10)} s, wrong picks ${done.reduce((n, r) => n + r[4], 0)}`;
  });
};
// The newest rows one by one, a line for each step in each play: minutes since the play began, kind, seconds, misses, notes, what.
const TOLD = 500;
const rowLines = log =>
  playsOf(log.slice(-TOLD)).flatMap(rows => {
    const lines = [];
    let step;
    for (const r of rows) {
      if (r[1] !== step) lines.push(`[${whenOf(r[0])} ${(step = r[1])}]`);
      lines[lines.length - 1] +=
        ` +${r[0] - rows[0][0]} ${r[2]}${r[3] ? ` ${r[3] / 10}s` : ''}${r[4] ? ` x${r[4]}` : ''}${r[5] ? ` ${r[5]}` : ''}${r[6] ? ` (${r[6]})` : ''}${r[8] ? ` @${r[8]}/${r[7]}` : ''};`;
    }
    return lines;
  });
// ---------- is it reading, or luck? ----------
// How often a guess is right, for rows from before the choices were kept. Spelling and typing cannot be guessed.
const LUCK = { silly: 1 / 2, spell: 0, type: 0 };
const luckOf = r => (r[7] ? 1 / r[7] : (LUCK[r[2]] ?? 1 / 3));
// Right first time against pure luck, for answers with nothing read aloud. 1.6: luck alone gets that far about 1 time in 20.
function luckTest(rows) {
  const own = rows.filter(r => !/[lh]/.test(r[5]) && luckOf(r)),
    sum = f => own.reduce((a, r) => a + f(luckOf(r)), 0),
    right = own.filter(r => !r[4]).length,
    far = (right - sum(x => x)) / Math.sqrt(sum(x => x * (1 - x)) || 1);
  return { n: own.length, right, luck: Math.round(sum(x => x)), far };
}
const LUCK_MIN = 8;
const luckWord = ({ far }) =>
  far < -1.6 ? '❗ worse than luck, so it may be confusing' : far < 1.6 ? '🎲 like guessing' : '👍 better than luck';
// Each kind of question in each step, the most like guessing first.
const luckRows = log => {
  const rows = log.filter(r => isAnswer(r) && !/[bc]/.test(r[5]));
  return [...new Set(rows.map(r => `${r[1]} ${r[2]}`))]
    .map(k => ({ step: k.split(' ')[0], kind: k.split(' ')[1], ...luckTest(rows.filter(r => `${r[1]} ${r[2]}` === k)) }))
    .filter(r => r.n >= LUCK_MIN)
    .sort((a, b) => a.far - b.far);
};
const luckLine = r => `${stepName(r.step)}, ${KINDS[r.kind]}: ${r.right} right of ${r.n}, luck gives ${r.luck}, ${luckWord(r)}`;
// The kinds that go no better than luck in this step, by the newest tries. They come up less until the next step.
// Not the sounding out: that is what the step teaches, and too many misses lead back to Sounds anyway.
const guessedKinds = (log, step) =>
  Object.keys(KINDS).filter(k => {
    const t = luckTest(log.filter(r => r[1] === step && r[2] === k && !/[bc]/.test(r[5])).slice(-12));
    return k !== 'blend' && t.n >= LUCK_MIN && t.far < 1;
  });
// Always the same button is a sign of tapping without reading, as the answers are mixed every time.
function placeLine(log) {
  const rows = log.filter(r => isAnswer(r) && r[7] === 3 && r[8]);
  if (rows.length < 12) return 'First taps by button: too few to tell';
  return `First taps by button, of ${rows.length} with 3 buttons: ${[1, 2, 3].map(n => `${Math.round((rows.filter(r => r[8] === n).length / rows.length) * 100)}%`).join(', ')}`;
}
const taps = (log, kind) => log.filter(r => r[2] === kind).length;
const rowText = (name, r) => `${name}: ${r.n} answers, ${r.pct}% right first time, ${r.secs} s, help ${r.help}%`;
// Everything above as plain text to copy, with no names and none of the reader's own words.
const numbersText = (st, extra = []) =>
  [
    'Tickle Monster Islands: how the climb is going',
    `${st.log.filter(isAnswer).length} answers on ${new Set(st.log.map(dayOf)).size} days`,
    '',
    'STEPS, in the order they were reached',
    ...climbRows(st.log).map(r => `${rowText(stepName(r.k), r)}, days ${r.days}, ${fitOf(r)}`),
    '',
    'KINDS OF QUESTION, hardest first',
    ...kindRows(st.log).map(r => rowText(KINDS[r.k], r)),
    '',
    'WHERE GUESSING HAPPENS, each kind in each step against pure luck',
    ...(luckRows(st.log).length ? luckRows(st.log).map(luckLine) : ['too few answers to tell']),
    placeLine(st.log),
    '',
    `Older levels still right: ${notedBy(st.log, 'b')}`,
    `Missed words right when they came back: ${notedBy(st.log, 'c')}`,
    `Wrong taps in under 2 seconds: ${fastWrong(st.log).join(' of ')}`,
    `Tapped easier ${taps(st.log, 'easier')}, harder ${taps(st.log, 'harder')}`,
    ...extra,
    '',
    'PLAYS, newest last',
    ...playRows(st.log).slice(-20),
    '',
    'ISLAND PUZZLES',
    ...puzzleRows(st.log),
    '',
    'ROW BY ROW: minutes, kind, seconds to the first try, x misses, l or h heard it, s help to start, b older level, c came back, @ the button tapped first',
    ...rowLines(st.log),
  ].join('\n');
