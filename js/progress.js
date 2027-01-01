// Is it working? Now and then a question has a mystery word that the game never teaches, for the grown-up page.

// Made-up words: heard, then found among look-alikes. Nobody can know them by heart, so they show how well letters turn into sounds.
// Each has a clip in audio/ with its exact sounds, as a device's own voice would have to guess. Easy to hard, in four bands.
const FAKES = `
vam:zam,vem,vap pab:vab,pib,pag zin:vin,zon,zit vib:pib,vab,vid yog:pog,yeg,yop yob:zob,yeb,yog rom:vom,rem,rop zit:vit,zut,zim jup:zup,jip,jum zim:yim,zom,zid zud:vud,zid,zug zut:yut,zet,zun vom:lom,vam,vot wub:mub,wib,wum mub:lub,meb,mut num:zum,nem,nug pag:yag,pog,pab jub:mub,jeb,jum leb:peb,lub,lem mip:jip,mup,mit yit:vit,yut,yim jip:bip,jup,jit lep:bep,lup,lem peb:heb,pab,pem mit:jit,mut,mip wug:zug,weg,wum meb:heb,mub,med lub:vub,lib,lud
smeft:dreft,smaft,smeck blist:chist,blust,blim gront:dront,grint,grom glind:snind,glund,glig slimp:brimp,slomp,slin smeg:bleg,smag,smeck clont:tront,clent,clon clind:prind,clund,clid blaft:staft,bleft,blamp stest:slest,stost,stesk chon:smon,chan,chog blust:prust,blist,blud grend:thend,grund,gren slom:prom,slem,slont truft:fluft,traft,trum grust:glust,grest,grug crask:snask,crosk,crant drot:glot,drit,drosk plad:frad,plid,plab crep:snep,crup,crech prock:thock,prack,prond flomp:bromp,flemp,flont flest:brest,flost,flesk frep:flep,frup,frent frad:plad,frid,frath blut:drut,blit,blund trut:plut,trit,trunt blug:clug,bleg,blut
dreel:treel,drile,dreeb bloap:woap,blaip,bloam bleem:steem,bloam,bleet leeb:deeb,loab,leen glame:chame,gleem,glave plame:zame,plime,plale yome:trome,yime,yobe zobe:trobe,zibe,zoke taid:praid,teed,taip gleen:fleen,glone,gleep pait:blait,poat,paib feek:preek,foke,feem fribe:slibe,froab,fride vaik:taik,veek,vaib spaib:naib,spoab,spail lail:blail,loal,lait joam:proam,jaim,joap blape:flape,blope,blale treep:reep,traip,treel stoad:smoad,stide,stoak praib:saib,pribe,praik yole:blole,yile,yone jeeb:greeb,jabe,jeed gloke:droke,glike,glope
minlim:finlim,monlim,minlom zomdup:momdup,zamdup,zomdep bepmip:zepmip,bapmip,bepmop daktab:zaktab,doktab,daktub lonfep:tonfep,linfep,lonfap lokmon:rokmon,lekmon,lokmin vimvut:dimvut,vumvut,vimvit bonbit:nonbit,banbit,bonbat lebtid:nebtid,lubtid,lebtod laldob:naldob,leldob,laldib viktap:niktap,vuktap,viktip zimnep:himnep,zumnep,zimnup limfab:timfab,lomfab,limfib relbem:zelbem,ralbem,relbom zelton:nelton,zulton,zelten nenvog:zenvog,nonvog,nenvig pekpud:lekpud,pakpud,pekpad dibmod:libmod,dabmod,dibmid dolpag:polpag,dilpag,dolpug vultad:tultad,viltad,vultud voptep:zoptep,vaptep,voptop hepfim:pepfim,hopfim,hepfom rablit:dablit,reblit,rablut fontup:zontup,fintup,fontep hemfig:demfig,humfig,hemfog rebdem:zebdem,rubdem,rebdom tinbot:vinbot,tonbot,tinbit bibvet:nibvet,bubvet,bibvat
`
  .trim()
  .split('\n')
  .map(band => Object.fromEntries(band.split(' ').map(x => [x.split(':')[0], x.split(':')[1].split(',')])));
