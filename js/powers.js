// Powers: each time a round is won, pick one of three. A power is kept for good, so every replay starts stronger.

const POWERS = [
  // id, icon, what it does, in words a new reader can manage
  ['boots', '🥾', '2 more steps when you are right'],
  ['feather', '🪶', '1 more tickle when you are right'],
  ['coin', '🪙', '5 more gems from each monster'],
  ['shield', '🛡️', 'One miss an island does not hurt your streak'],
  ['ear', '👂', 'A free listen on each new island'],
  ['bag', '🎒', 'A tool on each new island'],
  ['fire', '🔥', 'On a roll after just 2'],
  ['star', '⭐', '2 points when you are right'],
  ['heart', '❤️', '3 more steps when you fix a miss'],
  ['gold', '✨', 'More gold questions'],
];
const hasPower = id =>
  has(
    powers,
    POWERS.findIndex(p => p[0] === id),
  );
const powerCount = mask => POWERS.filter((_, i) => has(mask, i)).length;
const powerIcons = mask => POWERS.flatMap((p, i) => (has(mask, i) ? [p[1]] : [])).join('');
// Three to pick from while a win has not been spent. The same three until one is picked, even after a reload.
function powerOffer() {
  const spent = powerCount(powers);
  if (wins <= spent) return [];
  const left = [...POWERS.keys()].filter(i => !has(powers, i));
  return shuffle(left, rng(spent + 1)).slice(0, 3);
}
// It waits above the question, and nothing stops until it is used.
function drawPowers() {
  const offer = powerOffer(),
    key = offer.join();
  $('powers').hidden = !offer.length;
  if ($('powers').dataset.key === key) return; // it is up already, and someone may be tapping it
  $('powers').dataset.key = key;
  const say = 'You won! Pick a power to keep:';
  $('powers').replaceChildren(
    Object.assign(document.createElement('b'), { textContent: `🏆 ${say}` }),
    ...offer.map(i => button(`${POWERS[i][1]} ${POWERS[i][2]}`, () => takePower(i))),
    button('🔊', () => speak(`${say} ${offer.map(i => POWERS[i][2]).join('. Or: ')}`), 'Hear the powers'),
  );
}
function takePower(i) {
  powers |= 1 << i;
  toast(`${POWERS[i][1]} It is yours to keep! ${POWERS[i][2]}.`);
  beep(523, 659, 784, 1047, 1319);
  save();
  drawPowers();
  offerRest(); // it waited for this
  sync();
}
// What some powers give on arriving at a new island.
function powersOnIsland() {
  if (hasPower('ear')) listens = Math.min(MAX_LISTENS, listens + 1);
  if (hasPower('bag')) {
    const t = pick([...TOOLS.keys()].filter(i => !endless(i)));
    tools[t] = Math.min(9, tools[t] + 1);
  }
}
