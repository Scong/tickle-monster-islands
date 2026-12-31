// What an island is: maps, puzzles, character jobs and monster rules. No drawing and no network.

// The size of the island everyone is on. makeMap sets it.
let W = 15,
  H = 10;
const MAX_CELLS = 25 * 17;

// Cells are numbers: y * W + x. Returns Map(cell -> previous cell) in nearest-first order.
function flood(blocked, from) {
  const prev = new Map([[from, null]]);
  for (const c of prev.keys()) {
    const x = c % W;
    for (const n of [x > 0 && c - 1, x < W - 1 && c + 1, c >= W && c - W, c < W * (H - 1) && c + W])
      if (n !== false && !blocked.has(n) && !prev.has(n)) prev.set(n, c);
  }
  return prev;
}
function path(blocked, from, to) {
  const prev = flood(blocked, from),
    out = [];
  if (!prev.has(to)) return out;
  for (let c = to; c !== from; c = prev.get(c)) out.unshift(c);
  return out;
}

// Map kinds: 0 to 2 are the theme's trees and rocks, WATER and WALL can't be chopped.
const WATER = 3,
  WALL = 4,
  TOWER = 5,
  RAIL = 6,
  MAST = 7,
  CANNON = 8;
const xy = c => [c % W, Math.floor(c / W)];
const apart = (a, b) => Math.abs((a % W) - (b % W)) + Math.abs(Math.floor(a / W) - Math.floor(b / W));
// The castle: grass, a moat, walls with a tower on each corner, a courtyard, then the throne room.
const CASTLE = { left: 4, right: 20, top: 1, bottom: 11, inner: 5, gate: 12 };
function castleAt(x, y, rnd) {
  const { left, right, top, bottom, inner, gate } = CASTLE;
  if (x < left - 1 || x > right + 1 || y > bottom + 1) return Math.abs(x - gate) > 1 && rnd() < 0.14; // trees, but never in front of the bridge
  if (x === gate && y >= inner) return 0; // bridge, gate and inner door
  if (x < left || x > right || y < top || y > bottom) return WATER + 1;
  if ((x === left || x === right) && (y === top || y === bottom)) return TOWER + 1;
  return x === left || x === right || y === top || y === bottom || y === inner ? WALL + 1 : 0;
}
// The pirate ship: a beach, a plank to the deck, then the captain's end. The front narrows to a point.
const SHIP = { left: 7, mid: 6, inner: 17 };
const onShip = (x, y) => x >= SHIP.left && Math.abs(y - SHIP.mid) <= Math.min(4, 4 - (x - 21) * 0.7);
function shipAt(x, y, rnd) {
  const { left, mid, inner } = SHIP;
  if (x < 5) return y !== mid && rnd() < 0.12;
  if (y === mid && x <= left) return 0; // the plank
  if (!onShip(x, y)) return WATER + 1;
  if (y === mid && x === inner) return 0;
  if (x === inner || !onShip(x - 1, y) || !onShip(x + 1, y) || !onShip(x, y - 1) || !onShip(x, y + 1)) return RAIL + 1;
  if (y === mid - 3 && (x === 10 || x === 14)) return MAST + 1;
  return y === mid + 3 && (x === 9 || x === 12 || x === 15) ? CANNON + 1 : 0;
}
const LAYOUTS = {
  meadow: { start: 5 * W + 7, min: 95, at: (x, y, rnd) => rnd() < 0.2 },
  lake: {
    start: 5 * W,
    min: 80,
    at: (x, y, rnd, s) => (((x - 7) / 4.6) ** 2 + ((y - 4.5) / 2.7) ** 2 < 0.9 + Math.sin(x * 2 + s) * 0.2 ? WATER + 1 : rnd() < 0.13),
  },
  river: {
    start: 5 * W + 1,
    min: 90,
    at: (x, y, rnd, s) =>
      Math.abs(x - 7 - Math.round(Math.sin(y * 0.8 + s) * 1.4)) < 1
        ? y === 1 + (s % 3) || y === 6 + (s % 3)
          ? 0
          : WATER + 1
        : rnd() < 0.15,
  },
  maze: { start: 4 * W + 6, min: 65, at: (x, y, rnd) => x % 2 && y % 2 },
  castle: {
    size: [25, 17],
    start: 15 * 25 + 12,
    portal: 3 * 25 + 12,
    min: 200,
    at: castleAt,
    doors: [11 * 25 + 12, 5 * 25 + 12],
    bridges: [12 * 25 + 12],
    icon: ' 🏰',
    hello: '🏰 A castle! ',
  },
  ship: {
    size: [28, 13],
    start: 6 * 28 + 2,
    portal: 6 * 28 + 21,
    min: 130,
    at: shipAt,
    doors: [6 * 28 + 7, 6 * 28 + 17],
    bridges: [6 * 28 + 5, 6 * 28 + 6],
    icon: ' 🏴‍☠️',
    hello: '🏴‍☠️ Ahoy! A pirate ship! ',
  },
};
// 'at' answers false/0 for open ground, true for a random tree or rock, or a kind + 1.
function makeMap(seed, gems, style = 'meadow') {
  const rnd = rng(seed),
    L = LAYOUTS[style] || LAYOUTS.meadow,
    s = seed % 1000;
  [W, H] = L.size || [15, 10];
  for (;;) {
    const blocked = new Map(),
      doors = L.doors || [],
      bridges = [...(L.bridges || [])];
    for (let c = 0; c < W * H; c++) {
      const [x, y] = xy(c),
        k = L.at(x, y, rnd, s),
        kind = Math.floor(rnd() * 3);
      if (k) blocked.set(c, k === true || k === 1 ? kind : k - 1);
      if (style === 'maze' && x % 2 && y % 2 && rnd() < 0.8) {
        // each hedge post grows one arm
        const arm = [c - 1, x < W - 1 ? c + 1 : c, c - W, y < H - 1 ? c + W : c][Math.floor(rnd() * 4)];
        blocked.set(arm, kind);
      }
    }
    if (style === 'river')
      for (let c = 0; c < W * H; c++)
        if (blocked.get(c - 1) !== WATER && !blocked.has(c) && blocked.get(c - W) === WATER && blocked.get(c + W) === WATER)
          bridges.push(c);
    const start = L.start;
    blocked.delete(start);
    const reach = [...flood(blocked, start).keys()];
    if (reach.length < L.min) continue;
    const portal = L.portal ?? reach[reach.length - 1];
    // Nothing hides behind the big monster that sits on the portal.
    const [px, py] = xy(portal),
      hidden = c => {
        const [x, y] = xy(c);
        return Math.abs(x - px) <= 2 && py - y <= 4 && y - py <= 1;
      };
    const spots = shuffle(
      reach.slice(4).filter(c => c !== portal && !hidden(c) && !doors.includes(c)),
      rnd,
    );
    const count = Math.min(Math.max(gems, 0), 15),
      items = spots.slice(0, count).map(cell => ({ cell, kind: 'gem' }));
    items.push({ cell: spots[spots.length - 1], kind: 'chest' });
    return { blocked, start, portal, items, doors, bridges, free: spots.slice(count, -1) };
  }
}

