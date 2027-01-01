// Island puzzles on screen: checking answers (host) and the notes players read.

// ---------- quests ----------
const IN_TURN = ['order', 'trail']; // puzzles where the answers come one after another
const solvedNews = st =>
  st.type === 'mystery'
    ? `✅ Yes! ${st.suspects[st.who]?.name} hid the ${st.thing}! `
    : st.type === 'spell'
      ? `✅ ${st.pic} ${st.word}! `
      : st.type === 'secret'
        ? `✅ It says: "${secretText({ ask: st.ask, parts: st.words })}" `
        : '✅ You did it! ';
// Stopped on a letter that does not come next.
function wrongLetter() {
  const st = stage(),
    i = st?.type === 'spell' ? st.cells.indexOf(me.cell) : -1;
  if (i < 0 || world.done.includes(i) || st.letters[i] === st.word[world.done.length]) return;
  beep(220);
  toast(`Not "${st.letters[i]}" yet. What comes next in ${st.pic}?`);
}
const answerQuest = arg => {
  onPuzzle.mine++;
  me = { ...me, act: 2, arg, on: world.stage, acts: me.acts + 1 };
  if (isHost) act(me);
  sync();
};
function tryAnswer(arg) {
  // host only
  const st = stage();
  if (!st || world.done.includes(arg)) return;
  if ((['code', 'secret'].includes(st.type) && arg === st.code) || (st.type === 'mystery' && arg === st.who)) nextStage();
  else if (st.type === 'jobs' && st.cells[arg] != null) {
    setWorld({ ...world, done: [...world.done, arg] });
    if (world.done.length === st.cells.length) nextStage();
  } else if (['sort', 'lock'].includes(st.type) && st.good.includes(arg)) {
    setWorld({ ...world, done: [...world.done, arg] });
    if (world.done.length === st.good.length) nextStage();
  } else if (IN_TURN.includes(st.type) && arg === st.good[world.done.length]) {
    setWorld({ ...world, done: [...world.done, arg] });
    if (world.done.length === st.good.length) nextStage();
  } else if (st.type === 'mystery' && arg < 5) setWorld({ ...world, done: [...world.done, arg] });
}
const nextStage = () => setWorld({ ...world, stage: world.stage + 1, done: [] });
function checkQuest(here) {
  // host only: puzzles solved by where people stand
  const st = stage();
  if (st?.type === 'spell') {
    const i = st.cells.findIndex(
      (c, n) => !world.done.includes(n) && st.letters[n] === st.word[world.done.length] && here.some(p => p.cell === c),
    );
    if (i < 0) return;
    setWorld({ ...world, done: [...world.done, i] });
    if (world.done.length === st.word.length) nextStage();
  }
}
function questGoal() {
  const st = stage(),
    read = found.size > 2, // all the signs
    d = world.done;
  if (st.type === 'spell' && listening()) return `Spell ${st.pic} ${st.word}. Find ${st.word[d.length] || ''}`;
  if (st.type === 'spell') return `Spell ${st.pic} ${[...st.word].map((c, i) => (i < d.length ? c : '_')).join(' ')}`;
  if (st.type === 'sort') return `${st.pics ? st.pic + ' ' : ''}${st.ask} (${d.length} of ${st.good.length})`;
  if (st.type === 'jobs') return `⭐ Star jobs (${d.length} of ${st.cells.length})`;
  if (st.type === 'order') return `📜 What comes ${['first', 'next', 'next', 'last'][d.length]}?`;
  if (st.type === 'trail') return `🗝️ ${st.texts[d.length]}`;
  if (st.type === 'lock') return `🔒 Open the locks! Look in ${whoseBook()} notebook 📓 (${d.length} of ${st.good.length})`;
  if (st.type === 'secret') return read ? '🔣 Now read the secret message!' : '🔣 Read the 3 signs, then read the secret message';
  if (st.type === 'code') return read ? '🔐 Now open the lock!' : '🔐 Read the 3 signs, then open the lock';
  return read ? `🔎 Now pick who hid the ${st.thing}!` : `🔎 Who hid the ${st.thing}? Read the clues!`;
}
// The note shows what you are standing on: a sign, a lock, a word or a suspect.
let noteKey = '',
  found = new Set(),
  dial = [1, 1, 1],
  noteTimer;
