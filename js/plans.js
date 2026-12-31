// Plans: a first taste of programming. A child gives a friend at home a list of steps, each with a time, and the friend does
// them over and over: a day at the pond, or a dance. Jobs are plans to read and build, so this is reading practice too.

// What a step can be. For one that moves, the number is how many steps to take, one each second. 10 to 29 are free here, as they mean "go to" a place: 10 + its number in HOME.
const ACTIONS = {
  0: { say: 'walk around', icon: '🚶' },
  1: { say: 'jump', icon: '🦘' },
  2: { say: 'nap', icon: '💤', shout: 'zzz' },
  3: { say: 'spin', icon: '🌀' },
  4: { say: 'step left', icon: '⬅️', move: [-14, 0] },
  5: { say: 'step right', icon: '➡️', move: [14, 0] },
  6: { say: 'step up', icon: '⬆️', move: [0, -9] },
  7: { say: 'step down', icon: '⬇️', move: [0, 9] },
  8: { say: 'laugh', icon: '😂', shout: 'Ha ha!' },
  9: { say: 'cheer', icon: '🎉', shout: 'Hooray!' },
  30: { say: 'roar', icon: '🦖', shout: 'ROAR!' },
  31: { say: 'blow a kiss', icon: '❤️', shout: '❤️' },
  32: { say: 'wait', icon: '✋' },
};
const PLACE_ICONS = { tent: '⛺', treehouse: '🌳', castle: '🏰', swing: '🎠', slide: '🛝', pond: '🦆', boat: '⛵', 'book nook': '📖' };
const iconOf = what => ACTIONS[what]?.icon || PLACE_ICONS[HOME[what - GO][0]];
const WALK = 0,
  JUMP = 1,
  NAP = 2,
  SPIN = 3,
  GO = 10;
const TIMES = [1, 2, 3, 5, 10, 20], // seconds
  MAX_STEPS = 8,
  MAX_PLANS = 14,
  MAX_SAVED = 6,
  TRAVEL = 1.5, // seconds to get to a place
  JOB_GEMS = 3,
  PAID_JOBS = 5; // a day
const isStep = n => !!ACTIONS[n] || !!SEATS[HOME[n - GO]?.[0]];
const cleanSteps = list =>
  (Array.isArray(list) ? list.slice(0, MAX_STEPS) : [])
    .map(s => [int(s?.[0], 32), TIMES.includes(s?.[1]) ? s[1] : 2])
    .filter(([what]) => isStep(what));
const cleanSaved = list => (Array.isArray(list) ? list.slice(0, MAX_SAVED).map(cleanSteps) : []).filter(x => x.length);
// A plan is { who, at, steps: [[what, seconds]] }. who: a pet's number, or 100 and up for a monster. at: the start spot, or 0.
const cleanPlans = list =>
  (Array.isArray(list) ? list.slice(0, MAX_PLANS) : []).map(p => {
    const at = int(p?.at, 999999);
    return {
      who: int(p?.who, 105),
      at: at && placeAt(at % 1000, Math.floor(at / 1000)),
      steps: cleanSteps(p?.steps),
    };
  });
