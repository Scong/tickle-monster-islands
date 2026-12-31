// Plans: a first taste of programming. A child gives a friend at home a list of steps, each with a time, and the friend does
// them over and over. Jobs are plans to read and build, so this is reading practice too.

const ACTIONS = ['walk around', 'jump', 'nap']; // a step is one of these, or 10 + the place in HOME to go to
const WALK = 0,
  JUMP = 1,
  NAP = 2,
  GO = 10;
const TIMES = [3, 5, 10, 20], // seconds
  MAX_STEPS = 6,
  MAX_PLANS = 14,
  TRAVEL = 1.5, // seconds to get to the next place
  JOB_GEMS = 3;
const isStep = n => n < ACTIONS.length || !!SEATS[HOME[n - GO]?.[0]];
// A plan is { who, steps: [[what, seconds]] }. who: a pet's number, or 100 and up for a monster.
const cleanPlans = list =>
  (Array.isArray(list) ? list.slice(0, MAX_PLANS) : []).map(p => ({
    who: int(p?.who, 105),
    steps: (Array.isArray(p?.steps) ? p.steps.slice(0, MAX_STEPS) : [])
      .map(s => [int(s?.[0], GO + HOME.length), TIMES.includes(s?.[1]) ? s[1] : 5])
      .filter(([what]) => isStep(what)),
  }));
const planOf = (p, who) => (p.decor.plans || []).find(x => x.who === who && x.steps.length)?.steps;
const petsOf = p => [...PARTS.pet.keys()].filter(i => i && has(p.pets, i));
const monstersOf = p => Math.max(0, Math.min(6, p.best - 1));
const palsOf = p => [
  ...petsOf(p).map(i => ({ who: i, name: PARTS.pet[i] })),
  ...Array.from({ length: monstersOf(p) }, (_, i) => ({ who: 100 + i, name: THEMES[i].boss })),
];
// Which step is running, and for how long it has been.
function stepAt(steps, t) {
  let left = t % steps.reduce((n, [, secs]) => n + secs + TRAVEL, 0);
  for (let i = 0; i < steps.length; i++) {
    const long = steps[i][1] + TRAVEL;
    if (left < long) return { i, since: left };
    left -= long;
  }
  return { i: 0, since: 0 };
}
let planFrom = 0; // my plans start again from here after each change, so a child sees step 1 first
const planClock = t => (visit === 'me' ? Math.max(0, t - planFrom) : t);
// Where a friend with a plan is now. Same answer as playing().
function following(p, steps, [x, y], t) {
  const { i, since } = stepAt(steps, planClock(t)),
    what = steps[i][0],
    spot = n => {
      // a jump or a nap happens wherever the last step ended
      for (let back = 0; back < steps.length; back++) {
        const to = steps[(n - back + steps.length) % steps.length][0];
        if (to === WALK) break;
        if (to >= GO && has(p.home, to - GO)) {
          const [sx, sy, front] = seatOf(p, to - GO, Math.min(0.99, since / (steps[n][1] + TRAVEL)), calm ? 0 : t);
          return { x: sx, y: sy, front, size: SEAT_SIZE };
        }
      }
      return { x, y, front: y, size: 1 };
    },
    from = spot((i - 1 + steps.length) % steps.length),
    to = spot(i),
    near = calm ? 1 : Math.min(1, since / TRAVEL),
    mix = k => from[k] + (to[k] - from[k]) * near;
  const there = near === 1;
  return {
    x: mix('x'),
    y: mix('y') - (there && what === JUMP && !calm ? Math.abs(Math.sin(t * 6)) * 14 : 0),
    front: to.front,
    size: mix('size'),
    sat: there && (to.size < 1 || what === NAP),
    nap: there && what === NAP,
  };
}

// ---------- making a plan ----------
let planning = false,
  pal = 0, // which friend, in palsOf()
  palJob = null;
