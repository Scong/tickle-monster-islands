// Run: node test/logic.test.js
const assert = require('assert');
const {
  startOf,
  soundsOnly,
  likeWord,
  legAt,
  legsOf,
  cleanSaved,
  wrongStep,
  HOME,
  SEATS,
  FAKES,
  KINDS,
  kindOf,
  luckRows,
  guessedKinds,
  placeLine,
  rowLines,
  puzzleRows,
  playRows,
  cleanLog,
  climbRows,
  kindRows,
  fitOf,
  fastWrong,
  numbersText,
  UNTAUGHT,
  PIP_TELLS,
  FIG_JOBS,
  CROC_SAYS,
  linesOf,
  mysteryQuestion,
  piecesOf,
  codeOf,
} = require('./load.js');
const CLIPS = new Function(require('fs').readFileSync(`${__dirname}/../js/clips.js`, 'utf8') + 'return CLIPS')();
const {
  ownQuestion,
  cleanWords,
  mixUp,
  alike,
  LEVELS,
  practice,
  readQuestion,
  SUBJECTS,
  PASSAGES,
  ORDERS,
  islandName,
  sumStory,
  hops,
  TALES,
  nextTale,
  turnPage,
  taleQuestion,
  cleanTale,
  taleBand,
  moodOf,
  twistOf,
  soundJob,
  picFor,
  meaning,
  RHYMES,
  STARTS,
  twins,
  bossSize,
  makeMap,
  flood,
  path,
  makeQuestion,
  nextLevel,
  lastPart,
  LETTERS,
  BOOK,
  TALKS,
  TURNS,
  talkDue,
  talkQuestion,
  CLOUD_SAYS,
  CHEST,
  HAIL,
  HAIL_AGAIN,
  hailFor,
  bookQuestion,
  FINALE,
  DISHES,
  CHARMS,
  newCharms,
  cleanCharms,
  charmChoice,
  waysFor,
  wilder,
  makeErrand,
  sentencesDue,
  oftenAsked,
  wordLists,
  stuckAfter,
  wrongPlaces,
  inShort,
  SAID,
  missingWord,
  SONGS,
  STYLES,
  VOICES,
  SONG_BARS,
  BAR,
  barOf,
  pitch,
  starsFor,
  isRipe,
  cleanKitchen,
  heardStory,
  FIRST_PAGE,
  PAGE_TITLES,
  WET_NOTES,
  nextPage,
  pageId,
  ENDING,
  SMALL_WISHES,
  SUBJECT_OF,
  GROWS,
  isBig,
  cleanHelp,
  helpersOf,
  lovedBy,
  shineOf,
  starsOn,
  findRoom,
  crowded,
  builtOn,
  pathsOf,
  plantBits,
  withBeds,
  strolling,
  partOf,
  levelAt,
  partMove,
  partName,
  stepsFor,
  tickles,
  parseCode,
  tricks,
  tickled,
  LAYOUTS,
  ADVENTURES,
  adventure,
  rested,
  SORTS,
  makeQuest,
  sayLine,
  HINTS,
  SECRETS,
  secretText,
  secretRoom,
  soundsIn,
  secretBand,
  THANKS,
  NEAR,
  makeJob,
  JOBS,
  WALL,
} = require('./load.js');

for (const style of Object.keys(LAYOUTS))
  for (let seed = 1; seed <= 400; seed++) {
    const m = makeMap(seed, 15, style),
      reach = flood(m.blocked, m.start);
    assert.equal(m.items.length, 16);
    const cells = [m.start, m.portal, ...m.items.map(i => i.cell)];
    assert.equal(new Set(cells).size, cells.length, 'nothing overlaps');
    assert(
      cells.every(c => reach.has(c)),
      'everything can be reached',
    );
    assert.equal(path(m.blocked, m.start, m.portal).at(-1), m.portal);
    if (LAYOUTS[style].doors) {
      // each door really keeps the next part closed
      const shut = n => flood(new Map([...m.blocked, ...m.doors.slice(n).map(d => [d, WALL])]), m.start).size;
      assert.equal(m.doors.length, 2);
      assert(shut(0) < shut(1) && shut(1) < shut(2));
      assert(!flood(new Map([...m.blocked, [m.doors[1], WALL]]), m.start).has(m.portal), 'the monster is behind the last door');
    }
  }
SORTS.flat().forEach(s => assert(s.good.length === 4 && s.bad.length === 4 && new Set([...s.good, ...s.bad]).size === 8, s.ask));
const surprises = Array.from({ length: 150 }, () => adventure(12)); // after the game is beaten
for (const { layout, stages } of [...ADVENTURES, ...surprises])
  for (let seed = 1; seed <= 40; seed++) {
    const m = makeMap(seed, stages.length ? 0 : 6, layout),
      level = 1 + (seed % 13),
      n = 1 + (seed % 6),
      quest = makeQuest(stages, m, level, n);
    quest.forEach((q, i) => {
      const locked = new Map([...m.blocked, ...m.doors.slice(i).map(d => [d, WALL])]),
        reach = flood(locked, m.start);
      const want = { spell: q.letters?.length, sort: 8, code: 4, mystery: 8, jobs: n, order: 4, trail: 9, secret: 4, lock: 3 }[q.type];
      assert.equal(new Set(q.cells).size, want, `${layout} ${q.type} has room`);
      assert(
        q.cells.every(c => reach.has(c)),
        `${layout} ${q.type} can be solved before its door opens`,
      );
      if (q.type === 'mystery') {
        // the hard clues, put back into plain words
        const KIND = ['kid', 'cat', 'bunny', 'frog', 'bear', 'dino', 'robot'],
          TOP = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'black'];
        q.texts = q.texts.map(t => {
          const k = HINTS.kind.findIndex(h => t.endsWith(`not ${h}.`)),
            c = HINTS.top.findIndex(h => t.endsWith(`color of ${h}.`));
          return k >= 0 ? `not a ${KIND[k]}` : c >= 0 ? `a ${TOP[c]} top` : t.includes('bare head') ? 'no hat' : t;
        });
        // check the clues really point to one suspect
        const L = q.suspects.map(x => x.look),
          COLORS = ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'black'],
          KINDS = ['kid', 'cat', 'bunny', 'frog', 'bear', 'dino', 'robot'];
        const fits = l =>
          q.texts.every(t => {
            const c = COLORS.findIndex(x => t.includes(x + ' ')),
              k = KINDS.findIndex(x => t.includes('not a ' + x));
            return k >= 0 ? l.kind !== k : c >= 0 ? l.top === c : /no hat|Nothing/.test(t) ? !l.hat : !!l.hat;
          });
        // the clue that clears each suspect really does
        q.suspects.forEach((s, n) => {
          const t = q.texts[s.alibi],
            c = COLORS.findIndex(x => t.includes(x + ' ')),
            k = KINDS.findIndex(x => t.includes('not a ' + x));
          if (n !== q.who)
            assert(k >= 0 ? s.look.kind === k : c >= 0 ? s.look.top !== c : /no hat|Nothing/.test(t) ? s.look.hat : !s.look.hat, t);
        });
        assert.deepEqual(
          L.flatMap((l, n) => (fits(l) ? [n] : [])),
          [q.who],
          q.texts.join(' '),
        );
      }
    });
  }
assert.deepEqual(makeMap(42, 7), makeMap(42, 7), 'all players see the same island');

