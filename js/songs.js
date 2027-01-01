// The songs. Each friend who moves in brings one, and it also plays on the islands of its kind.
// Any song can be played in any style, which changes its instruments and what goes on under the tune.
// Every bar is two seconds long, so a dance plan stays on the beat whatever is playing.
// A tune is written in steps of its scale: 1 to 9, - holds the last note, . is a rest. Spaces are between bars, and the chords are one for each bar.
const KEYS = {
  major: [0, 2, 4, 5, 7, 9, 11],
  minor: [0, 2, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  folk: [0, 2, 4, 5, 7, 9, 10],
  sand: [0, 1, 4, 5, 7, 8, 11],
  moon: [0, 2, 4, 6, 7, 9, 11],
};
const SONGS = [
  // The first six are in the same order as THEMES.
  {
    name: 'Mud Hop',
    icon: '🐸',
    wave: 'triangle',
    low: 196,
    scale: 'major',
    a: ['1.3.5.3. 1.3.5... 6.5.3.5. 2-------', '1145'],
    b: ['4.6.8.6. 5.3.1... 2.3.4.2. 1-------', '4151'],
  },
  {
    name: 'Sand Strut',
    icon: '🏜️',
    wave: 'square',
    low: 220,
    scale: 'sand',
    a: ['1.2.3-2. 1...5... 6.5.4.3. 2-3-1...', '1421'],
    b: ['5.5.6.5. 4-3-2... 3.4.5.3. 2-1-....', '1421'],
  },
  {
    name: 'Frost Waltz',
    icon: '❄️',
    wave: 'sine',
    low: 330,
    scale: 'major',
    a: ['5.35.3 8-75.. 6.46.4 5-----', '1141'],
    b: ['4.64.6 3.53.5 2-34-2 1-----', '4151'],
  },
  {
    name: 'Gum Jig',
    icon: '🍬',
    wave: 'square',
    low: 262,
    scale: 'folk',
    a: ['1.35.38.75.3 4.64.65.35.. 1.35.38.75.3 4.32.71--...', '1417'],
    b: ['8.88.79.87.5 6.66.57.65.3 8.88.79.87.5 4.32.11--...', '1471'],
  },
  {
    name: 'Lava Stomp',
    icon: '🌋',
    wave: 'square',
    low: 165,
    scale: 'minor',
    a: ['1.1.3.1. 4.3.1... 1.1.5.4. 3-1-....', '1167'],
    b: ['6.6.5.4. 5.5.4.3. 4.4.3.2. 1---5---', '6345'],
  },
  {
    name: 'Moon Float',
    icon: '🌙',
    wave: 'sine',
    low: 262,
    scale: 'moon',
    a: ['5--7 8--5 6--4 5---', '1126'],
    b: ['9--8 7--5 4--6 5---', '2157'],
  },
  {
    name: 'The Song of Pip',
    icon: '📖',
    wave: 'triangle',
    low: 262,
    scale: 'major',
    a: ['3.5.8.5. 2.5.7.5. 3.6.8.6. 4.6.5.4.', '1564'],
    b: ['6.5.4.6. 5.4.2.5. 3.4.5.3. 1---....', '4511'],
  },
  {
    name: 'Ship Shanty',
    icon: '⛵',
    wave: 'triangle',
    low: 220,
    scale: 'dorian',
    a: ['1.11.3 5.53.1 2.22.4 7--5--', '1177'],
    b: ['8.88.7 5.53.5 4.32.3 1-----', '1471'],
  },
  {
    name: 'Cloud Nap',
    icon: '☁️',
    wave: 'sine',
    low: 294,
    scale: 'major',
    a: ['3--5-- 4--2-- 3--1-- 2-----', '1515'],
    b: ['6--5-- 4--3-- 2--4-- 1-----', '4151'],
  },
  {
    name: 'Castle March',
    icon: '🏰',
    wave: 'square',
    low: 196,
    scale: 'major',
    a: ['1.1.1.3. 5---3... 4.4.3.2. 1.3.5...', '1145'],
    b: ['6.6.6.8. 5---3... 4.3.2.3. 1---....', '4151'],
  },
  // Two very old tunes that everybody may use: one by Beethoven, and one that Mozart wrote variations on.
  {
    name: 'Song of Joy',
    icon: '🎼',
    wave: 'triangle',
    low: 262,
    scale: 'major',
    a: ['3.3.4.5. 5.4.3.2. 1.1.2.3. 2--11---', '1515'],
    b: ['2.2.3.1. 2.343.1. 2.343.2. 1.2.5---', '5155'],
  },
  {
    name: 'Twinkle',
    icon: '⭐',
    wave: 'sine',
    low: 262,
    scale: 'major',
    a: ['1.1.5.5. 6.6.5--- 4.4.3.3. 2.2.1---', '1441'],
    b: ['5.5.4.4. 3.3.2--- 5.5.4.4. 3.3.2---', '1515'],
  },
];
const PIP_SONG = 6,
  SHIP_SONG = 7,
  CLOUD_SONG = 8,
  CASTLE_SONG = 9;
const OLD_SONGS = [10, 11];
const BAR = 2; // seconds
// How a note sounds. rise: seconds until it is at its loudest. held: it stays loud to its end, and does not fade like a string that was struck.
// over: a softer sound on top, this many times as high. dull: sounds above this are taken away. much: how loud, as some waves cut through more.
const VOICES = {
  sine: { wave: 'sine', rise: 0.015, much: 0.05 },
  triangle: { wave: 'triangle', rise: 0.015, much: 0.05 },
  square: { wave: 'square', rise: 0.015, much: 0.022 },
  bell: { wave: 'sine', rise: 0.004, much: 0.05, over: 3 },
  piano: { wave: 'triangle', rise: 0.006, much: 0.06, over: 2 },
  bow: { wave: 'sawtooth', rise: 0.14, much: 0.022, held: true, dull: 1300 },
  horn: { wave: 'sawtooth', rise: 0.05, much: 0.028, held: true, dull: 1000 },
};
// under: the way the low notes go. vary: the second time through, long notes of the tune are dressed up.
const STYLES = [
  { name: 'Game', icon: '🎮', under: 'hop' },
  { name: 'Music box', icon: '🎁', voice: 'bell', up: 2, under: 'roll' },
  { name: 'Piano', icon: '🎹', voice: 'piano', under: 'rock', vary: true },
  { name: 'Strings', icon: '🎻', voice: 'bow', under: 'hold' },
  { name: 'Brass band', icon: '🎺', voice: 'horn', under: 'hop' },
];
// The low notes of a bar: how many, which step above the chord's own, how long, how loud and how high.
const UNDER = {
  roll: { steps: [0, 2, 4, 7], long: 1, much: 0.35, up: 1 },
  rock: { steps: [0, 4, 2, 4, 0, 4, 2, 4], long: 1, much: 0.4, up: 0.5 },
  rock3: { steps: [0, 4, 2, 0, 4, 2], long: 1, much: 0.4, up: 0.5 },
};
// How high step n of a scale is, from 1. It goes on above 7 and below 1.
const pitch = ({ low, scale }, n) => low * 2 ** ((KEYS[scale][(((n - 1) % 7) + 7) % 7] + 12 * Math.floor((n - 1) / 7)) / 12);
// Once through is A A B A, twice: the second time the tune has a second voice. Returns bar n as [when, hz, how long, how loud, wave], in seconds.
const SECTIONS = ['a', 'a', 'b', 'a'],
  SONG_BARS = 2 * SECTIONS.length * 4;
function barOf(song, n, style = STYLES[0]) {
  const [tune, chords] = song[SECTIONS[Math.floor(n / 4) % SECTIONS.length]],
    bar = tune.split(' ')[n % 4],
    root = Number(chords[n % 4]),
    step = BAR / bar.length,
    notes = [];
  [...bar].forEach((c, i) => {
    if (!/\d/.test(c)) return;
    const long = (bar.slice(i + 1).match(/^-*/)[0].length + 1) * step;
    const hz = k => pitch(song, Number(c) + k) * (style.up || 1),
      again = n >= SONG_BARS / 2;
    if (style.vary && again && long >= 2 * step)
      [0, 1, 0].forEach((k, j) =>
        notes.push([i * step + (j * long) / 4, hz(k), j < 2 ? long / 4 : long / 2, j === 1 ? 0.7 : 1, style.voice]),
      );
    else notes.push([i * step, hz(0), long, 1, style.voice || song.wave]);
    if (again) notes.push([i * step, hz(-2), long, 0.4, style.voice || 'sine']);
  });
  if (style.under === 'hold') {
    for (const [k, up] of [
      [0, 0.5],
      [2, 1],
      [4, 1],
    ])
      notes.push([0, pitch(song, root + k) * up, BAR, 0.5, style.voice]);
    return notes;
  }
  const under = UNDER[style.under === 'rock' && bar.length % 3 === 0 ? 'rock3' : style.under];
  if (under) {
    const each = BAR / under.steps.length;
    under.steps.forEach((k, i) => notes.push([i * each, pitch(song, root + k) * under.up, each * under.long, under.much, style.voice]));
    return notes;
  }
  const beats = bar.length % 3 ? 4 : bar.length === 12 ? 4 : 2; // how often the low notes come
  for (let i = 0; i < beats; i++) {
    const at = (i * BAR) / beats;
    notes.push([at, pitch(song, root + (i % 2 ? 4 : 0)) / 2, BAR / beats / 2, 0.9, style.voice || 'triangle']);
    for (const k of [2, 4]) notes.push([at + BAR / beats / 2, pitch(song, root + k), 0.16, 0.25, style.voice || 'triangle']); // a soft chord in between
  }
  return notes;
}