const stepText = what => (what < GO ? ACTIONS[what] : `go to the ${HOME[what - GO][0]}`);
const capital = s => s[0].toUpperCase() + s.slice(1);
const canDo = () => [WALK, JUMP, NAP, ...HOME.flatMap(([name], i) => (SEATS[name] && has(home, i) ? [GO + i] : []))];
const myPal = () => {
  const all = palsOf(myHome());
  return all[pal % all.length];
};
function setPlan(steps) {
  const { who } = myPal();
  planFrom = performance.now() / 1000;
  setDecor({ plans: [...(decor.plans || []).filter(x => x.who !== who), ...(steps.length ? [{ who, steps }] : [])] });
}
// Jobs grow with reading: two steps, then three, then a time to set, then steps that are not told in order.
function newJob(level = levels.read) {
  const n = level < 3 ? 2 : 3,
    steps = shuffle(canDo().filter(x => x !== WALK))
      .slice(0, n)
      .map(what => [what, 0]);
  while (steps.length < n) steps.push([WALK, 0]); // a new home has only a few things to do
  if (level >= 4) steps[1][1] = pick(TIMES);
  const say = steps.map(([what, secs]) => stepText(what) + (secs ? ` for ${secs} seconds` : ''));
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
  const wrong = wrongStep(planOf(myHome(), myPal().who) || [], palJob.steps);
  if (wrong) {
    beep(220);
    return toast(`🔎 Not yet. Read the job again, and look at step ${wrong}.`);
  }
  addGems(JOB_GEMS);
  saveHome();
  toast(`🎉 You did it! ${capital(myPal().name)} has a great plan! +${JOB_GEMS} 💎`);
  beep(523, 659, 784, 1047);
  palJob = newJob();
  drawShop();
}
function planRows() {
  const all = palsOf(myHome());
  if (!all.length) return [text('📋 Make a friend first! Then you can give it a plan.')];
  const steps = planOf(myHome(), myPal().who) || [],
    does = canDo(),
    change = (i, step) => setPlan(steps.map((s, n) => (n === i ? step : s))),
    turn = d => () => {
      pal = ((pal % all.length) + d + all.length) % all.length;
      planFrom = performance.now() / 1000;
      drawShop();
    };
  palJob = palJob || newJob();
  const add = button('➕ Add a step', () => setPlan([...steps, [does[(steps.length + 1) % does.length], 5]])),
    less = button('➖ Take one off', () => setPlan(steps.slice(0, -1)));
  add.hidden = steps.length >= MAX_STEPS;
  less.hidden = !steps.length;
  return [
    rowOf(button('◀', turn(-1), 'Friend before'), text(`📋 ${capital(myPal().name)}`), button('▶', turn(1), 'Next friend')),
    ...steps.map(([what, secs], i) => {
      const row = rowOf(
        button(`${i + 1}. ${capital(stepText(what))}`, () => change(i, [does[(does.indexOf(what) + 1) % does.length], secs])),
        button(`${secs} seconds`, () => change(i, [what, TIMES[(TIMES.indexOf(secs) + 1) % TIMES.length]])),
      );
      row.classList.add('step');
      return row;
    }),
    wide(
      steps.length
        ? '👆 Tap a step to change it. 🔁 After the last step, it starts again.'
        : 'Add steps, and your friend will do them again and again!',
    ),
    rowOf(add, less),
    wide(`🧩 Job: ${palJob.text}`),
    rowOf(
      button('✅ Check it', checkJob),
      button('🔊', () => speak(palJob.text), 'Hear the job'),
      button('🔄 New job', () => {
        palJob = newJob();
        drawShop();
      }),
    ),
  ];
}
// Every frame while planning: light up the step that is running, and point at the friend.
function showStep(p, x, y, who, t) {
  if (!planning || visit !== 'me' || miniature || myPal()?.who !== who) return;
  ctx.fillStyle = '#e8483f';
  for (let i = 0; i < 5; i++)
    ctx.fillRect(Math.round(x) - i, Math.round(y) - 34 - i + (calm ? 0 : Math.round(Math.sin(t * 5) * 2)), i * 2 + 1, 1);
  const steps = planOf(p, who),
    now = steps ? stepAt(steps, planClock(t)).i : -1;
  document.querySelectorAll('#home .step').forEach((e, i) => e.classList.toggle('now', i === now));
}