// Real words that turn up nowhere else in the game: read, then matched to a picture.
const UNTAUGHT = [
  'yak:🐃 cab:🚕 pup:🐕 ram:🐏 yam:🍠 bud:🌱 hog:🐗',
  'clam:🦪 shrimp:🦐 crib:🛏️ punch:👊 cliff:🏔️',
  'broom:🧹 spade:♠️ goose:🪿 moose:🫎 jeans:👖 bride:👰',
  'pretzel:🥨 pumpkin:🎃 muffin:🧁 trumpet:🎺 hamster:🐹 waffle:🧇 bucket:🪣 lipstick:💄 mushroom:🍄 scorpion:🦂 lantern:🏮 mango:🥭 otter:🦦',
].map(w);
const BANDS = ['Short words', 'Blends and pairs', 'Long vowels', 'Two parts'];
const MYSTERY_EVERY = 40, // questions in between, at the least
  MYSTERY_TOP = 8; // above this reading level the words are too easy to tell us anything
const bandFor = level => (level < 2 ? 0 : level < 4 ? 1 : level < 6 ? 2 : 3);
let sinceMystery = 0;
const mysteryDue = () =>
  ++sinceMystery > MYSTERY_EVERY && subject === 'read' && levels.read <= MYSTERY_TOP && !q?.next && !bossAwake() && Math.random() < 0.3;
// Mostly the reader's own band, sometimes the one after or before. used: words this reader has had.
function mysteryQuestion(level, used = [], real = Math.random() < 0.35) {
  const band = Math.min(3, Math.max(0, bandFor(level) + pick([0, 0, 0, 1, 1, -1]))),
    base = { mystery: true, band, key: '', subject: 'read', level: 0, free: true },
    left = UNTAUGHT[band].filter(x => !used.includes(x.word));
  if (real && left.length) {
    const it = pick(left),
      opts = shuffle([it, ...shuffle(UNTAUGHT[band].filter(x => x !== it)).slice(0, 3)]);
    return {
      ...base,
      ask: '🕵️ Mystery word! Read it. Tap the picture.',
      prompt: it.word,
      style: 'pics',
      answer: it.word,
      say: 'Try your best! Any answer is fine.', // saying the word would spoil the test
      opts: opts.map(x => ({ word: x.word, label: x.pic })),
    };
  }
  const all = Object.keys(FAKES[band]),
    fresh = all.filter(x => !used.includes(x)),
    answer = pick(fresh.length ? fresh : all);
  return {
    ...base,
    ask: '🕵️ Mystery word! It is made up. Listen. Tap it.',
    prompt: '👂',
    style: 'big',
    answer,
    say: answer,
    talk: true,
    opts: shuffle([answer, ...FAKES[band][answer]]).map(word => ({ word })),
  };
}
// One try, and either way the game goes on: this is to find out, not to teach.
function solveMystery(o, b) {
  const now = q,
    right = o.word === q.answer,
    won = right ? 6 : 3,
    d = new Date(),
    k = `${d.getFullYear() * 12 + d.getMonth()}:${q.band}`,
    [r, n] = stats.fresh[k] || [0, 0];
  q.done = true;
  sinceMystery = 0;
  for (const x of $('opts').children) x.disabled = true;
  if (right) b.classList.add('right');
  stats.fresh[k] = [r + right, n + 1];
  stats.asked = [...stats.asked, q.answer].slice(-MAX_ASKED);
  record('read', 0, right);
  steps += won;
  $('say').textContent = `${right ? '🕵️ You solved it!' : '🕵️ Good try!'} +${won} steps`;
  right ? beep(523, 659, 784, 1047) : beep(440, 523);
  save();
  hud();
  pop($('steps'));
  setTimeout(() => world && q === now && ask(), 1200);
}

// ---------- for the grown-up page ----------
const MONTHS = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
// Each band by month, such as "Jan 5 of 12, Feb 9 of 11".
function mysteryRows(st) {
  return BANDS.flatMap((name, band) => {
    const months = Object.entries(st.fresh)
      .map(([k, v]) => [...k.split(':').map(Number), ...v])
      .filter(([, b]) => b === band)
      .sort((a, b) => a[0] - b[0])
      .slice(-4);
    if (!months.length) return [];
    return [`${name}, like “${Object.keys(FAKES[band])[0]}”: ${months.map(([m, , r, n]) => `${MONTHS[m % 12]} ${r} of ${n}`).join(', ')}`];
  });
}
// The last seven days, in minutes: "42 minutes reading, 8 walking about, 15 at home".
function timeRow(st, now) {
  const [read, walk, home] = [0, 1, 2].map(i =>
    Math.round([...Array(7).keys()].reduce((n, d) => n + (st.time[now - d]?.[i] || 0), 0) / 60),
  );
  return read + walk + home ? `⏱ About ${read} minutes on questions and puzzles, ${walk} walking about, ${home} building at home.` : '';
}
