// Charms: pick one of three each time a monster becomes a friend. They add up, and last until the round ends,
// so the same 11 islands can be played in another way each time. Powers (js/powers.js) are for good.

const CHARMS = [
  // id, icon, what it does, in words a new reader can manage
  ['shoes', '👟', '1 more step when you are right'],
  ['box', '🧰', 'You get tools faster'],
  ['purse', '👛', 'Each tool you win has 3 gems with it'],
  ['hen', '🐔', 'A hen! Get 5 right and it lays an egg with 3 gems'],
  ['giggle', '🤭', '1 more giggle when you are right'],
  ['clover', '🍀', 'More gold questions'],
  ['page', '📖', '5 more gems when you read a story'],
  ['bun', '🥐', '6 more steps on each new island'],
];
const SAME_CHARM = 3, // as many of one kind as anybody can hold
  EGG_EVERY = 5;
const CHARM_ASK = 'Pick a charm for this round!';
const newCharms = round => ({ round, got: CHARMS.map(() => 0), due: 0, eggs: 0 });
const cleanCharms = c => ({
  round: int(c?.round, 1e6),
  got: CHARMS.map((_, i) => int(c?.got?.[i], SAME_CHARM)),
  due: int(c?.due, 9),
  eggs: int(c?.eggs, EGG_EVERY - 1),
});
// The three to pick from. They stay the same until one is picked, even after a reload.
function charmChoice({ round, got, due }) {
  if (!due) return [];
  const held = got.reduce((n, x) => n + x, 0);
  return shuffle(
    [...CHARMS.keys()].filter(i => got[i] < SAME_CHARM),
    rng(round * 100 + held + 1),
  ).slice(0, 3);
}

// ---------- in the game ----------
let charms = newCharms(0); // this reader's, for this round
const charm = id => charms.got[CHARMS.findIndex(c => c[0] === id)];
const toolEvery = () => Math.max(2, TOOL_EVERY - charm('box')); // answers in a row that earn a tool
function takeCharm(i) {
  charms = { ...charms, got: charms.got.map((n, k) => n + (k === i)), due: charms.due - 1 };
  toast(`${CHARMS[i][1]} ${CHARMS[i][2]}!`);
  beep(659, 880, 1047);
  save();
  drawPowers();
  hud();
  offerRest(); // it waited for this
}
function drawCharms() {
  const mine = CHARMS.flatMap(([, icon, does], i) => (charms.got[i] ? [{ icon, does, n: charms.got[i] }] : []));
  $('charms').hidden = !mine.length;
  $('charms').textContent = mine.map(c => c.icon + (c.n > 1 ? c.n : '')).join(' ');
  $('charms').onclick = () => toast(mine.map(c => `${c.icon} ${c.does}${c.n > 1 ? ` (${c.n} times)` : ''}`).join('. '));
}
// A right answer with no help.
function layEgg() {
  if (!charm('hen')) return;
  charms.eggs = (charms.eggs + 1) % EGG_EVERY;
  if (charms.eggs) return;
  addGems(3 * charm('hen'));
  toast(`🥚 Your hen laid an egg! +${3 * charm('hen')} 💎`);
}
// A new round starts with no charms. Helping a friend in an earlier round changes nothing.
function charmsOnIsland(won) {
  const round = roundOf(world.island);
  if (round > charms.round) charms = newCharms(round);
  if (won) steps += 6 * charm('bun');
}