function drawNote() {
  const st = stage(),
    i = st ? st.cells.indexOf(me.cell) : -1,
    box = $('note');
  const show = i >= 0 && st.type !== 'spell' && (st.type === 'order' || !world.done.includes(st.type === 'mystery' ? i - 3 : i));
  const reader = show && i < 3 && !found.has(i) ? signFor(st, i) : null;
  const key = show ? `${reader?.name || ''}/${world.seed}/${world.stage}/${i}/${IN_TURN.includes(st.type) ? world.done.length : ''}` : '';
  if (key === noteKey) return;
  noteKey = key;
  noteShut = false;
  box.hidden = !show;
  $('over').classList.remove('tall');
  clearTimeout(noteTimer);
  if (!show) return;
  clearOfMe();
  if (reader) {
    box.replaceChildren(para(`🤫 This one is for ${reader.name}. Ask them to read it out loud!`), later());
    // they may be busy, so nobody waits for long
    noteTimer = setTimeout(() => {
      const b = button(`📖 Read it for ${reader.name}`, () => {
        found.add(i);
        noteKey = '';
        drawNote();
      });
      box.lastElementChild.before(b);
    }, STUCK);
    return;
  }
  if (listening()) speak(SAY[st.type]?.(st, i) || '');
  if (st.type === 'jobs') drawJob(i);
  else box.replaceChildren(...(i < 3 && SIGNED.includes(st.type) ? signNote : NOTE[st.type])(st, i));
  box.append(later());
  fitNote();
}
function fitNote() {
  const note = $('note');
  $('over').classList.toggle('tall', note.scrollHeight > note.clientHeight + 1 || note.getBoundingClientRect().top < 0);
}
// ---------- what each note shows ----------
const para = (t, c = '') => Object.assign(document.createElement('p'), { textContent: t, className: c });
const alone = () => !Object.keys(players).length;
const hear = t => {
  // same voice rule as the questions
  const b = button('🔊', () => speak(t), 'Hear it');
  b.hidden = voice === 'try' && !listening();
  if (b.hidden) noteTimer = setTimeout(() => (b.hidden = false), STUCK);
  return b;
};
const notebook = st => [...found].sort().map(n => para('📓 ' + st.texts[n], 'clue')); // what I have read so far
// Puzzles with three signs to read before the last place.
const SIGNED = ['secret', 'code', 'mystery'];
function signNote(st, i) {
  found.add(i);
  hud(); // the last sign changes what to do
  beep(494, 587);
  const use = { code: 'Remember it!', secret: 'This helps you read the secret message.', mystery: `Clue ${found.size} of 3.` }[st.type],
    say = SAY[st.type](st, i);
  return [
    para(st.texts[i]),
    ...(listening() && st.type === 'code' ? [para([0, 1, 2].map(k => (k === i ? String(st.code)[k] : '_')).join(' '))] : []),
    para(shared() ? '🤫 This one is yours. Read it out loud!' : use + (alone() ? '' : ' Tell your friends!'), 'clue'),
    ...(say ? [hear(say)] : []),
  ];
}
// A pick that can be wrong. After a miss every pick in this puzzle rests, a little longer each time, and lines side by side mix.
// Nothing is lost, but reading is faster than guessing.
const GUESS_REST = 3000;
let guesses = { at: '', wrong: 0, until: 0 };
const guessAt = () => `${world.seed}/${world.stage}`;
// How long each puzzle takes, for the learning curve.
let onPuzzle = { at: '' };
function timePuzzle() {
  const type = stage()?.type,
    at = type ? guessAt() : '';
  if (at === onPuzzle.at) return;
  const was = onPuzzle;
  if (was.at && Number(was.at.split('/')[0]) === world.seed)
    logRow(
      'puzzle',
      subject,
      levels[subject],
      Math.round((performance.now() - was.from) / 100),
      guesses.at === was.at ? guesses.wrong : 0,
      '',
      was.type,
      Math.min(9, was.mine),
      Math.min(9, Object.keys(players).length + 1),
    );
  onPuzzle = { at, type, from: performance.now(), mine: 0 };
  if (at) logEvent('open', type);
}
function restGuess(b) {
  const wait = guesses.at === guessAt() ? guesses.until - Date.now() : 0;
  b.disabled = wait > 0;
  if (wait > 0) setTimeout(() => (b.disabled = false), wait);
}
function guess(text, right, then, miss) {
  const b = button(text, () => {
    if (right()) return then();
    const wrong = guesses.at === guessAt() ? guesses.wrong + 1 : 1;
    guesses = { at: guessAt(), wrong, until: Date.now() + GUESS_REST * Math.min(wrong, 4) };
    oops(b);
    toast(miss);
    const row = b.parentElement;
    if (row.className === 'long') row.append(...shuffle([...row.children]));
    $('note').querySelectorAll('.guess').forEach(restGuess);
  });
  b.classList.add('guess');
  restGuess(b);
  return b;
}
// A word to pick. In a picture puzzle only the picture shows, so that matching letters is not enough.
const wordAt = (st, i) =>
  st.pics ? para(picFor(st.words[i]), 'pic') : para(`${listening() ? picFor(st.words[i]) : ''} ${st.words[i]}`.trim());