// ---------- quests: puzzles that are solved by reading ----------
// A quest is a list of stages. In a castle or a ship, solving a stage opens the next door.
const sorts = s =>
  s
    .trim()
    .split('\n')
    .map(l => {
      const [ask, good, bad] = l.split('|').map(x => x.trim());
      return { ask, good: good.split(' '), bad: bad.split(' ') };
    });
const SORTS = [
  sorts(`Find words that rhyme with cat | hat bat rat mat | hot bed sun pig
    Find words that rhyme with bug | rug hug mug jug | bag big leg rat
    Find the animals | pig hen fox dog | cup bed hat jet
    Find words that rhyme with pin | fin win bin tin | pan sun net bug
    Find words that rhyme with hop | mop top pop cop | map cup hip tap
    Find things you can wear | hat cap wig bib | mud cup van log`),
  sorts(
    `Find words that start with sh | ship shell shop shed | chip shy? thin sock
    Find words that end with ck | duck sock kick back | dish bath much ring
    Find words that rhyme with ring | king sing wing thing | song rich pink rash
    Find words that start with ch | chip chin chat chop | ship thin shed sock
    Find words that end with sh | fish dish wish rash | fill duck bath sick
    Find words that rhyme with sock | rock lock dock shock | sack luck sick shop`.replace('shy?', 'chat'),
  ),
  sorts(`Find words that start with st | stop step stamp stick | slip spot snack trip
    Find words that end with nd | hand pond sand wind | tent milk jump nest
    Find the animals | frog crab skunk squid | drum flag tent plug
    Find words that start with cr | crab crash crust crisp | clap drum grab club
    Find words that end with mp | jump lamp stamp camp | hand sink desk lift
    Find words that rhyme with best | nest test west chest | fast lost dust sent`),
  sorts(`Find words that rhyme with cake | lake snake bake shake | bike rock cape luck
    Find words with a long i sound | bike time slide five | bit rose lid fish
    Find words that rhyme with bone | cone stone phone zone | bun nose ton bus
    Find words with a long o sound | home rope nose joke | hop pot hot fox
    Find words that rhyme with bike | like hike strike spike | bake lake kite big
    Find the animals | snake whale mole mice | kite cube plate stone`),
  sorts(`Find words that rhyme with rain | train plane chain brain | run ran rail moon
    Find words that rhyme with bee | tree key sea three | bed boat they pie
    Find words that rhyme with boat | goat coat note float | boot out bat road
    Find words that rhyme with feet | meat sheet street heat | feed boat bait fit
    Find words with the ow sound in cow | house cloud brown mouse | snow boat coat rope
    Find things you can eat | toast meat peach cream | road train cloud coat`),
  sorts(`Find words with the ar sound in car | star farm shark garden | bird corn water fork
    Find the animals | tiger zebra monkey turtle | pencil rocket hammer guitar
    Find words that rhyme with sir | her fur stir blur | star for hair fire
    Find words with the or sound in corn | fork storm horse short | farm bird shark turn
    Find the people | farmer doctor teacher driver | carrot rocket garden winter
    Find words with two beats | tiger pencil rabbit button | shark fork dinosaur banana`),
  sorts(`Find words where un means not | unhappy unfair unkind unlucky | uncle under until union
    Find words that end with less | fearless harmless useless endless | lesson careful blessing helpful
    Find the people | teacher farmer singer painter | water summer butter ladder
    Find words made from two words | rainbow cupcake snowman backpack | banana monkey pencil carrot
    Find words that mean do it again | replay rewrite refill rebuild | really ready reason reptile`),
  sorts(
    `Find words with three beats | banana dinosaur umbrella volcano | rabbit elephant's? helicopter rocket
    Find the foods | pineapple broccoli hamburger spaghetti | saxophone telescope ambulance calendar
    Find words that mean very big | enormous gigantic massive colossal | miniature invisible delicate narrow
    Find words with four beats | caterpillar helicopter alligator motorcycle | banana umbrella elephant octopus
    Find the animals | crocodile kangaroo butterfly chimpanzee | microscope hamburger umbrella tornado
    Find words that mean happy | joyful delighted cheerful merry | miserable furious exhausted nervous`.replace("elephant's?", 'pencil'),
  ),
];
const NUM = 'zero one two three four five six seven eight nine ten'.split(' ');
const PLACE = ['first', 'second', 'last'];
const RIDDLE = {
  1: 'how many noses you have',
  2: 'how many wings a bird has',
  3: 'how many sides a triangle has',
  4: 'how many legs a horse has',
  5: 'how many toes are on one foot',
  6: 'how many legs an insect has',
  7: 'how many days are in a week',
  8: 'how many legs a spider has',
  9: 'one less than ten',
};
const SUSPECT = {
  // words for the parts of a character, matching PARTS in art.js
  kind: ['kid', 'cat', 'bunny', 'frog', 'bear', 'dino', 'robot'],
  top: ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'black'],
  hat: ['no hat', 'cap', 'bow', 'party hat', 'crown'],
};
const LOOT = [
  ['cake', '🎂'],
  ['gem', '💎'],
  ['drum', '🥁'],
  ['map', '🗺️'],
  ['bell', '🔔'],
  ['ring', '💍'],
];
const NAMES = ['Max', 'Kim', 'Peg', 'Ben', 'Dot', 'Gus', 'Jen', 'Zed'];

