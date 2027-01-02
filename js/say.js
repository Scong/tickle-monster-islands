// Text to clips. The voice was recorded ahead of time by tools/voice.py, one file in audio/ for each piece, named by codeOf().

// A piece is a sentence, or a word in a list: "Which one rhymes with king? ring. moon." is three.
// The word after "That says" is a piece too, so each word is recorded only once.
const piecesOf = text =>
  String(text)
    .split(/(?<=[.?!…]["”’']?)\s+/)
    .flatMap(s => s.match(/^(That says|That is|It starts like) (\S+)$/)?.slice(1) || [s])
    .flatMap(s => (/^[\w' -]+(, [\w' -]+)+[.]?$/.test(s) && s.split(', ').every(x => !x.includes(' ')) ? s.split(', ') : [s]))
    .map(s => (/\s/.test(s) ? s : s.replace(/[.,]$/, '')).trim())
    .filter(s => /[a-z0-9]/i.test(s));
// A short name for a piece: the same one here and in tools/voice.py (FNV-1a).
function codeOf(piece) {
  let h = 0x811c9dc5;
  for (const c of piece) h = Math.imul(h ^ c.codePointAt(0), 0x01000193) >>> 0;
  return h.toString(36);
}
// A text as lines to hear one at a time. Short ones go together: '"Yum!" it said.'
const LINE = 5; // words
const linesOf = text =>
  text.split(/(?<=[.?!…]["”’']?)\s+/).reduce((all, s) => {
    if (all.length && all.at(-1).split(/\s+/).length < LINE) all.push(`${all.pop()} ${s}`);
    else all.push(s);
    return all;
  }, []);
// A story for somebody who does not read yet: after the question the voice reads the answers, from the top down.
const heardStory = q => ({
  ...q,
  talk: true,
  free: true,
  say: [...(q.told ? [q.told] : []), q.say, ...q.opts.map(o => (/[.?!]["”’']?$/.test(o.word) ? o.word : o.word + '.'))].join(' '),
});