for (const [name, S] of Object.entries(SUBJECTS))
  S.levels.forEach((L, i) => {
    for (const s of L.fill || L.facts || [])
      assert(s.opts.length === 3 && new Set(s.opts).size === 3 && (!L.fill || s.text.includes('___')), s.text);
    if (L.words) assert.equal(new Set(L.words.map(x => x.word)).size, L.words.length, L.name);
    let last;
    for (let n = 0; n < 500; n++) {
      const q = makeQuestion(name, i + 1, last);
      assert(q.prompt && q.ask && q.say && q.answer, q.key);
      if (q.opts) {
        assert.equal(new Set(q.opts.map(o => o.label || o.word)).size, q.opts.length, q.key);
        assert((q.opts.length >= 3 && q.opts.length <= 4) || q.opts[1].label || q.story, q.key);
        assert.equal(q.opts.filter(o => o.word === q.answer).length, 1, q.key);
      } else if (q.tiles) assert.equal([...q.tiles].sort().join(), [...q.answer].sort().join());
      else assert(q.input);
      assert.notEqual(q.key, last?.key);
      if (name === 'sounds') {
        // exactly one picture fits, and the voice names the pictures in order
        const word = q.key.replace(/^(sound\d|letter|gap)/, ''),
          mine = [RHYMES, STARTS][i]?.find(g => g.some(x => x.word === word));
        if (mine) {
          assert.deepEqual(
            q.opts.filter(o => mine.some(x => x.word === o.word)).map(o => o.word),
            [q.answer],
            q.key,
          );
          assert(q.say.endsWith(q.opts.map(o => o.word).join('. ') + '.') && q.answer !== word, q.say);
          assert(q.opts.length === 3 && (i === 0 || !q.opts.some(o => o.word !== q.answer && twins(o.word[0], word[0]))), q.say);
        } else
          assert(
            q.opts.every(a => q.opts.every(b => a === b || !twins(a.word, b.word))),
            q.key,
          );
      }
      if (name === 'math') {
        // check the sums with real arithmetic
        const e = q.key
          .replace('___', q.sum)
          .replace('−', '-')
          .replace('×', '*')
          .replace('÷', '/')
          .replace('²', '**2')
          .replace('% of ', '/100*')
          .split(' = ');
        assert(Math.abs(eval(e[0]) - (e[1] ?? q.sum)) < 1e-9, q.key);
      }
      if (q.ask === 'Is this right?' && name === 'math') {
        const [a, b] = q.prompt
          .split(' = ')
          .map(x => eval(x.replace('−', '-').replace('×', '*').replace('÷', '/').replace('²', '**2').replace('% of ', '/100*')));
        assert.equal(Math.abs(a - b) < 1e-9 ? 'yes' : 'no', q.answer, q.prompt);
      }
      last = q;
    }
    if (L.facts) assert.equal(new Set(L.facts.map(x => x.text)).size, L.facts.length, L.name);
  });

const T = n => Array(n).fill(true),
  F = n => Array(n).fill(false);
assert.equal(nextLevel(1, T(9), 11), 1);
assert.equal(nextLevel(1, T(10), 11), 2);
assert.equal(nextLevel(8, [false, false, ...T(8)], 11), 9);
assert.equal(nextLevel(8, [...F(3), ...T(7)], 11), 8);
assert.equal(nextLevel(11, T(10), 11), 11);
assert.equal(nextLevel(1, T(5), 11, true), 2, 'the fast climb');
assert.equal(nextLevel(1, T(4), 11, true), 1);
assert.equal(nextLevel(10, F(6), 11), 9);
assert.equal(nextLevel(1, F(6), 11), 1);
assert.equal(nextLevel(2, T(10), 11, false, true), 2, 'going back up takes longer');
assert.equal(nextLevel(2, [false, ...T(19)], 11, false, true), 3);
assert(bossSize(3, 6) > bossSize(3, 1));
assert.equal(new Set([...Array(36).keys()].map(r => twistOf(12 + 11 * r).name)).size, 36, '36 rounds before a twist comes back');
assert(stepsFor(false, 0) > 0 && tickles(false, 0) > 0, 'a retry always counts');
assert.equal(parseCode(' Fox  mooon, dinosor '), 'fox-moon-dinosaur');
assert.equal(parseCode(''), '');
for (const island of [1, 4, 6]) {
  // every monster can be befriended, with the right number of bubbles
  let w = { island, max: 20, hp: 20, pops: 0, shield: false },
    pops = 0;
  for (let i = 0; i < 100 && w.hp; i++) {
    w = tickled(w, 9);
    if (w.shield) {
      assert.equal(tickled(w, 9), w);
      pops++;
      w = { ...w, shield: false, pops: w.pops + 1 };
    }
  }
  assert.equal(w.hp, 0);
  assert.equal(pops, tricks(island).bubbles);
}
for (const kind of Object.keys(JOBS))
  for (let level = 1; level <= 11; level++)
    for (let ease = 0; ease <= 6; ease++)
      for (let n = 0; n < 15; n++) {
        const j = makeJob(kind, level, ease),
          at = `${kind} ${level} ${ease}`;
        assert(j.title, at);
        if (j.mode === 'choose') {
          assert(j.opts.includes(j.answer) && j.opts.length > 1 && new Set(j.opts).size === j.opts.length, at);
          assert(!ease || level - 2 * ease > 0 || j.opts.length === 2, at + ' gets easier');
        } else assert.deepEqual([...j.tiles].sort(), [...j.answer].sort(), at);
      }
// Extra reading: well formed, no made-up word is real, and every rhyme is a true rhyme by spelling.
SUBJECTS.read.levels.forEach(L =>
  L.stories.forEach(s =>
    assert(s.qs.length === 2 && s.qs.every(q => q.ask && q.opts.length >= 2 && new Set(q.opts).size === q.opts.length), s.text),
  ),
);
// Every level's stories are about the people of the valley, and none of them gives the mystery away.
const VALLEY = /Fig|Pip|Gus|Mud Blob|Sand Grump|Frost Chomp|Moon Munch|Lava Lump/;
SUBJECTS.read.levels
  .slice(5)
  .forEach(L => assert(L.stories.length === 6 && L.stories.filter(s => VALLEY.test(s.text)).length >= 5, L.name));
for (const t of [...SUBJECTS.read.levels.flatMap(L => L.stories.map(s => s.text)), ...ORDERS.flat(2)]) {
  assert(!/\bpuff\b|small cloud/i.test(t), t);
  assert(!/(Fig|she) (read|reread|wrote)\b/.test(t) || !/Fig/.test(t), t);
}
const real = new Set(SUBJECTS.read.levels.flatMap(L => [...(L.words || []), ...(L.more || [])].map(x => x.word)));
SUBJECTS.read.levels.slice(0, 8).forEach((L, i) => {
  const n = L.words.length + L.more.length + L.fill.length + L.silly.length + L.riddles.length + L.stories.length;
  assert(n > (i < 4 ? 130 : 65), `${L.name} has ${n}`);
  for (const x of [...L.fill, ...L.riddles])
    assert(x.opts.length === 3 && new Set(x.opts).size === 3 && x.opts.every(o => /^[A-Za-z]+$/.test(o)), x.text);
  for (const x of L.fill) assert(x.text.includes('___'), x.text);
  for (const s of L.stories)
    assert(s.qs.length === 2 && s.qs.every(q => q.opts.length >= 2 && new Set(q.opts).size === q.opts.length), s.text);
  for (const [k, list] of [
    ['fill', L.fill],
    ['silly', L.silly],
    ['riddles', L.riddles],
    ['word', [...L.words, ...L.more]],
  ])
    for (const x of list) assert.equal(readQuestion(i + 1, null, x.text || x.word).key, x.text || x.word, k);
});
{
  // a missed word comes back after 1, 3, 7 and 16 days, then it is learned
  const q = { key: 'ship', level: 2 };
  let t = {},
    learned,
    day = 100;
  [t] = practice(t, q, 1, false, day);
  assert.equal(t.ship.due, 101);
  assert.equal(practice(t, q, 0, true, day)[0].ship.box, 0, 'same day does not count');
  for (const wait of [1, 3, 7]) {
    day = t.ship.due;
    [t, learned] = practice(t, q, 0, true, day);
    assert(!learned);
  }
  [t, learned] = practice(t, q, 0, true, t.ship.due);
  assert(learned && !t.ship);
  assert(makeQuestion('read', 5, null, [], [{ key: 'ship', level: 2 }]));
}
for (const [i, L] of LEVELS.slice(0, 5).entries())
  for (const x of L.heart) {
    assert(x.parts.length === 3 && x.parts.join('') === x.word && x.parts[1], x.word);
    for (let n = 0; n < 40; n++) {
      const q = readQuestion(i + 1, null, x.word); // a missed one can come back
      assert(q.heart && q.answer === x.word, x.word);
      if (q.opts)
        assert(new Set(q.opts.map(o => o.word)).size === 3 && !q.opts.some(o => o.word !== x.word && alike(o.word, x.word)), x.word);
    }
  }
// Chapter stories: every page has one right answer, both stories get read before one repeats, and bad saves are safe.
for (const band of TALES)
  for (const t of band) {
    assert.equal(t.pages.length, 5, t.title);
    for (const p of t.pages) assert(p.ask.endsWith('?') && p.opts.length === 3 && new Set(p.opts).size === 3, p.text);
  }
