// Sounds: before reading. Hearing rhymes and first sounds, matching sounds to letters, then pushing sounds together into a word.
// The voice says everything, and the answers are pictures or single letters.
const groups = text => text.split('|').map(g => w(g.trim()));
const RHYMES = groups(
  `cat:🐱 hat:🎩 bat:🦇 rat:🐀 | hen:🐔 pen:🖊️ ten:🔟 | dog:🐶 frog:🐸 | box:📦 fox:🦊 | cake:🎂 snake:🐍 | bee:🐝 tree:🌳 key:🔑
  star:⭐ car:🚗 guitar:🎸 | bear:🐻 pear:🍐 chair:🪑 | goat:🐐 boat:⛵ coat:🧥 | house:🏠 mouse:🐭 | moon:🌙 spoon:🥄 balloon:🎈 | king:🤴 ring:💍
  sock:🧦 clock:⏰ | duck:🦆 truck:🚚 | whale:🐳 snail:🐌 | nose:👃 rose:🌹 | bed:🛏️ bread:🍞 | rain:🌧️ train:🚂 | phone:📱 bone:🦴 | shell:🐚 bell:🔔 | egg:🥚 leg:🦵`.replace(
    /\n/g,
    '|',
  ),
);
const STARTS = groups(
  `sun:☀️ sock:🧦 soap:🧼 | moon:🌙 mouse:🐭 milk:🥛 monkey:🐵 | bus:🚌 bed:🛏️ bear:🐻 banana:🍌 | cat:🐱 cake:🎂 cup:🥤 car:🚗 key:🔑 | dog:🐶 duck:🦆 dice:🎲
  fish:🐟 fox:🦊 fire:🔥 | hat:🎩 horse:🐴 house:🏠 hammer:🔨 | pig:🐷 pizza:🍕 pen:🖊️ panda:🐼 | tiger:🐯 tent:⛺ turtle:🐢 taco:🌮 | lion:🦁 leaf:🍃 lemon:🍋
  rabbit:🐰 robot:🤖 rocket:🚀 ring:💍 | nose:👃 nut:🥜 net:🥅 | goat:🐐 guitar:🎸 ghost:👻 gift:🎁 | wolf:🐺 watch:⌚ watermelon:🍉`.replace(
    /\n/g,
    '|',
  ),
);
const SOUNDS = [
  { name: 'Rhymes' },
  { name: 'First sounds' },
  { name: 'First letters' },
  { name: 'Missing letters' },
  { name: 'Blend the sounds' },
  { name: 'First words' },
];
const BLEND = 5; // the level where reading begins: c, a, t is cat
// Letters that sound or look too much alike to be fair choices together.
const TWINS = ['ck', 'ckq', 'cs', 'sz', 'gj', 'bd', 'bp', 'dp', 'pq', 'ei', 'mn', 'vf', 'uv'];
const twins = (a, b) => TWINS.some(t => t.includes(a) && t.includes(b));
// The sound of a letter by itself, as /m/: a real person says these (see tools/sounds). Only for words that spell each sound the usual way.
const soundOf = letter => `/${letter === 'c' ? 'k' : letter}/.`;
const lettersFor = right => {
  const from = 'aeiou'.includes(right) ? 'aeiou' : 'bcdfghjklmnprstvw';
  const picked = [right];
  for (const x of shuffle([...from])) if (picked.length < 3 && !picked.some(p => p === x || twins(p, x))) picked.push(x);
  return picked.map(word => ({ word }));
};
function soundQuestion(level, last) {
  const base = { talk: true, free: true, style: 'pics' };
  if (level < 3) {
    const all = level === 1 ? RHYMES : STARTS,
      it = rested(
        all.flat().filter(x => 'sound' + level + x.word !== last?.key),
        x => x.word,
      ),
      mine = all.find(g => g.includes(it)),
      right = pick(mine.filter(x => x !== it)),
      // The wrong pictures come from two other groups, and never start like the word, or with a sound close to it.
      wrong = shuffle(all.filter(g => g !== mine))
        .map(pick)
        .filter(x => x.word !== it.word && x.word[0] !== it.word[0] && (level === 1 || !twins(x.word[0], it.word[0])))
        .slice(0, 2);
    const ask = level === 1 ? `Which one rhymes with ${it.word}?` : `Which one starts like ${it.word}?`;
    return {
      ...base,
      key: 'sound' + level + it.word,
      ask: level === 1 ? '👂 Which one rhymes?' : '👂 Which one starts the same?',
      prompt: it.pic,
      lead: ask,
      names: true,
      answer: right.word,
      after:
        level === 1 ? `${it.word}, ${right.word}. They rhyme!` : `${soundOf(it.word[0])} ${it.word}, ${right.word}. They start the same!`,
      opts: [right, ...wrong].map(x => ({ word: x.word, label: x.pic })),
    };
  }
  if (level === 3) {
    const it = rested(
      STARTS.flat().filter(x => 'letter' + x.word !== last?.key),
      x => x.word,
    );
    const like = pick(STARTS.flat().filter(x => x !== it && x.word[0] === it.word[0])); // key has none
    return {
      ...base,
      style: '',
      key: 'letter' + it.word,
      ask: '👂 What letter does it start with?',
      prompt: it.pic,
      lead: `${it.word}. Can you hear the first sound? ${soundOf(it.word[0])} ${it.word}. What letter does ${it.word} start with?`,
      answer: it.word[0],
      after: `${like ? `${it.word}, ${like.word}. They start the same! ` : ''}${soundOf(it.word[0])} ${it.word} starts with ${it.word[0]}`,
      opts: lettersFor(it.word[0]),
    };
  }
  if (level >= BLEND) return blendQuestion(level, last);
  // egg has two of the same letter, and gem starts with the sound of j
  const it = rested(
      LEVELS[0].words.filter(x => x.word.length === 3 && !['egg', 'gem'].includes(x.word) && 'gap' + x.word !== last?.key),
      x => x.word,
    ),
    at = Math.floor(Math.random() * 3);
  return {
    ...base,
    style: 'big',
    key: 'gap' + it.word,
    ask: '👂 What letter is missing?',
    prompt: `${it.pic} ${it.word.slice(0, at)}_${it.word.slice(at + 1)}`,
    lead: `${it.word}. What letter is missing in ${it.word}?`,
    answer: it.word[at],
    after: `${[...it.word].map(soundOf).join(' ')} ${it.word}`,
    opts: lettersFor(it.word[at]),
  };
}
// Three sounds make a word. First the voice says the sounds, and never the word or the pictures, or an ear could do it without any reading.
// Once that goes well the voice waits: the child says the sounds, and can tap a letter to hear just that one.
// Later the wrong pictures share letters with the word, so a look at the first letter is not enough.
function blendQuestion(level, last, words = LEVELS[0].words) {
  const all = words.filter(x => x.pic).filter(x => soundsIn(x.word).length === 3 && !['egg', 'gem'].includes(x.word)),
    it = rested(
      all.filter(x => 'blend' + x.word !== last?.key),
      x => x.word,
    ),
    near = shuffle(all.filter(x => x !== it && !alike(x.word, it.word))).sort(
      (a, b) => looksLike(b.word, it.word) - looksLike(a.word, it.word),
    ),
    said = saySounds(soundsIn(it.word)),
    hear = level === BLEND,
    // To begin with the other pictures sound nothing like it. After 4 of the last 5 right they get close: hen, pen, hat.
    sure = !hear || hist.sounds?.slice(-5).filter(Boolean).length >= 4,
    others = sure ? near.slice(0, 4) : near.filter(x => x.word[0] !== it.word[0]).slice(-6);
  return {
    talk: hear && !sure,
    free: true,
    open: !sure,
    cue: 'Say each sound. What is it?',
    letters: soundsIn(it.word),
    style: 'pics',
    key: 'blend' + it.word,
    ask: hear && !sure ? '👂 Push the sounds together! What is it?' : '👀 Say each sound. Tap the picture.',
    prompt: hear ? [...it.word].join(' · ') : it.word,
    lead: said,
    names: hear,
    answer: it.word,
    after: `${said} ${it.word}`,
    opts: [it, ...shuffle(others).slice(0, 2)].map(x => ({ word: x.word, label: x.pic })),
  };
}
// The voice names the pictures in the order they are shown.
const sayAll = q => (q.lead ? { ...q, say: q.lead + (q.names && !q.letters ? ` ${q.opts.map(o => o.word).join('. ')}.` : '') } : q);
// A star job made from a sound question, for children who are not reading yet. Easier ones go back a level, then drop an answer.
function soundJob(level, ease = 0) {
  const q = soundQuestion(Math.max(1, level - ease)),
    show = o => o.label || o.word,
    right = q.opts.find(o => o.word === q.answer),
    opts = shuffle(q.opts.filter(o => o === right || ease < level || o !== q.opts.find(x => x !== right)));
  return { mode: 'choose', title: q.ask, text: q.prompt, answer: show(right), opts: opts.map(show), say: sayAll({ ...q, opts }).say };
}
// The picture for a word, if the game has one.
const picFor = word => [...LEVELS.flatMap(l => l.words), ...RHYMES.flat(), ...STARTS.flat()].find(x => x.word === word && x.pic)?.pic || '';