function spread(cells, n, gap) {
  // n cells that are not too close together
  for (; ; gap--) {
    const out = [];
    for (const c of shuffle(cells)) if (out.length < n && out.every(o => apart(o, c) >= gap)) out.push(c);
    if (out.length === n || gap < 1) return out;
  }
}
const STAGES = {
  jobs(cells, level, n) {
    return { type: 'jobs', cells: spread(cells, n, 3) };
  }, // one spot for each player
  spell(cells, level) {
    const { word, pic } = rested(
      LEVELS[Math.min(level, 8) - 1].words.filter(x => x.pic && x.word.length >= 3 && x.word.length <= 8),
      x => x.word,
    );
    const extra = shuffle([...'aeioustmprln'].filter(c => !word.includes(c))).slice(0, 2);
    const letters = shuffle([...word, ...extra]);
    return { type: 'spell', word, pic, letters, cells: spread(cells, letters.length, 2) };
  },
  sort(cells, level) {
    const { ask, good, bad } = rested(SORTS[Math.min(level, SORTS.length) - 1], x => x.ask),
      words = shuffle([...good, ...bad]);
    return { type: 'sort', ask, words, good: good.map(g => words.indexOf(g)), cells: spread(cells, 8, 3) };
  },
  code(cells, level) {
    const digits = [0, 0, 0].map(() => roll(1, 9));
    const say = d => (level <= 2 ? NUM[d] : level <= 4 ? `one ${d > 4 ? 'less' : 'more'} than ${NUM[d > 4 ? d + 1 : d - 1]}` : RIDDLE[d]);
    return {
      type: 'code',
      code: Number(digits.join('')),
      texts: digits.map((d, i) => `The ${PLACE[i]} number is ${say(d)}.`),
      cells: spread(cells, 4, 3),
    };
  },
  order(cells, level) {
    // a story in four parts, out of order. good: where each part is, in the right order.
    const parts = rested(ORDERS[level < 4 ? level - 1 : Math.min(ORDERS.length - 1, (level >> 1) + 1)], x => x[0]),
      texts = shuffle(parts);
    return { type: 'order', texts, good: parts.map(x => texts.indexOf(x)), cells: spread(cells, 4, 4) };
  },
  trail(cells, level) {
    // three riddles, one after another. texts: the riddles. good: where each answer is.
    for (;;) {
      const picked = shuffle(LEVELS[Math.min(level, 8) - 1].riddles).slice(0, 3),
        words = shuffle(picked.flatMap(r => r.opts));
      if (new Set(words).size === 9)
        return {
          type: 'trail',
          texts: picked.map(r => r.text),
          words,
          good: picked.map(r => words.indexOf(r.word)),
          cells: spread(cells, 9, 3),
        };
    }
  },
  mystery(cells, level) {
    for (;;) {
      const kinds = shuffle([...SUSPECT.kind.keys()]),
        names = shuffle(NAMES);
      const suspects = [0, 1, 2, 3, 4].map(i => ({
        name: names[i],
        look: {
          kind: kinds[i % 4],
          skin: roll(1, 9),
          hair: roll(0, 5),
          hairColor: roll(0, 7),
          top: roll(0, 2) * 3 + 1 - roll(0, 1),
          hat: [0, 0, 1, 3, 4][roll(0, 4)],
        },
      }));
      const who = roll(0, 4),
        me = suspects[who].look,
        tricky = level >= 5;
      const facts = [
        [`The hider has a ${SUSPECT.top[me.top]} top.`, `Someone saw the hider in a ${SUSPECT.top[me.top]} shirt.`, l => l.top === me.top],
        me.hat
          ? ['The hider has a hat on.', 'The hider was wearing something on their head.', l => l.hat > 0]
          : ['The hider has no hat.', "Nothing was on top of the hider's head.", l => l.hat === 0],
        ...shuffle(SUSPECT.kind.keys ? [...SUSPECT.kind.keys()].filter(k => k !== me.kind) : []).map(k => [
          `The hider is not a ${SUSPECT.kind[k]}.`,
          `We are sure the hider is not a ${SUSPECT.kind[k]}.`,
          l => l.kind !== k,
        ]),
      ];
      let left = suspects.map(x => x.look);
      const texts = [],
        checks = [];
      for (const [easy, hard, fits] of shuffle(facts)) {
        const next = left.filter(fits);
        if (next.length < left.length) {
          left = next;
          texts.push(tricky ? hard : easy);
          checks.push(fits);
        }
        if (left.length === 1) break;
      }
      if (left.length !== 1 || texts.length !== 3) continue; // every clue must matter
      for (const x of suspects)
        x.alibi = Math.max(
          0,
          checks.findIndex(fits => !fits(x.look)),
        ); // the clue that clears them
      const [thing, pic] = rested(LOOT, x => x[0]);
      return { type: 'mystery', thing, pic, who, suspects, texts, cells: spread(cells, 8, 3) }; // 3 clues, then 5 suspects
    }
  },
};
// ---------- character jobs ----------
// Each kind of character solves its own kind of puzzle, at that player's own level. 'ease' counts requests for an easier one.
// mode 'choose': pick the answer from opts. mode 'order': tap the tiles in the order of answer.
const COLORS = [
  ['red', '🔴'],
  ['blue', '🔵'],
  ['green', '🟢'],
  ['yellow', '🟡'],
  ['purple', '🟣'],
  ['orange', '🟠'],
];
const JOBS = {
  frog(L, lvl, few) {
    // hop along a sentence
    const lines = (L.silly || [])
      .filter(x => x.word === 'true')
      .map(x => x.text)
      .concat(L.fill.map(x => x.text.replace('___', x.word)))
      .filter(x => !/\b(the|a)\b.*\b\1\b|\band\b/i.test(x)); // "The cat ran at the rat" works both ways round
    const short = lines.sort((a, b) => a.split(' ').length - b.split(' ').length),
      text = shuffle(few ? short.slice(0, 3) : short)[0];
    return { mode: 'order', title: '🐸 Hop on the words to make a sentence!', answer: text.split(' '), joiner: ' ' };
  },
  cat(L, lvl, few) {
    // sniff out the odd one
    const { ask, good, bad } = rested(SORTS[Math.min(lvl, SORTS.length) - 1], x => x.ask),
      odd = shuffle(bad)[0];
    return {
      mode: 'choose',
      title: '🐱 Sniff out the word that does not belong!',
      text: ask.replace('Find the', 'Look for').replace('Find', 'Look for') + '. Which one is wrong?',
      answer: odd,
      opts: [odd, ...shuffle(good).slice(0, few ? 1 : 3)],
    };
  },
  bunny(L, lvl, few) {
    // dig up letters
    const words = LEVELS[Math.min(lvl, 8) - 1].words
      .filter(x => x.pic && x.word.length >= 3 && x.word.length <= 9)
      .sort((a, b) => a.word.length - b.word.length);
    const { word, pic } = shuffle(few ? words.slice(0, 5) : words)[0];
    return { mode: 'order', title: '🐰 Dig up the letters in order!', text: pic, answer: [...word], joiner: '' };
  },
  bear(L, lvl, few) {
    // push the right rock
    const x = rested(L.fill, x => x.text);
    return {
      mode: 'choose',
      title: '🐻 Push the rock with the right word!',
      text: x.text,
      answer: x.word,
      opts: few ? x.opts.slice(0, 2) : x.opts,
    };
  },
  dino(L, lvl, few) {
    // smash the silly wall
    const S = LEVELS[Math.min(lvl, 8) - 1].silly,
      bad = shuffle(S.filter(x => x.word === 'silly'))[0].text;
    return {
      mode: 'choose',
      long: true,
      title: '🦕 Smash the silly one!',
      answer: bad,
      opts: [
        bad,
        ...shuffle(S.filter(x => x.word === 'true'))
          .slice(0, few ? 1 : 2)
          .map(x => x.text),
      ],
    };
  },
  robot(L, lvl, few) {
    // follow the orders
    const c = shuffle(COLORS).slice(0, few ? 2 : lvl <= 2 ? 3 : 4),
      n = c.map(x => x[0]);
    const text =
      few || lvl <= 2
        ? `Press ${n.join(', then ')}.`
        : lvl <= 4
          ? `First press ${n[0]}. Next press ${n[1]}. After that, press ${n[2]}. Press ${n[3]} last.`
          : `Finish with ${n[3]}. Start with ${n[0]}. Press ${n[2]} just before the end. Press ${n[1]} right after ${n[0]}.`;
    return { mode: 'order', title: '🤖 Beep! Follow the orders!', text, answer: c.map(x => x[1]), joiner: ' ' };
  },
  kid(L, lvl, few) {
    // listen to the islanders
    const [a, b, c] = shuffle(NAMES),
      [x, y, z] = shuffle(['a hat', 'a map', 'a cup', 'a net', 'a bag', 'a drum']);
    if (few || lvl <= 2) {
      const two = few;
      return {
        mode: 'choose',
        title: '🧒 Read what they say!',
        text: `${a} has ${x}. ${b} has ${y}.${two ? '' : ` ${c} has ${z}.`} Who has ${y}?`,
        answer: b,
        opts: two ? [a, b] : [a, b, c],
      };
    }
    if (lvl <= 4)
      return {
        mode: 'choose',
        title: '🧒 Read what they say!',
        text: `${a} gave ${x} to ${b}. Then ${b} gave it to ${c}. Who has it now?`,
        answer: c,
        opts: [a, b, c],
      };
    const top = roll(0, 1);
    return {
      mode: 'choose',
      title: '🧒 Read what they say!',
      text: `${b} is older than ${c}. ${a} is older than ${b}. Who is the ${top ? 'oldest' : 'youngest'}?`,
      answer: top ? a : c,
      opts: [a, b, c],
    };
  },
};
function makeJob(kind, level, ease = 0) {
  const lvl = Math.max(1, Math.min(level, 9) - 2 * ease); // two levels easier each time, then fewer pieces
  const job = JOBS[kind](LEVELS[lvl - 1], lvl, ease > 0 && Math.min(level, 9) - 2 * ease < 1);
  return { ...job, opts: job.opts && shuffle(job.opts), tiles: job.mode === 'order' ? shuffle(job.answer) : undefined };
}

