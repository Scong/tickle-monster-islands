// A friend from home comes along, and has lost something on this island. What it is, is in a riddle at the reader's own level,
// and the things lying about have only their names on them. Each player has their own friend to help.

const ERRAND_PAY = [10, 4, 1]; // gems: reading it again is worth more than trying them all
const LOST = [
  ['I lost it!', 'Can you get it?'],
  ['Oh no! The wind took it!', 'Can you see it?'],
  ['I had it, and then I fell!', 'Can you help me?'],
  ['A crab ran off with it!', 'Can you find it?'],
  ['I hid it, and I hid it too well!', 'Where is it?'],
];
const GOT_IT = ['You got it! Thank you!', 'Yes! That is the one!', 'I missed it so much! Thank you!', 'You are the best!'];
const lostIt = (riddle, n = 0) => `${LOST[n % LOST.length][0]} ${riddle} ${LOST[n % LOST.length][1]}`;
const lostNews = name => `${name} came too, and lost something! Go and talk.`;
// A riddle for this level, and the places for the friend and the three things.
function makeErrand(riddles, cells) {
  const { text, word, opts } = pick(riddles);
  return { text, good: word, words: shuffle(opts), at: cells[0], cells: cells.slice(1, 4), asked: false, tried: [] };
}

// ---------- in the game ----------
let errand = null;
function newErrand() {
  errand = null;
  const pals = neighbors().filter(i => THEMES[i] !== theme());
  if (!pals.length || inRoom() || portalOpen() || seeking().length || guest) return; // one errand at a time
  const open = flood(new Map([...map.blocked, ...map.doors.map(d => [d, WALL])]), map.start),
    busy = new Set(world.quest.flatMap(x => x.cells)),
    free = map.free.filter(c => open.has(c) && !busy.has(c) && !map.blocked.has(c + W) && apart(c, map.start) > 1),
    cells = spread(free, 4, 3),
    all = LEVELS.slice(0, puzzleLevel()).findLast(l => l.riddles?.length).riddles,
    seen = all.filter(r => r.opts.every(picFor)); // for someone who does not read yet
  if (cells.length === 4) errand = { ...makeErrand(listening() && seen.length ? seen : all, cells), who: pals[world.seed % pals.length] };
}
function askErrand() {
  errand.asked = true;
  // like the questions: first a try, unless these words are not taught yet
  const quiet = !(voice === 'any' || listening() || errand.tried.length || (levels.read === 1 && inPart()));
  speakUp(nameOf(errand.who), lostIt(errand.text, world.seed), boss(errand.who, 'happy'), quiet);
}
// After each step.
function meetErrand() {
  if (!errand) return;
  if (errand.asked ? me.cell === errand.at : apart(me.cell, errand.at) <= 1) return askErrand();
  const i = errand.asked ? errand.cells.indexOf(me.cell) : -1,
    word = errand.words[i];
  if (i < 0 || errand.tried.includes(word)) return;
  if (word !== errand.good) {
    errand.tried.push(word);
    beep(220);
    return askErrand();
  }
  const pay = ERRAND_PAY[errand.tried.length];
  logEvent('errand', `${word}, for ${nameOf(errand.who)}`, 0, errand.tried.length);
  record('read', 0, !errand.tried.length);
  addGems(pay);
  burst(X(me.cell), Y(me.cell) - 10, 40, PARTY, 100);
  beep(523, 659, 784, 1047);
  const { who } = errand;
  errand = null;
  speakUp(`${nameOf(who)} +${pay} 💎`, GOT_IT[world.seed % GOT_IT.length], boss(who, 'happy'));
  save();
}
function addErrand(list, t, small) {
  if (!errand) return;
  const { who, at, cells, words, asked, tried } = errand,
    hop = calm ? 0 : Math.sin(t * 3);
  list.push([
    Y(at),
    () => {
      shadow(X(at), Y(at) - 1, 13);
      mini(boss(who, 'happy'), X(at), Y(at) - 1 - Math.abs(hop) * 2, 0.45);
      label(asked ? '💬' : '❗', X(at), Y(at) - 27 + hop, small, '#ffe14d', !asked);
    },
  ]);
  if (!asked) return;
  cells.forEach((c, i) => {
    ctx.fillStyle = INK;
    ctx.fillRect(X(c) - 8, Y(c) - 9, 16, 9);
    ctx.fillStyle = tried.includes(words[i]) ? '#a3a7b5' : '#ff8ac4';
    ctx.fillRect(X(c) - 7, Y(c) - 8, 14, 6);
    if (!tried.includes(words[i]))
      list.push([
        2000,
        () => {
          const pic = listening() && picFor(words[i]);
          label(pic || words[i], X(c), Y(c) - 14 + hop * 0.8, small * (pic ? 1.7 : 1.15), '#ffd1ec');
        },
      ]);
  });
}