assert.deepEqual([1, 2, 3, 6, 8, 9, 13].map(taleBand), [0, 1, 1, 3, 4, 4, 5]);
{
  let t = nextTale(3);
  const seen = [];
  for (let i = 0; i < 20; i++) {
    seen.push(taleQuestion(t).prompt);
    const [next, end] = turnPage(t, 3);
    assert.equal(end, i % 5 === 4);
    t = next;
  }
  assert.equal(new Set(seen).size, 10);
  assert.deepEqual(cleanTale({ band: 99, n: 'x', page: 77, read: 3 }), { band: 0, n: 0, page: 0, read: [] });
}
assert.deepEqual(
  [1, 3, 4, 5, 6, 7, 11].map(n => moodOf(n, 1)),
  ['bubble', 'bubble', 'bubble', 'shy', 'sleepy', 'tag', 'tag'],
);
// Passages: six for each level, one right answer each. Jumps on the number line land on the answer.
for (const s of ['science', 'world']) {
  assert.equal(PASSAGES[s].length, SUBJECTS[s].levels.length);
  for (const l of PASSAGES[s]) {
    assert.equal(l.length, 6);
    for (const p of l) assert(p.text.split(' # ').length === 2 && p.text.endsWith('?') && new Set(p.opts).size === 3, p.text);
  }
}
for (let i = 0; i < 3000; i++) {
  const [sum, n] = SUBJECTS.math.levels[i % 8].make(),
    [start, jumps] = hops(sum) || [n, []];
  assert.equal(/÷|___/.test(sum) ? jumps.length : start + jumps.reduce((a, b) => a + b, 0), n, sum);
  const told = sumStory(sum);
  if (told)
    assert(told.split(' # ')[1].endsWith('?') && sum.match(/\d+/g).every(x => told.includes(x)) && !/fishs|\b1 \w+s\b/.test(told), told);
}
// A fact missed today comes back on another day, in its own subject.
{
  const fact = SUBJECTS.world.levels[1].facts[3].text,
    [t] = practice({}, { key: fact, level: 2, subject: 'world', fact: true }, 1, false, 100);
  assert.deepEqual(t[fact], { sub: 'world', level: 2, box: 0, due: 101 });
  let back = 0;
  for (let i = 0; i < 300; i++) {
    back += makeQuestion('world', 3, null, [], [{ key: fact, level: 2, sub: 'world' }]).key === fact;
    assert.notEqual(makeQuestion('read', 3, null, [], [{ key: fact, level: 2, sub: 'world' }]).key, fact);
  }
  assert(back > 50);
}
assert.deepEqual(
  [0, 1, 2, 3].map(n => moodOf(12, n)),
  ['bubble', 'shy', 'sleepy', 'tag'],
  'round 2 monsters change mood',
);
assert.deepEqual(
  [11, 12, 23, 34, 45, 56, 67, 78].map(n => twistOf(n)?.icon),
  [undefined, '🎭', '🌙', '🏔️', '☔', '🐭', '🧩', '🎭🌙'],
  'each round has a twist',
);
// Mixed-up stories and riddle trails: four or three steps, each with its own place, and the steps lead to the right order.
for (let i = 0; i < 600; i++) {
  const m = makeMap(i + 1, 0, 'maze'),
    [order, trail] = [makeQuest(['order'], m, 1 + (i % 13), 2)[0], makeQuest(['trail'], m, 1 + (i % 13), 2)[0]];
  assert.equal(new Set(order.good).size, 4);
  assert(order.texts.every(t => t.length <= 80) && new Set(order.cells).size === 4);
  assert(ORDERS.flat().some(s => s.join() === order.good.map(n => order.texts[n]).join()));
  assert.equal(new Set(trail.good).size, 3);
  assert(trail.texts.every(t => t.length <= 80) && new Set(trail.cells).size === 9, trail.texts.join());
}
assert.deepEqual([1, 11, 12, 22, 23].map(islandName), [
  'Island 1 of 11',
  'Island 11 of 11',
  'Round 2: 1 of 11',
  'Round 2: 11 of 11',
  'Round 3: 1 of 11',
]);
// The right answer must not stand out by being the longest.
{
  const longest = l => l.filter(o => o[0].length > Math.max(o[1].length, o[2].length) + 3).length / l.length;
  assert(
    longest(
      Object.values(PASSAGES)
        .flat(2)
        .map(p => p.opts),
    ) < 0.33,
  );
  assert(
    longest(
      TALES.flat()
        .flatMap(t => t.pages)
        .map(p => p.opts),
    ) < 0.33,
  );
}
// Star jobs for children who are not reading yet can always be made easier, and always have one right answer.
for (let level = 1; level <= 4; level++)
  for (let ease = 0; ease < 7; ease++)
    for (let n = 0; n < 40; n++) {
      const j = soundJob(level, ease);
      assert(j.say && j.text && new Set(j.opts).size === j.opts.length && j.opts.filter(o => o === j.answer).length === 1, j.title);
      assert.equal(j.opts.length, ease < level ? 3 : 2);
    }
assert.equal(picFor('cat'), '🐱');
// Letters: five from each monster, and the easy ones can be sounded out with what has been taught by then.
const heartsTo = n => LEVELS.slice(0, n).flatMap(L => L.heart.map(x => x.word.toLowerCase())),
  EASY = [
    [new Set([...heartsTo(1), ...'a i me my be so and hi some'.split(' ')]), /^[^aeiou]?[aeiou](?![rwy])[^aeiouq]s?$/],
    [new Set([...heartsTo(3), ...'a i me my be so and hi some for rabbits thank'.split(' ')]), /^(qu|[^aeiou]*)[aeiou](?![rwy])[^aeiou]+$/],
  ];
