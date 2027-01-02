// The sea map: every island, where we are, and what is still ahead. It opens with 🗺️ and while riding a rainbow.

const SAIL = 6; // seconds at sea first, after Fig's boat
const TRIP = 2.8; // seconds the map stays up on the way to a new island
let atlas = null; // { from, start, end, sail }, times in seconds. end is Infinity when a player opened it.
const mapNow = () => performance.now() / 1000;
function openMap(from = world.island, seconds = Infinity, sail = false) {
  setZoom(1);
  $('toast').hidden = $('note').hidden = true; // they would cover the islands
  $('over').classList.remove('tall');
  atlas = { from, start: mapNow() + (sail ? SAIL : 0), end: mapNow() + seconds, sail };
  $('atlas').setAttribute('aria-pressed', true);
  $('mapButtons').hidden = seconds !== Infinity;
  drawRounds();
  $('map').setAttribute('aria-label', `Sea map. You are here: ${islandName(world.island)}.`);
}
// Each round has its own map. This button turns to the next one, back to front.
const furthest = () => Math.max(islandNow(), reached(me.name));
const roundOnMap = () => atlas.round || roundOf(atlas.from);
function drawRounds() {
  const next = roundOnMap() - 1 || roundOf(furthest());
  $('otherRound').hidden = !canSail() || roundOf(furthest()) < 2;
  $('otherRound').textContent = `🗺️${next}`;
  $('otherRound').setAttribute('aria-label', `Map of round ${next}`);
  $('otherRound').onclick = () => {
    atlas.round = next;
    drawRounds();
  };
}
function closeMap() {
  if (atlas) showNote();
  atlas = null;
  $('mapButtons').hidden = true;
  $('atlas').setAttribute('aria-pressed', false);
  $('map').setAttribute('aria-label', 'Island map. Move with the arrow keys or tap a place.');
}
$('atlas').onclick = () => {
  if (visit) closeHome();
  if (atlas) closeMap();
  else openMap();
};
$('mapBack').onclick = closeMap;