const planOf = (p, who) => (p.decor.plans || []).find(x => x.who === who);
const stepsOf = (p, who) => planOf(p, who)?.steps || [];
const petsOf = p => [...PARTS.pet.keys()].filter(i => i && has(p.pets, i));
const monstersOf = p => Math.max(0, Math.min(6, p.best - 1));
const palsOf = p => [
  ...petsOf(p).map(i => ({ who: i, name: PARTS.pet[i] })),
  ...Array.from({ length: monstersOf(p) }, (_, i) => ({ who: 100 + i, name: THEMES[i].boss })),
];
// Where a friend starts: the spot that was picked, or a place in line.
function startAt(p, who) {
  const at = planOf(p, who)?.at;
  if (at) return { x: at % 1000, y: Math.floor(at / 1000) };
  const n = palsOf(p).findIndex(x => x.who === who);
  return { x: 52 + (n % 6) * 34, y: 138 + Math.floor(n / 6) * 18 };
}
// The steps as legs: from where, to where, and for how long. A spot is { x, y }, { place } or { walk }.
function legsOf(p, who) {
  const start = startAt(p, who);
  let at = start;
  const legs = stepsOf(p, who).map(([what, secs], i) => {
    const from = at,
      move = ACTIONS[what]?.move;
    if (what === WALK) at = { walk: true };
    else if (what >= GO && !ACTIONS[what]) at = has(p.home, what - GO) ? { place: what - GO } : from;
    else if (from.walk) at = start;
    if (move) {
      const [x, y] = at.place === undefined ? [at.x, at.y] : spotOf(p.decor, at.place),
        to = placeAt(x + move[0] * secs, y + move[1] * secs);
      at = { x: to % 1000, y: Math.floor(to / 1000) };
    }
    const travel = move || at === from ? 0 : TRAVEL;
    return { i, what, from, to: at, go: travel || secs, long: secs + travel };
  });
  // back to the start spot, so every time round is the same
  if (at.x !== start.x || at.y !== start.y) legs.push({ i: legs.length - 1, from: at, to: start, go: TRAVEL, long: TRAVEL });
  return legs;
}
// Which leg is running, and for how long it has been.
function legAt(legs, t) {
  let left = t % legs.reduce((n, x) => n + x.long, 0);
  for (const leg of legs) {
    if (left < leg.long) return { leg, since: left };
    left -= leg.long;
  }
  return { leg: legs[0], since: 0 };
}
let planFrom = 0; // my plans all start again from here after a change, so friends dance together
const planClock = t => (visit === 'me' ? Math.max(0, t - planFrom) : t);
// Where a friend with a plan is now. Same answer as playing(), and what they are doing.
function following(p, who, [x, y], t) {
  const legs = legsOf(p, who);
  if (!legs.length) {
    const at = startAt(p, who); // no steps yet: wait on the start spot
    return { ...at, front: at.y, size: 1 };
  }
  const { leg, since } = legAt(legs, planClock(t)),
    spot = at => {
      if (at.walk) return { x, y, front: y, size: 1 };
      if (at.place === undefined) return { x: at.x, y: at.y, front: at.y, size: 1 };
      const [sx, sy, front] = seatOf(p, at.place, Math.min(0.99, since / leg.long), calm ? 0 : t);
      return { x: sx, y: sy, front, size: SEAT_SIZE };
    },
    from = spot(leg.from),
    to = spot(leg.to),
    near = calm ? 1 : Math.min(1, since / leg.go),
    mix = k => from[k] + (to[k] - from[k]) * near,
    still = leg.from === leg.to || near === 1,
    hop = (still && leg.what === JUMP) || ACTIONS[leg.what]?.move || leg.what === 9; // cheering is jumping too
  return {
    x: mix('x'),
    y: mix('y') - (hop && !calm ? Math.abs(Math.sin(since * Math.PI * 2)) * (leg.what === JUMP ? 14 : 5) : 0),
    front: to.front,
    size: mix('size'),
    sat: still && (to.size < 1 || leg.what === NAP),
    shout: still && ACTIONS[leg.what]?.shout,
    turn: still && leg.what === SPIN && !calm ? Math.cos(since * Math.PI * 2) : 1,
  };
}
const drawnAt = {}, // who: where they were last drawn, to point at them
  ICON_OF = Object.fromEntries(Object.values(ACTIONS).map(x => [x.shout, x.icon]));
// Draw a friend, turned as far as a spin has got, with what they shout above.
function drawPal(x, y, turn, shout, who, draw) {
  drawnAt[who] = [x, y];
  ctx.save();
  ctx.translate(x, 0);
  ctx.scale(Math.abs(turn) < 0.15 ? 0.15 : turn, 1);
  ctx.translate(-x, 0);
  draw();
  ctx.restore();
  // words for the friend you are planning, and a small picture for the rest, so a crowd stays easy to see
  if (shout) label(planning && myPal()?.who === who ? shout : ICON_OF[shout], x, y - 30, 6.5);
}

// ---------- making a plan ----------
let planning = false;
const stepText = what => ACTIONS[what]?.say || `go to the ${HOME[what - GO][0]}`;
const count = (n, thing) => `${n} ${thing}${n === 1 ? '' : 's'}`;
const amount = (what, n) => count(n, ACTIONS[what]?.move ? 'step' : 'second');
// A step in a sentence: "jump for 3 seconds", "take 5 steps left".
const sayStep = ([what, n]) =>
  !n
    ? stepText(what)
    : ACTIONS[what]?.move
      ? `take ${count(n, 'step')} ${stepText(what).slice(5)}`
      : `${stepText(what)} for ${count(n, 'second')}`;
const capital = s => s[0].toUpperCase() + s.slice(1);
const canDo = () => [...Object.keys(ACTIONS).map(Number), ...HOME.flatMap(([name], i) => (SEATS[name] && has(home, i) ? [GO + i] : []))];
const myPal = () => {
  const all = palsOf(myHome());
  return all[session.pal % all.length];
};
// A tune to dance to. Two notes a second, from the moment the plans start, so every step begins on the beat.
const TUNE = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 880, 784, 659, 587];
let music = false,
  band;