assert(LETTERS.length === 6 && LETTERS.every(x => x.length === 5));
for (const x of [...LETTERS.flat(), { text: SMALL_WISHES.find }, { text: ENDING.map(x => [x, '']) }]) {
  assert(x.text.length === 3 && x.text.every(t => t.length === 2), x.want);
  if (x.kind === 'build') assert([x.want, ...x.not].every(b => HOME.some(h => h[0] === b)));
  if (x.kind === 'show') assert(x.steps.length === 3);
  else if (x.kind) assert(!x.not.includes(x.want) && x.not.length === 2);
  EASY.forEach(([known, easy], band) => {
    for (const word of x.text[band]
      .join(' ')
      .toLowerCase()
      .replace(/mud blob|sand grump/g, '')
      .match(/[a-z]+('s)?/g))
      assert(known.has(word) || easy.test(word.replace("'s", '')), `"${word}" is too hard in: ${x.text[band]}`);
  });
}
// The Big Book: every page at three levels, with words the reader knows. A few words are learned from the story itself.
const STORY_WORDS =
  'book read puff end tell yell ask no yes dad mom b d again crew know look silly until out too friends how the we are them who why what when want her one think all off on where egg'.split(
    ' ',
  );
const HAILS = [...HAIL.slice(0, 4), ...HAIL[4], ...HAIL.slice(5), ...HAIL_AGAIN];
const ends = Object.values(FINALE).flatMap(x => (Array.isArray(x[0]) ? x : [x]));
assert(ends.length === 11 && ends.every(x => x.length === 3 && x.every(Boolean)));
BOOK.forEach((pages, band) => {
  assert.strictEqual(pages.length, PAGE_TITLES.length);
  for (const p of pages) assert(p.text && p.ask && new Set(p.opts).size === 3, p.text);
  if (band < 2)
    for (const p of [
      FIRST_PAGE,
      ...pages.flatMap(x => [x.text, x.ask, ...x.opts]),
      ...[...FIG_JOBS.map(x => x[1]), ...CROC_SAYS, ...WET_NOTES, ...CLOUD_SAYS.flat(), ...CHEST, ...HAILS, ...ends].map(x => x[band]),
    ])
      for (const word of p
        .toLowerCase()
        .replace(/mud blob|sand grump/g, '')
        .match(/[a-z]+/g) || [])
        assert(STORY_WORDS.includes(word) || EASY[band][0].has(word) || EASY[band][1].test(word), `"${word}" is too hard in: ${p}`);
});
// Talks: two for each monster, three questions and an end, three levels, a kind reply, and words the reader knows. The cloud's name is a secret.
const TALK_WORDS = [...STORY_WORDS, ...'moon thank islands well'.split(' ')];
assert(TALKS.length === 6 && TALKS.every(two => two.length === 2 && two.every(bands => bands.length === 3)));
TALKS.flat().forEach(bands =>
  bands.forEach((turns, band) => {
    assert.strictEqual(turns.length, TURNS + 1);
    assert(!turns[TURNS].ask);
    turns.forEach(({ text, ask = '', opts = [], reply = '' }, i) => {
      const all = [text, ask, ...opts, reply].join(' ');
      assert(!/puff/i.test(all) && (i === TURNS || (ask.endsWith('?') && reply && new Set(opts).size === 3)), text);
      if (band < 2)
        for (const word of all
          .toLowerCase()
          .replace(/mud blob/g, '')
          .match(/[a-z]+/g))
          assert(TALK_WORDS.includes(word) || EASY[band][0].has(word) || EASY[band][1].test(word), `"${word}" is too hard in: ${text}`);
    });
  }),
);
assert.deepStrictEqual(
  [talkDue(0, 60, 60), talkDue(1, 58, 60), talkDue(1, 38, 60), talkDue(1, 38, 60, 1, true), talkDue(2, 5, 60, 1, true)],
  [true, false, true, false, true],
);
assert.deepStrictEqual([talkDue(2, 0, 60), talkDue(0, 0, 60), talkDue(3, 1, 60)], [true, false, false], 'a slower friend can finish');
assert(talkQuestion(77, 2, 2, 'X').opts.length === 3);
// The mystery plays fair: a clue and a line for each page, nobody is named too early, and what you think of Fig is remembered.
assert(CHEST.length === 11 && HAIL.length === 11 && [...CHEST, ...HAILS].every(x => x.length === 3 && x.every(Boolean)));
for (const x of [...CHEST.slice(0, 10), ...HAIL.slice(0, 10).flat(2), ...BOOK.flatMap(b => b.slice(0, 8).map(p => p.text))])
  assert(!/puff/i.test(x), x);
assert.deepStrictEqual(
  BOOK.map(b => b.flatMap((p, i) => (p.vote ? [i + 1] : []))),
  [[4], [4], [4]],
);
// Pip tells the first two versions, never gives the answer, and keeps the secret and the mystery words.
assert(PIP_TELLS.length === PAGE_TITLES.length && bookQuestion(1, 1).told && !bookQuestion(1, 2).told);
PIP_TELLS.forEach((t, i) => {
  assert(i > 8 || !/puff|cloud/i.test(t), t);
  for (const x of UNTAUGHT.flat()) assert(!new RegExp(`\\b${x.word}\\b`, 'i').test(t), x.word);
  for (const b of [0, 1]) assert(!BOOK[b][i].opts.some(o => t.toLowerCase().includes(o.toLowerCase().replace(/[.!]$/, ''))), t);
});
// Visitors: three parts each at three levels, in words the reader knows. Pip never gives the answer, and the cloud keeps its secret.
const G = require('./load.js');
assert(G.VISITORS.every(v => v.parts.length === G.PARTS_EACH && v.parts.every(p => p.told && p.pages.length === 3)));
G.VISITS.forEach((id, n) => {
  const { told, pages } = G.VISITORS.flatMap(v => v.parts)[n];
  assert(!/puff/i.test(told + JSON.stringify(pages)), id);
  for (const x of UNTAUGHT.flat()) assert(!new RegExp(`\\b${x.word}\\b`, 'i').test(told + JSON.stringify(pages)), `${x.word} in ${id}`);
  pages.forEach((p, band) => {
    const at = G.visitQuestion(n, band);
    assert(at.visit === n + 1 && !!at.told === band < 2 && new Set(p.opts).size === 3 && p.ask.endsWith('?'), p.text);
    if (band === 2) return;
    assert(!told.toLowerCase().includes(p.opts[0].toLowerCase().replace(/[.!]$/, '')), p.ask);
    for (const word of [p.text, p.ask, ...p.opts]
      .join(' ')
      .toLowerCase()
      .replace(/mud blob/g, '')
      .match(/[a-z]+/g))
      assert(STORY_WORDS.includes(word) || EASY[band][0].has(word) || EASY[band][1].test(word), `"${word}" is too hard in: ${p.text}`);
  });
});
assert.deepEqual([G.partsMet([]), G.partsMet(['w-0', 'w-1', 'b-1']), G.newsOf(1)], [0, 2, 'Bub is here! Go and talk.']);
// One line at a time: nothing is lost, and nothing is too short to be worth a tap.
for (const p of BOOK.flat()) {
  const lines = linesOf(p.text);
  assert.equal(lines.join(' '), p.text);
  assert(
    lines.slice(0, -1).every(x => x.split(' ').length >= 5),
    p.text,
  );
}
assert(bookQuestion(4, 0).vote.length === 3 && !bookQuestion(5, 0).vote);
assert.strictEqual(hailFor(5, ['v-1'], 0), HAIL[4][1]);
assert.strictEqual(hailFor(5, [], 0), HAIL[4][2]);
assert.strictEqual(hailFor(0, [], 5), HAIL_AGAIN[1]);
// Pages come in order. The first 11 wait for nothing, and then there is one for each round won.
const readTo = n => Array.from({ length: n }, (_, i) => pageId(i + 1));
assert.deepStrictEqual(
  [nextPage([], 0), nextPage(readTo(10), 0), nextPage(readTo(11), 0), nextPage(readTo(11), 1), nextPage(readTo(12), 1)],
  [1, 11, 0, 12, 0],
);
assert.strictEqual(nextPage(readTo(PAGE_TITLES.length), 99), 0);
const page = require('fs').readFileSync(require('path').join(__dirname, '../index.html'), 'utf8');
assert.equal(page.match(/style\.css\?v=(\d+)/)[1], page.match(/VERSION = (\d+)/)[1], 'new styles come with each new version');
assert.equal(LEVELS.length, 13);
// Parts: a new reader is never asked to read a pattern that has not been taught, and every part has enough to do.
for (let level = 1; level <= 13; level++)
  for (let part = 0; part < lastPart(level); part++) {
    const L = levelAt(level, part);
    assert(L.newest([...L.words, ...L.more]).length >= 5, partName(level, part) + ' has new words');
    assert(
      L.newest(L.fill).length >= 5 && ((level === 1 && part < 3) || L.newest(L.silly).length >= 5),
      partName(level, part) + ' has new sentences',
    );
    for (let i = 0; i < 200; i++) {
      const q = makeQuestion('read', level, null, [], [], false, [], part);
      if (q.heart || q.ask.includes('missing letter')) continue;
      const options = (q.opts || []).map(o => o.word),
        read = [q.style === 'big' ? '' : q.prompt, ...options.filter(x => x !== 'true' && x !== 'silly')].join(' ');
      assert(partOf(level, read) <= part, `${partName(level, part)}: ${read}`);
      assert(!q.opts || (new Set(options).size === options.length && options.length > 1 && options.includes(q.answer)), read);
    }
  }
assert.equal(levelAt(2), LEVELS[1], 'after the last part, the whole level');
assert.equal(
  LEVELS.reduce((n, _, i) => n + lastPart(i + 1) + 1, 0),
  43,
);
assert.deepEqual(
  [
    T(6), // six in a row, alone
    T(5),
    [...T(5), false, ...T(2)],
    [...F(2), ...T(5), false, ...T(3)],
    [false, ...T(4), false, ...T(4)], // eight of ten
    Array(10).fill(SAID), // the button said the sounds every time
    [...Array(5).fill(SAID), ...T(5)],
    F(6),
    [...F(5), true],
    F(5),
    [...F(7), ...T(3)],
    [...F(6), ...T(4)],
  ].map(partMove),
  [1, 0, 0, 1, 1, 0, 1, -1, -1, 0, -1, 0],
);
// Heart words: shown first, then asked, and only three new ones at a time. After a miss it is shown again.
{
  const row = (word, missed, notes = '') => [29980000, 'read:1.1', 'heart', 20, missed, notes, missed ? `${word} > ${word} > x` : word],
    hearts = () =>
      Array.from({ length: 400 }, () => makeQuestion('read', 1, null, [], [], false, [], 1)).filter(q => q.ask.startsWith('❤️'));
  assert(hearts().every(q => q.teach && q.prompt === q.answer) && new Set(hearts().map(q => q.answer)).size === 3);
  const [one] = hearts().map(q => q.answer);
  stats.log = cleanLog([row(one, 0, 't')]);
  assert(hearts().some(q => q.answer === one) && hearts().every(q => q.answer !== one || !q.teach));
  stats.log = cleanLog([row(one, 0, 't'), row(one, 1)]);
  assert(hearts().every(q => q.answer !== one || q.teach));
  stats.log = cleanLog([row(one, 0, 't'), row(one, 0), row(one, 0)]);
  assert.equal(new Set(hearts().map(q => q.answer)).size, 4, 'a known one makes room for the next');
  stats.log = [];
}
// A missed sentence comes back as its word, and as itself once that went well. True or silly waits for the later parts.
{
  const due = (key, box) => [{ key, level: 1, sub: 'read', box }],
    back = (d, part = 1) =>
      Array.from({ length: 300 }, () => makeQuestion('read', 1, null, [], d, false, [], part)).filter(q => q.comeback),
    { text, word } = LEVELS[0].fill.find(x => missingWord(1, x.text));
  assert(back(due(text, 0)).every(q => q.key === text && q.drill === word && q.prompt !== text));
  assert(back(due(text, 1)).length > 50 && back(due(text, 1)).every(q => q.prompt === text));
  assert.equal(back(due(LEVELS[0].silly[0].text, 1)).length, 0);
  assert(back(due(LEVELS[0].silly[0].text, 1), 3).length > 50);
}
// The next level waits for two sentences read with no voice, in the last step of levels 1 to 5 only.
{
  const row = (kind, notes = '', missed = 0, step = 'read:2.6') => [29980000, step, kind, 20, missed, notes, 'x', 3, 1];
  hist.read = Array(8).fill(true);
  stats.log = cleanLog([row('hear'), row('gap', 'h'), row('gap', '', 1), row('silly', 'w'), row('gap', '', 0, 'read:2.1')]);
  assert(sentencesDue(2) && !sentencesDue(2, 3) && !sentencesDue(6));
  const some = Array.from({ length: 300 }, () => makeQuestion('read', 2, null)).filter(x => ['sentence', 'story'].includes(x.style));
  assert(some.length > 200, 'so more of them come');
  stats.log = cleanLog([row('silly', 'w'), row('riddle', 's')]);
  assert(!sentencesDue(2));
  hist.read = [];
  stats.log = [];
  assert.equal(
    oftenAsked(
      cleanLog([
        [1, 'read:2', 'gap', 9, 0, 'w', '', 3, 1, '', 0, 'rock sat'],
        [1, 'read:2', 'gap', 9, 0, 'w', '', 3, 1, '', 0, 'rock'],
      ]),
    ),
    'rock 2, sat',
  );
}
// Charms: three different ones to pick from, the same three until one is taken, and never a fourth of a kind. Junk is cleaned.
{
  const one = { ...newCharms(2), due: 1 };
  assert.equal(new Set(charmChoice(one)).size, 3);
  assert.deepEqual(charmChoice(one), charmChoice(one));
  assert.deepEqual(charmChoice(newCharms(2)), []);
  assert(!charmChoice({ ...one, got: CHARMS.map((_, i) => (i < 4 ? 3 : 0)) }).some(i => i < 4));
  assert.deepEqual(cleanCharms({ round: 'x', got: [99, 2], due: -1, eggs: 7 }), {
    ...newCharms(0),
    got: CHARMS.map((_, i) => (i === 1 ? 2 : 0)),
  });
  // Two different ways, and the hill only when there is room for one more puzzle.
  for (let n = 1; n <= 40; n++)
    for (let k = 0; k < 20; k++) {
      const plan = adventure(n),
        two = waysFor(plan);
      assert(two.length === 2 && two[0] !== two[1]);
      if (!two.includes('hill')) continue;
      const more = wilder(plan),
        quest = makeQuest(more.stages, makeMap(k + 1, 0, more.layout), k % 9, 1);
      assert.equal(more.stages.length, plan.stages.length + 1);
      assert(new Set(more.stages).size === more.stages.length && quest.every(q => q.cells.length));
    }
  // A friend's riddle has one right thing among three, at every level.
  for (let n = 0; n < LEVELS.length; n++) {
    const all = LEVELS.slice(0, n + 1).findLast(l => l.riddles?.length).riddles;
    for (const r of all) {
      const e = makeErrand([r], [1, 2, 3, 4]);
      assert(e.words.length === 3 && e.words.includes(e.good) && e.cells.length === 3 && !e.cells.includes(e.at));
    }
  }
}
// Nonsense stays a rare joke: few true or silly ones, and no made-up words next to real ones.
for (let n = 1; n <= 8; n++) {
  const asks = Array.from({ length: 600 }, () => readQuestion(n).ask);
  assert(asks.filter(x => /silly/.test(x)).length < 60 && !asks.some(x => /made up/.test(x)), `level ${n}`);
}
// What the report says about words: known after two days, still right later, and where in the word a wrong pick differs.
{
  const at = (day, word, missed = 0, notes = '', kind = 'hear') => [
      20000 * 1440 + day * 1440,
      'read:1.1',
      kind,
      20,
      missed,
      notes,
      missed ? `${word} > ${word} > pen` : word,
      3,
      1,
      missed ? '213' : '',
      2,
    ],
    log = cleanLog([
      at(0, 'old', 1), // before right answers said their word
      at(1, 'cat'),
      at(2, 'cat'),
      at(2, 'blendhat', 0, 's', 'blend'),
      at(2, 'hat'),
      at(2, 'pig', 1),
      at(2, 'pig', 1),
      at(3, 'the', 0, 't', 'heart'),
      at(9, 'cat', 1),
    ]);
  assert.deepEqual(wordLists(log.slice(0, -1)), { known: ['cat'], learning: ['hat'], notYet: ['pig'] });
  assert.deepEqual(
    [stuckAfter(log, 1), stuckAfter(log, 7)],
    [
      [1, 2],
      [0, 1],
    ],
  );
  assert.deepEqual(wrongPlaces(log), { start: 2, middle: 4, end: 4 }); // old, pig twice and cat, for pen
  assert(rowLines(log).join('\n').includes('x1 (pig > pig > pen) @2>1>3/3 v2'));
  assert(numbersText({ log }).includes('Words known, right on two days: 0') && inShort([]).length === 1);
}
for (const L of LEVELS.slice(8))
  for (const { word } of L.words) {
    assert(meaning(word), `${word} needs a meaning`);
    assert(!meaning(word).toLowerCase().split(/\W+/).includes(word.toLowerCase()), `the meaning of ${word} gives it away`);
  }
assert.equal(SORTS.length, 10);
assert.equal(ORDERS.length, 8);
// Secret messages come in order, and never from a chapter that is too hard. The signs hold the key, but for one part on the hardest.
assert.deepEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 13].map(secretBand), [0, 0, 1, 1, 2, 3, 4, 4, 5, 5]);
for (let level = 1; level <= 13; level++) {
  const m = makeMap(1, 0, 'meadow'),
    top = secretBand(level),
    read = [];
  for (let i = 0; i < 60; i++) {
    const q = makeQuest(['secret'], m, level, 2, read)[0],
      key = Object.fromEntries(q.texts.flatMap(t => t.split('   ')).map(x => x.split(' = '))),
      parts = q.pic.split(' ').map(x => key[x]),
      [band, n] = q.thing.slice(1).split('-').map(Number);
    assert(band <= top);
    if (i < 8 * (top + 1)) assert(!read.includes(q.thing) && (!n || read.includes(`s${band}-${n - 1}`)), q.thing);
    read.push(q.thing);
    assert.equal(parts.filter(x => x === '?').length, band > 4 ? 1 : 0);
    assert(!parts.slice(1, -1).includes('?'), 'un-?-able could be two words');
    assert(parts.every((x, k) => x === '?' || x === q.words[k]) && q.ask.includes('___') && q.ask.length <= 80, q.ask);
    assert(
      new Set(q.letters).size === 6 && q.letters.includes(q.words.join('')) && q.letters.every(x => x.length <= 20) && q.pic.length <= 80,
    );
  }
  assert.equal(new Set(read).size, 8 * (top + 1), 'every chapter up to this level gets full');
}
// A secret room: every puzzle fits in its chamber, and each lock asks for one page that is in the notebook.
for (let i = 0; i < 400; i++) {
  const read = ['s0-0', 's0-7', 's3-2', 's5-6', 'm-cake', 'r-1'].slice(0, 2 + (i % 5)),
    { layout, stages } = secretRoom(true),
    m = makeMap(i + 1, 0, layout),
    quest = makeQuest(stages, m, 9 + (i % 5), 2, read),
    lock = quest[0];
  assert.equal(lock.texts.length, Math.min(3, read.filter(x => x[0] === 's').length));
  assert(lock.words.every(x => lock.letters.includes(x)) && new Set(lock.letters).size === 6 && lock.texts.every(t => t.length <= 80));
  quest.forEach((q, n) => {
    const want = q.type === 'lock' ? lock.texts.length : { mystery: 8, trail: 9 }[q.type] || 4;
    assert.equal(new Set(q.cells).size, want, q.type);
    assert(
      q.cells.every(c => c % 22 > n * 7 && c % 22 < n * 7 + 7),
      `${q.type} is in chamber ${n + 1}`,
    );
  });
}
assert.equal(THANKS.length, SECRETS.length);
for (const { parts } of SECRETS.flat()) {
  const word = parts.join(''),
    near = NEAR[word];
  assert(near.length === 2 && near.every(x => x !== word && x[0] === word[0]), word);
}
assert(!secretRoom(false).stages.includes('lock') && secretRoom(false).stages.length === 3);
assert.deepEqual(
  makeQuest(['lock'], makeMap(1, 0, 'room'), 1, 2, ['s0-0', 's0-2', 's4-0', 's5-1'])[0].words.sort(),
  ['cat', 'fan'],
  'no page is too hard',
);
for (const band of SECRETS) assert(band.length === 8 && band.every(x => new Set(x.parts).size === x.parts.length && x.parts.length > 1));
for (const band of ORDERS)
  assert(band.length >= 8 && band.every(s => s.length === 4 && new Set(s).size === 4 && s.every(x => x.length <= 80)));
// Hard code clues lead from one sign to the next, and still give one code.
for (let i = 0; i < 2000; i++) {
  const { code, texts } = makeQuest(['code'], makeMap(1, 0, 'meadow'), 9 + (i % 5), 2)[0],
    [a, b, c] = [...String(code)].map(Number),
    NUM = 'zero one two three four five six seven eight nine ten'.split(' ');
  const work = (t, was) => {
    const [, n, way] = t.match(/is (\w+) (more|less) than/) || [];
    return n ? was + (way === 'more' ? 1 : -1) * NUM.indexOf(n) : /double/.test(t) ? was * 2 : /same as/.test(t) ? was : a + b;
  };
  assert.deepEqual([work(texts[1], a), work(texts[2], b)], [b, c], texts.join(' '));
  assert(texts.every(t => t.length <= 80));
}
assert.deepEqual(cleanWords(['Ship', 'ship', 'don’t', 'a', 'x y', '<b>', 'because']), ['ship', "don't", 'because']);
assert.deepEqual(mixUp('ship', 'chip'), ['ch', 'sh']);
assert.deepEqual(mixUp('bed', 'bad'), ['a', 'e']);
assert.equal(mixUp('cat', 'dog'), null);
assert(alike('there', 'their') && alike('egg', 'leg') && !alike('ship', 'chip'));
{
  const own = ['there', 'because', 'neighborhood'];
  let mine = 0;
  for (let n = 0; n < 600; n++) {
    const q = makeQuestion('read', 3, null, [], [], false, own);
    if (!q.own) continue;
    mine++;
    assert(own.includes(q.answer));
    if (q.opts) assert(q.opts.length === 3 && !q.opts.some(o => o.word === 'their'));
  }
  assert(mine > 90 && mine < 220, 'about 1 in 4');
  assert.equal(makeQuestion('read', 3, null, [], [{ key: 'because', level: 3 }], false, own).subject, 'read');
}
{
  // nothing comes back until most of the list has had a turn
  const list = [...Array(30).keys()].map(n => 'rest' + n),
    got = list.map(() => rested(list));
  got.forEach((x, n) => assert(!got.slice(Math.max(0, n - 18), n).includes(x)));
}
// "Help me start" says a true start, and stays quiet when the letters do not say their usual sound.
assert.deepEqual(
  ['van', 'knee', 'city', 'the', "they're", 'chip', 'chorus', 'phone', 'queen'].map(w => likeWord(w)),
  ['vest', '', 'sun', 'that', 'that', 'chin', '', 'fish', 'quick'],
);
const helpWith = (say, level = 2) => startOf({ say, level }).show;
assert.equal(helpWith(', something, hat is red?'), '… hat is red?');
assert.equal(helpWith('I , something, I am sick.'), '… I am sick.');
assert.equal(helpWith('Put it in the , something, now.'), 'Put it in the…');
assert.equal(helpWith('A duck has it to get up, up, up.'), 'A duck has it to get up,…');
assert.equal(helpWith('The king had a ring. Is it in the bath?'), 'The king had a ring.');
assert.deepEqual(startOf({ say: 'dish', prompt: 'dish', level: 2 }), { show: 'd · i · sh', say: '/d/. /i/. /sh/.' });
assert(
  soundsOnly({ say: 'bat', level: 1 }) &&
    !soundsOnly({ say: 'said', level: 1 }) &&
    !soundsOnly({ say: 'A cat sat.', level: 1 }) &&
    !soundsOnly({ say: 'bat', level: 4 }),
);
assert.deepEqual(startOf({ say: 'sock', level: 2 }), { show: 'Listen to the sounds!', say: '/s/. /o/. /k/.' });
assert.equal(helpWith('dish', 4), 'It starts like dog.');
for (const w of ['ring', 'was', 'ball', 'car', 'go', 'she', 'my', 'cake', 'rain', 'cold', 'quick', 'I'])
  assert.deepEqual(soundsIn(w), [], w);
// Plans: legs run in order and loop. The first step that does not match a job is the one to look at.
const legs = [{ long: 3 }, { long: 5 }];
assert.deepEqual(
  [0, 2.9, 3.1, 7.9, 8.1].map(at => legs.indexOf(legAt(legs, at).leg)),
  [0, 0, 1, 1, 0],
);
// A dance ends where it began, a place that is not built is skipped, and no plan can make a leg with no time or a broken spot.
const dance = (steps, home = 0) => legsOf({ home, best: 2, pets: 0, decor: { spots: [], plans: [{ who: 100, at: 100080, steps }] } }, 100);
const there = dance([
  [5, 3],
  [6, 2],
]);
assert.deepEqual([there[0].to.x, there[1].to.y, there[2].to.x, there[2].to.y], [122, 82, 80, 100]);
const POND = HOME.findIndex(x => x[0] === 'pond');
assert.deepEqual([dance([[10 + POND, 3]])[0].to.x, dance([[10 + POND, 3]], 2 ** POND)[0].to.place], [80, POND]);
const every = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 30, 31, 32, ...HOME.flatMap((x, i) => (SEATS[x[0]] ? [10 + i] : []))];
for (const a of every)
  for (const b of every)
    for (const home of [0, 2 ** HOME.length - 1])
      for (const leg of dance(
        [
          [a, 1],
          [b, 20],
        ],
        home,
      ))
        assert(
          leg.long > 0 &&
            [leg.from, leg.to].every(s => s.walk || s.place !== undefined || (s.x >= 26 && s.x <= 322 && s.y >= 56 && s.y <= 234)),
          `${a} then ${b}`,
        );
