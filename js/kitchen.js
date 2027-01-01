// Fig's Kitchen: pick what grew, read a recipe and cook it, and then have a feast at home or take it on the next trip.

const ripeNow = () => DISHES.map((_, i) => i).filter(i => isRipe(plantIn(myHome(), i), decor.picked[i], trips));
function pickCrops() {
  const ripe = ripeNow(),
    crops = decor.crops.map((n, i) => Math.min(MAX_CROPS, n + ripe.includes(i)));
  toast(`🧺 You got ${ripe.map(i => DISHES[i].crop).join(' ')}!`);
  beep(523, 659, 784);
  setDecor({ crops, picked: decor.picked.map((n, i) => (ripe.includes(i) ? trips + 1 : n)) });
}
function pickRows() {
  const ripe = ripeNow();
  return [
    ...(ripe.length ? [Object.assign(button(`🧺 Pick ${ripe.map(i => DISHES[i].crop).join(' ')}`, pickCrops), { className: 'main' })] : []),
    ...(decor.crops.some(Boolean)
      ? [wide(`🧺 You have: ${decor.crops.flatMap((n, i) => (n ? [`${DISHES[i].crop} ${n}`] : [])).join('  ')}`)]
      : []),
  ];
}
// Under the kitchen in the list of things to build.
function kitchenRows() {
  if (session.cook) return cookRows();
  return [
    ...pickRows(),
    wide('🦊 Cook with Fig! Each dish needs 2 of one crop. Plants have a new crop after each trip.'),
    rowOf(
      ...DISHES.map(({ crop, name, icon }, i) => {
        const b = button(`${icon} ${name}\n${crop} ${decor.crops[i]} of ${NEEDS} ${'⭐'.repeat(decor.dishes[i])}`, () => startCook(i));
        b.disabled = decor.crops[i] < NEEDS;
        b.className = 'dish';
        return b;
      }),
    ),
    ...(decor.snack ? [wide(`🎒 Your snack will give you 👣 ${decor.snack} on the next island.`)] : []),
  ];
}
function startCook(i) {
  const { steps, not } = DISHES[i].ways[letterBand()];
  session.cook = { dish: i, steps, pics: shuffle([...steps.map(s => s.tap), ...not]), at: 0, misses: 0, began: performance.now() };
  drawShop();
  if (listening()) speak(steps[0].say);
}
function cookRows() {
  const c = session.cook,
    { name, icon } = DISHES[c.dish],
    now = c.steps[c.at];
  if (!now) return servedRows(c);
  const hear = button('🔊 Read it to me', () => speak(now.say));
  hear.hidden = !(voice === 'any' || listening() || c.stuck); // like the questions: first a try
  return [
    wide(`${icon} ${name}: step ${c.at + 1} of ${c.steps.length}`),
    paper(now.say),
    hear,
    rowOf(
      ...c.pics.map(pic => {
        const b = button(pic, () => cookWith(pic));
        b.className = 'wish';
        b.disabled = c.steps.slice(0, c.at).some(s => s.tap === pic) || performance.now() < c.wait;
        return b;
      }),
    ),
  ];
}
function cookWith(pic) {
  const c = session.cook,
    now = c.steps[c.at];
  if (pic === now.tap) {
    c.at++;
    c.stuck = false;
    beep(440 + c.at * 90, 660 + c.at * 90);
    if (c.at === c.steps.length) return dishDone(c);
    if (listening()) speak(c.steps[c.at].say);
  } else {
    c.misses++;
    c.stuck = true;
    c.wait = performance.now() + 1500; // a short rest, so tapping everything is slower than reading
    setTimeout(() => session.cook === c && visit === 'me' && moving < 0 && homeTab === 'build' && drawShop(), 1550);
    beep(220);
    toast(`${pic}? 🦊 Not that one. Read it again!`);
    if (listening()) speak(now.say);
  }
  drawShop();
}
function dishDone(c) {
  c.stars = starsFor(c.misses);
  c.taste = TASTES[c.stars - 1];
  logEvent('cook', `${DISHES[c.dish].name}, ${c.stars} stars, ${Math.round((performance.now() - c.began) / 1000)} s`, 0, c.misses);
  beep(523, 659, 784, 1047);
  if (listening()) speak(c.taste);
  // the crops are used up only now, so closing the page while cooking loses nothing
  setDecor({
    crops: decor.crops.map((n, i) => Math.max(0, n - (i === c.dish ? NEEDS : 0))),
    dishes: decor.dishes.map((n, i) => (i === c.dish ? Math.max(n, c.stars) : n)),
  });
}
function servedRows(c) {
  const { name, icon } = DISHES[c.dish],
    steps = c.stars * PER_STAR;
  return [
    wide(`${icon} ${name} ${'⭐'.repeat(c.stars)}`),
    paper(c.taste),
    button('🔊', () => speak(c.taste), 'Hear it'),
    button('🎉 Have a feast', () => {
      session.cook = null;
      session.feast = icon;
      session.partyEnd = performance.now() + 20000;
      beep(523, 523, 659, 784, 659, 784, 1047);
      toast(`${icon} ${FEAST}`);
      if (listening()) speak(FEAST);
      drawShop();
    }),
    button(`🎒 Take it on a trip: 👣 ${steps}`, () => {
      session.cook = null;
      setDecor({ snack: Math.min(MAX_SNACK, decor.snack + steps) });
    }),
  ];
}
// On a new island. Returns the news.
function eatSnack() {
  const n = decor.snack;
  if (!n) return '';
  steps += n;
  decor = { ...decor, snack: 0 };
  return ` 🎒 Yum! Your snack gave you 👣 ${n}!`;
}
// A table for the feast, in front of everyone.
const FEAST_Y = 138;
function drawFeast(t) {
  const box = (x, y, w, h, col) => {
    ctx.fillStyle = col;
    ctx.fillRect(x, y, w, h);
  };
  box(112, FEAST_Y - 14, 48, 4, '#fff6e0');
  box(112, FEAST_Y - 10, 48, 4, '#e8483f');
  box(115, FEAST_Y - 6, 3, 7, WOOD);
  box(154, FEAST_Y - 6, 3, 7, WOOD);
  for (let i = 0; i < 3; i++) label(session.feast, 121 + i * 15, FEAST_Y - 19 - (calm ? 0 : Math.abs(Math.sin(t * 3 + i)) * 3), 9);
}
// What moves on the big things, drawn on top of them. x, y: the foot. k: the size they are drawn at.
const LIVE = {
  kitchen(x, y, k, t) {
    for (let i = 0; i < 3; i++) {
      const up = (t * 0.4 + i / 3) % 1;
      ctx.fillStyle = `rgba(255,255,255,${0.7 * (1 - up)})`;
      ctx.beginPath();
      ctx.arc(x + 13 * k + Math.sin(t + i) * 2, y - (48 + up * 16) * k, (2 + up * 3) * k, 0, 7);
      ctx.fill();
    }
  },
  lighthouse(x, y, k, t) {
    const a = t * 0.7,
      top = y - 62 * k;
    for (const turn of [0, Math.PI]) {
      ctx.fillStyle = '#fff3a855';
      ctx.beginPath();
      ctx.moveTo(x, top);
      ctx.lineTo(x + Math.cos(a + turn) * 95, top + Math.sin(a + turn) * 26 - 9);
      ctx.lineTo(x + Math.cos(a + turn) * 95, top + Math.sin(a + turn) * 26 + 9);
      ctx.fill();
    }
  },
  waterfall(x, y, k, t) {
    ctx.fillStyle = '#eefaff';
    for (let i = 0; i < 12; i++)
      ctx.fillRect(Math.round(x + (((i * 5) % 17) - 8) * k), Math.round(y - 33 * k + ((i * 7 + t * 22) % 27) * k), 1, Math.ceil(4 * k));
    ['#ff6f6f', '#ffc14d', '#ffe96a', '#6fd57a', '#6fb5ff', '#b28bf0'].forEach((c, i) => {
      ctx.strokeStyle = c + 'aa';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(x, y - 8 * k, (38 - i * 1.7) * k, Math.PI, 0);
      ctx.stroke();
    });
  },
};
