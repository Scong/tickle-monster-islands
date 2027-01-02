// Everything the game can say, one piece on each line, for tools/voice.py. Run: node tools/lines.js > lines.txt
// Questions are made at random, so ask for many of each. Math is left out: its numbers never end.
const G = require('../test/load.js');
const lines = new Set(),
  add = text => text && G.piecesOf(text).forEach(p => lines.add(p));
const MANY = Number(process.argv[2]) || 12000;
for (const sub of ['sounds', 'read', 'science', 'world'])
  for (let level = 1; level <= G.SUBJECTS[sub].levels.length; level++)
    for (let i = 0; i < MANY; i++)
      for (let q = G.makeQuestion(sub, level, null); q; q = q.next) {
        [q.say, q.after, q.lead, q.means].forEach(add);
        if (!q.talk) add(G.startOf(q)?.say);
        if (q.opts && !q.story) for (const o of q.opts) if (o.word.length > 1 && !/\s/.test(o.word)) add(o.word);
      }
for (const band of G.TALES) for (const { pages } of band) for (const p of pages) [p.text, p.ask, p.opts[0]].forEach(add);
// The island puzzles, and what each suspect says.
for (const band of G.ORDERS) band.flat().forEach(add);
for (const band of G.SORTS) for (const { ask, good, bad } of band) [ask + '.', ...good, ...bad].forEach(add);
const map = G.makeMap(1, 0, 'meadow');
for (let level = 1; level <= 13; level++)
  for (let i = 0; i < 1500; i++)
    for (const st of G.makeQuest(['code', 'trail', 'mystery'], map, level)) [...st.texts, ...(st.words || [])].forEach(add);
[
  'You found the door to a secret room!',
  'There is a secret door, but it will not open. Find more secret messages!',
  'What is the code?',
  ...G.ADVENTURES.map((_, i) => `Go to island ${i + 1}?`),
  'Did I hide it?',
  ...G.NAMES.map(n => `I am ${n}.`),
].forEach(add);
G.THANKS.forEach(add);
Object.values(G.GOAL_HOW).forEach(add);
// What is said when a puzzle starts, and the picture puzzles.
const heard = text => add(text.replace(/[\p{Extended_Pictographic}\uFE0F]/gu, '').replace(/\S+( · \S+)+/g, G.sayLine));
['jobs', 'spell', 'sort', 'code', 'secret', 'order'].forEach(k => heard(G.QUEST_NEWS[k]()));
heard('The door is open!');
for (let i = 0; i < 1500; i++)
  for (const st of G.makeQuest(['sort', 'trail', 'mystery'], map, 0)) {
    heard(G.QUEST_NEWS[st.type](st));
    [st.ask && st.ask + '.', ...(st.words || [])].forEach(add);
  }
// The letters from the monsters at home.
G.LETTERS.flat(2).forEach(x => x.text.flat().forEach(add));
[...G.SMALL_WISHES.show, ...G.ENDING].forEach(add);
for (const thing of Object.keys(G.SMALL_THINGS)) G.SMALL_WISHES.find.flat().forEach(x => add(x.replace('*', thing)));
// The Big Book: each page with its question, and alone. Then the notes.
G.PIP_TELLS.forEach(add);
for (const p of G.BOOK.flat()) [p.text, `${p.text} ${p.ask}`, ...p.opts].forEach(add);
G.WET_NOTES.flat().forEach(add);
for (const { text, ask, reply } of G.TALKS.flat(3)) (ask ? [`${text} ${ask}`, reply] : [text]).forEach(add);
[...G.FIG_JOBS.map(x => x[1]), ...G.CROC_SAYS, G.BOAT_HELLO, ...G.CHEST, ...G.HAIL_AGAIN, ...G.HAIL].flat(2).forEach(add);
// The answers of the first band are read out too, for children who are not reading yet.
for (const { opts } of [...G.BOOK[0], ...G.TALES[0].flatMap(x => x.pages), ...G.TALKS.flatMap(two => two.flatMap(x => x[0].slice(0, -1)))])
  add(G.heardStory({ say: '', opts: opts.map(word => ({ word })) }).say);
add(G.FIRST_PAGE);
[...G.DISHES.flatMap(d => d.ways.flatMap(w => w.steps.map(s => s.say))), ...G.TASTES, G.FEAST].forEach(add);
Object.values(G.FINALE).flat(2).forEach(add);
// Each word of the sentences and stories up to level 5, as any of them can be tapped.
const wordsIn = text =>
  (text.replace(/’/g, "'").match(/[a-z]+(?:'[a-z]+)*/gi) || []).map(x => (/^i$/i.test(x) ? 'I' : x.toLowerCase())).forEach(add);
for (const L of G.LEVELS.slice(0, 5))
  for (const x of [...L.fill, ...L.silly, ...L.riddles, ...L.stories]) wordsIn([x.text, ...(x.qs || []).map(y => y.ask)].join(' '));
for (const k of [0, 1]) {
  for (const p of [...G.BOOK[k], ...G.TALES[k].flatMap(x => x.pages)]) wordsIn(p.text);
  for (const two of G.TALKS) for (const t of two) t[k].forEach(x => wordsIn(`${x.text} ${x.ask || ''}`));
}
// The visitors.
for (const v of G.VISITORS) {
  add(G.movedIn(v));
  for (const { told, pages } of v.parts) {
    add(told);
    for (const p of pages) [`${p.text} ${p.ask}`, p.opts[0]].forEach(add);
    add(G.heardStory({ say: '', opts: pages[0].opts.map(word => ({ word })) }).say);
    for (const p of pages.slice(0, 2)) wordsIn(p.text);
  }
}
G.VISITS.forEach((_, n) => add(G.newsOf(n)));
// Every spoken rhyme in reading, as some of them hardly ever come up.
for (const x of [...G.LEVELS[0].words, ...G.LEVELS[0].more]) if (G.canRhyme(x.word)) add(`Which word rhymes with ${x.word}?`);
add('I will help you!');
for (const x of G.SECRETS.flat()) [G.secretText(x), G.secretText(x, 'something'), '/sh/. /ch/. /th/.'].forEach(add);
for (const band of G.FAKES) Object.keys(band).forEach(add);
for (const band of G.UNTAUGHT) for (const x of band) add(x.word);
[
  'That says',
  'That is',
  'It starts like',
  'Good try.',
  'Try your best! Any answer is fine.',
  'Answer to get more steps!',
  'You know your sounds! Now you are ready to read!',
  'Push the sounds together!',
  'Which word is hard? Tap it!',
  'Say each sound. What is it?',
].forEach(x => lines.add(x) && add(x));
// Powers, charms, the two ways, and a friend who lost something.
add(
  G.spokenPick(
    'You won! Pick a power to keep:',
    G.POWERS.map(p => p[2]),
  ),
);
add(
  G.spokenPick(
    G.CHARM_ASK,
    G.CHARMS.map(c => c[2]),
  ),
);
[G.WAY_ASK, ...G.GOT_IT, ...Object.values(G.WAYS).map(w => w[1])].forEach(add);
for (const L of G.LEVELS) for (const r of L.riddles || []) G.LOST.forEach((_, n) => add(G.lostIt(r.text, n)));
for (const n of ['Mud Blob', 'Moon Munch', 'Sand Grump', 'Gum Gus', 'Frost Chomp', 'Lava Lump']) [n, G.lostNews(n)].forEach(add);
console.log([...lines].sort().join('\n'));