assert.deepEqual(
  [
    dance([
      [5, 3],
      [32, 5],
    ])[1].long,
    dance([
      [5, 3],
      [32, 5],
    ])[1].to.x,
  ],
  [5, 122],
); // a wait stays put
assert.deepEqual(
  cleanSaved([
    [
      [32, 5],
      [99, 4],
      [1, 7],
    ],
    [],
    'junk',
    null,
  ]),
  [
    [
      [32, 5],
      [0, 2],
      [1, 2],
    ],
  ],
);
// The recorded voice: sentences and lists come apart into pieces, each listed clip is there, and all but math has one.
assert.deepEqual(piecesOf('Which one rhymes with king? ring. moon.'), ['Which one rhymes with king?', 'ring', 'moon']);
assert.deepEqual(piecesOf('/m/. moon, map.'), ['/m/', 'moon', 'map']);
assert.deepEqual(piecesOf('That says ship'), ['That says', 'ship']);
for (const t of ['Good try. That is king. Which one rhymes with king?', 'It starts like map.'])
  for (const p of piecesOf(t)) assert(CLIPS.has(codeOf(p)), `Not recorded: "${p}"`);
assert.deepEqual(piecesOf('king, ring. They rhyme!'), ['king', 'ring', 'They rhyme!']);
const clipFiles = new Set(require('fs').readdirSync(`${__dirname}/../audio`));
assert.equal(clipFiles.size, CLIPS.size);
for (const c of CLIPS) assert(clipFiles.has(`${c}.mp3`), `clip ${c} is missing`);
for (const sub of ['sounds', 'read', 'science', 'world'])
  for (let level = 1; level <= SUBJECTS[sub].levels.length; level++)
    for (let i = 0; i < 300; i++) {
      const { say, after } = makeQuestion(sub, level, null);
      for (const p of [say, after].flatMap(t => piecesOf(t || '')))
        assert(CLIPS.has(codeOf(p)), `Not recorded: "${p}". See tools/voice.py`);
    }
