// What one player does: answer questions, use tools, find treasure and walk.

// ---------- questions ----------
let shownAt = 0, // when this question was there to read: shown, or the last step walked since
  firstTry = 0, // tenths of a second until the first answer
  firstPlace = 0, // which button that was, from 1
  firstWrong = '', // what was picked by mistake first
  tapped = '', // every button that was tapped, in order
  voiced = 0; // how many times the voice was asked for
const tried = () => (firstTry = firstTry || Math.max(1, Math.round((performance.now() - shownAt) / 100)));
document.addEventListener('visibilitychange', () => (shownAt = performance.now())); // time away is not reading time
// Tapping anything, fast, must not beat trying. A quick wrong tap makes the next answers sleep until there was time to listen or read,
// longer each time. A slow miss was a real try, so it clears this, and right answers wear it off. Careful children never meet it.
const QUICK = 20; // tenths of a second
let rush = 0, // 0 to 3
  paused = false;
function pauseAnswers(ms, listen) {
  const now = q,
    from = Date.now(),
    open = [...$('opts').querySelectorAll('button')].filter(x => !x.disabled);
  if (!open.length) return;
  for (const x of open) x.disabled = true;
  paused = true;
  const wake = () => {
    if (q !== now || now.done) return;
    const gone = Date.now() - from;
    if (gone < ms || (listen && talking && gone < 9000)) return setTimeout(wake, 100);
    paused = false;
    for (const x of open) x.disabled = !!x.wrong;
    if (!misses) {
      shownAt = performance.now();
      $('say').textContent = tapHint();
    }
  };
  setTimeout(wake, 100);
}
function slowDown() {
  if (!rush || misses || q.mystery || q.vote || q.input) return;
  $('say').textContent = q.talk ? '👂 Listen first…' : '👀 Read it first…';
  pauseAnswers(1000 + 1000 * rush, true);
}
function ask() {
  const sub = subject;
  endTalk();
  if (guestDue && guest) {
    // you walked up to somebody, so they come first
    q = visitQuestion(guest.n, letterBand());
    guestDue = false;
  } else if (
    solved() &&
    world.max &&
    !world.shield &&
    !inRoom() &&
    talkDue(turns, world.hp, world.max, Object.keys(players).length + 1, q?.chat)
  )
    q = talkQuestion(world.island, turns, letterBand(), bossName());
  else if (taleDue) {
    // a page of the story comes after each monster
    const n = nextPage(notes, wins);
    if (!n) tale = tale || nextTale(puzzleLevel()); // the Big Book has to wait for the next round, so another story
    q = n ? bookQuestion(n, letterBand()) : taleQuestion(tale);
    taleDue = false;
  } else if (mysteryDue()) q = mysteryQuestion(levels.read, stats.asked);
  else {
    // Now and then a question from an earlier level, so old learning stays fresh. It never moves the level up or down.
    const more = q?.next && q.subject === sub && q.back, // the second half of a story
      back = more || (!q?.next && levels[sub] > 1 && Math.random() < 0.15),
      level = more ? q.level : back ? 1 + Math.floor(Math.random() * (levels[sub] - 1)) : levels[sub];
    const last = q,
      make = () => makeQuestion(sub, level, last, review, dueNow(), bossAwake(), own, back ? undefined : rung);
    let made = make();
    // What goes no better than luck in this step comes up less often, so there is more of what can be learned now.
    if (
      sub === 'read' &&
      !back &&
      !made.comeback &&
      Math.random() < 0.6 &&
      guessedKinds(stats.log, stepOf(sub, level)).includes(kindOf(made))
    )
      made = make();
    q = { ...made, back };
  }
  // Science and world questions use words that a new reader has not met yet, so the voice is there from the start.
  if (['science', 'world'].includes(q.subject) && levels.read < 5) q = { ...q, free: true, open: true };
  if (q.tale && listening()) q = heardStory(q);
  clean = true;
  listened = helped = begun = false;
  misses = 0;
  paused = false;
  shownAt = performance.now();
  firstTry = firstPlace = 0;
  firstWrong = tapped = '';
  voiced = 0;
  gold = !q.mystery && Math.random() < (hasPower('gold') ? 0.24 : 0.12) + 0.08 * charm('clover') + (world.way === 'sun' ? 0.2 : 0);
  $('card').classList.toggle('gold', gold);
  $('ask').textContent = (gold ? '✨ Gold question! ' : q.comeback ? '💪 You can get this one now! ' : '') + q.ask;
  canTap() ? layWords(q.prompt) : ($('prompt').textContent = q.prompt);
  if (q.letters) layLetters(q);
  if (!canTap()) askedFor = [];
  $('prompt').className = { big: 'big', sentence: 'sentence', long: 'word', story: 'story' }[q.style] || '';
  if (q.tale && q.talk && !q.chat) {
    // the words are there to look at, but they do not push the answers off the screen
    const words = document.createElement('details');
    words.append(
      Object.assign(document.createElement('summary'), { textContent: '📖 See the words' }),
      ...(q.told ? [para(q.told)] : []),
      para(q.prompt),
    );
    $('prompt').replaceChildren(words);
  }
  if (q.told && !q.talk) $('prompt').prepend(Object.assign(para(`🔊 ${q.told}`), { className: 'told' }));
  if (q.question) $('prompt').append(Object.assign(document.createElement('b'), { textContent: q.question }));
  if (!q.prompt.includes(' ') && q.prompt.length > 9) $('prompt').className = 'tiny'; // long words stay on one line
  $('opts').className = q.tiles ? 'tiles' : ['pics', 'long', 'story'].includes(q.style) ? q.style : '';
  $('say').textContent = tapHint();
  if (q.opts)
    $('opts').replaceChildren(
      ...q.opts.map(o => {
        const b = button(o.label || o.word, () => choose(o, b), q.names && o.word);
        return b;
      }),
    );
  if (q.tiles) {
    q.got = 0;
    const slots = document.createElement('div');
    slots.id = 'slots';
    slots.append(...[...q.answer].map(() => document.createElement('span')));
    $('prompt').append(slots);
    $('opts').replaceChildren(
      ...q.tiles.map(c => {
        const b = button(c, () => tile(c, b));
        return b;
      }),
    );
  }
  if (q.input) {
    const form = document.createElement('form'),
      box = document.createElement('input'),
      go = button('OK');
    Object.assign(box, { id: 'typed', autocomplete: 'off', spellcheck: false });
    box.setAttribute('autocorrect', 'off');
    box.setAttribute('autocapitalize', 'none');
    box.setAttribute('aria-label', 'Type the word');
    form.append(box, go);
    form.onsubmit = e => {
      e.preventDefault();
      typed(box);
    };
    $('opts').replaceChildren(form);
    if (matchMedia('(pointer: fine)').matches) box.focus();
  }
  offerAloud();
  if (q.flash) flash();
  $('means').hidden = !q.means || q.style === 'sentence'; // in a sentence it would give the answer away, so it shows afterwards
  showLevel();
  drawTools();
  lockVoice();
  if (!speaking()) sayFirst();
  slowDown();
}
// What the voice says by itself: a spoken question, or Pip's part of the story.
let cues = 0; // times a child was told to say the sounds
function sayFirst() {
  const first = q.talk ? q.say : q.letters ? cues++ < 3 && q.cue : q.told;
  if (first) speak(first, true);
}
// The question comes back after somebody has spoken: say it or flash it now, and start its clock.
function backToAsking() {
  if (!q || q.done) return;
  shownAt = performance.now();
  lockVoice();
  if (q.flash) flash();
  sayFirst();
  slowDown();
  if (matchMedia('(pointer: fine)').matches) $('typed')?.focus();
}
// The voice must not do the reading. It shows up after a miss, unless 'Any time' is picked.
// A child who is stuck gets help to start, which costs nothing: trying is worth more than waiting.
// Right answers earn free listens: hear any question straight away, and keep the streak and the steps.
const STUCK = 15000,
  LISTEN_EVERY = 3,
  MAX_LISTENS = 9;