const NOTE = {
  // First find the signs. Then every line that is left stands side by side, so you read them all to pick the next one.
  order: (st, i) => {
    found.add(i);
    const n = world.done.length,
      need = (alone() ? 4 : 2) - new Set([...found, ...world.done]).size, // friends share the walking
      so = n ? [para(world.done.map(x => st.texts[x]).join(' '), 'clue')] : [];
    if (need > 0)
      return [...so, para(st.texts[i]), hear(st.texts[i]), para(`📖 Find ${need} more ${need === 1 ? 'sign' : 'signs'}!`, 'clue')];
    const left = shuffle([...st.texts.keys()].filter(x => !world.done.includes(x))),
      row = document.createElement('div');
    row.className = 'long';
    row.append(
      ...left.map(x =>
        guess(
          st.texts[x],
          () => st.good[world.done.length] === x,
          () => answerQuest(x),
          'Not yet! Read them all again.',
        ),
      ),
    );
    return [...so, para(`What comes ${['first', 'next', 'next', 'last'][n]}?`), row, hear(left.map(x => st.texts[x]).join(' '))];
  },
  trail: (st, i) => [
    para(st.texts[world.done.length], 'clue'),
    wordAt(st, i),
    st.pics ? button('🔊', () => speak(SAY[st.type](st, i)), 'Hear it') : hear(st.words[i]),
    guess(
      'This one!',
      () => st.good[world.done.length] === i,
      () => answerQuest(i),
      `Not "${st.words[i]}". Read the riddle again!`,
    ),
  ],
  sort: (st, i) => [
    para(st.ask, 'clue'), // right here, so nobody has to look up to remember it
    wordAt(st, i),
    ...(st.pics || listening() ? [st.pics ? button('🔊', () => speak(SAY[st.type](st, i)), 'Hear it') : hear(SAY.sort(st, i))] : []),
    guess(
      'This one!',
      () => st.good.includes(i),
      () => answerQuest(i),
      `Not "${st.words[i]}". ${st.ask}!`,
    ),
  ],
  lock: (st, i) => [
    para(`🔒 ${st.texts[i]}`),
    isHost ? button('📓 My notebook', openNotebook) : para(`📓 Ask to hear ${whoseBook()} notebook!`, 'clue'),
    ...tileRow(st.letters, [st.words[i]], '', () => answerQuest(i)),
    hear(SAY.lock(st, i)),
  ],
  // the word in symbols, the signs read so far, and words to pick from
  secret: (st, i) => [
    para(st.ask.replace('___', st.pic.replaceAll(' ', '\u00a0')), 'secret'),
    para(
      [...found]
        .sort()
        .map(n => st.texts[n].replaceAll(' = ', '\u00a0=\u00a0'))
        .join('   '),
      'clue',
    ),
    ...(found.size > 2 || !alone()
      ? tileRow(st.letters, [st.words.join('')], '', () => answerQuest(st.code))
      : [para('Find all 3 signs first.', 'clue')]),
    hear(SAY.secret(st, i)),
  ],
  code: st => {
    const title = para('What is the code?');
    return [
      title,
      ...(found.size ? notebook(st) : [para('Read the 3 signs to find out.', 'clue')]),
      dials(),
      button('Open!', () => {
        if (Number(dial.join('')) === st.code) return answerQuest(st.code);
        beep(220);
        const good = [...String(st.code)].filter((n, k) => Number(n) === dial[k]).length;
        title.textContent = `Click… still locked. ${good} of 3 numbers ${good === 1 ? 'is' : 'are'} right!`;
      }),
    ];
  },
  mystery: (st, i) => {
    const { name } = st.suspects[i - 3];
    return [
      para(`I am ${name}.`),
      ...notebook(st),
      button(`${name} hid it!`, () => {
        if (found.size < 2 && alone()) return toast('Find more clues first!');
        answerQuest(i - 3);
      }),
    ];
  },
};
function dials() {
  const row = document.createElement('div');
  row.append(
    ...dial.map((n, k) => {
      const col = document.createElement('span'),
        num = document.createElement('b'),
        turn = d => {
          dial[k] = (dial[k] + d + 10) % 10;
          num.textContent = dial[k];
          beep(392);
        };
      col.className = 'dial';
      num.textContent = n;
      col.append(
        button('▲', () => turn(1), 'Up'),
        num,
        button('▼', () => turn(-1), 'Down'),
      );
      return col;
    }),
  );
  return row;
}
// In a secret room with friends, each clue is for one player only, who reads it out loud.
const shared = () => inRoom() && !alone();
// The friend who has to read this sign, or null when I can.
function signFor(st, i) {
  if (!shared() || !SIGNED.includes(st.type)) return null;
  const mine = isHost ? 'host' : peer?.id,
    all = [mine, ...Object.keys(players)].sort(),
    id = all[(i + world.stage * 3) % all.length];
  return id === mine ? null : players[id];
}
// What the voice says at each place of a puzzle.
const withGap = text => text.split(': ').pop().replace('___', 'something');
const SAY = {
  order: (st, i) => st.texts[i],
  trail: (st, i) => `${st.words[i]}. ${sayLine(st.texts[world.done.length])}`,
  sort: (st, i) => `${st.words[i]}. ${st.ask}.`,
  lock: (st, i) => withGap(st.texts[i]),
  secret: (st, i) => (i < 3 ? keySounds(st.texts[i]) : withGap(st.ask)),
  code: (st, i) => (i < 3 ? st.texts[i] : 'What is the code?'),
  mystery: (st, i) => (i < 3 ? st.texts[i] : `I am ${st.suspects[i - 3].name}. Did I hide it?`),
};
// The locks ask about the notebook of whoever started the game.
const whoseBook = () => (isHost ? 'your' : `${players.host?.name || 'your friend'}'s`);
// Puts the note away, so it never blocks the map. Step off and back on to see it again.
let noteShut = false; // put away with "Later"
function shutNote() {
  noteShut = true;
  $('note').hidden = true;
  $('over').classList.remove('tall');
  clearTimeout(noteTimer);
}
const later = () => button('Later', shutNote);
// Back from home or the sea map: the same note as before, with its tiles still resting.
function showNote() {
  if (!noteKey || noteShut) return;
  $('note').hidden = false;
  fitNote();
}

