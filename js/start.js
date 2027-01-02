// "Help me start": a child who is stuck hears a short word sound by sound, or most of a sentence, and reads the rest.
// After that the button reads it all.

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
// A short word as its sounds, to blend: 'dish' is d, i, sh. Empty if a letter does not say its usual sound.
const USUAL = { c: 'k', ck: 'k', ll: 'l', ss: 's', ff: 'f', zz: 'z', gg: 'g' };
const ODD_SOUND =
  /n[gk]|qu|^s?wa[^gx]|all$|[oi]ld$|ind$|^(put|push|pull|full|bull|bush|from|son|won|ton|of|most|post|host|both|has|is|his|as)$/;
function soundsIn(word) {
  const w = word.toLowerCase(),
    parts = w.match(/sh|ch|ck|th|ll|ss|ff|zz|gg|./g) || [];
  return /^[a-z]{2,}$/.test(w) && w.match(/[aeiouy]/g)?.length === 1 && !ODD_SOUND.test(w) && !/[aeiouy]r|[ouy]$|[aei]$/.test(w)
    ? parts
    : [];
}
const saySounds = parts => parts.map(x => `/${USUAL[x] || x}/.`).join(' ');
// One short word that can be sounded out, in the levels where that is what is being learned.
const soundsOnly = q => q.level <= 3 && soundsIn(q.say.trim()).length > 0;
// show: what the page says. say: what the voice says.
function startOf(q) {
  const same = text => ({ show: text, say: text });
  if (q.letters) return { show: q.letters[0], say: saySounds([q.letters[0]]) };
  if (/\s/.test(q.say.trim())) {
    // The longest side of a gap. Else the first sentence, or most of it when it is the only one.
    const sides = q.say.split(/,? something, /).filter(x => /\w/.test(x));
    if (/something, /.test(q.say)) {
      const side = sides.reduce((a, b) => (b.split(/\s+/).length > a.split(/\s+/).length ? b : a)).trim();
      return same(q.say.trim().startsWith(side) ? `${side}…` : `… ${side}`);
    }
    const [first, ...rest] = q.say.trim().split(/(?<=[.?!]["”’']?)\s+/),
      words = first.split(/\s+/);
    return same(
      rest.length ? first : `${words.slice(0, Math.max(1, Math.min(words.length - 1, Math.ceil(words.length * 0.7)))).join(' ')}…`,
    );
  }
  const parts = q.level <= 3 ? soundsIn(q.say.trim()) : [];
  // The letters are only shown when the word is on the page already, or they would give the answer away.
  if (parts.length) return { show: q.prompt === q.say ? parts.join(' · ') : 'Listen to the sounds!', say: saySounds(parts) };
  const like = likeWord(
    q.say.trim(),
    (q.opts || []).map(o => o.word),
  );
  return like && same(`It starts like ${like}.`);
}