let stuckTimer,
  listened = false, // a free listen was used on this question
  helped = false, // the normal button was used before any miss
  offer = false, // the button would use a free listen now
  starter = '', // how the words begin, when the button helps to start
  begun = false, // that help was used, so now the button reads it all
  toListen = 0; // right answers since the last free listen
function lockVoice(stuck = false) {
  clearTimeout(stuckTimer);
  if (!q) return; // the game stopped
  const waits =
      !listened &&
      voice === 'try' &&
      clean &&
      !q.done &&
      q.subject !== 'math' &&
      !q.open &&
      !q.mystery &&
      !q.talk &&
      !q.input &&
      q.style !== 'long',
    start = waits && startOf(q),
    sounds = waits && soundsOnly(q); // a word to sound out: the button says its sounds, and the whole word only after a try
  offer = !sounds && listens > 0 && !listened && clean && !q.done && (waits || !q.free);
  starter = sounds ? start : stuck && !offer && !begun && start;
  const more = linesHere().length > 1;
  $('speak').textContent = offer
    ? `🔊 Free listen (${listens})`
    : sounds
      ? '👄 Say the sounds'
      : starter
        ? '👄 Help me start'
        : more
          ? `🔊 ${lineAt ? 'Next' : 'Hear a'} line`
          : begun && waits
            ? '🔊 Read it all'
            : '🔊 Hear it';
  $('speak').style.visibility =
    (q.mystery && !q.talk) || (waits && !offer && !sounds && !(stuck && (starter || begun || !start))) ? 'hidden' : ''; // keeps its space, so nothing jumps
  if (waits && !stuck) stuckTimer = setTimeout(() => lockVoice(true), STUCK);
}
// Reading a story page out loud to a grown-up. The game can't hear it, so the grown-up says so, once for each page.
// A sum to type keeps it with the grown-up: there is nothing to guess from, and two misses put it away until the next page.
const ALOUD_GEMS = 5,
  ALOUD_WAIT = 45000;