// Every question has a kind, and the rows add up.
for (const sub of ['sounds', 'read', 'math', 'science', 'world'])
  for (let level = 1; level <= SUBJECTS[sub].levels.length; level++)
    for (let i = 0; i < 300; i++) {
      const made = makeQuestion(sub, level, null);
      assert(KINDS[kindOf(made)], `No kind for "${made.ask}"`);
    }
{
  const row = (n, ...r) => Array(n).fill([1, ...r]),
    log = cleanLog([
      ...row(4, 'read:1.0', 'hear', 30, 0, ''),
      ...row(6, 'read:1.0', 'gap', 10, 1, ''),
      ...row(2, 'read:1.0', 'gap', 50, 0, 'l'),
      ...row(3, 'read:1', 'hear', 50, 0, 'b'),
      ...row(1, 'read:1.0', 'easier', 0, 0, ''),
      [1, 'read:<b>', 'hear', 1, 0, ''],
      [1, 'read:1', 'toString', 1, 0, ''],
      'no',
    ]);
  assert.equal(log.length, 16, 'bad rows are dropped');
  const [step, ...others] = climbRows(log);
  assert.deepEqual([step.k, step.n, step.pct, step.help, others.length], ['read:1.0', 12, 33, 17, 0]);
  assert(fitOf(step).includes('hard'));
  assert.equal(kindRows(log)[0].k, 'gap', 'hardest first');
  assert.deepEqual(fastWrong(log), [6, 6]);
  assert(numbersText({ log }).includes('Older levels still right: 100% of 3'));
  assert.equal(cleanLog(row(2500, 'read:1', 'hear', 9, 0, '')).length, 2000);
  assert.deepEqual(cleanLog({}), []);
  const t = 29980000,
    plays = cleanLog([
      [20818, 'read:3', 'hear', 9, 0, ''],
      [t, 'read:3', 'start', 0, 0, ''],
      [t, 'read:3', 'open', 0, 0, '', 'order'],
      [t + 2, 'read:3', 'hear', 20, 1, '', 'ship > ship > chip;\n'],
      [t + 4, 'read:3', 'puzzle', 2400, 2, '', 'order'],
      [t + 5, 'read:3', 'open', 0, 0, '', 'lock'],
      [t + 6, 'read:3', 'stop', 0, 0, ''],
      [t + 90, 'read:3', 'gap', 20, 0, ''],
    ]);
  assert.equal(plays[0][0], 20818 * 1440, 'rows from before keep their day');
  const told = playRows(plays);
  assert.equal(told.length, 3);
  assert(/6 minutes, 1 answers, 0% .*missed 1 of the last 1, left with a puzzle open \(lock\), tapped Stop/.test(told[1]), told[1]);
  assert.deepEqual(puzzleRows(plays), [
    'order: came up 1, solved 1, about 240 s, wrong picks 2, own right picks 0',
    'lock: came up 1, solved 0, about 0 s, wrong picks 0, own right picks 0',
  ]);
  assert(rowLines(plays).join('\n').includes('+2 hear 2s x1 (ship > ship > chip )'));
}
// Guessing shows: half right is luck with two buttons, and not with four. Spelling cannot be guessed, and what was read aloud does not count.
{
  const rows = (kind, right, n, choices, notes = '', place = 1) =>
      Array.from({ length: n }, (_, i) => [29980000, 'read:1.0', kind, 20, i < right ? 0 : 1, notes, '', choices, place]),
    log = cleanLog([
      ...rows('silly', 6, 12, 2),
      ...rows('gap', 6, 12, 4),
      ...rows('rhyme', 0, 12, 0),
      ...rows('picture', 12, 12, 3),
      ...rows('hear', 4, 12, 3, 'l'),
      ...rows('spell', 2, 12, 0),
    ]),
    by = Object.fromEntries(luckRows(log).map(r => [r.kind, r.far]));
  assert(by.silly < 1 && by.gap > 1.6 && by.rhyme < -1.6 && by.picture > 1.6, JSON.stringify(by));
  assert(!('hear' in by) && !('spell' in by));
  assert.deepEqual(guessedKinds(log, 'read:1.0').sort(), ['rhyme', 'silly']);
  assert.deepEqual(guessedKinds(log, 'read:1.1'), []);
  assert.equal(placeLine(log), 'First taps by button, of 24 with 3 buttons: 100%, 0%, 0%');
  assert(numbersText({ log }).includes('Rhymes: 0 right of 12, luck gives 4, ❗'));
}
// The first rhymes in reading are fair: the others neither start nor end like the word.
for (let i = 0; i < 3000; i++) {
  const r = makeQuestion('read', 1, null, [], [], false, [], i % 3);
  if (!r.ask.includes('rhymes')) continue;
  assert(
    r.talk && r.say.includes(r.answer) && r.opts.every(o => o.word === r.answer || o.word[0] !== r.prompt[0]) && r.opts.length === 3,
    `${r.prompt}: ${r.opts.map(o => o.word)}`,
  );
}
// Before reading: three sounds, one word, and the voice never says the word first.
for (const level of [5, 6])
  for (let i = 0; i < 200; i++) {
    const b = makeQuestion('sounds', level, null);
    assert.equal(b.opts.length, 3);
    assert.equal(b.prompt.replaceAll(' · ', ''), b.answer);
    assert(b.lead.split(' ').length === 3 && !b.lead.includes(b.answer), b.lead);
  }
