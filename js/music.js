// Playing the songs. It is off until somebody turns it on, it is soft where there is reading to do, and it waits while a voice is talking.

let song = -1, // the one picked for home, or -1 for no music
  onNow = null, // { n: the song, bar, at: when that bar starts }
  loud = null; // one knob for all of it
try {
  song = Number(localStorage.tickleSong ?? -1);
  if (!SONGS[song]) song = -1;
} catch {}
// The songs this player has: Pip's from the start, and one from each friend.
const mySongs = () => [
  PIP_SONG,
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
function playNote([when, hz, long, much, wave], from) {
  const o = audio.createOscillator(),
    g = audio.createGain(),
    t = from + when;
  o.type = wave;
  o.frequency.value = hz;
  const top = much * (wave === 'square' ? 0.022 : 0.05); // a square wave sounds louder
  g.gain.setValueAtTime(0.0001, t);
  g.gain.linearRampToValueAtTime(top, t + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0005, t + Math.max(0.12, long * 0.95));
  o.connect(g).connect(loud);
  o.start(t);
  o.stop(t + Math.max(0.14, long));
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
  for (const x of barOf(SONGS[onNow.n], onNow.bar)) playNote(x, onNow.at);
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