function offerAloud() {
  const b = $('aloud'),
    gate = $('gate');
  gate.hidden = true;
  b.hidden = !q.tale || q.chat || q.talk || q.level > 8; // for the children's stories
  b.textContent = '📣 Read it to a grown-up';
  b.onclick = () => {
    const x = roll(13, 19),
      y = roll(6, 9);
    let tries = 2;
    b.textContent = `📣 Read it all out loud! +${ALOUD_GEMS} 💎`;
    b.onclick = null;
    gate.querySelector('label').textContent = `Grown-up: did they read it? Then what is ${x} × ${y}?`;
    $('sum').value = '';
    gate.hidden = false;
    gate.onsubmit = e => {
      e.preventDefault();
      if (!$('sum').value.trim()) return;
      if (Number($('sum').value) !== x * y) {
        $('sum').value = '';
        if (--tries) return toast('🤔 Not that. Ask your grown-up!');
        b.hidden = gate.hidden = true;
        return toast('📣 Read the next page to a grown-up!');
      }
      b.hidden = gate.hidden = true;
      addGems(ALOUD_GEMS);
      save();
      beep(784, 988, 1175);
      toast(`📣 Great reading! +${ALOUD_GEMS} 💎`);
    };
  };
}
function showWord() {
  $('prompt').textContent = q.answer;
  $('prompt').className = q.answer.length > 9 ? 'tiny' : '';
}
function flash() {
  const now = q;
  showWord();
  setTimeout(() => {
    if (q === now && !now.done) $('prompt').textContent = '• • •';
  }, 1500);
}
$('subject').onclick = () => showScore('me'); // the card has the other subjects
function showLevel() {
  $('subject').textContent = `${SUBJECTS[subject].icon} Change subject`;
  const L = SUBJECTS[q.subject].levels,
    n = levels[q.subject];
  $('lvlname').textContent = q.subject === 'read' ? partName(n, rung) : `Level ${n}: ${L[n - 1].name}`;
  // The last answers here. Enough green ones move you up.
  const goal = goalNow(q.subject),
    more = q.subject === 'read' && inPart(),
    last = (hist[q.subject] || []).slice(-goal.of);
  $('climb').replaceChildren(
    ...[...Array(goal.of).keys()].map(i =>
      Object.assign(document.createElement('i'), { className: last[i] ? 'yes' : i in last ? 'try' : '' }),
    ),
  );
  $('climb').setAttribute('aria-label', `${rightNow(q.subject)} right first time. ${goal.right} of ${goal.of} moves you up.`);
  $('climbsay').textContent = n < L.length ? `⬆️ ${Math.min(goal.right, rightNow(q.subject))} of ${goal.right} green to go up` : '';
  if (q.subject === 'read' && !more && last.length >= 5 && rightNow('read') >= Math.min(goal.right, 5) && !readAlone())
    $('climbsay').textContent = `📖 Read ${ALONE_GOAL} sentences by yourself to go up`;
  $('easier').disabled = n === 1 && !(q.subject === 'read' && rung);
  $('harder').disabled = n === L.length && !more;
  $('harder').textContent = !more && n < L.length && n >= unlocked[q.subject] ? '🔒' : '+';
}
// What it takes to move up from here, and how many are right so far.
const rightNow = (sub, goal = goalNow(sub)) =>
  sub === 'read' && inPart() ? greens(hist.read || [], goal.of) : (hist[sub] || []).slice(-goal.of).filter(Boolean).length;
