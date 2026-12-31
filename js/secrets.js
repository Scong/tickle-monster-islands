// Secret messages in the monsters' own writing. Each symbol stands for one sound, or for one part of a long word.
// One chapter for each step in reading. Every chapter is read in order, and together they tell of a secret party.
const secrets = s =>
  s
    .trim()
    .split('\n')
    .map(l => {
      const [ask, parts] = l.split('|').map(x => x.trim());
      return { ask, parts: parts.split('-') };
    });
const SECRETS = [
  secrets(`Psst! It is hot. Get the ___! | f-a-n
    The map is in my ___. | h-a-t
    Do not tell the ___! | c-a-t
    Put the jam in the ___. | p-o-t
    The big pig is in the ___. | m-u-d
    Run and get a ___. | n-e-t
    We will hop in the ___. | v-a-n
    Do not tell! It is a big ___! | b-u-n`),
  secrets(`Meet me at the ___. | sh-o-p
    Bring a big red ___. | d-r-u-m
    We need six ___ for the job. | ch-i-ck-s
    Do not step on the ___! | f-r-o-g
    The gift is under a ___. | r-o-ck
    Hush! I can hear a ___. | d-u-ck
    The bun will be as big as a ___! | sh-e-d
    Get set! We will jump up at the ___. | b-e-ll`),
  secrets(`The party is at the ___. | b-ea-ch
    We will sail there in a ___. | b-oa-t
    Hide behind the tall ___. | t-r-ee
    Bring bread, jam and ___. | m-ea-t
    Keep this note away from the ___! It ate the last one. | g-oa-t
    We go when we see the ___. | m-oo-n
    If there is ___, we will eat in the cave. | r-ai-n
    The cake is as white as ___. | s-n-ow`),
  secrets(`Look for the door with a silver ___. | s-t-ar
    Turn left at the old red ___. | b-ar-n
    Say the password at the door. It is ___. | c-or-n
    Somebody left a trail! Sweep up the ___. | d-ir-t
    A little ___ told me the humans suspect nothing. | b-ir-d
    Wear your best ___ to the party. | sh-ir-t
    If they ask, say we were hiding from a ___. | sh-ar-k
    After dark, light every lamp on the ___. | p-or-ch`),
  secrets(`The dragon wants to sing. This is very ___. | un-help-ful
    Be ___ with the balloons. One pop and they will hear us! | care-ful
    The ghost lost the plan. We must ___ it. | re-write
    Our first cake was ___. Even the troll said no. | taste-less
    The humans must not ___ us too soon. | dis-cover
    Nobody can stop us now. We are ___! | fear-less
    The yeti came early and is being very ___. | play-ful
    The knot on the gift is tight. Do not ___ it yet! | un-tie`),
  secrets(`We were ___, until somebody tickled us. | un-friend-ly
    Some said that a party for humans was ___. | un-think-able
    Yet their kindness to monsters is ___. | re-mark-able
    Crossing eleven islands is a great ___. | achieve-ment
    We admit that running off with the gems was ___. | dis-honest
    Any ___ about the surprise is the parrot's fault. | mis-understand-ing
    Your reading has become ___. | un-beat-able
    Come at sunset. Your ___ is our gift to you. | friend-ship`),
];
// What the monsters say at the party after each chapter.
const THANKS = [
  'Ta-da! We got a fan, a big bun and a pot of jam. It is all for you. You are a top pal!',
  'Ta-da! The bell rang, so we all jumped up! Six chicks hit the big red drum for you. Thanks for the fun!',
  'Surprise! We came by boat to see you. There is meat, bread and a cake as white as snow. The goat ate one note, but we saved you a seat!',
  'Surprise! You followed the silver star and found our door. The corn is hot and the porch lamps are lit. Thank you for being so kind to us!',
  'Surprise! Our new cake is not tasteless at all. You were playful and fearless, and you were never unkind. Thank you for rereading every note!',
  'Surprise! It is sunset, and the whole island is here. Once we were unfriendly, and you answered with laughter. Every word you read brought us closer. Thank you for your friendship!',
];
// Words that start the same, so the first letter is not enough.
const NEAR = Object.fromEntries(
  `fan:fin,fat hat:ham,hit cat:can,cut pot:pop,pit mud:mug,mad net:nap,nut van:vat,vet bun:bus,bug
    shop:ship,shot drum:drop,drip chicks:chips,chops frog:from,frost rock:rack,rob duck:dock,dust shed:shelf,shell bell:belt,bed
    beach:bead,beast boat:boast,bow tree:treat,train meat:meal,mean goat:goal,grow moon:mood,mow rain:raid,rail snow:snail,sneeze
    star:start,stir barn:bark,born corn:cord,cork dirt:dart,dark bird:birth,burn shirt:shark,short shark:sharp,shirt porch:port,pork
    unhelpful:unhappy,unfair careful:careless,caring rewrite:rewind,reread tasteless:tasteful,tasty discover:disagree,dislike fearless:fearful,fearsome playful:player,playing untie:untidy,unzip
    unfriendly:unfairly,unfamiliar unthinkable:unthinking,unthankful remarkable:removable,remarked achievement:achieving,achiever dishonest:dishonor,disinterest misunderstanding:misunderstood,misleading unbeatable:unbearable,unbeaten friendship:friendly,friendless`
    .split(/\s+/)
    .map(x => [x.split(':')[0], x.split(':')[1].split(',')]),
);
const SYMBOLS = ['🌙', '⭐', '🔥', '🍄', '🐚', '🌵', '⚡', '🍀', '🔔', '🧊'];
// The hardest chapter for a level. Its sounds are all taught by then.
const secretBand = level => [0, 0, 0, 1, 1, 2, 3, 4, 4][level] ?? 5;
const wordOf = x => x.parts.join('');
const secretText = ({ ask, parts }, gap = parts.join('')) => ask.replace('___', gap);
// A page of the detective notebook: a secret message ('s0-3') or a mystery that was solved ('m-cake').
const noteOf = st => (st?.type === 'secret' ? st.thing : st?.type === 'mystery' ? `m-${st.thing}` : '');
// A message that is not in the notebook yet. Once they all are, any from this level's chapter.
function secretStage(level, notes) {
  const top = secretBand(level),
    unread = b => SECRETS[b].findIndex((_, i) => !notes.includes(`s${b}-${i}`)),
    open = SECRETS.map((_, b) => b).filter(b => b <= top && unread(b) >= 0),
    // by turns: the earliest chapter with a page missing, and the one for this level
    band = open.length ? (secretPages(notes).length % 2 && open.includes(top) ? top : open[0]) : top,
    all = SECRETS[band],
    n = open.length ? unread(band) : all.indexOf(rested(all, x => x.ask)),
    { ask, parts } = all[n],
    extra = shuffle([...new Set(all.flatMap(x => x.parts))].filter(x => !parts.includes(x))).slice(0, Math.max(2, 6 - parts.length)),
    tiles = shuffle([...parts, ...extra]),
    near = NEAR[wordOf(all[n])],
    others = shuffle(all.map(wordOf).filter(x => x !== wordOf(all[n]) && !near.includes(x))).slice(0, 3),
    marks = shuffle(SYMBOLS),
    symbol = x => marks[tiles.indexOf(x)],
    lost = band === 5 ? pick([parts[0], parts.at(-1)]) : '', // the hardest keys have a hole, but not in the middle, where two words could fit
    texts = [0, 1, 2].map(i =>
      tiles
        .filter((_, k) => k % 3 === i)
        .map(x => `${symbol(x)} = ${x === lost ? '?' : x}`)
        .join('   '),
    );
  return {
    type: 'secret',
    ask,
    words: parts,
    letters: shuffle([wordOf(all[n]), ...near, ...others]),
    pic: parts.map(symbol).join(' '),
    texts,
    thing: `s${band}-${n}`,
    code: 1,
  };
}
// Locks for a secret room: each asks for the missing word of a page in the notebook.
const LOCKS = 2; // pages with secret messages needed to open a room
const secretPages = notes =>
  notes
    .map(n => n.match(/^s(\d)-(\d)$/))
    .filter(Boolean)
    .map(([, b, i]) => ({ band: Number(b), n: Number(i), ...SECRETS[b][i] }));
const lockPages = (notes, level) => secretPages(notes).filter(x => x.band <= secretBand(level));
function lockStage(notes, level) {
  const pages = shuffle(lockPages(notes, level)).slice(0, 3),
    words = pages.map(wordOf),
    more = shuffle(pages.flatMap(x => SECRETS[x.band].map(wordOf))).filter(x => !words.includes(x));
  return {
    type: 'lock',
    texts: pages.map(x => `Part ${x.band + 1}, page ${x.n + 1}: ${x.ask}`),
    words,
    letters: shuffle([...words, ...new Set(more)].slice(0, 6)),
    good: pages.map((_, i) => i),
  };
}
// What the voice says for a sign of the key. Nothing, if a part has no sound of its own on a clip.
const keySounds = text => {
  const parts = text.split('   ').map(x => x.split(' = ')[1]),
    same = { c: 'k', ck: 'k', ll: 'l' };
  return parts.every(x => /^([a-pr-z]|sh|ch|ck|ll)$/.test(x)) ? parts.map(x => `/${same[x] || x}/.`).join(' ') : '';
};
