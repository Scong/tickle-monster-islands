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
  OVEN = 8;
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
// Fig's bakery boat: a beach, a plank to the deck, then the captain's end. The front narrows to a point.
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
  return y === mid + 3 && (x === 9 || x === 12 || x === 15) ? OVEN + 1 : 0;
}
// A secret room under an island: three chambers in a row, with a door between each.
const ROOM_W = 22;
const roomAt = (x, y) => (y === 0 || y === 8 || (x % 7 === 0 && (y !== 4 || x % 21 === 0)) ? WALL + 1 : 0); // y 4 has the doors
// Most days it is a bakery. Now and then it is pirate day, for fun, and the boat is dressed up. The world's number decides, so all of us see the same.
const pirateDay = seed => seed % 4 === 0;
const BOAT_HELLO = ["It is Fig's bakery boat!", 'It is pirate day on the boat!'];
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
  room: {
    hello: '🗝️ A secret room! ',
    size: [ROOM_W, 9],
    start: 4 * ROOM_W + 1,
    portal: 4 * ROOM_W + 20,
    min: 100,
    at: roomAt,
    doors: [4 * ROOM_W + 7, 4 * ROOM_W + 14],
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
    icon: ' 🥐',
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
    Find things you can wear | hat cap wig bib | mud cup van log
Find words that rhyme with red | bed fed led wed | rod rob bat rug
Find words that rhyme with big | dig pig wig jig | bag bug leg bin
Find words that rhyme with sun | run fun bun spun | sin ten pan mud
Find words that start with m | mat mud mop map | net hat sun cup
Find things that are alive | cat pig bug hen | cup bed hat van
Find things for a kitchen | pan cup pot jug | dog sun bus log`),
  sorts(
    `Find words that start with sh | ship shell shop shed | chip shy? thin sock
    Find words that end with ck | duck sock kick back | dish bath much ring
    Find words that rhyme with ring | king sing wing thing | song rich pink rash
    Find words that start with ch | chip chin chat chop | ship thin shed sock
    Find words that end with sh | fish dish wish rash | fill duck bath sick
    Find words that rhyme with sock | rock lock dock shock | sack luck sick shop
Find words that start with th | thin thick think thud | chin ship tin duck
Find words that end with ng | ring sang long hung | rich wish duck path
Find words that end with th | bath path moth with | back dish rang hat
Find words that rhyme with back | sack rack pack tack | sick bank bath lock
Find words that rhyme with dish | fish wish swish squish | dash chip rich thin
Find the animals | duck chick fish moth | dish ship rock bath`.replace('shy?', 'chat'),
  ),
  sorts(`Find words that start with st | stop step stamp stick | slip spot snack trip
    Find words that end with nd | hand pond sand wind | tent milk jump nest
    Find the animals | frog crab skunk squid | drum flag tent plug
    Find words that start with cr | crab crash crust crisp | clap drum grab club
    Find words that end with mp | jump lamp stamp camp | hand sink desk lift
    Find words that rhyme with best | nest test west chest | fast lost dust sent
Find words that start with fl | flag flat flip flop | frog plug slip clap
Find words that start with tr | trip truck trap trot | drip twig crab step
Find words that end with st | nest best lost fast | nets bend jump left
Find words that rhyme with clap | snap trap map flap | clip stop drum plan
Find ways to move | jump skip swim run | lamp drum nest milk
Find words that end with nt | tent plant hunt mint | hand milk best lamp`),
  sorts(`Find words that rhyme with cake | lake snake bake shake | bike rock cape luck
    Find words with a long i sound | bike time slide five | bit rose lid fish
    Find words that rhyme with bone | cone stone phone zone | bun nose ton bus
    Find words with a long o sound | home rope nose joke | hop pot hot fox
    Find words that rhyme with bike | like hike strike spike | bake lake kite big
    Find the animals | snake whale mole mice | kite cube plate stone
Find words that rhyme with game | name same flame tame | gum time home mole
Find words with a long a sound | cake gate name wave | cat bag five hope
Find words with a long u sound | cube mule cute huge | cub mud bone kite
Find words that rhyme with nine | line pine mine shine | nose pin cane time
Find words that rhyme with nose | rose hose those chose | nice base tube ride
Find things you can eat | grape cake rice lime | stone rope cube tire`),
  sorts(`Find words that rhyme with rain | train plane chain brain | run ran rail moon
    Find words that rhyme with bee | tree key sea three | bed boat they pie
    Find words that rhyme with boat | goat coat note float | boot out bat road
    Find words that rhyme with feet | meat sheet street heat | feed boat bait fit
    Find words with the ow sound in cow | house cloud brown mouse | snow boat coat rope
    Find things you can eat | toast meat peach cream | road train cloud coat
Find words that rhyme with moon | spoon soon noon June | man cone moan foot
Find words that rhyme with day | play gray weigh they | die key toy sea
Find words that rhyme with snow | toe go grow though | now cow boo two
Find words that rhyme with blue | shoe chew zoo two | blow bee toe pie
Find the animals | goat sheep toad bee | coat sheet road tree
Find words that rhyme with night | kite bright bite right | neat net nine gate`),
  sorts(`Find words with the ar sound in car | star farm shark garden | bird corn water fork
    Find the animals | tiger zebra monkey turtle | pencil rocket hammer guitar
    Find words that rhyme with sir | her fur stir blur | star for hair fire
    Find words with the or sound in corn | fork storm horse short | farm bird shark turn
    Find the people | farmer doctor teacher driver | carrot rocket garden winter
    Find words with two beats | tiger pencil rabbit button | shark fork dinosaur banana
Find things you can wear | jacket mitten sweater slipper | kitten ladder monkey pepper
Find things you can eat | carrot butter pepper cookie | rocket ladder mitten tiger
Find words that rhyme with car | star far jar guitar | care war fur door
Find words that rhyme with door | four more store roar | car hour fur doctor
Find words that rhyme with bird | word heard third herd | bark board beard cord
Find words with a double letter | rabbit hammer kitten yellow | tiger robot camel lemon
Find words where c says s | city cent pencil ice | cactus carrot picnic uncle`),
  sorts(`Find words where un means not | unhappy unfair unkind unlucky | uncle under until union
    Find words that end with less | fearless harmless useless endless | lesson careful blessing helpful
    Find the people | teacher farmer singer painter | water summer butter ladder
    Find words made from two words | rainbow cupcake snowman backpack | banana monkey pencil carrot
    Find words that mean do it again | replay rewrite refill rebuild | really ready reason reptile
Find words where pre means before | preheat preview preschool prepay | pretty press pretend present
Find words that end with ful | joyful helpful hopeful powerful | fearless useless kindness lucky
Find words where dis means not | dislike disagree dishonest disobey | dish distance discuss dinner
Find words for more than one | foxes children mice geese | dress bus glass lens
Find words that tell about the past | jumped ran slept went | jump sing running sleeps
Find the weather words | snowstorm rainfall sunshine thunder | cupcake backpack toothbrush doorbell`),
  sorts(
    `Find words with three beats | banana dinosaur umbrella volcano | rabbit elephant's? helicopter rocket
    Find the foods | pineapple broccoli hamburger spaghetti | saxophone telescope ambulance calendar
    Find words that mean very big | enormous gigantic massive colossal | miniature invisible delicate narrow
    Find words with four beats | caterpillar helicopter alligator motorcycle | banana umbrella elephant octopus
    Find the animals | crocodile kangaroo butterfly chimpanzee | microscope hamburger umbrella tornado
    Find words that mean happy | joyful delighted cheerful merry | miserable furious exhausted nervous
Find the jobs | astronaut librarian scientist engineer | telescope library science engine
Find words that mean very small | tiny miniature microscopic teeny | enormous average ordinary gigantic
Find words that mean sad | miserable gloomy sorrowful heartbroken | cheerful curious furious confident
Find the science tools | microscope telescope thermometer magnet | saxophone hamburger umbrella elephant
Find words with five beats | refrigerator hippopotamus imagination electricity | helicopter caterpillar dinosaur butterfly
Find words for ways to walk | wander stroll march stride | whisper gobble shiver scribble
Find the music words | violin orchestra melody guitar | volcano avocado medicine envelope`.replace("elephant's?", 'pencil'),
  ),
  sorts(`Find words where gh is silent | though daughter thought light | laugh rough cough enough
Find words where gh says f | laugh rough tough cough | though bought night dough
Find words that rhyme with through | blue shoe knew two | though cough bough toe
Find words that rhyme with cow | bough now plow allow | though cough rough low
Find words that start with a silent letter | knee gnome wrist knight | king nose rest giant
Find words that rhyme with caught | bought taught thought fought | count laugh through coat
Find the family words | daughter aunt cousin niece | doubt ocean choir guess
Find words where ch says k | choir chaos anchor echo | chair machine peach chef`),
  sorts(`Find words that mean careful | cautious prudent wary vigilant | reckless hasty careless rash
Find words that mean talkative | chatty garrulous loquacious gabby | laconic silent reserved mute
Find words that mean brave | courageous valiant fearless daring | timid cowardly anxious meek
Find words built from bio, meaning life | biology biography antibiotic biosphere | bicycle bishop binoculars billion
Find words built from graph, meaning write | autograph paragraph biography calligraphy | grapes gravity gratitude grateful
Find words built from port, meaning carry | transport export portable import | porridge porcupine portrait popular
Find words that mean hard to understand | obscure cryptic baffling confusing | obvious plain lucid evident
Find words that start with a silent letter | pneumonia psychology knowledge gnarled | perfume kettle gentle whistle
Find words that mean stubborn | obstinate headstrong unyielding dogged | flexible agreeable obliging pliant`),
];
const NUM = 'zero one two three four five six seven eight nine ten'.split(' ');
const PLACE = ['first', 'second', 'last'];
// Clues to a number: one plain set for levels 3 and 4, more for level 5 up.
const EASY_CLUE = {
  1: 'how many noses a cat has',
  2: 'how many legs a hen has',
  3: 'one more than two',
  4: 'how many legs a dog has',
  5: 'how many toes are on a foot',
  6: 'how many legs an ant has',
  7: 'how many days are in a week',
  8: 'two less than ten',
  9: 'three more than six',
};
const RIDDLE = {
  1: ['how many noses you have', 'how many horns a unicorn has', 'how many moons go around the Earth'],
  2: ['how many wings a bird has', 'how many wheels a bike has', 'half of four', 'how many eyes an owl has'],
  3: ['how many sides a triangle has', 'how many bears Goldilocks met', 'how many wheels a tricycle has'],
  4: ['how many legs a horse has', 'how many seasons are in a year', 'how many sides a square has', 'half of eight'],
  5: ['how many toes are on one foot', 'half of ten', 'how many cents are in a nickel', 'how many arms most starfish have'],
  6: ['how many legs an insect has', 'half of a dozen', 'how many strings most guitars have', 'how many faces a cube has'],
  7: ['how many days are in a week', 'how many dwarfs lived with Snow White', 'three less than ten'],
  8: ['how many legs a spider has', 'how many arms an octopus has', 'how many sides a stop sign has', 'two fours added together'],
  9: ['one less than ten', 'three threes added together', 'how many squares are in a tic-tac-toe grid', 'half of eighteen'],
};
// From level 9 only the first sign gives a number. The others lead on from it, so the signs must be put together.
function chainClues([a, b, c]) {
  const from = (n, m, place) =>
    n === m
      ? `the same as the ${place}`
      : n === 2 * m
        ? `double the ${place}`
        : `${NUM[Math.abs(n - m)]} ${n > m ? 'more' : 'less'} than the ${place}`;
  return [pick(RIDDLE[a]), from(b, a, 'first'), c === a + b ? 'the first two added together' : from(c, b, 'second')];
}
const SUSPECT = {
  // words for the parts of a character, matching PARTS in art.js
  kind: ['kid', 'cat', 'bunny', 'frog', 'bear', 'dino', 'robot'],
  top: ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'black'],
  hat: ['no hat', 'cap', 'bow', 'party hat', 'crown'],
};
// Harder clues, from level 9: the reader works out the color or the animal.
const HINTS = {
  top: ['a ripe tomato', 'a carrot', 'a ripe banana', 'fresh grass', 'a clear sky', 'an eggplant', 'a flamingo', 'a lump of coal'],
  kind: [
    'an ordinary human being',
    'an animal that purrs',
    'an animal with long, floppy ears',
    'an animal that began life as a tadpole',
    'an animal that sleeps through the winter',
    'a creature that died out long ago',
    'a machine',
  ],
};
const LOOT = [
  ['kite', '🪁'],
  ['crown', '👑'],
  ['key', '🔑'],
  ['robot', '🤖'],
  ['teddy', '🧸'],
  ['cookie', '🍪'],
  ['book', '📕'],
  ['ball', '⚽'],
  ['cake', '🎂'],
  ['gem', '💎'],
  ['drum', '🥁'],
  ['map', '🗺️'],
  ['bell', '🔔'],
  ['ring', '💍'],
];
const NAMES = ['Max', 'Kim', 'Peg', 'Ben', 'Dot', 'Gus', 'Jen', 'Zed', 'Ted', 'Nan', 'Rex', 'Viv', 'Tom', 'Fay', 'Lou', 'Ivy'];

function spread(cells, n, gap) {
  // n cells that are not too close together
  for (; ; gap--) {
    const out = [];
    for (const c of shuffle(cells)) if (out.length < n && out.every(o => apart(o, c) >= gap)) out.push(c);
    if (out.length === n || gap < 1) return out;
  }
}
// Words from level 9 up that fit a puzzle, each with its meaning.
const hardWords = (level, longest) =>
  LEVELS[level - 1].words
    .filter(x => /^[a-z]{4,}$/.test(x.word) && x.word.length <= longest)
    .map(x => ({ word: x.word, means: meaning(x.word) }))
    .filter(x => x.means.length <= 76);
const aOr = word => (/^[aeiou]/.test(word) ? 'an ' : 'a ') + word;
const STAGES = {
  lock(cells, level, n, notes) {
    const st = lockStage(notes, level);
    return { ...st, cells: spread(cells, st.texts.length, 3) };
  }, // only in secret rooms
  secret(cells, level, n, notes) {
    return { ...secretStage(level, notes), cells: spread(cells, 4, 3) }; // 3 signs with the key, then the message
  },
  jobs(cells, level, n) {
    return { type: 'jobs', cells: spread(cells, n, 3) };
  }, // one spot for each player
  spell(cells, level) {
    // Hard words have no picture, so their meaning is the clue.
    const { word, pic } = rested(
      level > 8
        ? hardWords(level, 10).map(x => ({ word: x.word, pic: `"${x.means}"` }))
        : LEVELS[level - 1].words.filter(x => x.pic && x.word.length >= 3 && x.word.length <= 8),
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
    const say = d =>
      level <= 2
        ? NUM[d]
        : level <= 4
          ? pick([`one ${d > 4 ? 'less' : 'more'} than ${NUM[d > 4 ? d + 1 : d - 1]}`, EASY_CLUE[d]])
          : pick(RIDDLE[d]);
    const clues = level < 9 ? digits.map(say) : chainClues(digits);
    return {
      type: 'code',
      code: Number(digits.join('')),
      texts: clues.map((x, i) => `The ${PLACE[i]} number is ${x}.`),
      cells: spread(cells, 4, 3),
    };
  },
  order(cells, level) {
    // a story in four parts, out of order. good: where each part is, in the right order.
    const parts = rested(ORDERS[level < 4 ? level - 1 : level < 5 ? 2 : level < 9 ? (level >> 1) + 1 : level < 11 ? 6 : 7], x => x[0]),
      texts = shuffle(parts);
    return { type: 'order', texts, good: parts.map(x => texts.indexOf(x)), cells: spread(cells, 4, 4) };
  },
  trail(cells, level) {
    // three riddles, one after another. texts: the riddles. good: where each answer is.
    if (level > 8) {
      // the riddle is what the word means
      const nine = shuffle(hardWords(level, 10)).slice(0, 9),
        words = shuffle(nine.map(x => x.word)),
        picked = nine.slice(0, 3);
      return {
        type: 'trail',
        texts: picked.map(x => x.means),
        words,
        good: picked.map(x => words.indexOf(x.word)),
        cells: spread(cells, 9, 3),
      };
    }
    for (;;) {
      const picked = shuffle(LEVELS[level - 1].riddles).slice(0, 3),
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
        how = level < 5 ? 0 : level < 9 ? 1 : 2; // how hard the clues are to read
      const facts = [
        [
          `It has ${aOr(SUSPECT.top[me.top])} top.`,
          `Someone saw the hider in ${aOr(SUSPECT.top[me.top])} shirt.`,
          `The hider wore a shirt the color of ${HINTS.top[me.top]}.`,
          l => l.top === me.top,
        ],
        me.hat
          ? [
              'It has a hat on.',
              'The hider was wearing something on their head.',
              'The wind nearly blew something off the head of the hider.',
              l => l.hat > 0,
            ]
          : [
              'It has no hat.',
              "Nothing was on top of the hider's head.",
              'The rain fell straight onto the bare head of the hider.',
              l => l.hat === 0,
            ],
        ...shuffle(SUSPECT.kind.keys ? [...SUSPECT.kind.keys()].filter(k => k !== me.kind) : []).map(k => [
          `It is not a ${SUSPECT.kind[k]}.`,
          `We are sure the hider is not a ${SUSPECT.kind[k]}.`,
          `Whoever did it, it was not ${HINTS.kind[k]}.`,
          l => l.kind !== k,
        ]),
      ];
      let left = suspects.map(x => x.look);
      const texts = [],
        checks = [];
      for (const [fits, ...says] of shuffle(facts).map(f => [f[3], ...f])) {
        const next = left.filter(fits);
        if (next.length < left.length) {
          left = next;
          texts.push(says[how]);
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
  { layout: 'river', stages: ['secret'] },
  { layout: 'maze', stages: ['order'] },
  { layout: 'ship', stages: ['sort', 'mystery'] },
  { layout: 'castle', stages: ['sort', 'secret'] },
  { layout: 'lake', stages: ['jobs'] },
  { layout: 'maze', stages: ['trail'] },
  { layout: 'castle', stages: ['spell', 'mystery'] },
];
// After the last one the game is beaten, and every island is a surprise. They come in rounds of the same length.
const ROUND = ADVENTURES.length;
const roundOf = island => Math.ceil(island / ROUND);
const placeOf = island => ((island - 1) % ROUND) + 1;
const islandName = island => `${island > ROUND ? `Round ${roundOf(island)}:` : 'Island'} ${placeOf(island)} of ${ROUND}`;
const PUZZLES = Object.keys(STAGES).filter(k => k !== 'lock');
// The first locks ask about the notebook, if it has pages everyone here can read. The rest is new each time.
const secretRoom = withLock => ({
  layout: 'room',
  stages: [...(withLock ? ['lock'] : []), ...shuffle(['secret', 'code', 'mystery', 'order', 'trail'])].slice(0, 3),
});
function adventure(island) {
  if (island <= ROUND) return ADVENTURES[island - 1];
  const maps = Object.keys(LAYOUTS).filter(k => k !== 'room' && (LAYOUTS[k].doors || !twistOf(island).puzzles)),
    layout = island % ROUND ? pick(maps) : 'castle'; // each round ends at a castle
  return { layout, stages: shuffle(PUZZLES).slice(0, LAYOUTS[layout].doors ? 2 : roll(0, 4) ? 1 : 0) };
}
// Puzzles for when somebody here does not read words yet (level 0): pictures and sounds in place of the ones made of words.
// Mysteries, codes, spelling and star jobs stay, as the voice and the letters are enough for those.
const SOUND_STAGES = {
  // three words, each as sounds to push together: c · a · t
  blends(cells) {
    const words = [];
    for (const { word, pic } of shuffle(LEVELS[0].words))
      if (pic && word.length === 3 && soundsIn(word).length === 3 && word !== 'egg' && words.length < 6 && !words.some(x => alike(x, word)))
        words.push(word);
    return {
      type: 'trail',
      pics: true,
      texts: words.slice(0, 3).map(x => soundsIn(x).join(' · ')),
      words,
      good: [0, 1, 2],
      cells: spread(cells, 6, 3),
    };
  },
  // three pictures that rhyme, or start the same
  same(cells) {
    const rhyme = Math.random() < 0.5,
      all = rhyme ? RHYMES : STARTS,
      group = rested(
        all.filter(g => g.length > 2),
        g => g[0].word,
      ),
      [it, ...good] = shuffle(group).slice(0, 4),
      bad = shuffle(all.filter(g => g !== group && g[0].word[0] !== it.word[0] && !twins(g[0].word[0], it.word[0])))
        .slice(0, 6 - good.length)
        .map(pick),
      words = shuffle([...good, ...bad].map(x => x.word));
    return {
      type: 'sort',
      pics: true,
      pic: it.pic,
      ask: `Find the ones that ${rhyme ? 'rhyme with' : 'start like'} ${it.word}`,
      words,
      good: good.map(x => words.indexOf(x.word)),
      cells: spread(cells, 6, 3),
    };
  },
};
const IN_SOUNDS = { trail: 'blends', order: 'blends', secret: 'blends', sort: 'same', lock: 'same' };
// What the voice says for a line of a puzzle. Sounds with dots in between are said one by one.
const sayLine = text => (/^\S+( · \S+)+$/.test(text) ? saySounds(text.split(' · ')) : text);
const ROOMY = 40; // enough open places to spread a puzzle over
// Build each stage in the part of the map players can reach by then.
function makeQuest(names, map, level, players = 1, notes = []) {
  const seen = new Set();
  return names.map((name, i) => {
    const open = flood(new Map([...map.blocked, ...map.doors.slice(i).map(d => [d, WALL])]), map.start);
    const all = map.free.filter(c => open.has(c) && !seen.has(c)),
      clear = all.filter(c => !map.blocked.has(c + W)), // a tree or a rock in front would hide what stands here
      cells = clear.length >= ROOMY ? clear : all;
    for (const c of open.keys()) seen.add(c);
    if (!level && IN_SOUNDS[name]) return SOUND_STAGES[IN_SOUNDS[name]](cells);
    return STAGES[name](cells, level || 1, players, notes);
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

// How to do each thing, said when the goal above the map is tapped (js/goal.js).
const GOAL_HOW = {
  jobs: 'Walk to a star and do the job.',
  spell: 'Walk on the letters, one by one.',
  sort: 'Walk to a word. Does it fit?',
  order: 'Walk to the signs and read them.',
  trail: 'Walk to the word that fits.',
  lock: 'Walk to a lock and read it.',
  signs: 'Walk to the signs and read them.',
  pics: 'Walk to a picture. Does it fit?',
  gems: 'Walk to the gems.',
  laugh: 'Get a question right to make it laugh!',
  rainbow: 'Walk to the rainbow.',
  steps: 'You need steps! Get a question right.',
  last: 'You read all the signs! Now pick one.',
};
// Said when a puzzle starts.
const QUEST_NEWS = {
  jobs: () => '⭐ Star jobs! Everyone take a star spot!',
  spell: () => '🔤 Walk on the letters to spell the picture!',
  sort: () => '🧺 Word hunt! Split up and find the right words!',
  code: () => '🔐 Locked in! Read the signs to find the code!',
  lock: () => `🔒 The locks ask about ${whoseBook()} notebook 📓!`,
  secret: () => '🔣 A secret message! Find the 3 signs that crack it!',
  order: () => '📜 Mixed-up story! Find what comes first!',
  trail: st => `🗝️ ${st.pics ? 'Push the sounds together!' : 'Riddle trail!'} ${st.texts[0]}`,
  mystery: st => `🔎 Mystery! Someone hid the ${st.thing} ${st.pic}!`,
};