// For somebody who does not read words yet: every puzzle made of words turns into pictures and sounds, and it can be solved.
for (let i = 0; i < 400; i++) {
  const m = makeMap(i + 1, 0, 'maze'),
    [trail, sort, order] = ['trail', 'sort', 'order'].map(k => makeQuest([k], m, 0, 2)[0]);
  for (const st of [trail, sort, order]) {
    assert(
      st.pics && st.cells.length === 6 && new Set(st.words.map(picFor)).size === 6 && !st.words.some(x => !picFor(x)),
      st.words.join(),
    );
    assert(st.good.length >= 2 && st.good.every(n => st.words[n]), st.ask);
  }
  const [, how, it] = sort.ask.match(/^Find the ones that (rhyme with|start like) (\w+)$/),
    mates = (how === 'start like' ? STARTS : RHYMES).find(g => g.some(x => x.word === it)).map(x => x.word);
  assert(
    sort.words.every((x, n) => x !== it && mates.includes(x) === sort.good.includes(n)),
    `${sort.ask}: ${sort.words}`,
  );
  assert(trail.texts.every((t, n) => t.replaceAll(' · ', '') === trail.words[trail.good[n]]));
  assert(/^(\/\w+\/\.? ?){3}$/.test(sayLine(trail.texts[0])), sayLine(trail.texts[0]));
}
assert.equal(sayLine('It is hot.'), 'It is hot.');
assert.equal(makeQuest(['mystery'], makeMap(1, 0, 'maze'), 0)[0].type, 'mystery');
// What a puzzle needs is never hidden behind a tree or a rock, and a story that is heard ends with its answers.
{
  let hidden = 0;
  for (let i = 1; i <= 300; i++) {
    const m = makeMap(i, 0, 'meadow');
    hidden += makeQuest(['spell'], m, 1)[0].cells.filter(c => m.blocked.has(c + 15)).length;
  }
  assert.equal(hidden, 0);
  const b = heardStory(bookQuestion(10, 0));
  assert(b.talk && b.free && b.opts.every(o => b.say.includes(o.word)));
}
// The voice says the sounds and never the word or a picture, and once it goes well it waits to be asked.
for (const [hist5, talk] of [
  [[], true],
  [[true, true, true, true, true], false],
]) {
  hist.sounds = hist5;
  for (let i = 0; i < 50; i++) {
    const b = makeQuestion('sounds', 5, null);
    assert(b.opts.every(o => !piecesOf(b.say).includes(o.word)) && /^(\/\w+\/\. ?){3}$/.test(b.say), b.say);
    assert.deepEqual([b.talk, b.letters.length, startOf(b).show], [talk, 3, b.letters[0]]);
  }
}
hist.sounds = [];
// Blending starts with pictures that sound nothing alike, and gets closer once that goes well.
{
  const same = () => {
    let n = 0;
    for (let i = 0; i < 300; i++) {
      const b = makeQuestion('sounds', 5, null);
      n += b.opts.some(o => o.word !== b.answer && o.word[0] === b.answer[0]);
    }
    return n;
  };
  assert.equal(same(), 0);
  hist.sounds = [true, true, true, true, false];
  assert(same() > 20);
  hist.sounds = [];
}
// The first reading part is mostly words, with nothing that a coin toss gets right.
{
  const first = Array.from({ length: 1500 }, () => makeQuestion('read', 1, null, [], [], false, [], 0));
  assert(first.every(x => !x.opts || x.opts.length > 2));
  assert(first.filter(x => x.style === 'sentence').length < 300);
  const near = (n, want) => Math.abs(n / first.length - want) < 0.06;
  assert(near(first.filter(x => x.key.startsWith('blend')).length, 0.4), 'it starts with what Sounds ended with');
  const hearts = first.filter(x => x.heart);
  assert(hearts.length < 170 && new Set(hearts.map(x => x.key)).size <= 4, 'a few heart words, and the same ones');
  const due = [{ key: 'Fig can ___ a pit.', level: 1, box: 1 }],
    back = part =>
      Array.from({ length: 300 }, () => makeQuestion('read', 1, null, [], due, false, [], part)).filter(x => x.comeback).length;
  assert(back(0) === 0 && back(1) > 60, 'missed words wait until the first part is done');
}
// A home island has room for everyone in the open, a path to everything, and stars for what you learn.
{
  const home = [0, 1, 2, 3, 6, 10, 11, 12, 15, 18].reduce((n, i) => n + 2 ** i, 0);
  const town = { home, floors: 0, decor: { spots: [] } },
    room = findRoom(town, 20),
    all = [room.you, room.fig, ...room.friends];
  assert.equal(new Set(all.map(String)).size, 22, 'nobody shares a place');
  assert(all.filter(([a, b]) => !crowded(builtOn(town), a, b)).length >= 18, 'nearly everyone is in the open');
  assert.equal(crowded(builtOn(town), ...room.you), 0);
  Object.assign(globalThis, { calm: false, today: () => 50 }); // these live in files that need a page
  for (const t of [0, 30, 100, 977]) {
    const at = Array.from({ length: 18 }, (_, i) => strolling(room, i, t));
    assert(at.every(([a, b]) => a > 30 && a < 322 && b > 60 && b < 234));
  }
  assert.equal(pathsOf(town).length, 10, 'ten things and Pip: ten paths');
  assert.equal(pathsOf({ home: 0, floors: 0, decor: { spots: [] } }).length, 0);
  const shine = shineOf({ 'read:1': [20, 30], 'sounds:2': [5, 9], 'math:1': [99, 120], 'world:3': [300, 300] });
  assert.deepEqual(
    Object.keys(SUBJECT_OF).map(k =>
      starsOn(
        { shine },
        HOME.findIndex(h => h[0] === k),
      ),
    ),
    [1, 1, 1, 1, 0, 0, 0, 3, 3, 1, 1, 0, 3],
  );
  const garden = withBeds({ ...town, plants: 2730 }), // all six grown, with no spots picked
    plants = builtOn(garden).filter(b => b.plant);
  assert.equal(plants.length, 6);
  for (const b of plants)
    assert(
      plants.every(c => b === c || Math.abs(b.x - c.x) >= (b.w + c.w) / 2 - 3 || Math.abs(b.y - c.y) >= 8),
      'plants do not stand on each other',
    );
  const none = { n: 0, day: 0, trip: 0 };
  assert.equal(plantBits([{ n: 3, day: 0, trip: 1 }, { n: 2, day: 99999, trip: 5 }, { n: 2, day: 99999, trip: 5 }, none], 6), 2 + 4 + 16);
  assert.equal(plantBits([{ n: 2, day: 99999, trip: 5 }], 7), 2, 'grown after two trips');
  assert.equal(
    plantBits([none, none], 6, [
      { day: 99999, trip: 6 },
      { day: 49, trip: 6 },
    ]),
    1 + 8,
    'planted with no letter',
  );
}
// Everything can grow: each monster loves one building at 3 hearts and another at 5, and the rest need the stars of their subject.
assert.deepEqual(Object.keys(GROWS).sort(), HOME.map(h => h[0]).sort());
LETTERS.forEach((letters, i) => {
  assert(lovedBy(i, 3) && lovedBy(i, 5), `${i}`);
  assert.equal(letters.find(x => x.kind === 'build').want, lovedBy(i, 3), 'it asks for the one it loves');
});
for (const [name, need] of Object.entries(GROWS)) assert(Array.isArray(need) || (SUBJECT_OF[name] && need >= 1 && need <= 3), name);
{
  const at = name => HOME.findIndex(h => h[0] === name),
    own = (...names) => names.reduce((n, x) => n + 2 ** at(x), 0),
    home = own('tent', 'lab', 'bridge', 'pond');
  assert.deepEqual(cleanHelp([at('pond'), at('lab'), at('lab'), at('tent'), at('bridge')]), [at('lab'), at('tent')]);
  assert.equal(cleanHelp(undefined), null);
  assert.deepEqual(helpersOf({ home, decor: { help: [at('campfire'), at('lab')] } }), [at('lab')], 'only what is built');
  assert.equal(helpersOf({ home, decor: {} }).length, 2, 'two to begin with');
  assert(isBig({ gild: own('tent'), decor: {} }, at('tent')) && isBig({ gild: 0, decor: { big: own('lab') } }, at('lab')));
}
// Recipes: one for each plant, every picture means one thing, and the easy ones use words the reader knows.
assert.deepEqual(
  DISHES.map(d => d.crop),
  LETTERS.map(l => l.find(x => x.kind === 'grow').want),
);
for (const { name, ways } of DISHES) {
  assert.deepEqual(
    ways.map(w => [w.steps.length, w.not.length]),
    [
      [3, 2],
      [4, 2],
      [5, 2],
    ],
    name,
  );
  ways.forEach((w, band) => {
    const pics = [...w.steps.map(s => s.tap), ...w.not];
    assert(pics.every(Boolean) && new Set(pics).size === pics.length, `${name}: ${pics}`);
    for (const { say } of band < 2 ? w.steps : [])
      for (const word of say.toLowerCase().match(/[a-z]+/g))
        assert(STORY_WORDS.includes(word) || EASY[band][0].has(word) || EASY[band][1].test(word), `"${word}" is too hard in: ${say}`);
  });
}
assert.deepEqual([0, 1, 2, 3, 9].map(starsFor), [3, 2, 2, 1, 1]);
assert.deepEqual(
  [isRipe(2, 0, 0), isRipe(2, 5, 4), isRipe(2, 5, 5), isRipe(1, 0, 9)],
  [true, false, true, false],
  'one crop for each trip',
);
assert.deepEqual(cleanKitchen({ crops: [9, 99, -1, 'x'], snack: 500 }).crops, [9, 0, 0, 0, 0, 0]);
// Songs: whole bars of the same length, real steps and chords, no two alike, and every note stays in its bar and can be heard.
assert(new Set(SONGS.map(s => s.name + s.a + s.b)).size === SONGS.length && SONGS.length === 12);
for (const s of SONGS) {
  const bars = [s.a, s.b].flatMap(([tune, chords]) => {
    assert(/^[1-7]{4}$/.test(chords) && tune.split(' ').length === 4, s.name);
    return tune.split(' ');
  });
  assert(
    new Set(bars.map(b => b.length)).size === 1 && [4, 6, 8, 12].includes(bars[0].length) && bars.every(b => /^[1-9.-]+$/.test(b)),
    s.name,
  );
  for (let n = 0; n < SONG_BARS; n++)
    for (const style of STYLES)
      for (const [when, hz, long, much, voice] of barOf(s, n, style))
        assert(
          when >= 0 && when + long <= BAR + 0.01 && hz > 60 && hz < 2800 && much <= 1 && VOICES[voice],
          `${s.name} ${style.name} ${n}: ${hz}`,
        );
}
assert.equal(Math.round(pitch({ low: 262, scale: 'major' }, 8)), 524, 'step 8 is the first one again, higher');
// Mystery words: taught nowhere, never a real word, one right answer among four, and every made-up one has its clip.
const taught = ['words', 'sounds', 'passages', 'tales', 'talks', 'questions', 'plans', 'buildings']
  .map(f => require('fs').readFileSync(`${__dirname}/../js/${f}.js`, 'utf8').toLowerCase())
  .concat(JSON.stringify([SORTS, HINTS, SECRETS.flat().map(x => secretText(x)), THANKS, NEAR]).toLowerCase())
  .join(' ');
