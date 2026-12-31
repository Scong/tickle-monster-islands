// The monsters who live with you write letters, and each letter is a reason for the next trip:
// read what a friend wants, find it, build it, grow it or teach it, and bring it home.

const STORY = LETTERS[0].length; // letters in each story. After that a friend writes now and then.
const WISH_GEMS = 10;
const neighbors = () => [...Array(monstersOf(myHome())).keys()];
const nameOf = i => THEMES[i].boss;
const letterBand = () => (puzzleLevel() < 3 ? 0 : puzzleLevel() < 6 ? 1 : 2);
const DANCE = { jump: JUMP, nap: NAP, spin: SPIN, laugh: 8, cheer: 9, roar: 30, kiss: 31, wait: 32 };
// What friend i wants now: { kind, want, not, steps, text: [the letter, the thank-you] }
function wishOf(i) {
  const { n } = bonds[i],
    band = letterBand(),
    wish = LETTERS[i][n];
  if (wish) return { ...wish, text: wish.text[band], steps: wish.steps?.[band].split(' ').map(x => [DANCE[x], 0]) };
  if ((n + i) % 2) {
    const job = (session.jobs[i] = session.jobs[i] || newJob(puzzleLevel()));
    return { kind: 'show', steps: job.steps, text: [job.text, SMALL_WISHES.show[band]] };
  }
  const all = Object.keys(SMALL_THINGS),
    at = k => all[(n * 3 + i + k) % all.length];
  return {
    kind: 'find',
    want: SMALL_THINGS[at(0)],
    not: [SMALL_THINGS[at(1)], SMALL_THINGS[at(2)]],
    text: SMALL_WISHES.find[band].map(x => x.replace('*', at(0))),
  };
}
// rest: the next letter comes after the next trip, so there is always something to look forward to. new: a letter to read. open: it waits for something. ready: you have it.
function moodAt(i) {
  const b = bonds[i],
    wish = wishOf(i);
  if (b.n && b.trip >= trips) return 'rest';
  if (!b.read) return 'new';
  const done = {
    find: () => b.got,
    build: () => has(home, placeNo(wish.want)),
    grow: () => b.day && (today() > b.day || trips >= b.trip + 2), // overnight, or two trips for a long day of play
    show: () => !wrongStep(stepsOf(myHome(), 100 + i), wish.steps),
  }[wish.kind]();
  return done ? 'ready' : 'open';
}
const placeNo = name => HOME.findIndex(h => h[0] === name);
const hasMail = () => neighbors().some(i => ['new', 'ready'].includes(moodAt(i)));

// ---------- on a trip ----------
// The things to look for in this island's chest, as [friend, picture].
const seeking = () => neighbors().flatMap(i => (moodAt(i) === 'open' && wishOf(i).kind === 'find' ? [[i, wishOf(i).want]] : []));
// The chest is open. Returns the news.
function foundWishes() {
  const found = seeking();
  if (!found.length) return '';
  for (const [i] of found) bonds[i].got = true;
  save();
  return `You found ${found.map(([i, pic]) => `${pic} for ${nameOf(i)}`).join(' and ')}! 🏠 Bring it home! `;
}

