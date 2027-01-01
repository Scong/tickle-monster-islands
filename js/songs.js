// The songs. Each friend who moves in brings one, and it also plays on the islands of its kind.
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
];
const PIP_SONG = 6,
  SHIP_SONG = 7,
  CLOUD_SONG = 8,
  CASTLE_SONG = 9;
const BAR = 2; // seconds
// How high step n of a scale is, from 1. It goes on above 7 and below 1.
const pitch = ({ low, scale }, n) => low * 2 ** ((KEYS[scale][(((n - 1) % 7) + 7) % 7] + 12 * Math.floor((n - 1) / 7)) / 12);
// Once through is A A B A, twice: the second time the tune has a second voice. Returns bar n as [when, hz, how long, how loud, wave], in seconds.
const SECTIONS = ['a', 'a', 'b', 'a'],
  SONG_BARS = 2 * SECTIONS.length * 4;
function barOf(song, n) {
  const [tune, chords] = song[SECTIONS[Math.floor(n / 4) % SECTIONS.length]],
    bar = tune.split(' ')[n % 4],
    root = Number(chords[n % 4]),
    step = BAR / bar.length,
    notes = [];
  [...bar].forEach((c, i) => {
    if (!/\d/.test(c)) return;
    const long = (bar.slice(i + 1).match(/^-*/)[0].length + 1) * step;
    notes.push([i * step, pitch(song, Number(c)), long, 1, song.wave]);
    if (n >= SONG_BARS / 2) notes.push([i * step, pitch(song, Number(c) - 2), long, 0.4, 'sine']);
  });
  const beats = bar.length % 3 ? 4 : bar.length === 12 ? 4 : 2; // how often the low notes come
  for (let i = 0; i < beats; i++) {
    const at = (i * BAR) / beats;
    notes.push([at, pitch(song, root + (i % 2 ? 4 : 0)) / 2, BAR / beats / 2, 0.9, 'triangle']);
    for (const k of [2, 4]) notes.push([at + BAR / beats / 2, pitch(song, root + k), 0.16, 0.25, 'triangle']); // a soft chord in between
  }
  return notes;
}