for (const band of UNTAUGHT) for (const x of band) assert(!new RegExp(`\\b${x.word}s?\\b`).test(taught), `${x.word} is taught`);
for (const [word, foils] of FAKES.flatMap(Object.entries)) {
  assert.equal(new Set([word, ...foils]).size, 4, word);
  assert(!new RegExp(`\\b${word}\\b`).test(taught), `${word} is in the game`);
  assert(CLIPS.has(codeOf(word)), `no clip for ${word}`);
}
for (let level = 1; level <= 8; level++)
  for (let i = 0; i < 300; i++) {
    const m = mysteryQuestion(level, ['yak', 'vam']);
    assert.equal(m.opts.filter(o => o.word === m.answer).length, 1);
    assert.equal(new Set(m.opts.map(o => o.label || o.word)).size, 4);
    assert(!['yak', 'vam'].includes(m.answer), 'a new one while there are new ones');
  }
const want = [
  [12, 5],
  [1, 0],
];
assert.deepEqual(
  [want, [[12, 5]], [[12, 3]], [...want, [2, 1]], []].map(plan => wrongStep(plan, want)),
  [0, 2, 1, 3, 1],
);
console.log('ok');

// The files share one set of names, so two of them must never use the same one. This only reads them, in page order.
{
  const fs = require('fs'),
    page = fs.readFileSync(`${__dirname}/../index.html`, 'utf8'),
    files = [...page.matchAll(/'(js\/\w+)'/g)].map(m => m[1]);
  assert.equal(files.length, fs.readdirSync(`${__dirname}/../js`).length, 'every file is on the page');
  const names = files.flatMap(f => [...fs.readFileSync(`${__dirname}/../${f}.js`, 'utf8').matchAll(/^function (\w+)/gm)].map(m => m[1]));
  assert.equal(new Set(names).size, names.length, 'no two functions share a name');
  new (require('vm').Script)(files.map(f => fs.readFileSync(`${__dirname}/../${f}.js`, 'utf8')).join('\n'));
}
