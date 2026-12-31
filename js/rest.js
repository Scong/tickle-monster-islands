// A gentle place to stop: after a while, winning over a monster also offers to save and stop. Nobody is made to.
const REST_AFTER = 20; // minutes of play
let played = 0;
setInterval(() => {
  if (world && !document.hidden) played++;
}, 60000);
function offerRest() {
  if (played < REST_AFTER) return;
  played = 0;
  const say = 'You have read a lot today! This is a good place to stop. Everything is saved.';
  $('rest').replaceChildren(
    Object.assign(document.createElement('b'), { textContent: `🌙 ${say}` }),
    ...(isHost && guests.size ? [text('This is your game, so it stops for your friends too.')] : []),
    button('💾 Save and stop', stopHere),
    button('▶ Play on', () => ($('rest').hidden = true)),
    button('🔊', () => speak(say), 'Hear it'),
  );
  $('rest').hidden = false;
}
// Back to a clean start screen. The next game starts from the island and level reached.
function stopHere() {
  save();
  hostCode = '';
  try {
    delete sessionStorage.game;
    sessionStorage.bye = 1;
  } catch {}
  history.replaceState(null, '', location.pathname + location.search);
  location.reload();
}
try {
  if (sessionStorage.bye) $('msg').textContent = '💾 All saved! See you next time!';
  delete sessionStorage.bye;
} catch {}