// ---------- at home ----------
function answerWish(i, right) {
  session.friend = i; // stay with this friend, whoever else has news
  record('read', 0, right);
  if (!right) {
    session.stuck = i;
    beep(220);
    toast('🤔 Not that one. Read it again!');
  } else {
    bonds[i].read = true;
    beep(659, 880);
  }
  saveHome();
  drawShop();
}
function give(i) {
  session.friend = i;
  const wish = wishOf(i),
    b = bonds[i];
  session.thanks = { who: i, text: wish.text[1] };
  session.joy = { who: i, end: performance.now() + 6000 };
  session.jobs[i] = null;
  bonds[i] = { n: b.n + 1, read: false, got: false, day: 0, trip: trips };
  addGems(WISH_GEMS);
  if (bonds[i].n === STORY) {
    const all = bonds.every(x => x.n >= STORY);
    toast(all ? '🏝️ Everyone is home, and everyone is happy! 💌 One more letter came.' : treasure(`💞 ${nameOf(i)} is your best friend!`));
  } else toast(`❤️ ${nameOf(i)} loves it! +${WISH_GEMS} 💎`);
  beep(523, 659, 784, 1047, 1319);
  saveHome();
  drawShop();
}
const toTab = tab => {
  homeTab = tab;
  drawShop();
};
const isJoyful = who => session.joy.who === who && performance.now() < session.joy.end;
function tapFriend(px, py) {
  const i = neighbors().find(n => {
    const [x, y] = drawnAt[100 + n] || [];
    return Math.abs(px - x) < 12 && py > y - 26 && py < y + 4;
  });
  if (i === undefined) return false;
  session.friend = i;
  toTab('friends');
  return true;
}
const face = i => {
  const c = Object.assign(document.createElement('canvas'), { width: 46, height: 42 });
  c.getContext('2d').drawImage(boss(i, 'happy'), 0, 0);
  return c;
};
const paper = t => Object.assign(document.createElement('p'), { className: 'letter', textContent: t });
function friendRows() {
  const all = neighbors(),
    clues = button('📖 The Big Book', () => toTab('clues')),
    ending = button('💌 From all of us', () => {
      session.thanks = { who: session.friend ?? 0, text: ENDING[letterBand()] };
      session.friend = session.thanks.who;
      drawShop();
    });
  ending.hidden = !bonds.every(x => x.n >= STORY);
  if (!all.length) return [wide('💌 Each friend who comes home will write to you.'), clues];
  // the one that was picked, or else one with news
  const i = all[session.friend] ?? all.find(n => moodAt(n) === 'ready') ?? all.find(n => moodAt(n) === 'new') ?? all.at(-1),
    { n, day } = bonds[i],
    wish = wishOf(i),
    mood = moodAt(i),
    name = nameOf(i),
    thanks = session.thanks?.who === i && session.thanks.text,
    faces = rowOf(
      ...all.map(k => {
        const news = { new: ', a letter', ready: ', ready' }[moodAt(k)],
          b = button('', () => ((session.friend = k), (session.thanks = null), drawShop()), nameOf(k) + (news || ''));
        b.append(face(k));
        if (news) b.dataset.news = moodAt(k) === 'new' ? '💌' : '💝';
        b.setAttribute('aria-pressed', k === i);
        return b;
      }),
    ),
    gave = LETTERS[i].slice(0, n).flatMap(x => (['find', 'grow'].includes(x.kind) ? [x.want] : [])),
    hear = t => {
      const b = button('🔊 Read it to me', () => speak(t));
      // like the questions: first a try, unless help is set to any time
      b.hidden = !(voice === 'any' || listening() || session.stuck === i || mood !== 'new');
      return b;
    },
    title = wide(
      `${name} ${'❤️'.repeat(Math.min(n, STORY))}${'🤍'.repeat(Math.max(0, STORY - n))}${gave.length ? '\n🎁 ' + gave.join(' ') : ''}`,
    );
  faces.classList.add('faces');
  if (thanks)
    return [
      faces,
      title,
      paper(thanks),
      hear(thanks),
      button('💛 Keep it', () => {
        session.thanks = session.friend = null;
        drawShop();
      }),
    ];
  if (mood === 'rest') return [faces, title, wide(`😊 ${name} is happy. It will write again after your next trip!`), ending, clues];
  const pics = [wish.want, ...(wish.not || [])].map(x => {
      const no = placeNo(x),
        b = button(no < 0 ? x : '', () => answerWish(i, x === wish.want), no < 0 ? x : HOME[no][0]);
      if (no >= 0) b.append(thing(no));
      b.className = 'wish';
      return b;
    }),
    todo = {
      find: () => [wide(`🎁 It is in the chest on your next trip!`)],
      build: () => [
        button('🔨 Build it', () => {
          choice = placeNo(wish.want);
          toTab('build');
        }),
      ],
      grow: () =>
        day
          ? [wide('🌱 It is growing! Take two trips, or come back tomorrow.')]
          : [
              button('🌱 Plant it', () => {
                Object.assign(bonds[i], { day: today(), trip: trips });
                beep(440, 554, 659);
                saveHome();
                drawShop();
              }),
            ],
      show: () => [button('📋 Make the plan', () => teach(i))],
    }[wish.kind],
    give_ = Object.assign(
      button(wish.kind === 'show' ? '📋 Show it!' : `💝 Give it ${placeNo(wish.want) < 0 ? wish.want : ''}`, () => give(i)),
      { className: 'main' },
    );
  return [
    faces,
    title,
    paper(wish.text[0]),
    hear(wish.text[0]),
    ...(mood === 'ready'
      ? [give_]
      : mood === 'open'
        ? todo()
        : wish.kind === 'show'
          ? [button('📋 I will teach it!', () => (answerWish(i, true), teach(i)))]
          : [wide(`🤔 What does ${name} want?`), rowOf(...[...pics].sort((a, b) => (a.ariaLabel + n < b.ariaLabel + n ? -1 : 1)))]),
    clues,
  ];
}
// Over to the plans, with this friend picked.
function teach(i) {
  session.pal = palsOf(myHome()).findIndex(x => x.who === 100 + i);
  toTab('plans');
}
// While making a plan: the letter that asked for it, and a button once it is right.
function lessonRows(who) {
  const i = who - 100;
  if (!neighbors().includes(i) || wishOf(i).kind !== 'show' || !['open', 'ready'].includes(moodAt(i))) return [];
  return [
    paper(wishOf(i).text[0]),
    moodAt(i) === 'ready'
      ? Object.assign(
          button('💝 That is it!', () => {
            session.friend = i;
            homeTab = 'friends';
            give(i);
          }),
          { className: 'main' },
        )
      : button('🔊 Read it to me', () => speak(wishOf(i).text[0])),
  ];
}
// Plants stand along the beach: a sprout, then what it became, for good.
function drawPlants(t) {
  neighbors().forEach(i => {
    const at = LETTERS[i].findIndex(x => x.kind === 'grow'),
      grown = bonds[i].n > at || (bonds[i].n === at && moodAt(i) === 'ready');
    if (!grown && !(bonds[i].n === at && bonds[i].day)) return;
    ctx.font = `${grown ? 15 : 9}px serif`;
    ctx.textAlign = 'center';
    ctx.fillStyle = INK; // solid, or the picture is see-through
    ctx.fillText(grown ? LETTERS[i][at].want : '🌱', 31 + (calm ? 0 : Math.sin(t * 1.5 + i) * 0.7), 66 + i * 18);
  });
}