const goalNow = sub => (sub === 'read' && inPart() ? PART_GOAL : goalFor(unlocked[sub] > levels[sub]));
function setRung(n) {
  rung = n;
  hist.read = [];
  me = { ...me, lvl: questLevel() };
  save();
}
function setLevel(sub, n) {
  const up = n > levels[sub];
  levels[sub] = n;
  if (sub === 'read') rung = up ? firstPart() : lastPart(n);
  me = { ...me, lvl: questLevel() };
  hist[sub] = [];
  review = review.filter(r => r.subject !== sub);
  save();
}
$('easier').onclick = () => {
  if (!q.done) {
    logRow('easier', q.subject, levels[q.subject]);
    if (q.subject === 'read' && rung) {
      setRung(rung - 1);
      return ask();
    }
    const was = atOwnLevel(q.subject);
    setLevel(q.subject, levels[q.subject] - 1);
    if (was && streak) toast(`🔥 Your streak waits at ${streak}. It grows at Level ${marks[q.subject]}.`);
    ask();
  }
};
$('harder').onclick = () => {
  if (q.subject === 'read' && inPart()) {
    if (q.done) return;
    logRow('harder', 'read', levels.read);
    setRung(rung + 1);
    return ask();
  }
  if (levels[q.subject] >= unlocked[q.subject]) return toast(`🔒 Get 8 green boxes to open Level ${unlocked[q.subject] + 1}!`);
  if (!q.done) {
    logRow('harder', q.subject, levels[q.subject]);
    climbTo(q.subject, levels[q.subject] + 1);
    setLevel(q.subject, levels[q.subject] + 1);
    ask();
  }
};
$('speak').onclick = () => {
  if (!q || showTaps()) return;
  if (!q.done) voiced++;
  if (starter) {
    const { show, say } = starter;
    $('say').textContent = `👄 ${show}`;
    begun = true;
    if (linesHere()[0] === say) lineAt = 1;
    lockVoice(true); // next time it reads everything
    return speak(say);
  }
  if (offer) {
    listens--;
    listened = true;
    save();
    lockVoice();
  } else if (!q.free && !listened && clean) {
    helped = true; // asking for help is fine: the streak stays, it just earns fewer steps
    clean = false;
  }
  if (q.flash) flash();
  if (linesHere().length < 2) return speak(q.say);
  sayLineNext();
  lockVoice(true);
};
$('means').onclick = () => {
  if (q.done) return;
  $('say').textContent = `❓ ${q.means}`;
  speak(q.means);
  $('typed')?.focus();
};
function miss(text, e) {
  tried();
  if (clean) rush = firstTry < QUICK || ((q.talk || q.told) && talking) ? Math.min(3, rush + 1) : 0;
  clean = false;
  misses++;
  lockVoice();
  beep(220);
  $('say').textContent = text;
  if (q.subject === 'math') $('say').append(numberLine(q.key) || ''); // show how it works, then try again
  if (e) {
    e.classList.remove('oops');
    void e.offsetWidth;
    e.classList.add('oops');
  }
}
function choose(o, b) {
  if (q.done) return;
  if (q.mystery) return solveMystery(o, b);
  if (q.vote) {
    q.answer = q.after = o.word; // what you think is never wrong
    notes = [...notes.filter(n => !VOTES.includes(n)), VOTES[q.vote.indexOf(o.word)]];
  }
  tapped += [...$('opts').children].indexOf(b) + 1;
  firstPlace ||= Number(tapped[0]);
  if (o.word === q.answer) {
    b.classList.add('right');
    return correct();
  }
  b.disabled = b.wrong = true;
  firstWrong ||= o.word;
  if (q.subject === 'read' && !o.label && !q.story) recordMix(q.answer, o.word);
  miss(q.lead ? 'Good try! Listen again.' : 'Good try! Read it again.');
  pauseAnswers(1200 + 1000 * rush, rush); // a short pause, so tapping fast doesn't beat reading
  // A word on the page that was not read: show and say its sounds, so the next try is reading and not another guess.
  const parts = q.subject === 'read' && q.level <= 2 && q.prompt === q.answer ? soundsIn(q.answer) : [];
  if (parts.length) $('say').textContent = `👄 ${parts.join(' · ')}`;
  speak(
    parts.length
      ? `Good try. ${saySounds(parts)}`
      : q.lead
        ? `${q.names ? `That is ${o.word}` : 'Good try'}. ${q.lead}`
        : o.label || q.story || q.subject !== 'read' || o.word.length === 1 || q.ask.includes('made up')
          ? 'Good try.'
          : `That says ${o.word}`,
  );
}
function tile(c, b) {
  if (q.done) return;
  if (c !== q.answer[q.got]) {
    firstWrong ||= q.answer.slice(0, q.got) + c; // how far it went, and the wrong letter
    miss('Not that one yet. Listen for the next sound.', b);
    return pauseAnswers(600 + 800 * rush, rush);
  }
  $('slots').children[q.got++].textContent = c;
  b.disabled = true;
  beep(440 + q.got * 60);
  if (q.got === q.answer.length) correct();
}
function typed(box) {
  if (q.done || !box.value.trim()) return;
  if (box.value.trim().toLowerCase() === q.answer.toLowerCase()) {
    box.disabled = true;
    showWord();
    return correct();
  }
  miss('So close! Look at it, then try again.', box);
  box.select();
  flash();
}
function pop(e) {
  e.classList.remove('pop');
  void e.offsetWidth;
  e.classList.add('pop');
}
// The first words are still too hard: nothing is lost, and the sounds come first. First words leads back to reading by itself.
function backToBlending() {
  logMove('down', 'read', 'Sounds');
  hist.read = [];
  hist.sounds = [];
  levels.sounds = marks.sounds = BLEND;
  unlocked.sounds = Math.max(BLEND, unlocked.sounds);
  chooseAdventure('sounds');
  subject = 'sounds';
  me = { ...me, lvl: questLevel() };
  toast("👂 Let's push some sounds together first!");
  speak('Push the sounds together!');
  sync();
}
// Words alone do not open the next level: some whole sentences have to go well too, with no voice reading them.
const readAlone = () => !sentencesDue(levels.read, rung, 0);
// Why the level changed, for the learning curve. Before the change, so the row is in the old step.
const logMove = (way, sub, to) =>
  logRow(way, sub, levels[sub], 0, 0, '', `to ${to}, ${(hist[sub] || []).filter(Boolean).length} of ${(hist[sub] || []).length} right`);
