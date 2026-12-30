// Run: node logic.test.js
const assert = require('assert');
const { SUBJECTS, bossSize, makeMap, flood, path, makeQuestion, nextLevel, stepsFor, tickles, parseCode } = require('./logic.js');

for (let seed = 1; seed <= 2000; seed++) {
  const m = makeMap(seed, 15), reach = flood(m.blocked, m.start);
  assert.equal(m.items.length, 16);
  const cells = [m.start, m.portal, ...m.items.map(i => i.cell)];
  assert.equal(new Set(cells).size, cells.length, 'nothing overlaps');
  assert(cells.every(c => reach.has(c)), 'everything can be reached');
  assert.equal(path(m.blocked, m.start, m.portal).at(-1), m.portal);
}
assert.deepEqual(makeMap(42, 7), makeMap(42, 7), 'all players see the same island');

for (const [name, S] of Object.entries(SUBJECTS)) S.levels.forEach((L, i) => {
  for (const s of L.fill || L.facts || []) assert(s.opts.length === 3 && new Set(s.opts).size === 3 && (!L.fill || s.text.includes('___')), s.text);
  if (L.words) assert.equal(new Set(L.words.map(x => x.word)).size, L.words.length, L.name);
  let last;
  for (let n = 0; n < 500; n++) {
    const q = makeQuestion(name, i + 1, last);
    assert(q.prompt && q.ask && q.say && q.answer, q.key);
    if (q.opts) {
      assert.equal(new Set(q.opts.map(o => o.label || o.word)).size, q.opts.length, q.key);
      assert(q.opts.length === 3 || q.opts[1].label, q.key);
      assert.equal(q.opts.filter(o => o.word === q.answer).length, 1, q.key);
    } else if (q.tiles) assert.equal([...q.tiles].sort().join(), [...q.answer].sort().join());
    else assert(q.input);
    assert.notEqual(q.key, last?.key);
    if (name === 'math') { // check the sums with real arithmetic
      const e = q.key.replace('___', q.answer).replace('−', '-').replace('×', '*').replace('÷', '/').replace('²', '**2').replace('% of ', '/100*').split(' = ');
      assert(Math.abs(eval(e[0]) - (e[1] ?? q.answer)) < 1e-9, q.key);
    }
    last = q;
  }
});

const T = n => Array(n).fill(true), F = n => Array(n).fill(false);
assert.equal(nextLevel(1, T(9)), 1);
assert.equal(nextLevel(1, T(10)), 2);
assert.equal(nextLevel(7, T(10)), 7);
assert.equal(nextLevel(3, T(10), 3), 3);
assert(bossSize(3, 6) > bossSize(3, 1));
assert.equal(nextLevel(3, F(6)), 2);
assert.equal(nextLevel(1, F(6)), 1);
assert(stepsFor(false, 0) > 0 && tickles(false, 0) > 0, 'a retry always counts');
assert.equal(parseCode(' Fox  mooon, dinosor '), 'fox-moon-dinosaur');
assert.equal(parseCode(''), '');
console.log('ok');
