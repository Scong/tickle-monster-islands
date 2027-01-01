// Reading levels 1 to 6 come in small parts: one new spelling pattern at a time, and then the whole level together.
// A part only uses words whose patterns were taught already, so a new reader can sound out all of it.

const LONG_OW = /^(snow|grow|show|slow|low|row|blow|flow|throw|yellow|own|bowl|glow|crow)s?$/;
// For each part: its name, the words it teaches, and extra sentences. In a sentence with a gap, the first option is right.
const LEVEL_PARTS = [
  [
    {
      name: 'a, as in cat',
      teaches: /a/,
      fill: `The man has a ___. | van ran sad
        Dad ran to the ___. | van sad had
        The cat ___ to me. | ran hat jam
        He has jam and ___. | ham had ran
        The pig was ___. | fat ran hat
        I can ___ the pan. | tap hat sad
        She had a ___ and a cap. | hat sad ran
        Dad was ___ at the rat. | mad map ham`,
      silly:
        '+A man can nap.|-A van can nap.|+Dad can pat a cat.|-A hat can pat a cat.|+A man can tap a pan.|-Jam can nap.|+A cat can be fat.|-A map can wag.',
    },
    {
      name: 'i, as in pig',
      teaches: /i/,
      fill: `The pig is ___. | big bit him
        I can ___ in the van. | sit pig his
        The ant ___ the man. | bit big pin
        Fig can ___ a pit. | dig wig lid
        Tap the ___ of the can. | lid did hit
        The cat ran and ___. | hid him big
        I had a ___ of his jam. | bit big did
        Pip has a big ___. | wig did sit`,
      silly:
        '+A kid can sit.|-A pig can zip a bag.|+A man can dig a pit.|-A wig can hit a man.|+A lid can fit a can.|-A map can dig.|-A pin can sip jam.|+A pig can be big.',
    },
    {
      name: 'o, as in dog',
      teaches: /o/,
      fill: `The pot is ___. | hot hop top
        The dog sat on a ___. | log hot not
        Fig the fox can ___. | hop hot box
        The cat is on ___ of the box. | top hop hot
        Fig got a big ___ of jam. | pot hot not
        The ham is in the pan, ___ in the bag. | not dot hot
        The fox hid in the ___. | fog got hot`,
      silly:
        '+A fox can hop on a log.|-A log can hop on a fox.|+A pot can be hot.|-A box can jog.|+A dog is not a cat.|-You can nap in a pot.|+You can sit on a log.|-A mop can hop to Mom.',
    },
    { name: 'u, as in bus', teaches: /u/ },
    { name: 'e, as in hen', teaches: /e/ },
  ],
  [
    {
      name: 'll and ss, as in bell',
      teaches: /ll|ss|ff|zz/,
      fill: `Fig ran up the ___. | hill will fill
        I ___ get on the bus. | will well hill
        The mud is a big ___. | mess miss mass
        Did you ___ the dog to sit? | tell fell bell
        The dog is not ___. He is in bed. | well bell tell
        I can ___ the jug to the top. | fill fell hill
        Tap the ___ and he will let you in. | bell tell sell
        A bug can ___. | buzz bell bill`,
      silly:
        '+A bug can buzz.|-A hill can run.|+You can fill a cup.|-A bell can kiss a pig.|+You can run up a hill.|-You can sell the sun.|+Mom can kiss a kid.|-A hen can sell a van.',
    },
    {
      name: 'ck, as in duck',
      teaches: /ck|qu/,
      fill: `The duck can ___. | quack quick quit
        Put the lunch in my ___. | pack pick peck
        The dog will ___ me. | lick luck lock
        The hen can ___ at a bug. | peck pack puck
        He is ___ in bed. | sick sack sock
        The kid can ___ it to me. | kick lock neck
        ___ the van so no cat can get in. | Lock Luck Lick
        My ___ has a red dot on it. | sock sick lick`,
      silly: '-A rock can quack.|+You can kick a can.|+A duck can get wet.|-A sock has a neck and a back.|+You can pack a bag.',
    },
    {
      name: 'sh, as in ship',
      teaches: /sh/,
      fill: `I ___ I had a pet. | wish wash dish
        ___ the lid. | Shut Shop Ship
        The cat had fish in a ___. | dish wish hush
        The duck hid in the ___. | shed shut wish
        Do not ___! It is wet. | rush ship shell
        We got a hat at the ___. | shop shut hush
        The ___ has ten men on it. | ship shut wish
        I had to ___ to get the bus. | rush shed dish`,
      silly: '+You can wash a dish.|-A shed can run and hop.|+A fish is not a duck.',
    },
    {
      name: 'ch, as in chick',
      teaches: /ch/,
      silly:
        '+You can get chips at a shop.|-A chick can chop a ship.|+A chick can peck.|-A rock has a chin.|+A kid has a chin.|-Lunch can run up a hill.|+You can chat to Mom.',
    },
    { name: 'th, as in bath', teaches: /th|wh/ },
    { name: 'ng, as in ring', teaches: /ng/ },
  ],
  [
    {
      name: 's and a friend, as in sled',
      teaches: /^s[cklmnptw]/,
      fill: `The dog can ___ the fish. | smell spell still
        The van will ___ at the shop. | stop step spot
        Do not ___ on the wet mat. | slip slam snap
        We had a ___ of chips. | snack snap snug
        The dog has a red ___ on his back. | spot spin stop
        The duck can ___ to me. | swim swam slim
        The van got ___ in the mud. | stuck stick stack
        I can ___ on one leg. | spin slid slim`,
      silly:
        '+You can slip in mud.|-A snack can swim.|+A dog can sniff a sock.|-A sled can smell fish.|+You can skip to the shop.|-You can spin a hill.|+A step can be wet.|-You can snack on a sled.',
    },
    {
      name: 'l blends, as in flag',
      teaches: /^(bl|cl|fl|gl|pl|spl)/,
      fill: `Ten ___ six is a lot. | plus plum plug
        I was ___ to get a hug. | glad glass flag
        The ship has a red ___. | flag flat flap
        I bit into a red ___. | plum plus glad
        Fill the ___ to the top. | glass glad class
        The ___ said ten, so I got up. | clock block flock
        The fish will flip and ___. | flop flag plug`,
      silly:
        '+A flag can be red and black.|-A plum can clap.|+You can sip from a glass.|-A clock has ten legs and a chin.|+You can clap if you are glad.|-You can plug in a duck.|-A flag can flip a van.|+A block can be flat.',
    },
    {
      name: 'r blends, as in frog',
      teaches: /^(br|cr|dr|fr|gr|pr|tr|[st]hr|str|scr|spr)/,
      fill: `The ___ sat in the wet grass. | frog from drip
        Do not ___ the glass! | drop drum grin
        The ___ has ten bricks on it. | truck trick track
        The dog did a ___ for me. | trick truck track
        Fig has a red ___. | dress press grass
        I can hit a ___ with a stick. | drum drop drip
        Gus will ___ snacks to the ship. | bring brick crab
        The cat will ___ the fish and run. | grab grin grub`,
      silly: '+A frog can sit on a log.|-A brick can trick you.|+You can trip on a rock.|-A dress can grin and run.',
    },
    { name: 'end blends, as in tent', teaches: /(nd|nt|nk|mp|st|sk|ft|lt|lk|lp|lf|ct|pt|xt)(s|ed)?$/ },
  ],
  [
    {
      name: 'a and magic e, as in cake',
      teaches: /a[^aeiou]e[ds]?$/,
      fill: `Fig ___ a plum cake. | made mad mat
        Shut the ___ so the pig can not run off. | gate gap game
        I ___ up at six. | wake wave cake
        We swam in the ___. | lake lack late
        Do not be ___ for the bus. | late lake gate
        Dave is not the ___ as Jake. | same sale tame
        What is the ___ of your cat? | name game same
        The ___ hid in the grass. | snake shake snack
        I ___ the plate to the sink. | take tack tape`,
      silly:
        '+A snake has no legs.|-A snake can skate on a plate.|+You can swim in a lake.|-A cake can wake up and run.|+A plane has two wings.|-You can shake hands with a lake.|+You can put a cake on a plate.',
    },
    {
      name: 'i and magic e, as in bike',
      teaches: /i[^aeiou]e[ds]?$/,
      fill: `I can ___ a bike. | ride rid side
        The cat will ___ in the box. | hide hid hike
        It is ___ to go to bed. | time Tim tame
        I ___ you a lot. | like lime lake
        She has ___ kites and I have six. | nine line lime
        Gus and Fig sat in a ___ to get lunch. | line lime lane
        Take a big ___ of the cake. | bite bit bike`,
    },
    { name: 'o and magic e, as in bone', teaches: /o[^aeiou]e[ds]?$/ },
    {
      name: 'u and magic e, as in cube',
      teaches: /u[^aeiou]e[ds]?$/,
      fill: `He has a ___ he made from a stick. | flute flat cute
        That cat is so ___! | cute cut cube
        Hum the ___ with me. | tune tub tube
        It is a ___. Do not run in the hall. | rule tune flute
        The ___ has six sides. | cube cub cute
        Can I ___ your pen? | use us fuse
        The bug hid in a long ___. | tube tub tune`,
      silly:
        '+A cube has six sides.|-A flute can hike up a hill.|+You can hum a tune.|-A tune can ride a bike.|+You can use a pen to make a line.|-You can use a snake as a flute.|+A dog can be cute.',
    },
    { name: 'soft c and g, as in mice', teaches: /[cg]e|ph|kn|wr/ },
  ],
  [
    {
      name: 'ee and ea, as in tree',
      teaches: /ee|ea/,
      fill: `I brush my ___ at nine. | teeth tenth tree
        We ___ lunch at one. | eat each seat
        The grass is ___. | green greet grin
        I can ___ a ship on the lake. | see seat seem
        Did you ___ well? | sleep sheep slept
        A ___ fell from the tree. | leaf leave lead
        The ___ has a hive. | bee bean beat
        Can I ___ this page to you? | read reach real`,
      silly:
        '+A sheep can eat grass.|-A tree has three feet.|+A leaf can be green.|-A bee can read to a sheep.|+You sleep in a bed.|-Green beans can speak.|+You can swim in the sea.|-You can eat a street.',
    },
    {
      name: 'ai and ay, as in rain',
      teaches: /ai|ay/,
      fill: `The ___ ran on its tracks. | train trail tray
        We can ___ in the sand. | play plate pail
        The cat has a long gray ___. | tail trail team
        It is a wet day. I see ___. | rain ran ray
        Can I ___ at your home? | stay stain stray
        ___ the gate red. | Paint Plain Pain
        Put the cups on the ___. | tray trail train`,
      silly:
        '+Rain can make you wet.|-A snail can win a race with a train.|+You can paint a gate.|-A tray can play the flute.|+A snail leaves a trail.|-You can mail a lake.',
    },
    {
      name: 'oa and ow, as in boat',
      teaches: { test: x => /oa/.test(x) || LONG_OW.test(x) },
      silly:
        '+A boat can float.|-A goat can drive a boat.|+You can eat toast.|-Soap can grow on a tree.|+A road can be long.|-Snow is hot.|+Grass can grow.',
    },
    {
      name: 'oo and ew, as in moon',
      teaches: /oo|ew|ue$/,
      fill: `We swim in the ___. | pool pole pull
        I can ___ lunch for Mom. | cook coat coal
        I have a loose ___. | tooth toad booth
        Read a ___ to me. | book boot boat
        We can see the seals at the ___. | zoo moo too
        It will be time for lunch ___. | soon spoon moon
        Mud got in my ___. | boot root moon`,
      silly: '+You can eat with a spoon.|-A spoon can read a book.|+You can cook food.|-A boot can chew food.|-The moon is made of boots.',
    },
    {
      name: 'ou, ow and oy, as in cloud',
      teaches: { test: x => /ou|oi|oy/.test(x) || (/ow/.test(x) && !LONG_OW.test(x)) },
      fill: `The ___ has milk for us. | cow coat crow
        Do not ___ in the house. | shout sheet shot
        The ___ ate the cheese. | mouse mouth moist
        I ___ a coin in the grass. | found fond round
        The ___ hid the sun. | cloud clown cow
        Sit ___ and eat. | down town gown`,
      silly: '+A cow can moo.|-A mouse can eat a house.|+You can shout.|-A cloud can count to ten.|+A toy can be round.',
    },
    {
      name: 'igh and ie, as in light',
      teaches: /igh|ie/,
      fill: `I need a ___ to see in the cave. | light lie fight
        The moon is ___. | bright brain bring
        My boots are too ___. | tight tied tree
        The kite is up ___. | high sigh tight
        I had a slice of peach ___. | pie tie lie
        He had on a red ___. | tie tight lie
        We sleep at ___. | night light tight`,
      silly:
        '+The sun is bright.|-A pie can fight a tie.|+A light can help you see at night.|-A kite can eat a pie.|+You can eat a slice of pie.',
    },
  ],
  [
    {
      name: 'ar, as in star',
      teaches: /ar/,
      fill: `The sky was ___ at night. | dark dart park
        We play at the ___. | park pack part
        The shark has ___ teeth. | sharp shape shark
        The cow lives on a ___. | farm far harm
        Dad drove the ___ to town. | car card far
        I can see a ___ in the sky. | star start stay
        The dog will ___ at the cat. | bark back bank
        The rock is too ___ to crack. | hard harm yard`,
      silly:
        '+A shark can swim.|-A star can drive a car.|+A car has wheels.|-A farm can sit on a cat.|+You can play in the yard.|-A shark can park a car.|+It is dark at night.',
    },
    {
      name: 'or, as in corn',
      teaches: /or/,
      fill: `The ___ ran to the farm. | horse horn short
        I eat with a ___. | fork form fort
        The ___ had a lot of rain. | storm stork store
        The kid is tall, not ___. | short shore sort
        We pop ___ to eat. | corn cord core
        I was ___ in May. | born barn bore
        The rose has a sharp ___. | thorn torn north`,
      silly:
        '+A horse can run.|-A horse can eat with a fork.|+You can eat corn.|-A storm is a kind of cake.|+A storm can be loud.|-A fork can snore.|+A horse has four legs.',
    },
    { name: 'er, ir and ur, as in bird', teaches: /er|ir|ur/ },
    { name: 'two beats, as in rabbit', teaches: /[aeiou]([bdfglmnprtz])\1[aeiouy]|cket/ },
  ],
];
// Words that break the pattern their letters show, or have more to them than the part. They wait for the whole level.
const LATER = [
  /^$/,
  /^$/,
  /^(basket|children|plastic|insect)$/,
  /^(have|give|live|love|come|some|done|gone|one|none|were|there|where|move|lose|june|clothes|people)$/,
  /^(bread|head|dread|great|heard|break|key|again|said|breath|weather|steady|ready|heavy|soup|could|would|should|touch|young|country|cousin|shoulder|blood|friend|view|beautiful|school|teacher|yellow)$/,
  /^(war|warm|water|work|word|world|worm|chair|chairs|hair|stairs|air|fair|pair|bear|wear|near|hear|ear|year|tear|their|heart|early|earth|learn|fire|wire|tire|carrot|parrot|sorry|orange|forest|squirrel|worry|garden|garlic|carton|art|mother|father|other|brother|people|eraser)$/,
];
LEVEL_PARTS.forEach((parts, i) =>
  parts.forEach(p => {
    if (p.fill) LEVELS[i].fill.push(...f(p.fill));
    if (p.silly) LEVELS[i].silly.push(...silly(p.silly));
  }),
);