// Up, down or on to the next subject, after the last few answers. at: where to throw confetti.
function moveLevel(sub, at) {
  const L = SUBJECTS[sub].levels,
    by = sub === 'read' && inPart() ? partMove(hist.read) : 0;
  if (by > 0) {
    logMove('up', sub, `part ${rung + 2}`);
    setRung(rung + 1);
    toast(`👣 Next part! ${partName(levels.read, rung)}`);
    if (at) burst(at.x, at.y - 10, 30, PARTY);
    return beep(523, 659, 784);
  }
  if (by < 0 && levels.read === 1 && !rung) return backToBlending();
  const next =
    sub === 'read' && inPart()
      ? Math.max(1, levels.read + by)
      : nextLevel(levels[sub], hist[sub], L.length, !slipped[sub], unlocked[sub] > levels[sub]);
  if (sub === 'read' && rung && (by < 0 || next < levels.read)) {
    logMove('down', sub, `part ${rung}`);
    setRung(rung - 1);
    return toast(`💪 Let's practice a bit more. ${partName(levels.read, rung)}`);
  }
  if (next > levels[sub] && sub === 'read' && !readAlone()) return; // the next questions are sentences
  if (next > levels[sub]) {
    if (next > unlocked[sub]) addGems(10); // only the first time, so going down and up again earns nothing
    unlocked[sub] = Math.max(unlocked[sub], next);
    toast(`${slipped[sub] ? '🎉' : '🚀'} Level up! Level ${next}: ${L[next - 1].name}`);
    beep(523, 659, 784, 1047, 1319);
  } else if (next < levels[sub]) toast(`💪 Let's practice Level ${next} a bit more. You can tap + to go back up.`);
  else if (sub === 'sounds' && next === L.length && hist[sub].length >= 10 && hist[sub].slice(-10).filter(Boolean).length >= 8) {
    // straight on to reading, in the same game
    hist[sub] = [];
    chooseAdventure('read');
    subject = 'read';
    me = { ...me, lvl: questLevel() };
    toast('🎓 You know your sounds! Now you are ready to READ!');
    speak('You know your sounds! Now you are ready to read!');
    if (at) burst(at.x, at.y - 10, 80, PARTY, 120);
    beep(523, 659, 784, 1047, 1319);
    sync();
  }
  if (next !== levels[sub]) logMove(next > levels[sub] ? 'up' : 'down', sub, `level ${next}`);
  if (next > levels[sub]) climbTo(sub, next);
  if (next < levels[sub]) marks[sub] = next;
  if (next !== levels[sub]) setLevel(sub, next);
  else checkTitles(sub);
}
function correct() {
  const done = q,
    sub = q.subject;
  q.done = true;
  tried();
  if (clean) rush = Math.max(0, rush - 1);
  if (!q.vote)
    logRow(
      kindOf(q),
      sub,
      q.level || levels[sub],
      firstTry,
      misses,
      (listened ? 'l' : '') +
        (helped ? 'h' : '') +
        (begun ? 's' : '') +
        (q.back ? 'b' : '') +
        (q.comeback ? 'c' : '') +
        (q.same ? 'r' : '') +
        (q.teach ? 't' : '') +
        (askedFor.length ? 'w' : ''),
      q.own
        ? ''
        : misses
          ? [q.drill || q.key, q.answer, firstWrong].map(x => String(x).slice(0, 40)).join(' > ')
          : String(q.drill || q.key).slice(0, 60),
      q.opts?.length || (q.tiles || q.input ? 9 : 0), // spelling can hardly be guessed
      firstPlace,
      misses ? tapped : '',
      Math.min(9, voiced),
      askedFor.join(' '),
    );
  for (const x of $('opts').querySelectorAll('button')) x.disabled = true;
  lockVoice();
  // A question that was read aloud is not a sign of reading, so it doesn't move the level up or down.
  const heard = listened || helped || mostlyHeard();
  const counts = !q.teach && !q.own && !q.tale && !q.back && !heard && q.level === levels[sub]; // says something about this level
  if (counts) hist[sub] = [...(hist[sub] || []), clean && begun && sub === 'read' ? SAID : clean]; // a grown-up's words can be any difficulty, so they never move the level
  record(sub, q.own || q.tale || heard ? 0 : q.level, clean);
  const grew = countStreak(sub, clean, misses);
  review = review.filter(r => r.key !== q.key);
  if ((sub === 'read' || q.fact) && !q.story && !q.teach) {
    const [list, learned] = practice(tricky, q, misses, clean && !listened, today());
    tricky = list;
    if (learned) toast(`💪 You learned it! No more practice for "${q.key}"`);
  }
  // A missed word comes again in a while. A missed first sentence waits for another day, and its word comes first.
  if (!clean && !q.story && !(sub === 'read' && q.level <= 3 && q.style === 'sentence')) {
    const { done: _, got, comeback, ...keep } = q;
    review = [...review, { ...keep, same: true }].slice(-6);
  }
  const leftover = misses && q.opts?.length === 2; // only one button was left
  const run = grew ? streak : 0,
    roll = hasPower('fire') && run === 2 ? 3 : run, // the fire power gets there one sooner
    bonus = clean ? (hasPower('boots') ? 2 : 0) + charm('shoes') : hasPower('heart') ? 3 : 0;
  const won = leftover ? 1 : (stepsFor(clean, roll, misses) + (q.hard && misses < 2 ? 3 : 0) + bonus) * (gold ? 2 : 1);
  steps += won;
  if (!leftover) gave++; // a stone for the family castle
  const base = Math.min(streak, 10) * 30; // the tune climbs with the streak
  beep(523 + base, 659 + base, 784 + base);
  $('say').textContent = `${clean && roll >= 3 ? '🔥 On a roll! ' : 'Yes! '}+${won} ${won === 1 ? 'step' : 'steps'}`;
  if (bossAwake() && world.shield) $('say').textContent += `. ${moodTip()}`;
  if (clean && !listened) addGems(hasPower('star') ? 2 : 1);
  if (q.page) turnBookPage(q.page);
  else if (q.chat) turns++;
  else if (q.visit) readVisit(q.visit - 1);
  else if (q.tale) {
    const [next, end] = turnPage(tale, puzzleLevel());
    tale = next;
    addGems((end ? 10 : 3) + 5 * charm('page'));
    $('say').textContent += end ? ' 📖 The end! +10 💎' : ' 📖 +3 💎 Read on after the next monster!';
  }
  if (clean && !listened && listens < MAX_LISTENS && ++toListen >= LISTEN_EVERY) {
    toListen = 0;
    listens++;
    $('say').textContent += ' 🔊 You earned a free listen!';
  }
  if (q.heart) {
    // show the word, with the part to learn by heart picked out
    $('prompt').replaceChildren(q.heart[0], Object.assign(document.createElement('mark'), { textContent: q.heart[1] }), q.heart[2]);
    $('prompt').className = '';
  }
  if (q.reply) {
    $('ask').textContent = '💬 You say:';
    $('prompt').textContent = q.reply;
  }
  if (q.means) $('say').textContent += `. ❓ ${q.answer}: ${q.means}`;
  speak(q.after);
  const at = actors.me;
  if (at) burst(at.x, at.y - 10, 10 + Math.min(streak, 10) * 3, streak >= 8 ? PARTY : ['#ffe14d', '#fff', '#ffa53d']);
  me = { ...me, streak, right: me.right + 1, firsts: me.firsts + clean, loot: owned.length };
  if (clean && !listened) layEgg();
  if (grew && streak % toolEvery() === 0) {
    addGems(3 * charm('purse'));
    const t = pick([...TOOLS.keys()].filter(i => !endless(i)));
    tools[t] = Math.min(9, tools[t] + 1);
    toast(`🔥 ${streak} in a row! You got ${t ? 'a' : 'an'} ${TOOLS[t].name}! ${TOOLS[t].does}`);
    beep(659, 880, 1047, 1319);
  }
  if (grew) streakPrize(sub);
  if (bossAwake())
    giveTickles(tickles(clean, roll) + (q.hard && !q.chat ? 1 : 0) + (clean ? Number(hasPower('tickle')) + charm('giggle') : 0));
  else sync();
  if (!clean && counts && !slipped[sub]) {
    slipped[sub] = true;
    if (sub === 'read' && rung) {
      setRung(0);
      toast(`👣 Now one part at a time! ${partName(levels.read, 0)}`);
    }
  }
  moveLevel(sub, at);
  save();
  hud();
  showLevel();
  drawTools();
  pop($('steps'));
  if (streak) pop($('fire'));
  const reading = !$('aloud').hidden; // still waiting for the grown-up to say it was read
  if (reading) $('opts').append(button('Next ▶', () => q === done && ask()));
  let waits = 0;
  const next = () => {
    if (!world || q !== done) return;
    if (talking && waits++ < 25) return setTimeout(next, 250); // let the voice finish
    ask();
  };
  setTimeout(
    next,
    reading
      ? ALOUD_WAIT
      : q.means || q.reply
        ? 3500
        : q.lead || q.heart || q.tale || (q.style === 'sentence' && q.ask !== 'Read the riddle. What is it?')
          ? 2400
          : 1200,
  );
}
function giveTickles(n) {
  me = { ...me, tickles: me.tickles + n };
  if (!world.shield) zap('me'); // stars bounce off a bubble, so don't pretend they land
  if (isHost) tickle(n);
  sync();
}