function restart() {
  planFrom = performance.now() / 1000;
  clearInterval(band);
  let beat = 0;
  const note = () => planning && visit === 'me' && !document.hidden && beep(TUNE[beat++ % TUNE.length]);
  if (!music) return;
  note();
  band = setInterval(note, 500);
}
function setPlan(change, whos = [myPal().who], undo = whos.length > 1) {
  session.beforeAll = undo ? decor.plans || [] : null;
  restart();
  const plans = whos.map(who => ({ who, at: 0, steps: [], ...planOf({ decor }, who), ...change }));
  setDecor({ plans: [...(decor.plans || []).filter(x => !whos.includes(x.who)), ...plans.filter(x => x.at || x.steps.length)] });
}
// Tap a friend to plan for it. Where a few stand together, each tap picks the next one.
function tapPal(px, py) {
  const all = palsOf(myHome()),
    hit = all.flatMap(({ who }, i) => {
      const [x, y] = drawnAt[who] || [];
      return Math.abs(px - x) < 12 && py > y - 26 && py < y + 4 ? [i] : [];
    });
  if (!hit.length) return false;
  session.pal = hit[(hit.indexOf(session.pal % all.length) + 1) % hit.length];
  drawShop();
  return true;
}
// Plans to use again, for any friend. Their pictures are their names.
function savePlan(steps) {
  if (savedPlans.some(x => String(x) === String(steps))) return toast('💾 You have this one!');
  if (savedPlans.length >= MAX_SAVED) return toast('💾 That is a lot of plans! Take one off with ✖ first.');
  savedPlans = [...savedPlans, steps];
  saveHome();
  toast('💾 Saved! Any friend can use it now.');
  drawShop();
}
const savedRows = () =>
  savedPlans.map((steps, i) =>
    rowOf(
      button(
        `${i + 1}. ${steps.map(x => iconOf(x[0])).join('')}`,
        () => setPlan({ steps }, undefined, true),
        `Use saved plan ${i + 1}: ${steps.map(sayStep).join(', ')}`,
      ),
      button(
        '✖',
        () => {
          savedPlans = savedPlans.filter((_, n) => n !== i);
          saveHome();
          drawShop();
        },
        `Take off saved plan ${i + 1}`,
      ),
    ),
  );