const oops = b => {
  beep(220);
  b.classList.remove('oops');
  void b.offsetWidth;
  b.classList.add('oops');
};
// After a wrong tap the tiles mix and rest, a little longer each time, so reading is faster than guessing.
function tooSoon(row, b) {
  oops(b);
  const open = [...row.children].filter(x => !x.disabled);
  row.append(...shuffle([...row.children]));
  for (const x of open) x.disabled = true;
  row.dataset.wrong = Number(row.dataset.wrong || 0) + 1;
  setTimeout(() => open.forEach(x => (x.disabled = !!x.dataset.no)), GUESS_REST * Math.min(row.dataset.wrong, 4));
}
// Tiles to tap in the right order, and the line they make.
function tileRow(tiles, answer, joiner, done) {
  const line = document.createElement('div'),
    row = document.createElement('div');
  line.className = 'line';
  let got = 0;
  row.append(
    ...tiles.map(c => {
      const b = button(c, () => {
        if (c !== answer[got]) return tooSoon(row, b);
        b.disabled = true;
        beep(440 + ++got * 50);
        line.textContent = answer.slice(0, got).join(joiner);
        if (got === answer.length) done();
      });
      return b;
    }),
  );
  return [line, row];
}
// Your character's own puzzle. It's made here, at your level, so nobody else sees how hard yours is.
let job = null;
function drawJob(spot, ease = 0) {
  job = listening() ? soundJob(levels.sounds, ease) : makeJob(PARTS.kind[me.look.kind], puzzleLevel(), ease);
  if (job.say) speak(job.say);
  const box = $('note'),
    row = document.createElement('div'),
    done = () => {
      beep(523, 659, 784);
      answerQuest(spot);
    };
  const easier = button('🙂 Easier, please', () => {
    clearTimeout(noteTimer);
    beep(392, 440);
    drawJob(spot, ease + 1);
    box.append(later());
    $('over').classList.remove('tall');
    fitNote();
  });
  easier.className = 'easier';
  easier.hidden = ease > 5;
  if (job.mode === 'choose') {
    if (job.long) row.className = 'long';
    row.append(
      ...job.opts.map(o => {
        const b = button(o, () => {
          if (o === job.answer) return done();
          tooSoon(row, b);
          b.dataset.no = 1; // this one stays off
        });
        return b;
      }),
    );
    box.replaceChildren(
      para(job.title),
      ...(job.text ? [para(job.text, 'clue')] : []),
      row,
      hear(job.say || job.text || job.opts.join(' ')),
      easier,
    );
  } else {
    box.replaceChildren(
      para(job.title),
      ...(job.text ? [para(job.text, 'clue')] : []),
      ...tileRow(job.tiles, job.answer, job.joiner, done),
      hear(job.text && job.joiner ? job.text : job.answer.join(job.joiner)),
      easier,
    );
  }
}