// ---------- tools ----------
const TOOL_EVERY = 4; // answers in a row that earn a tool
const TOOLS = [
  {
    icon: '🪓',
    name: 'axe',
    does: 'It chops trees and rocks.',
    can: () => near4(me.cell).some(c => map.blocked.get(c) < WATER),
    why: 'Stand next to a tree or rock first.',
  },
  {
    icon: '🧲',
    name: 'magnet',
    does: 'It pulls the treasure and all the gems to you!',
    can: () => loose().length > 0,
    why: 'You have it all. Save it for the next island!',
  },
  {
    icon: '🪶',
    name: 'feather',
    does: 'It gives 6 giggles!',
    can: () => bossAwake() && !world.shield,
    why: 'Save it for an awake monster with no bubble!',
  },
  {
    icon: '💡',
    name: 'light',
    does: 'It gives you a hint.',
    can: () =>
      q &&
      !q.done &&
      !paused &&
      !q.mystery &&
      !q.vote &&
      (!q.opts || [...$('opts').children].some((b, i) => !b.disabled && q.opts[i].word !== q.answer)),
    why: 'Wait for the next question.',
  },
];
const near4 = c => [c % W > 0 && c - 1, c % W < W - 1 && c + 1, c >= W && c - W, c < W * (H - 1) && c + W].filter(n => n !== false);
const loose = () => [...map.items.keys()].filter(i => !world.taken.includes(i)); // gems and the chest
function drawTools() {
  $('tools').replaceChildren(
    ...TOOLS.map((t, i) => {
      const b = button('', () => useTool(i), `Use ${t.name}, you have ${endless(i) ? 'plenty' : tools[i]}`),
        e = document.createElement('b');
      e.textContent = t.icon;
      const n = document.createElement('span');
      n.textContent = ` ${t.name}`;
      b.append(e, n, ` ${endless(i) ? '∞' : tools[i]}`);
      b.disabled = !tools[i] && !endless(i);
      b.hidden = listening() && (b.disabled || !t.can()); // for a child who is not reading yet, only what can be used now
      return b;
    }),
  );
}
// Everyone sees the emote, and whatever is in my hand moves with it.
function emote(i, hand = me.look.hand) {
  me = { ...me, look: { ...me.look, hand }, emote: i, emotes: me.emotes + 1 };
  drawHand();
  sync();
}
function drawHand() {
  $('hand').textContent = HAND_ICONS[me.look.hand];
  $('hand').setAttribute('aria-label', `Holding: ${PARTS.hand[me.look.hand]}. Tap to change.`);
}
// The prize for befriending every monster: an axe that never runs out.
const ROUND_GEMS = 50;
const GOLD_AXE = PARTS.hand.indexOf('golden axe');
const hasGoldAxe = () => owned.includes('hand:' + GOLD_AXE);
// The last monster of a round is a friend: the first time is beating the game.
function winRound() {
  const first = !hasGoldAxe(),
    next = twistOf(world.island + 1);
  if (first) owned.push('hand:' + GOLD_AXE);
  wins++;
  addGems(ROUND_GEMS);
  toast(
    first
      ? `🏆 Everyone is home! You win the GOLDEN AXE and ${ROUND_GEMS} 💎! Now pick a power!`
      : `🏆 You beat round ${roundOf(world.island)}! You win a trophy and ${ROUND_GEMS} 💎! ${powerOffer().length ? 'Now pick a power!' : `Next is the ${next.icon} ${next.name}!`}`,
  );
  for (const [c, n] of [
    [me.cell, 90],
    [map.portal, 90],
  ])
    burst(X(c), Y(c) - 12, n, PARTY, 130);
  drawTools();
  drawPowers();
  if (first) setTimeout(() => world && emote(EMOTES.length - 1, GOLD_AXE)); // after this update has finished
  save();
}
const endless = i => i === 0 && hasGoldAxe();
function useTool(i) {
  if (!tools[i] && !endless(i)) return;
  if (!TOOLS[i].can()) return toast(`${TOOLS[i].icon} ${TOOLS[i].does} ${TOOLS[i].why}`);
  if (!endless(i)) tools[i]--;
  emote(EMOTES.length - 1, endless(i) ? GOLD_AXE : PARTS.hand.indexOf(TOOLS[i].name)); // hold it up and swing it
  beep(330, 494, 659);
  if (i === 0 || i === 1) {
    // these change the shared island, so the host does it
    me = { ...me, act: i, acts: me.acts + 1 };
    if (isHost) act(me);
    sync();
  } else if (i === 2) giveTickles(6);
  else hint();
  drawTools();
}
function act(p) {
  if (p.seed !== world.seed) return;
  if (p.act === 2) return p.on === world.stage && tryAnswer(p.arg); // a late second tap must not answer the next puzzle
  if (p.act === 0) setWorld({ ...world, cut: [...new Set([...world.cut, ...near4(p.cell).filter(c => map.blocked.get(c) < WATER)])] });
  else setWorld({ ...world, taken: [...world.taken, ...loose()] });
}
function hint() {
  if (q.opts) {
    const i = q.opts.findIndex((o, n) => o.word !== q.answer && !$('opts').children[n].disabled);
    if (i >= 0) $('opts').children[i].disabled = $('opts').children[i].wrong = true;
  } else if (q.tiles) [...$('opts').children].find(b => !b.disabled && b.textContent === q.answer[q.got]).click();
  else if (q.flash) flash();
  else $('prompt').textContent = q.answer.slice(0, Math.ceil(q.answer.length / 2)) + '…';
}