const ADVENTURES = [
  // one per island, then round again with a new mix of maps
  { layout: 'meadow', stages: [] },
  { layout: 'lake', stages: ['spell'] },
  { layout: 'meadow', stages: ['mystery'] },
  { layout: 'castle', stages: ['jobs', 'code'] },
  { layout: 'river', stages: ['sort'] },
  { layout: 'maze', stages: ['order'] },
  { layout: 'ship', stages: ['sort', 'mystery'] },
  { layout: 'castle', stages: ['sort', 'code'] },
  { layout: 'lake', stages: ['jobs'] },
  { layout: 'maze', stages: ['trail'] },
  { layout: 'castle', stages: ['spell', 'mystery'] },
];
// After the last one the game is beaten, and every island is a surprise. They come in rounds of the same length.
const ROUND = ADVENTURES.length;
const roundOf = island => Math.ceil(island / ROUND);
const placeOf = island => ((island - 1) % ROUND) + 1;
const islandName = island => `${island > ROUND ? `Round ${roundOf(island)}:` : 'Island'} ${placeOf(island)} of ${ROUND}`;
function adventure(island) {
  if (island <= ROUND) return ADVENTURES[island - 1];
  const maps = Object.keys(LAYOUTS).filter(k => LAYOUTS[k].doors || !twistOf(island).puzzles),
    layout = island % ROUND ? pick(maps) : 'castle'; // each round ends at a castle
  return { layout, stages: shuffle(Object.keys(STAGES)).slice(0, LAYOUTS[layout].doors ? 2 : roll(0, 4) ? 1 : 0) };
}
// Build each stage in the part of the map players can reach by then.
function makeQuest(names, map, level, players = 1) {
  const seen = new Set();
  return names.map((name, i) => {
    const open = flood(new Map([...map.blocked, ...map.doors.slice(i).map(d => [d, WALL])]), map.start);
    const cells = map.free.filter(c => open.has(c) && !seen.has(c));
    for (const c of open.keys()) seen.add(c);
    return STAGES[name](cells, level, players);
  });
}