// The part after the last pattern is the whole level. Levels without parts have only that one, number 0.
const lastPart = level => LEVEL_PARTS[level - 1]?.length || 0;
const partName = (level, part) =>
  lastPart(level)
    ? `Level ${level}, part ${part + 1} of ${lastPart(level) + 1}: ${LEVEL_PARTS[level - 1][part]?.name || 'all together'}`
    : `Level ${level}: ${LEVELS[level - 1].name}`;

// Words met in the levels before, or learned by heart.
const wordsOf = L => [...L.words, ...(L.more || [])].map(x => x.word.toLowerCase());
const metBefore = LEVEL_PARTS.map(
  (_, i) =>
    new Set([
      ...'a i the to of is was as has his he she we me be you my no go so do said'.split(' '),
      ...LEVELS.slice(0, i + 1).flatMap(L => L.heart?.map(x => x.word.toLowerCase()) || []),
      ...LEVELS.slice(0, i).flatMap(wordsOf),
    ]),
);
// The part that teaches a word, or the latest one that teaches any word of a text. -1 if nothing in it is new.
function partOf(level, text) {
  return Math.max(
    -1,
    ...(text.toLowerCase().match(/[a-z']+/g) || []).map(x =>
      metBefore[level - 1].has(x)
        ? -1
        : LATER[level - 1].test(x)
          ? lastPart(level)
          : LEVEL_PARTS[level - 1].findLastIndex(p => p.teaches.test(x)),
    ),
  );
}
// Everything there is to read in a word, sentence or story.
const allText = x =>
  [x.text || x.word, ...(x.opts || []), ...(x.qs || []).flatMap(q => [q.ask, ...q.opts])].join(' ').replaceAll('___', '');
// A new reader gets words first. Sentences come in bit by bit: how many, in the first parts of level 1.
const FIRST_FILL = [0.1, 0.2, 0.3];
// True or silly is a coin toss to someone who can not read it yet, so it waits for the last parts of level 1.
const sillyWaits = (level, part) => level === 1 && part < 3;
// A level with only what has been taught by the end of a part.
function levelAt(level, part = lastPart(level)) {
  const L = LEVELS[level - 1];
  if (part >= lastPart(level)) return L;
  const taught = a => a.filter(x => partOf(level, allText(x)) <= part),
    words = taught(L.words);
  return {
    ...L,
    words,
    before: words.length < 6 && level > 1 ? LEVELS[level - 2].words : [], // more pictures to choose from
    more: taught(L.more),
    fake: L.fake.filter(x => partOf(level, x) <= part),
    ...Object.fromEntries(['fill', 'silly', 'riddles', 'stories'].map(k => [k, taught(L[k])])),
    ...(level === 1 && part < FIRST_FILL.length && { fillRate: FIRST_FILL[part] }),
    ...(sillyWaits(level, part) && { silly: [] }),
    newest: a => a.filter(x => partOf(level, allText(x)) === part),
  };
}

// Eight of the last ten right moves up a part, or six in a row read alone. With three answers to pick from, guessing gets there about 1 time in 300.
// SAID: right, after the button said the sounds. That is good practice, but at most 3 of the 8 can be like that, so the letters are learned too.
// Three or fewer moves back down, and so does a start with almost nothing right.
const PART_GOAL = { right: 8, of: 10 },
  SAID = 's',
  MAX_SAID = 3;
function greens(hist, n) {
  const last = hist.slice(-n).filter(Boolean),
    alone = last.filter(x => x !== SAID).length;
  return alone + Math.min(MAX_SAID, last.length - alone);
}
function partMove(hist) {
  const all = n => hist.slice(-n).filter(Boolean).length;
  if (greens(hist, PART_GOAL.of) >= PART_GOAL.right || (hist.length >= 6 && hist.slice(-6).every(x => x && x !== SAID))) return 1;
  return (hist.length >= PART_GOAL.of && all(PART_GOAL.of) <= 3) || (hist.length >= 6 && all(6) <= 1) ? -1 : 0;
}
