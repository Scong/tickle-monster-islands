// What hearts and stars unlock. Each monster loves some of the buildings: 3 hearts lets one grow bigger, and 5 hearts another.
// Learning does the same for the subject buildings. With 5 hearts a monster can come along on trips.
// Two buildings can help on each trip: with steps, tools or listens, never with an answer.

const GROWS = {
  // monster, hearts
  pond: [0, 3],
  garden: [0, 5],
  tent: [1, 3],
  boat: [1, 5],
  campfire: [2, 3],
  flag: [2, 5],
  swing: [3, 3],
  flowers: [3, 5],
  slide: [4, 3],
  castle: [4, 5],
  rocket: [5, 3],
  treehouse: [5, 5],
  // stars of its subject
  bookshelf: 1,
  'book nook': 2,
  bridge: 1,
  'clock tower': 2,
  lab: 1,
  telescope: 2,
  globe: 1,
  balloon: 2,
  kitchen: 2,
  'flying ship': 2,
  waterfall: 2,
  lighthouse: 2,
};
const BEST_FRIEND = 5;
// A golden thing has done it all, so it is big too.
const isBig = (p, i) => has(p.decor.big || 0, i) || has(p.gild, i);
const cleanHelp = list =>
  Array.isArray(list) ? [...new Set(list.map(i => int(i, HOME.length - 1)))].filter(i => HELPS[HOME[i][0]]).slice(0, 2) : null;

// ---------- making things bigger ----------
// What is still missing before thing i can grow, or '' when it can.
function growsAfter(i) {
  const need = GROWS[HOME[i][0]];
  if (Array.isArray(need)) {
    const [who, hearts] = need,
      got = Math.min(BEST_FRIEND, bonds[who].n);
    return got >= hearts
      ? ''
      : `🔒 It can get bigger when ${nameOf(who)} has ${hearts} hearts. ${got ? `Now: ${'❤️'.repeat(got)}` : 'Read its letters!'}`;
  }
  const sub = SUBJECT_OF[HOME[i][0]];
  return starsAt(rightIn(stats.levels, sub)) >= need ? '' : `🔒 It can get bigger with ${count(need, 'star')} in ${SUBJECTS[sub].name}!`;
}
function growRows(i) {
  if (!has(home, i) || isBig(myHome(), i)) return [];
  const [name, price] = HOME[i],
    missing = growsAfter(i);
  return [
    missing
      ? wide(missing)
      : button(`⬆️ Make it bigger: 💎 ${price}`, () => {
          if (!pay(price)) return;
          toast(`⬆️ Your ${name} is bigger!${HELPS[name] ? ' It helps more too!' : ''}`);
          beep(523, 659, 784, 1047);
          setDecor({ big: (decor.big || 0) | (1 << i) });
        }),
  ];
}

// ---------- help on trips ----------
const addTool = i => n => (tools[i] = Math.min(9, tools[i] + n));
// What a building gives on each new island: as built, and when it is bigger.
const HELPS = {
  tent: { icon: '👣', what: 'step', n: [2, 4], give: n => (steps += n) },
  bookshelf: { icon: '🔊', what: 'free listen', n: [1, 2], give: n => (listens = Math.min(MAX_LISTENS, listens + n)) },
  lab: { icon: '💡', what: 'light', n: [1, 2], give: n => addTool(3)(n) },
  campfire: { icon: '🪶', what: 'feather', n: [1, 2], give: n => addTool(2)(n) },
  bridge: { icon: '🧲', what: 'magnet', n: [1, 2], give: n => addTool(1)(n) },
};
const helpSize = (p, i) => HELPS[HOME[i][0]].n[Number(isBig(p, i))];
// The two that were picked. Before anybody picks, it is the first two there are.
const helpersOf = p => (p.decor.help || [...HOME.keys()].filter(i => HELPS[HOME[i][0]])).filter(i => has(p.home, i)).slice(0, 2);
function pickHelp(i) {
  const now = helpersOf({ decor, home }),
    on = now.includes(i);
  if (!on && now.length > 1) toast(`🤝 Two can help. Your ${HOME[now[0]][0]} rests now.`);
  setDecor({ help: on ? now.filter(x => x !== i) : [...now, i].slice(-2) });
}
function helpRows(i) {
  const help = HELPS[HOME[i][0]];
  if (!help) return [];
  const gives = `${help.icon} ${count(helpSize(myHome(), i), help.what)}`;
  if (!has(home, i)) return [wide(`🤝 It can help on trips: ${gives} on each new island!`)];
  const on = helpersOf({ decor, home }).includes(i);
  return [
    Object.assign(
      button(on ? `✅ It helps on trips: ${gives}` : `🤝 Help on trips: ${gives}`, () => pickHelp(i)),
      { className: on ? 'main' : '' },
    ),
  ];
}
// On a new island. Returns the news.
function helpOnIsland() {
  const all = helpersOf({ decor, home }).map(i => {
    const help = HELPS[HOME[i][0]],
      n = helpSize({ decor, gild }, i);
    help.give(n);
    return `your ${HOME[i][0]} gave you ${help.icon} ${count(n, help.what)}`;
  });
  return all.length ? `🤝 ${capital(all.join(', and '))}!` : '';
}

// ---------- a friend to come along ----------
const lovedBy = (who, hearts) => Object.keys(GROWS).find(k => String(GROWS[k]) === String([who, hearts]));
function friendUnlocks(i) {
  const n = bonds[i].n;
  if (n < BEST_FRIEND)
    return [
      wide(
        n < 3
          ? `💛 With 3 hearts: a bigger ${lovedBy(i, 3)}!`
          : `💛 With 5 hearts: a bigger ${lovedBy(i, 5)}, and ${nameOf(i)} can come on trips!`,
      ),
    ];
  const along = decor.pal === i + 1;
  return [button(along ? '🏠 Stay at home' : '🥾 Come on trips with me!', () => setDecor({ pal: along ? 0 : i + 1 }))];
}
const heartNews = i =>
  ({
    3: `🔓 ${nameOf(i)} has 3 hearts! You can make a bigger ${lovedBy(i, 3)} now!`,
    5: `🔓 ${nameOf(i)} can come on trips now, and you can make a bigger ${lovedBy(i, 5)}!`,
  })[bonds[i].n];
