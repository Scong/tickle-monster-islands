// "Help me start": a child who is stuck hears only how the words begin, and reads the rest.

// Two words for each first sound, in case one of them is an answer on the screen.
const LIKE = {
  ...{ b: 'bus bag', c: 'cat cup', d: 'dog desk', f: 'fish fan', g: 'goat gum', h: 'hat hen', j: 'jam jet', k: 'kite king' },
  ...{ l: 'leg lamp', m: 'map moon', n: 'nest nut', p: 'pig pan', qu: 'queen quick', r: 'red run', s: 'sun sock', t: 'top tent' },
  ...{ v: 'van vest', w: 'web win', y: 'yes yell', z: 'zip zoo', sh: 'ship shop', ch: 'chin chop', th: 'thumb think', the: 'that this' },
};
// Words whose first letters do not say their usual sound. For these the voice reads the word, as no hint beats a wrong one.
const ODD_START =
  /^([^a-z]|[aeioux]|kn|gn|wr|ps|pn|pt|mn|ts|cz|who|hour|hono|hones|heir|herb|sure|sugar|g[eiy]|ch(o[ir]|ef|aos|arac|asm|ame|au|em|r|ut|l))/;
const SOFT_TH = /^(the|this|that|than|then|them|they|there|their|these|those|though|thus)('|$)/;
function likeWord(word, seen = []) {
  const w = word.toLowerCase();
  if (ODD_START.test(w)) return '';
  const key = SOFT_TH.test(w) ? 'the' : w.startsWith('ph') ? 'f' : /^c[eiy]/.test(w) ? 's' : w.match(/^(sh|ch|th|qu|.)/)[0];
  return (LIKE[key] || '').split(' ').find(x => x !== w && !seen.includes(x)) || '';
}
function startOf(q) {
  const words = q.say.trim().split(/\s+/);
  if (words.length > 1) {
    // the first run of words, or the one after the gap when a sentence starts with it
    const run = q.say
      .split(/,? something, /)
      .map(x => x.match(/[^\s,]\S*/g) || [])
      .find(x => x.length);
    return `It starts: ${run.slice(0, Math.max(1, Math.min(3, Math.floor(run.length / 2)))).join(' ')}…`;
  }
  const like = likeWord(
    words[0],
    (q.opts || []).map(o => o.word),
  );
  return like && `It starts like ${like}.`;
}
