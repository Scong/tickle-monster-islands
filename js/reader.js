// The words of a sentence or a story: tap one to hear it, and they light up one by one while the voice reads.
// One hard word should not mean hearing all of it.

const MAX_ASKED_FOR = 3; // after more words than this, it counts as heard and not as read
const SHOW_TAPS = 3; // times to show that a word can be tapped
let lineAt = 0, // the next line to hear
  lineOn = null, // the one being read: { text, from }, where from is how many words come before it
  shown = 0; // times the words were pointed at
let askedFor = [], // words of this question that the voice said
  lastWord = null; // the one tapped last
const canTap = () => !!q && ['sentence', 'story'].includes(q.style) && !q.mystery && !q.input && !q.talk;
// Told until it has been done a few times. After that the words need the room.
const tapHint = () => (canTap() && stats.log.filter(r => r[11]).length < 3 ? '👆 Stuck on a word? Tap it!' : '');
const mostlyHeard = () => askedFor.length > MAX_ASKED_FOR;
function layWords(text) {
  askedFor = [];
  lastWord = lineOn = null;
  lineAt = 0;
  $('prompt').replaceChildren(
    ...text
      .split(/(\s+)/)
      .map(x => (/[a-z0-9_]/i.test(x) ? Object.assign(document.createElement('span'), { textContent: x, className: 'word-at' }) : x)),
  );
}
// A short word as letters to tap, one for each sound.
function layLetters({ letters, prompt }) {
  const gap = prompt.includes(' · ') ? ' · ' : '';
  $('prompt').replaceChildren(
    ...letters.flatMap((x, i) => [
      ...(i ? [gap] : []),
      Object.assign(document.createElement('span'), { textContent: x, className: 'word-at' }),
    ]),
  );
}
const bareWord = text => {
  const word = (text.replace(/’/g, "'").match(/[a-z]+(?:'[a-z]+)*/i)?.[0] || '').toLowerCase();
  return word === 'i' ? 'I' : word;
};
// First its sounds, when it is one to sound out, and the word itself after one more tap.
$('prompt').onclick = e => {
  const letter = q?.letters && !q.done && e.target.closest('.word-at');
  if (letter) {
    for (const x of $('prompt').querySelectorAll('.now')) x.classList.remove('now');
    letter.classList.add('now');
    return speak(saySounds([letter.textContent]));
  }
  const told = e.target.closest('.told');
  if (told) {
    told.classList.add('open');
    return speak(q.told);
  }
  const at = e.target.closest('.word-at'),
    word = at && canTap() && !(paused && talking) && bareWord(at.textContent);
  if (!word) return;
  const parts = q.level <= 3 && lastWord !== at ? soundsIn(word) : [];
  lastWord = at;
  for (const x of $('prompt').querySelectorAll('.now')) x.classList.remove('now');
  at.classList.add('now');
  if (parts.length) {
    $('say').textContent = `👄 ${parts.join(' · ')}. Tap again for the word.`;
    return speak(saySounds(parts));
  }
  if (!q.done && !askedFor.includes(word)) askedFor.push(word);
  speak(word);
};
// While the whole text is read out, the word being said is lit. Where it is comes from how long each word is, which is close enough.
const linesHere = () => (canTap() && !q.done ? linesOf(q.say) : []);
// One line for each tap, and round again after the last.
function sayLineNext() {
  const lines = linesHere(),
    n = lineAt++ % lines.length;
  lineOn = { text: lines[n], from: lines.slice(0, n).reduce((sum, x) => sum + spokenWords(x).length, 0) };
  $('say').textContent = '';
  speak(lineOn.text);
}
// Nobody finds out by reading a hint, so the first time the button is used, the words light up and the voice asks for the hard one.
function showTaps() {
  if (!canTap() || askedFor.length || shown >= SHOW_TAPS || !tapHint()) return false;
  if ($('prompt').classList.contains('tapme')) return false; // this question did it already
  shown++;
  $('prompt').classList.add('tapme');
  $('say').textContent = '👆 Which word is hard? Tap it!';
  speak('Which word is hard? Tap it!');
  return true;
}
const spokenWords = text => text.split(/\s+/).filter(x => /[a-z0-9]/i.test(x));
let lit = null;
setInterval(() => {
  const on = talking && onAir && canTap() && [q.say, lineOn?.text].includes(onAir.text) && clip.duration > 0;
  let at = null;
  if (talking && onAir?.text === q?.say && q?.letters && !q.done) at = $('prompt').querySelectorAll('.word-at')[onAir.i];
  else if (on) {
    const mine = spokenWords(onAir.pieces[onAir.i]),
      before = (onAir.text === q.say ? 0 : lineOn.from) + onAir.pieces.slice(0, onAir.i).reduce((n, p) => n + spokenWords(p).length, 0),
      size = x => x.length + 2,
      all = mine.reduce((n, x) => n + size(x), 0);
    let left = Math.min(1, clip.currentTime / clip.duration) * all,
      n = 0;
    while (n < mine.length - 1 && left > size(mine[n])) left -= size(mine[n++]);
    at = $('prompt').querySelectorAll('.word-at')[before + n];
  }
  if (at === lit) return;
  lit?.classList.remove('now');
  at?.classList.add('now');
  lit = at;
}, 60);