// ---------- monsters ----------
// The island monster needs this many tickles. An answer gives 1 to 3.
const tickles = (clean, streak) => (!clean ? 1 : streak >= 3 ? 3 : 2);
const bossSize = (players, island) =>
  Math.round(players * (10 + 2 * Math.min(island, 20)) * (twistOf(island)?.health || 1) * (1 + 0.05 * Math.min(roundOf(island) - 1, 10))); // a little tougher each round, as players bring more powers
// Every round after the first has a twist, and they take turns.
const TWISTS = [
  { icon: '🎭', name: 'Surprise round', gems: 3 },
  { icon: '🌙', name: 'Night round', dark: true, gems: 5 },
  { icon: '🏔️', name: 'Giant round', big: 1.2, health: 1.4, gems: 10 },
  { icon: '☔', name: 'Gem rain round', rain: true, gems: 3 }, // splats are gems
  { icon: '🐭', name: 'Tiny round', big: 0.55, quick: true, gems: 5 },
  { icon: '🧩', name: 'Puzzle round', puzzles: true, gems: 8 }, // two puzzles on every island
];
// Once each twist has had its round, they come two at a time: 30 different pairs before any comes back.
function twistOf(island) {
  const n = roundOf(island) - 2,
    many = TWISTS.length;
  if (n < 0) return null;
  const a = TWISTS[n % many];
  if (n < many) return a;
  const b = TWISTS[(n + 1 + (Math.floor(n / many - 1) % (many - 1))) % many];
  return { ...a, ...b, icon: a.icon + b.icon, name: `${a.name.replace(' round', '')} and ${b.name}`, gems: a.gems + b.gems };
}

// What each island's monster can do. Tricks build up, and none of them ever takes anything away.
// How a monster acts when tickling has to stop for a moment: it blows a bubble, hides, naps, or runs off with a gem.
const MOODS = ['bubble', 'shy', 'sleepy', 'tag'];
// After the game is beaten, a monster changes its mood each time you win it back.
const moodOf = (island, pops = 0) => (island < 4 ? 'bubble' : MOODS[(island + (island > ROUND ? pops : 0)) % 4]);
const tricks = island => ({
  splats: island >= 2,
  dash: island >= 3,
  bubbles: island < 4 ? 0 : island > ROUND ? Math.min(roundOf(island), 3) : island % 6 === 0 ? 2 : 1,
});
// Tickling stops at the next bubble point until someone pops the bubble.
function tickled(w, n) {
  if (w.shield) return w;
  const all = tricks(w.island).bubbles,
    stop = w.pops < all ? Math.ceil((w.max * (all - w.pops)) / (all + 1)) : 0;
  const hp = Math.max(stop, w.hp - n);
  return { ...w, hp, shield: hp === stop && stop > 0 };
}