// Jobs grow with reading: two steps, then three, then a time to set, then steps that are not told in order.
function newJob(level = levels.read) {
  const n = level < 3 ? 2 : 3,
    easy = what =>
      (level < 3
        ? /^(jump|nap|spin|go to the (tent|pond))$/
        : level < 5
          ? /^(?!walk|wait|laugh|blow|cheer|roar|go to the (tree|castle|book))/
          : /^(?!walk)/
      ).test(stepText(what)),
    steps = shuffle(canDo().filter(easy)) // words they can read
      .slice(0, n)
      .map(what => [what, 0]);
  if (level >= 4) steps[1][1] = pick(TIMES.filter(n => n <= 5));
  const say = steps.map(sayStep);
  return {
    steps,
    text:
      n < 3
        ? `First, ${say[0]}. Then, ${say[1]}.`
        : level < 6
          ? `First, ${say[0]}. Next, ${say[1]}. Last, ${say[2]}.`
          : pick([
              `Finish with this: ${say[2]}. Before that, ${say[1]}. But first of all, ${say[0]}.`,
              `${capital(say[1])}, but only after you ${say[0]}. When both are done, ${say[2]}.`,
            ]),
  };
}
// The first step that does not match the job, from 1. 0 means the plan is right.
function wrongStep(plan, want) {
  for (let i = 0; i < Math.max(plan.length, want.length); i++)
    if (plan[i]?.[0] !== want[i]?.[0] || (want[i][1] && plan[i][1] !== want[i][1])) return i + 1;
  return 0;
}
function checkJob() {
  const wrong = wrongStep(stepsOf(myHome(), myPal().who), session.palJob.steps);
  if (wrong) {
    beep(220);
    return toast(`🔎 Not yet. Read the job again, and look at step ${wrong}.`);
  }
  if (jobsPaid[0] !== today()) jobsPaid = [today(), 0];
  const won = jobsPaid[1] < PAID_JOBS ? JOB_GEMS : 0; // after a few it is just for fun
  jobsPaid[1]++;
  addGems(won);
  saveHome();
  toast(`🎉 You did it! ${capital(myPal().name)} has a great plan!${won ? ` +${won} 💎` : ''}`);
  beep(523, 659, 784, 1047);
  const plan = stepsOf(myHome(), myPal().who);
  for (let i = 0; i < 20 && !wrongStep(plan, session.palJob.steps); i++) session.palJob = newJob(); // not one that is done already
  drawShop();
}
// A list to pick from.
function pickList(name, all, now, say, then) {
  const e = document.createElement('select');
  e.setAttribute('aria-label', name);
  e.append(...all.map(x => new Option(say(x), x, false, x === now)));
  e.onchange = () => then(Number(e.value));
  return e;
}
function planRows() {
  const all = palsOf(myHome());
  if (!all.length) return [text('📋 Make a friend first! Then you can give it a plan.')];
  const { who, name } = myPal(),
    steps = stepsOf(myHome(), who),
    change = (i, step) => setPlan({ steps: steps.map((s, n) => (n === i ? step : s)) }),
    turn = d => () => {
      session.pal = ((session.pal % all.length) + d + all.length) % all.length;
      drawShop();
    };
  session.palJob = session.palJob || newJob();
  const add = button('➕ Add a step', () => setPlan({ steps: [...steps, [steps.length % 2 ? SPIN : JUMP, 2]] })),
    less = button('➖ Take one off', () => setPlan({ steps: steps.slice(0, -1) })),
    crowd = button(session.beforeAll ? '↩ Undo' : '👯 All do this', () => {
      if (session.beforeAll) {
        const plans = session.beforeAll;
        session.beforeAll = null;
        return setDecor({ plans });
      }
      setPlan(
        { steps },
        all.map(x => x.who),
      ); // everyone keeps their own start spot
      toast('👯 Now everyone does it together!');
    });
  add.hidden = steps.length >= MAX_STEPS;
  less.hidden = !steps.length;
  crowd.hidden = !session.beforeAll && (!steps.length || all.length < 2);
  const keep = button('💾 Save plan', () => savePlan(steps));
  keep.hidden = !steps.length;
  return [
    rowOf(button('◀', turn(-1), 'Friend before'), text(`📋 ${capital(name)}`), button('▶', turn(1), 'Next friend')),
    ...steps.map(([what, secs], i) => {
      const row = rowOf(
        text(`${i + 1}.`),
        pickList(
          `Step ${i + 1}`,
          canDo(),
          what,
          x => `${iconOf(x)} ${capital(stepText(x))}`,
          x => change(i, [x, secs]),
        ),
        pickList(
          `How long for step ${i + 1}`,
          TIMES,
          secs,
          x => (ACTIONS[what]?.move ? amount(what, x) : `${x} sec`), // short, to fit a phone
          x => change(i, [what, x]),
        ),
      );
      row.classList.add('step');
      return row;
    }),
    wide(steps.length ? '🔁 After the last step, it starts again.' : 'Add steps, and your friend will do them again and again!'),
    wide(`👆 Tap a friend to pick it. Tap the ground to pick where ${capital(name)} starts.`),
    rowOf(add, less),
    rowOf(
      keep,
      crowd,
      button(music ? '🔇 Stop music' : '🎵 Music', () => {
        music = !music;
        restart();
        drawShop();
      }),
    ),
    ...(savedPlans.length ? [wide(`💾 Tap a saved plan to give it to ${capital(name)}:`), ...savedRows()] : []),
    wide(`🧩 Job: ${session.palJob.text}`),
    rowOf(
      button('✅ Check it', checkJob),
      button('🔊', () => speak(session.palJob.text), 'Hear the job'),
      button('🔄 New job', () => {
        session.palJob = newJob();
        drawShop();
      }),
    ),
  ];
}
// Every frame while planning: light up the step that is running, and point at the friend.
function showStep(p, t) {
  const who = myPal()?.who,
    [x, y] = drawnAt[who] || [];
  if (x === undefined) return;
  ctx.fillStyle = '#e8483f';
  for (let i = 0; i < 5; i++)
    ctx.fillRect(Math.round(x) - i, Math.round(y) - 34 - i + (calm ? 0 : Math.round(Math.sin(t * 5) * 2)), i * 2 + 1, 1);
  const start = startAt(p, who); // a cross on the start spot
  for (const d of [-3, -2, -1, 0, 1, 2, 3]) {
    ctx.fillRect(Math.round(start.x) + d, Math.round(start.y) + d, 2, 1);
    ctx.fillRect(Math.round(start.x) + d, Math.round(start.y) - d, 2, 1);
  }
  const legs = legsOf(p, who),
    now = legs.length ? legAt(legs, planClock(t)).leg.i : -1;
  document.querySelectorAll('#home .step').forEach((e, i) => e.classList.toggle('now', i === now));
}
