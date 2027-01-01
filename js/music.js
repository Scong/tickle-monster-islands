// Playing the songs. It is off until somebody turns it on, it is soft where there is reading to do, and it waits while a voice is talking.

let song = -1, // the one picked for home, or -1 for no music
  style = 0, // how it is played, everywhere
  onNow = null, // { n: the song, bar, at: when that bar starts }
  loud = null; // one knob for all of it
try {
  song = Number(localStorage.tickleSong ?? -1);
  if (!SONGS[song]) song = -1;
  style = int(Number(localStorage.tickleStyle ?? 0), STYLES.length - 1);
} catch {}
// The songs this player has: Pip's from the start, and one from each friend.
const mySongs = () => [
  PIP_SONG,
  ...OLD_SONGS,
  ...neighbors(),
  ...(metFig() ? [SHIP_SONG] : []),
  ...(metPuff() ? [CLOUD_SONG] : []),
  ...(castleSeen ? [CASTLE_SONG] : []),
];
const songHere = () =>
  visit || !world
    ? song
    : inRoom()
      ? CLOUD_SONG
      : ({ ship: SHIP_SONG, castle: CASTLE_SONG }[world.layout] ?? (world.island - 1) % THEMES.length);
function pickSong(n) {
  song = n;
  try {
    localStorage.tickleSong = n;
  } catch {}
  beep(n < 0 ? 330 : 660); // this also wakes up the sound
  onNow = null;
  drawTune();
}
const nextSong = () => {
  const mine = mySongs();
  return mine[(mine.indexOf(song) + 1) % mine.length];
};
function nextStyle() {
  style = (style + 1) % STYLES.length;
  try {
    localStorage.tickleStyle = style;
  } catch {}
}
function playNote([when, hz, long, much, name], from) {
  const v = VOICES[name],
    g = audio.createGain(),
    t = from + when,
    end = t + Math.max(0.14, long),
    top = much * v.much;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(top, t + Math.min(v.rise, long / 3));
  if (v.held) g.gain.setValueAtTime(top, Math.max(t + Math.min(v.rise, long / 3), end - 0.1));
  g.gain.exponentialRampToValueAtTime(0.0005, end - 0.005);
  if (v.dull) {
    const f = Object.assign(audio.createBiquadFilter(), { type: 'lowpass' });
    f.frequency.value = v.dull;
    g.connect(f).connect(loud);
  } else g.connect(loud);
  for (const [times, part] of v.over
    ? [
        [1, 1],
        [v.over, 0.2],
      ]
    : [[1, 1]]) {
    const o = audio.createOscillator(),
      soft = audio.createGain();
    o.type = v.wave;
    o.frequency.value = hz * times;
    soft.gain.value = part;
    o.connect(soft).connect(g);
    o.start(t);
    o.stop(end);
  }
}
function playOn() {
  if (!audio || audio.state !== 'running') return;
  if (!loud) {
    loud = audio.createGain();
    loud.gain.value = 0;
    loud.connect(audio.destination);
  }
  const on = song >= 0 && !document.hidden && (visit || world),
    voice = talking || !!window.speechSynthesis?.speaking;
  loud.gain.setTargetAtTime(!on || voice ? 0 : visit ? 1 : 0.45, audio.currentTime, voice ? 0.05 : 0.3);
  if (!on) return (onNow = null);
  const here = songHere();
  if (onNow?.place !== here) {
    if (onNow) loud.gain.setTargetAtTime(0, audio.currentTime, 0.05); // what is left of the old one
    onNow = { place: here, n: here, bar: 0, at: audio.currentTime + 0.05 };
  }
  if (onNow.at < audio.currentTime) onNow.at = audio.currentTime + 0.05; // the page was asleep
  if (onNow.at > audio.currentTime + 0.4) return;
  for (const x of barOf(SONGS[onNow.n], onNow.bar, STYLES[style])) playNote(x, onNow.at);
  onNow.at += BAR;
  if (++onNow.bar < SONG_BARS) return;
  // then another one, so nobody hears the same song all day
  const mine = mySongs();
  onNow.bar = 0;
  onNow.n = mine[(mine.indexOf(onNow.n) + 1) % mine.length];
}
setInterval(playOn, 100);
// A plan starts on the first beat.
const fromTheTop = () => (onNow = null);
// For home: on or off, and another song.
function songRow() {
  const redraw = n => {
    pickSong(n);
    restart();
    drawShop();
  };
  return rowOf(
    button(song < 0 ? '🎵 Music' : '🔇 Stop music', () => redraw(song < 0 ? mySongs()[0] : -1)),
    ...(song < 0
      ? []
      : [button(`${STYLES[style].icon} ${STYLES[style].name} ▶`, () => (nextStyle(), redraw(song)), 'Another way to play it')]),
    ...(song < 0 || mySongs().length < 2
      ? []
      : [button(`${SONGS[song].icon} ${SONGS[song].name} ▶`, () => redraw(nextSong()), 'Another song')]),
  );
}
function drawTune() {
  $('tune').textContent = song < 0 ? '🎵 Music' : '🔇 No music';
}
$('tune').onclick = () => pickSong(song < 0 ? PIP_SONG : -1);
drawTune();
