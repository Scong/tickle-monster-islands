// Time: how it was spent, and a gentle place to stop.

// ---------- time ----------
// Seconds each day: reading and puzzles, walking about, and at home.
const TICK = 5,
  AWAY = 90000; // nothing touched for this long: not playing
let touched = 0,
  ticks = 0,
  wasAt;
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => (touched = performance.now()), true);
function countTime() {
  if (document.hidden || !(world || visit) || performance.now() - touched > AWAY) return;
  const kind = visit ? 2 : me.cell !== wasAt ? 1 : 0,
    t = stats.time[today()] || [0, 0, 0];
  wasAt = me.cell;
  stats.time[today()] = t.map((n, i) => n + (i === kind ? TICK : 0));
  if (++ticks % (60 / TICK) === 0) world ? save() : saveHome();
}
setInterval(countTime, TICK * 1000);

// ---------- a place to stop ----------
// A gentle place to stop: after a while, winning over a monster also offers to save and stop. Nobody is made to.
const REST_AFTER = 20; // minutes of play
setInterval(() => {
  if (world && !document.hidden) session.played++;
}, 60000);
function offerRest() {
  if (session.played < REST_AFTER || !world || !portalOpen() || powerOffer().length || charms.due || asking()) return; // one thing at a time
  session.played = 0;
  offerStop('You read a lot! Time for a rest? It is all saved.');
}
// One tap, if they like, to say how it was: for the grown-up page.
const FELT = { '😀': 'fun', '😐': 'so-so', '😣': 'hard' };
function howWasIt() {
  const row = rowOf(
    ...Object.entries(FELT).map(([face, word]) =>
      button(
        face,
        () => {
          logEvent('felt', word);
          save();
          beep(660, 880);
          row.replaceChildren(text(`${face} Thank you!`));
        },
        word,
      ),
    ),
  );
  row.prepend(text('How was it?'));
  return row;
}
// Always asks first, so a stray tap never ends a game.
function offerStop(say) {
  const door = world.door; // the secret door was asking there, and it asks again after this
  $('rest').replaceChildren(
    Object.assign(document.createElement('b'), { textContent: `🌙 ${say}` }),
    ...(isHost && guests.size ? [text('This is your game, so it stops for your friends too.')] : []),
    howWasIt(),
    Object.assign(button('🚪 Go to the start page', stopHere), { className: 'leave' }),
    button('▶ Play on', () => {
      $('rest').hidden = true;
      if (!(door && world.door && offerRoom())) backToAsking();
    }),
    button('🔊', () => speak(say), 'Hear it'),
  );
  $('rest').hidden = false;
}
// The way out: 🚪 at the top of every page, or the browser's own Back.
function wantsOut() {
  if (visit) closeHome();
  closeMap();
  shutNote(); // room for the question
  offerStop('Stop playing? It is all saved.');
  $('rest').scrollIntoView({ block: 'nearest' });
}
$('stop').onclick = wantsOut;
// Back to a clean start screen. The next game starts from the island and level reached.
function stopHere() {
  logEvent('stop');
  save();
  hostCode = '';
  try {
    delete sessionStorage.game;
    sessionStorage.bye = 1;
  } catch {}
  history.replaceState(null, '', location.pathname + location.search);
  for (const c of guests.values()) if (c.open) c.send({ bye: true });
  setTimeout(() => location.reload(), 300); // time for the goodbye to arrive
}
try {
  if (sessionStorage.bye) document.querySelector('#lobby > p').textContent = '💾 All saved! Tap ▶ Play to go on, or pick who plays.';
  delete sessionStorage.bye;
} catch {}