// Three rows that wind back and forth. The last stop, after all the islands, is the golden axe.
const stop = n => {
  const i = Math.min(n - 1, ADVENTURES.length),
    row = Math.floor(i / 4),
    col = row % 2 ? 3 - (i % 4) : i % 4;
  return { x: 35 + col * 67, y: 50 + row * 59 };
};
const mini = (img, x, y, size) => {
  ctx.save();
  ctx.translate(Math.round(x), Math.round(y));
  ctx.scale(size, size);
  put(img, 0, 0);
  ctx.restore();
};
// Whoever started the game can tap an island they have reached, to play it again or to come back.
const canSail = () => isHost && atlas?.end === Infinity;
function tapSea(px, py) {
  const base = (roundOnMap() - 1) * ROUND,
    n = ADVENTURES.findIndex((_, i) => Math.abs(stop(i + 1).x - px) < 30 && Math.abs(stop(i + 1).y - 4 - py) < 24) + 1,
    to = base + n,
    ok = canSail() && n && to !== world.island && to <= furthest();
  closeMap();
  if (!ok) return;
  shutNote(); // room for the question
  const say = `Go to island ${n}?`,
    stay = () => {
      $('rest').hidden = true;
      if (portalOpen()) offerRoom();
    };
  $('rest').replaceChildren(
    Object.assign(document.createElement('b'), { textContent: `🗺️ ${say}` }),
    button('⛵ Go', () => setWorld(newWorld(to))),
    button('Stay here', stay),
    button('🔊', () => speak(say), 'Hear it'),
  );
  $('rest').hidden = false;
}
// The whole crew, new monster friend included, sails off. k goes from 0 to 1.
function drawSail(t, k) {
  const box = (x, y, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x), Math.round(y), w, h);
    },
    go = calm ? 0 : t,
    sky = 92,
    wrap = (x, w) => (((x % (VIEW_W + w)) + VIEW_W + w) % (VIEW_W + w)) - w;
  ['#8fd3f5', '#a9dff7', '#c5eafa', '#fbe7c2'].forEach((c, i) => box(0, i * 24, VIEW_W, 24, c));
  box(218, 16, 22, 22, '#ffe14d');
  box(214, 20, 30, 14, '#ffe14d');
  for (let i = 0; i < 4; i++) {
    const x = wrap(i * 83 - go * 9, 40),
      y = 14 + ((i * 29) % 40);
    box(x, y, 34, 7, '#ffffff');
    box(x + 7, y - 5, 18, 6, '#ffffff');
  }
  // islands slip past far away
  for (let i = 0; i < 3; i++) {
    const x = wrap(i * 120 + 40 - go * 18, 60);
    box(x, sky - 5, 54, 6, '#f2dc9b');
    box(x + 9, sky - 12, 34, 8, '#6db044');
    box(x + 18, sky - 17, 14, 6, '#6db044');
  }
  box(0, sky, VIEW_W, VIEW_H - sky, '#3f97d6');
  const wave = (from, to, n, speed, col) => {
    for (let i = 0; i < n; i++) box(wrap(i * 67 - go * speed, 14), from + ((i * 23) % (to - from)), 8 + (i % 3) * 3, 1, col);
  };
  wave(sky + 4, 150, 22, 50, '#7cc0ec');
  mini(puff(metPuff() ? 'glad' : 'shy'), VIEW_W - 60 + Math.sin(go * 0.7) * 12, 66 + Math.sin(go * 1.6) * 2, 0.9); // it follows the ship
  // in from the left, a while at sea, then off to the right
  const ease = x => x * x * (3 - 2 * x),
    x = calm ? 136 : -110 + 246 * ease(Math.min(1, k / 0.25)) + 260 * ease(Math.max(0, (k - 0.8) / 0.2)),
    y = 138 + (calm ? 0 : Math.sin(t * 2.4) * 2.5);
  mini(mast(atlas.sail === 'pirate'), x - 6, y, 1.45);
  const crew = [me, ...Object.values(players)];
  mini(boss((atlas.from - 1) % THEMES.length, 'happy'), x + 58, y + 2, 0.75);
  crew.forEach((p, i) => {
    const px = x - 68 + (i * 92) / Math.max(crew.length - 1, 3);
    mini(hero(p.look), px, y + 2 - (calm ? 0 : Math.abs(Math.sin(t * 3 + i)) * 2), 1);
  });
  // the captain, up at the back: a hop now and then, and a wheel that turns
  const turn = calm ? 0 : Math.sin(t * 1.3) * 1.2;
  mini(fig(), x - 84 + Math.sin(turn), y - 12 - (calm ? 0 : Math.max(0, Math.sin(t * 2.1) - 0.6) * 12), 0.9);
  ctx.strokeStyle = '#8a5a2b';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x - 73, y - 20, 6, 0, 7);
  for (let i = 0; i < 4; i++) {
    const a = turn + (i * Math.PI) / 4;
    ctx.moveTo(x - 73 - Math.cos(a) * 9, y - 20 - Math.sin(a) * 9);
    ctx.lineTo(x - 73 + Math.cos(a) * 9, y - 20 + Math.sin(a) * 9);
  }
  ctx.stroke();
  // the hull: a high back, a long deck and a pointed front
  box(x - 88, y - 12, 12, 14, '#6b3c18');
  box(x - 90, y - 14, 16, 3, '#ffc93c');
  for (let i = 0; i < 24; i++) {
    const left = x - 86 + (i >> 1),
      right = x + 98 - i * 1.6;
    box(left, y + i, Math.round(right - left), 1, i < 2 ? '#d9a566' : i > 6 && i < 9 ? '#ffc93c' : i % 6 === 5 ? '#6b3c18' : '#8a5a34');
  }
  for (let i = 0; i < 5; i++) {
    box(x - 58 + i * 26, y + 11, 7, 7, '#5d3a22');
    box(x - 56 + i * 26, y + 13, 3, 3, '#2e2230');
  }
  box(x + 94, y - 3, 22, 3, '#6b3c18');
  // the sea in front, with foam at the ship's nose
  box(0, 158, VIEW_W, VIEW_H - 158, '#3587c4');
  for (let i = 0; i < 9; i++) box(x + 62 - i * 17 - ((go * 40) % 17), 156 + (i % 2), 11, 3, '#ffffff');
  wave(162, VIEW_H - 2, 18, 90, '#7cc0ec');
  label('⛵ We set sail!', VIEW_W / 2, 22, Math.max(9, (15 * VIEW_W) / $('map').clientWidth), '#ffe89a');
}
function drawAtlas(t) {
  if (t > atlas.end) return closeMap();
  cam.x = cam.y = 0;
  if (atlas.sail && t < atlas.start) return drawSail(t, 1 - (atlas.start - t) / SAIL);
  // an open page of the Big Book, with the sea painted on it
  for (const [m, col] of [
    [0, '#7a4a2a'],
    [3, '#d9c08c'],
    [5, '#f6e8c6'],
    [11, '#a5d3d4'],
    [13, '#8cc6cc'],
  ]) {
    ctx.fillStyle = col;
    ctx.fillRect(m, m, VIEW_W - 2 * m, VIEW_H - 2 * m);
  }
  ctx.fillStyle = '#bfe2df';
  for (let i = 0; i < 46; i++) ctx.fillRect(16 + ((i * 71 + (calm ? 0 : t * 2)) % (VIEW_W - 40)), 16 + ((i * 37) % (VIEW_H - 32)), 6, 1);
  ctx.fillStyle = '#5a3a2018';
  for (const w of [14, 8, 3]) ctx.fillRect(VIEW_W / 2 - w / 2, 5, w, VIEW_H - 10); // the fold
  // Leaving the last island of a round means hopping to the trophy.
  const round = roundOnMap(),
    now = roundOf(world.island),
    done = now > round,
    here = done ? ROUND + 1 : now < round ? 0 : placeOf(world.island),
    base = (round - 1) * ROUND,
    last = ROUND + 1,
    small = Math.max(6, (11 * VIEW_W) / $('map').clientWidth);
  for (let n = 1; n < last; n++) {
    const a = stop(n),
      b = stop(n + 1);
    for (let i = 1; i < 10; i++) {
      ctx.fillStyle = n < here ? '#ffe14d' : '#ffffff99';
      ctx.fillRect(Math.round(a.x + ((b.x - a.x) * i) / 10) - 1, Math.round(a.y + ((b.y - a.y) * i) / 10) - 1, 3, 2);
    }
  }
  for (let n = 1; n <= last; n++) {
    const { x, y } = stop(n),
      th = THEMES[(base + n - 1) % THEMES.length],
      layout = round === 1 ? ADVENTURES[n - 1]?.layout : n === ROUND ? 'castle' : ''; // later rounds are surprises
    for (const [w, h, dy, col] of [
      [52, 20, 3, shade(th.sand, -0.35)],
      [52, 20, 0, th.sand],
      [44, 14, 0, n === last ? '#ffe89a' : th.a],
    ]) {
      ctx.fillStyle = col;
      ctx.fillRect(x - w / 2 + 3, y - h / 2 + dy, w - 6, h);
      ctx.fillRect(x - w / 2, y - h / 2 + dy + 3, w, h - 6);
    }
    if (n === last) mini(held('golden axe'), x, y + 4, 1.7);
    else {
      if (layout === 'castle') for (const side of [-18, 18]) mini(tower(), x + side, y + 3, 0.5);
      if (layout === 'ship') mini(mast(), x - 14, y + 4, 0.55);
      mini(
        boss((base + n - 1) % THEMES.length, n < here ? 'happy' : n === here ? 'awake' : 'sleep'),
        x + (layout === 'ship' ? 8 : 0),
        y + 4,
        0.6,
      );
    }
    label(n === last ? '🏆' : n < here ? `✓ ${n}` : String(n), x, y + 15, small, n < here ? '#9be3a5' : n === here ? '#ffe14d' : '#ffffff');
  }
  const n = nextPage(notes, wins);
  if (!canSail() && n) label(`📖 Find page ${n}: ${PAGE_TITLES[n - 1]}`, VIEW_W / 2, round > 1 || done ? 29 : 14, small * 1.1, '#fff6da');
  if (canSail() && furthest() > 1) label('Tap an island to go there', VIEW_W / 2, round > 1 || done ? 29 : 14, small, '#ffe89a');
  // Everyone hops along together.
  const go = calm ? 1 : Math.min(1, Math.max(0, (t - atlas.start - 0.4) / 1.5)),
    a = stop(placeOf(atlas.from)),
    b = stop(here),
    team = atlas.round && round !== now ? [] : [me, ...Object.values(players)]; // we are on another map
  team.forEach((p, i) => {
    const hop = go > 0 && go < 1 ? Math.abs(Math.sin(go * Math.PI * 3)) * 10 : calm ? 0 : Math.abs(Math.sin(t * 3 + i)) * 2;
    mini(hero(p.look), a.x + (b.x - a.x) * go + (i - (team.length - 1) / 2) * 13, a.y + (b.y - a.y) * go + 9 - hop, 0.9);
  });
  if (round > 1 || done)
    label(
      done ? `🏆 Round ${round} done!` : `☁️ Puff's ${twistOf(base + 1).icon} ${twistOf(base + 1).name}`,
      VIEW_W / 2,
      12,
      small * 1.2,
      '#ffe89a',
    );
}
