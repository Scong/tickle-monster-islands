// Small helpers with no knowledge of the game.

const roll = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

function rng(seed) {
  // mulberry32: every browser builds the same island from the same seed
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (a, rnd = Math.random) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pick = a => a[Math.floor(Math.random() * a.length)];
const int = (v, max) => (Number.isInteger(v) && v >= 0 && v <= max ? v : 0);

// Pick one that has not come up for a while, so nothing repeats until most of the list has had a turn.
const lastUsed = new Map();
let turn = 0;
function rested(list, id = x => x) {
  const age = x => lastUsed.get(id(x)) || 0;
  const one = pick(
    shuffle(list)
      .sort((a, b) => age(a) - age(b))
      .slice(0, Math.ceil(list.length / 3)),
  );
  if (one) lastUsed.set(id(one), ++turn);
  return one;
}
// 'cat:🐱 dog:🐶' becomes [{ word: 'cat', pic: '🐱' }, ...]
const w = s =>
  s
    .trim()
    .split(/\s+/)
    .map(p => {
      const [word, pic] = p.split(':');
      return { word, pic };
    });
