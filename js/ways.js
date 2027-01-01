// Two ways to the next island. What each one gives is only in the words, so it pays to read both signs.

const WAYS = {
  sand: ['🏖️', 'Go on the sand. You get 8 more steps.'],
  flag: ['🚩', 'Go to the red flag. You get a tool.'],
  hill: ['⛰️', 'Go up the big hill. It has one more puzzle, and 15 more gems!'],
  sun: ['🌅', 'Go to the sun. You get more gold questions.'],
};
const WAY_ASK = 'Which way do we go?';
const WAY_WAIT = 60000; // how long friends wait for the one who picks
// The same trip with one more puzzle. Two puzzles need a door between them, so that means a castle.
const wilder = ({ layout, stages }) => ({
  layout: stages.length ? 'castle' : layout,
  stages: [...stages, pick(PUZZLES.filter(k => !stages.includes(k)))],
});
const waysFor = plan => shuffle(Object.keys(WAYS).filter(k => k !== 'hill' || plan.stages.length < 2)).slice(0, 2);

// ---------- in the game ----------
let wayUntil = 0,
  waysNow = null; // { seed, plan, two }
function goBy(way) {
  const { plan } = waysNow;
  waysNow = null;
  $('rest').hidden = true;
  setWorld(newWorld(world.island + 1, way === 'hill' ? wilder(plan) : plan, way));
}
// Host only. Everyone is at the rainbow: ask, and leave once it is picked.
function chooseWay() {
  if (waysNow?.seed !== world.seed) {
    const plan = adventure(world.island + 1);
    waysNow = { seed: world.seed, plan, two: waysFor(plan) };
    wayUntil = Date.now() + WAY_WAIT;
    if (guests.size) setWorld({ ...world, picks: true }); // so friends know what we wait for
  }
  const { two } = waysNow;
  if (guests.size && Date.now() > wayUntil) return goBy(two[0]);
  if (!$('rest').hidden && $('rest').querySelector('.way, .leave')) return; // it is up, or somebody wants to stop
  $('rest').replaceChildren(
    Object.assign(document.createElement('b'), { textContent: `🦊 ${WAY_ASK}` }),
    ...two.map(k =>
      Object.assign(
        button(WAYS[k].join(' '), () => {
          goBy(k);
          sync();
        }),
        { className: 'way' },
      ),
    ),
    button('🔊', () => speak([WAY_ASK, ...two.map(k => WAYS[k][1])].join(' ')), 'Hear it'),
  );
  $('rest').hidden = false;
  if (listening()) speak([WAY_ASK, ...two.map(k => WAYS[k][1])].join(' '));
}
// For everyone, on landing. Returns the news.
function wayOnIsland() {
  if (world.way === 'sand') steps += 8;
  if (world.way !== 'flag') return world.way === 'sand' ? '🏖️ +8 👣' : '';
  const t = pick([...TOOLS.keys()].filter(i => !endless(i)));
  tools[t] = Math.min(9, tools[t] + 1);
  return `🚩 +1 ${TOOLS[t].icon}`;
}