// ---------- treasure ----------
function treasure(from) {
  // returns the news to show
  const all = [...PARTS.hat.keys()]
    .slice(FREE_HATS)
    .filter(i => i !== DETECTIVE) // that one is for the notebook
    .map(i => ['hat', i])
    .concat([...PARTS.pet.keys()].slice(1).map(i => ['pet', i]));
  const fresh = all.filter(([k, i]) => !owned.includes(`${k}:${i}`));
  if (!fresh.length) {
    steps += 10;
    return `${from} 10 extra steps!`;
  }
  const pets = fresh.filter(([k]) => k === 'pet');
  const [k, i] = pick(!me.look.pet && pets.length ? pets : fresh); // a pet comes first
  owned.push(`${k}:${i}`);
  me.look = { ...me.look, [k]: i };
  save();
  return `${from} You got a ${PARTS[k][i]}${k === 'hat' && !['crown', 'headphones'].includes(PARTS.hat[i]) ? ' hat' : ''}!`;
}

// ---------- moving ----------
const solid = () =>
  new Map([...map.blocked, ...map.doors.slice(world.stage).map(d => [d, WALL]), ...(portalOpen() ? [] : [[map.portal, 0]])]); // the monster sits on the rainbow
function step(cell) {
  if (steps < 1) {
    nudge();
    return false;
  }
  steps--;
  me.cell = cell;
  shownAt = performance.now();
  const i = map.items.findIndex(t => t.cell === cell);
  if (i >= 0 && !world.taken.includes(i)) {
    beep(784, 988);
  }
  sync();
  hud();
  drawNote();
  meetErrand();
  meetGuest();
  return true;
}
function nudge() {
  $('say').textContent = 'Answer to get more steps!';
  if (listening()) speak('Answer to get more steps!');
  $('steps').classList.remove('nudge');
  void $('steps').offsetWidth;
  $('steps').classList.add('nudge');
}
function walk(cells) {
  const mine = ++walking; // a newer walk, or a new island, stops this one
  const go = () => {
    if (mine !== walking || !cells.length || !step(cells.shift())) return;
    if (cells.length) setTimeout(go, 170);
    else {
      wrongLetter();
      if (listening()) drawTools(); // what can be used from here
    }
  };
  go();
}
// What to do about a monster that can't be tickled right now.
const moodTip = () =>
  ({
    bubble: `Pop ${bossName()}'s bubble!`,
    shy: `Find ${bossName()}! Look for a wiggle!`,
    sleepy: `🦖 ROAR to wake ${bossName()} up!`,
    tag: `Tag! Catch ${bossName()}!`,
  })[moodNow()];
