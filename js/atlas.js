// The sea map: every island, where we are, and what is still ahead. It opens with 🗺️ and while riding a rainbow.

const TRIP = 2.8; // seconds the map stays up on the way to a new island
let atlas = null; // { from, start, end }, times in seconds. end is Infinity when a player opened it.
const mapNow = () => performance.now() / 1000;
function openMap(from = world.island, seconds = Infinity) {
  setZoom(1);
  $('toast').hidden = true; // it would cover the last row
  atlas = { from, start: mapNow(), end: mapNow() + seconds };
  $('atlas').setAttribute('aria-pressed', true);
  $('map').setAttribute('aria-label', `Sea map. You are on island ${world.island} of ${ADVENTURES.length}.`);
}
function closeMap() {
  atlas = null;
  $('atlas').setAttribute('aria-pressed', false);
  $('map').setAttribute('aria-label', 'Island map. Move with the arrow keys or tap a place.');
}
$('atlas').onclick = () => (atlas ? closeMap() : openMap());

// Three rows that wind back and forth. The last stop, after all the islands, is the golden axe.
const stop = n => {
  const i = Math.min(n - 1, ADVENTURES.length),
    row = Math.floor(i / 4),
    col = row % 2 ? 3 - (i % 4) : i % 4;
  return { x: 35 + col * 67, y: 50 + row * 59 };
};
function drawAtlas(t) {
  if (t > atlas.end) return closeMap();
  cam.x = cam.y = 0;
  ctx.fillStyle = '#3f97d6';
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  ctx.fillStyle = '#7cc0ec';
  for (let i = 0; i < 46; i++) ctx.fillRect((i * 71 + (calm ? 0 : t * 2)) % VIEW_W, (i * 37) % VIEW_H, 6, 1);
  const last = ADVENTURES.length + 1,
    small = Math.max(6, (11 * VIEW_W) / $('map').clientWidth);
  for (let n = 1; n < last; n++) {
    const a = stop(n),
      b = stop(n + 1);
    for (let i = 1; i < 10; i++) {
      ctx.fillStyle = n < world.island ? '#ffe14d' : '#ffffff99';
      ctx.fillRect(Math.round(a.x + ((b.x - a.x) * i) / 10) - 1, Math.round(a.y + ((b.y - a.y) * i) / 10) - 1, 3, 2);
    }
  }
  const mini = (img, x, y, size) => {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(size, size);
    put(img, 0, 0);
    ctx.restore();
  };
  for (let n = 1; n <= last; n++) {
    const { x, y } = stop(n),
      th = THEMES[(n - 1) % THEMES.length],
      layout = ADVENTURES[n - 1]?.layout;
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
        boss((n - 1) % THEMES.length, n < world.island ? 'happy' : n === world.island ? 'awake' : 'sleep'),
        x + (layout === 'ship' ? 8 : 0),
        y + 4,
        0.6,
      );
    }
    label(
      n === last ? '🏆' : n < world.island ? `✓ ${n}` : String(n),
      x,
      y + 15,
      small,
      n < world.island ? '#9be3a5' : n === world.island ? '#ffe14d' : '#ffffff',
    );
  }
  // Everyone hops along together.
  const go = calm ? 1 : Math.min(1, Math.max(0, (t - atlas.start - 0.4) / 1.5)),
    a = stop(atlas.from),
    b = stop(world.island),
    team = [me, ...Object.values(players)];
  team.forEach((p, i) => {
    const hop = go > 0 && go < 1 ? Math.abs(Math.sin(go * Math.PI * 3)) * 10 : calm ? 0 : Math.abs(Math.sin(t * 3 + i)) * 2;
    mini(hero(p.look), a.x + (b.x - a.x) * go + (i - (team.length - 1) / 2) * 13, a.y + (b.y - a.y) * go + 9 - hop, 0.9);
  });
}