// Tapping the monster says what to do about it, or wakes it from a nap.
function tapMonster() {
  if (world.shield && moodNow() === 'sleepy') emote(ROAR);
  else toast(monsterTip());
}
const monsterTip = () =>
  world.shield
    ? moodTip()
    : bossAwake()
      ? `💬 Talk to ${bossName()}! What is wrong?`
      : `💤 ${bossName()} is asleep. ${stage() ? 'Solve the puzzle' : 'Get all the gems'} to wake it up!`;
$('map').onclick = e => {
  const r = $('map').getBoundingClientRect(), // includes the 4px border
    px = ((e.clientX - r.left - 4) / (r.width - 8)) * VIEW_W + cam.x,
    py = ((e.clientY - r.top - 4) / (r.height - 8)) * VIEW_H + cam.y;
  if (visit) return tapHome(px, py);
  if (!map) return;
  if (atlas) return tapSea(px, py);
  const x = Math.floor(px / T) - 1,
    y = Math.floor(py / T) - 1;
  if (x < 0 || y < 0 || x >= W || y >= H) return;
  let to = y * W + x;
  const friend = friendAt((x + 1) * T, (y + 1) * T);
  if (friend) return showScore(friend);
  showScore(null);
  if (tapCloud(px, py)) return;
  tapFolk(px, py);
  if (apart(to, bossCell()) <= 1 && !portalOpen() && !inRoom()) tapMonster();
  if (solid().has(to)) {
    // tapped a tree or the monster: go beside it
    const reach = flood(solid(), me.cell);
    to = [to + W, to - W, x > 0 ? to - 1 : -1, x < W - 1 ? to + 1 : -1].find(c => reach.has(c)) ?? -1;
  }
  walk(path(solid(), me.cell, to));
};
let lastKey = 0;
addEventListener('keydown', e => {
  const d = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -W, ArrowDown: W }[e.key];
  if (d && nudgeItem(e.key)) return e.preventDefault();
  if (!d || !map || visit || /INPUT|SELECT/.test(e.target.tagName)) return;
  e.preventDefault();
  if (Date.now() - lastKey < 150) return; // key repeat walks at normal speed
  lastKey = Date.now();
  const p = path(solid(), me.cell, me.cell + d);
  if (p.length === 1) walk(p);
});
