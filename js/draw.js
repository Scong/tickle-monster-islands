// Everything on the map canvas, plus the numbers above it. Reads state and never changes the shared world.

// ---------- drawing ----------
const T = 16,
  SCALE = 4,
  ctx = $('map').getContext('2d');
const X = cell => ((cell % W) + 1.5) * T,
  Y = cell => (Math.floor(cell / W) + 2) * T; // feet position
let zoom = 1, // 2 with the magnifying glass
  VIEW_W = 17 * T, // how much of the island fits on the screen
  VIEW_H = 12 * T;
// A home island is bigger than the screen, so it is drawn a little smaller. Its picture is this big.
const HOME_ZOOM = 0.8,
  ISLE_W = (17 * T) / HOME_ZOOM,
  ISLE_H = (12 * T) / HOME_ZOOM,
  ISLE_LAND = [24, 32, 292, 190]; // x, y, wide and tall
function setZoom(z) {
  zoom = z;
  VIEW_W = (17 * T) / zoom;
  VIEW_H = (12 * T) / zoom;
  $('zoom').setAttribute('aria-pressed', zoom > 1);
}
$('zoom').onclick = () => {
  if (atlas) closeMap();
  setZoom(3 - zoom);
};
const cam = { x: 0, y: 0 }; // the top left of what we see. Big islands scroll to follow me.
function moveCamera() {
  const a = actors.me?.seed === world.seed ? actors.me : { x: X(me.cell), y: Y(me.cell) },
    fit = (v, max) => Math.round(Math.min(Math.max(v, 0), max) * SCALE * zoom) / (SCALE * zoom);
  cam.x = fit(a.x - VIEW_W / 2, (W + 2) * T - VIEW_W);
  cam.y = fit(a.y - 12 - VIEW_H / 2, (H + 2) * T - VIEW_H);
}
// Messages and notes go to the half of the map where the player is not.
const clearOfMe = () => $('over').classList.toggle('high', !atlas && !visit && Y(me.cell) - cam.y > VIEW_H * 0.55);
let ground = null,
  actors = {},
  bits = [],
  zaps = [],
  shake = 0,
  bossHit = 0;
function paintGround() {
  const t = theme(),
    c = document.createElement('canvas'),
    g = c.getContext('2d'),
    rnd = rng(world.seed + 1);
  c.width = (W + 2) * T;
  c.height = (H + 2) * T;
  const r = (x, y, w, h, col) => {
    g.fillStyle = col;
    g.fillRect(x, y, w, h);
  };
  r(0, 0, c.width, c.height, t.water);
  for (let i = 0; i < 60; i++) r(Math.floor(rnd() * c.width), Math.floor(rnd() * c.height), 9, 1, shade(t.water, 0.16));
  paintLand(r, world.seed + 1, t, T, T, W * T, H * T);
  if (world.layout === 'castle') paintCastleFloor(r);
  if (inRoom()) paintRoom(r);
  // Water, with a shore, and wooden bridges.
  for (const [cell, k] of map.blocked)
    if (k === WATER) {
      const [x, y] = xy(cell);
      r((x + 1) * T - 2, (y + 1) * T - 2, T + 4, T + 4, t.sand);
    }
  for (const [cell, k] of map.blocked)
    if (k === WATER) {
      const [x, y] = xy(cell);
      r((x + 1) * T - 1, (y + 1) * T - 1, T + 2, T + 2, shade(t.water, 0.3));
    }
  for (const [cell, k] of map.blocked)
    if (k === WATER) {
      const [x, y] = xy(cell);
      r((x + 1) * T, (y + 1) * T, T, T, t.water);
      r((x + 1) * T + 3, (y + 1) * T + 5, 5, 1, shade(t.water, 0.4));
    }
  // round off the corners of ponds and rivers
  const wet = (x, y) => map.blocked.get(y * W + x) === WATER || x < 0 || y < 0 || x >= W || y >= H;
  if (world.layout !== 'ship')
    for (const [cell, k] of map.blocked)
      if (k === WATER) {
        const [x, y] = xy(cell);
        for (const [dx, dy] of [
          [-1, -1],
          [1, -1],
          [-1, 1],
          [1, 1],
        ])
          if (!wet(x + dx, y) && !wet(x, y + dy))
            for (let i = 0; i < 9; i++) {
              const long = [9, 6, 4, 3, 2, 2, 1, 1, 1][i];
              for (const [skip, col] of [
                [0, t.a],
                [2, t.sand],
                [4, shade(t.water, 0.3)],
              ]) {
                const w = long - skip + 2;
                if (w < 1) continue;
                const px = dx < 0 ? (x + 1) * T - 2 : (x + 2) * T + 2 - w,
                  py = dy < 0 ? (y + 1) * T - 2 + i + skip / 2 : (y + 2) * T + 1 - i - skip / 2;
                r(px + (dx < 0 ? skip / 2 : -skip / 2), py, w, 1, col);
              }
            }
      }
  if (world.layout === 'ship') paintShip(r, t.water);
  for (const cell of map.bridges) {
    const [x, y] = xy(cell),
      px = (x + 1) * T,
      py = (y + 1) * T;
    if (world.layout === 'castle') {
      // a drawbridge, crossed from top to bottom
      r(px - 1, py - 3, T + 2, T + 6, '#8a5a34');
      for (let i = 0; i < 5; i++) r(px, py - 2 + i * 4, T, 3, '#c98f55');
      continue;
    }
    r(px - 3, py + 1, T + 6, T - 2, '#8a5a34');
    for (let i = 0; i < 5; i++) r(px - 2 + i * 4, py + 2, 3, T - 4, '#c98f55');
  }
  ground = c;
}
function paintShip(r, water) {
  const at = c => (c + 1) * T;
  r(at(5) + 3, 0, at(W) + T, at(H) + T, water); // open sea, past the beach
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (onShip(x, y)) {
        r(at(x) - 1, at(y) + 6, T + 2, T + 6, '#5d3a22'); // the side of the ship
        r(at(x) - 1, at(y) + 14, T + 2, 2, '#ffc93c');
      }
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++)
      if (onShip(x, y)) {
        r(at(x), at(y), T, T, y % 2 ? '#d9a566' : '#cf9a5b');
        r(at(x), at(y) + 7, T, 1, '#a8713d');
        r(at(x), at(y) + 15, T, 1, '#a8713d');
        r(at(x) + ((x * 5 + y * 7) % 14), at(y) + 8, 1, 7, '#a8713d');
      }
}
function paintRoom(r) {
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const px = (x + 1) * T,
        py = (y + 1) * T;
      r(px, py, T, T, y % 2 ? '#8b6a55' : '#83634f');
      r(px, py + 15, T, 1, '#6a4e3e');
      r(px + ((x * 5 + y * 7) % 14), py, 1, 15, '#6a4e3e');
    }
}
function paintCastleFloor(r) {
  const { left, right, top, bottom, gate } = CASTLE;
  for (let y = top; y <= bottom; y++)
    for (let x = left; x <= right; x++) {
      const px = (x + 1) * T,
        py = (y + 1) * T;
      r(px, py, T, T, (x + y) % 2 ? '#cfc8da' : '#c3bbd0');
      r(px, py + T - 1, T, 1, '#aaa1ba');
      if (x === gate && y > top + 1) {
        // a red carpet to the throne room
        r(px, py, T, T, '#ffc93c');
        r(px + 2, py, T - 4, T, '#d1495b');
      }
    }
}
function burst(x, y, n, colors, speed = 60) {
  if (calm) n = Math.min(n, 6);
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 7,
      v = speed * (0.4 + Math.random());
    bits.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.5 + Math.random() * 0.6, col: pick(colors) });
  }
}
const PARTY = ['#ff5d6c', '#ffa53d', '#ffe14d', '#5fd070', '#4aa8f0', '#a070e8'];
function zap(id) {
  const a = actors[id];
  if (a) for (let i = 0; i < 3; i++) zaps.push({ x: a.x, y: a.y - 12, t: -i * 0.12, x0: a.x, y0: a.y - 12 });
}
const royal = () => world.island % THEMES.length === 0; // every sixth monster wears a crown
let bossAt = null; // where the monster is drawn, gliding to where it really is
const bossSpot = (cell = world.boss < 0 ? map.portal : world.boss) => ({
  x: Math.min(Math.max(X(cell), 40), (W + 2) * T - 40),
  y: Math.max(Y(cell), 52),
});

function put(img, x, y, flip) {
  // x is the centre, y is the bottom edge
  x = Math.round(x - img.width / 2);
  y = Math.round(y - img.height);
  if (!flip) return ctx.drawImage(img, x, y);
  ctx.save();
  ctx.translate(x + img.width, y);
  ctx.scale(-1, 1);
  ctx.drawImage(img, 0, 0);
  ctx.restore();
}
const shadow = (x, y, w) => {
  ctx.fillStyle = '#2b214038';
  ctx.fillRect(Math.round(x - w / 2), Math.round(y - 2), w, 3);
  ctx.fillRect(Math.round(x - w / 2 + 2), Math.round(y - 3), w - 4, 5);
};
// pin: when it is off the screen, show it at the edge with an arrow.
// How much the monster has been tickled. It hangs under its name, so it stays in sight when the monster is off the screen.
function tickleBar({ x, y, w, h }) {
  const wide = Math.max(w, 40),
    tall = Math.max(4, h * 0.45),
    left = Math.min(Math.max(x - wide / 2, cam.x + 1), cam.x + VIEW_W - wide - 1),
    under = y + h / 2 + 1,
    top = under + tall + 2 > cam.y + VIEW_H ? y - h / 2 - tall - 1 : under; // at the bottom edge it goes on top
  ctx.fillStyle = INK;
  ctx.fillRect(left - 1, top - 1, wide + 2, tall + 2);
  ctx.fillStyle = '#fff';
  ctx.fillRect(left, top, wide, tall);
  ctx.fillStyle = '#ff5d8f';
  ctx.fillRect(left, top, wide * (1 - world.hp / world.max), tall);
}
function label(text, x, y, size, bg = '#fffdf7', pin = false) {
  if (miniature) return;
  const right = cam.x + VIEW_W,
    bottom = cam.y + VIEW_H,
    off = [x < cam.x - 8, x > right + 8, y < cam.y - 40, y > bottom + 8];
  if (off.some(Boolean)) {
    if (!pin) return;
    text = off[0] ? '◀ ' + text : off[1] ? text + ' ▶' : (off[2] ? '▲ ' : '▼ ') + text;
  }
  ctx.font = `bold ${size}px Verdana, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const w = ctx.measureText(text).width + size * 0.8,
    h = size * 1.5;
  x = Math.min(Math.max(x, cam.x + w / 2 + 1), right - w / 2 - 1);
  y = Math.min(Math.max(y, cam.y + h / 2 + 1), bottom - h / 2 - 1);
  ctx.fillStyle = INK;
  ctx.fillRect(x - w / 2 - 0.75, y - h / 2 - 0.75, w + 1.5, h + 1.5);
  ctx.fillStyle = bg;
  ctx.fillRect(x - w / 2, y - h / 2, w, h);
  ctx.fillStyle = INK;
  ctx.fillText(text, x, y + size * 0.05);
  return { x, y, w, h };
}
let lastT = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const t = now / 1000,
    dt = Math.min(t - lastT, 0.1);
  lastT = t;
  if (!world && !visit) return drawPreview(t);
  if ($('game').hidden) return;
  if (visit) {
    const fits = visit === 'kingdom' ? 1 : HOME_ZOOM;
    if (zoom !== fits) setZoom(fits);
    ctx.setTransform(SCALE * zoom, 0, 0, SCALE * zoom, 0, 0);
    ctx.imageSmoothingEnabled = false;
    return drawHome(t);
  }
  const th = theme(),
    small = Math.max(5 / zoom, (11 * VIEW_W) / $('map').clientWidth); // names stay readable on phones
  ctx.setTransform(SCALE * zoom, 0, 0, SCALE * zoom, 0, 0);
  ctx.imageSmoothingEnabled = false;
  if (atlas) return drawAtlas(t);
  if (shake > 0) {
    shake -= dt;
    if (!calm) ctx.translate(Math.round(Math.sin(t * 90) * 2), 0);
  }
  moveCamera();
  if (sailing() && !calm)
    ctx.translate(0, Math.round(Math.sin(t * 2) * 1.5)); // the ship rocks, ready to go
  else if (world.layout === 'ship' && !calm) ctx.translate(0, Math.round(Math.sin(t))); // and a little in the storm
  ctx.translate(-cam.x, -cam.y);
  ctx.fillStyle = th.water; // a small place leaves a gap
  ctx.fillRect(cam.x, cam.y, VIEW_W, VIEW_H);
  ctx.drawImage(ground, 0, 0);
  drawWaves(th, t);
  if (world.layout === 'ship') drawShipSea(th, t);
  if (stormy()) drawStorm(t);
  drawSplats(th);
  drawCloud(t); // under everything else, so it never hides a word
  const list = []; // [how far down the screen, draw function], drawn back to front
  addScenery(list, th);
  addQuest(list, t, small);
  list.push([-1, () => drawGoal(t, small)]); // on the ground, under everything
  addItems(list, th, t, small);
  addBoss(list, th, t, dt, small);
  addPlayers(list, t, dt, small);
  folk = [];
  if (world.layout === 'ship') addFig(list, t, small);
  if (world.layout === 'ship' && !pirateDay(world.seed)) addBakery(list, t);
  if (world.layout === 'castle') addCroc(list, t, small);
  list.sort((a, b) => a[0] - b[0]).forEach(([, draw]) => draw());
  if (!stormy()) drawAir(inRoom() ? THEMES[5].air : th.air, t);
  drawLight();
  drawStars(dt);
  drawBits(dt);
  if (trick) drawTrick();
  if (twistOf(world.island)?.dark) drawNight(t);
}
// Night rounds: everyone carries a light, and the monster, the rainbow and the signs glow.
const night = Object.assign(document.createElement('canvas'), { width: VIEW_W, height: VIEW_H });
function drawNight(t) {
  const g = night.getContext('2d'),
    lights = [
      ...Object.values(actors).map(p => [p.x, p.y - 8, 52]),
      [bossAt?.x ?? X(map.portal), (bossAt?.y ?? Y(map.portal)) - 18, 44],
      [X(map.portal), Y(map.portal) - 10, 34],
      ...(stage()?.cells || []).map(c => [X(c), Y(c) - 8, 26]),
    ];
  g.globalCompositeOperation = 'source-over';
  g.clearRect(0, 0, night.width, night.height);
  g.fillStyle = '#0b1038a8';
  g.fillRect(0, 0, night.width, night.height);
  g.globalCompositeOperation = 'destination-out';
  for (const [x, y, r] of lights) {
    const a = (x - cam.x) * zoom,
      b = (y - cam.y) * zoom,
      size = (r + (calm ? 0 : Math.sin(t * 3 + x))) * zoom,
      glow = g.createRadialGradient(a, b, size * 0.4, a, b, size);
    glow.addColorStop(0, '#000');
    glow.addColorStop(1, '#0000');
    g.fillStyle = glow;
    g.fillRect(a - size, b - size, size * 2, size * 2);
  }
  ctx.setTransform(SCALE, 0, 0, SCALE, 0, 0);
  ctx.drawImage(night, 0, 0);
}
// Once its monster is a friend, the boat is ready to sail: the sea rushes past it.
const sailing = () => world.layout === 'ship' && portalOpen();
const SPLAT = [
  [-6, -3, 12, 6],
  [-4, -5, 8, 10],
  [6, -5, 2, 2],
  [-8, 3, 2, 2],
  [5, 4, 2, 2],
];
function drawSplats(th) {
  // nothing can tickle it during a nap or behind a bubble, so the splats wait out of sight
  if (bossAwake() && !world.shield)
    for (const c of world.splats) {
      // splats lie flat on the ground
      const x = X(c),
        y = Y(c) - 6,
        col = th.bossColor;
      if (twistOf(world.island)?.rain) {
        put(gem(th.gem), x, y + 4);
        continue;
      }
      for (const [dx, dy, w, h] of SPLAT) {
        ctx.fillStyle = INK;
        ctx.fillRect(x + dx - 1, y + dy - 1, w + 2, h + 2);
      }
      for (const [dx, dy, w, h] of SPLAT) {
        ctx.fillStyle = col;
        ctx.fillRect(x + dx, y + dy, w, h);
      }
      ctx.fillStyle = shade(col, 0.5);
      ctx.fillRect(x - 3, y - 3, 3, 1);
    }
}
function addScenery(list, th) {
  for (const [c, k] of map.blocked)
    if (k === RAIL) list.push([Y(c), () => put(rail(), X(c), Y(c) + 1)]);
    else if (k === MAST) list.push([Y(c), () => put(mast(pirateDay(world.seed)), X(c), Y(c))]);
    else if (k === OVEN) list.push([Y(c), () => put(pirateDay(world.seed) ? cannon() : oven(), X(c), Y(c))]);
    else if (k === TOWER) list.push([Y(c), () => put(tower(), X(c), Y(c) + 2)]);
    else if (k === WALL)
      list.push([
        Y(c),
        () => {
          put(wall(), X(c), Y(c) + 1);
          if (
            Math.floor(c / W) !== CASTLE.top &&
            c % W !== CASTLE.left &&
            c % W !== CASTLE.right &&
            Math.abs((c % W) - CASTLE.gate) % 4 === 2
          )
            put(banner(), X(c), Y(c) - 2);
        },
      ]);
    else if (k !== WATER)
      list.push([
        Y(c),
        () => {
          shadow(X(c), Y(c) - 1, 18);
          put(blockAt(th, k, c), X(c), Y(c));
        },
      ]);
  for (const c of map.doors.slice(world.stage)) list.push([Y(c), () => put(door(), X(c), Y(c) + 1)]);
}
function addQuest(list, t, small) {
  const st = stage();
  if (st)
    st.cells.forEach((c, i) => {
      const x = X(c),
        y = Y(c),
        used = world.done.includes(i),
        hop = calm ? 0 : Math.round(Math.sin(t * 2 + i) * 0.8);
      if (st.type === 'spell') {
        // flat letter stones
        ctx.fillStyle = INK;
        ctx.fillRect(x - 8, y - 15, 16, 16);
        ctx.fillStyle = used ? '#9be3a5' : '#fff6da';
        ctx.fillRect(x - 7, y - 14, 14, 13);
        ctx.fillStyle = used ? '#5fb06c' : '#d8bf86';
        ctx.fillRect(x - 7, y - 2, 14, 2);
        ctx.fillStyle = INK;
        ctx.font = 'bold 11px Verdana, sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(st.letters[i], x, y - 8);
      } else if (st.type === 'order') {
        const nth = world.done.indexOf(i);
        list.push([
          y,
          () => (
            shadow(x, y - 1, 14),
            put(sign(), x, y - 1),
            label(nth < 0 ? '?' : String(nth + 1), x, y - 22 + hop, small, nth < 0 ? '#fff' : '#ffd86b', nth < 0)
          ),
        ]);
      } else if (st.type === 'sort' || st.type === 'trail') {
        ctx.fillStyle = INK;
        ctx.fillRect(x - 8, y - 9, 16, 9);
        ctx.fillStyle = used ? '#ffc93c' : '#cfd3e2';
        ctx.fillRect(x - 7, y - 8, 14, 6);
        const glow = used || pointing(t);
        list.push([
          2000, // over the names of players

          () =>
            label(
              st.pics ? picFor(st.words[i]) : st.words[i],
              x,
              y - 14 + hop,
              small * (st.pics ? 1.7 : 1.15),
              glow ? '#ffd86b' : '#ffffff',
            ),
        ]);
      } else if (st.type === 'jobs')
        list.push([
          y - 2,
          () => {
            shadow(x, y - 1, 14);
            put(station(used), x, y - 1);
            if (!used) label('!', x, y - 22 + hop, small, '#ffe14d', true);
          },
        ]);
      else if (st.type === 'mystery' && i >= 3) {
        const s = st.suspects[i - 3],
          out = world.done.includes(i - 3);
        list.push([
          y - 2,
          () => {
            ctx.globalAlpha = out ? 0.3 : 1;
            shadow(x, y - 1, 12);
            put(hero(s.look), x, y - 1 + (out ? 0 : hop));
            ctx.globalAlpha = 1;
          },
        ]);
        if (!out) list.push([2000, () => label(s.name, x, y - 29, small, '#d9ecff')]);
      } else
        list.push([
          y - 2,
          () => {
            shadow(x, y - 1, 12);
            put(i === 3 || st.type === 'lock' ? vault() : sign(), x, y - 1);
            if (i < 3 && !used && !found.has(i)) label(signFor(st, i)?.name || '?', x, y - 25 + hop, small, '#ffe14d', true);
          },
        ]);
    });
}
function addItems(list, th, t, small) {
  addErrand(list, t, small);
  addGuest(list, t, small);
  const wanted = (clueDue() ? '🔎' : '') + [...new Set(seeking().map(x => x[1]))].join('');
  map.items.forEach((it, i) => {
    if (world.taken.includes(i)) return;
    const hop = Math.sin(t * 3 + i) * 1.5;
    list.push([
      Y(it.cell),
      () => {
        shadow(X(it.cell), Y(it.cell) - 2, 10);
        put(it.kind === 'gem' ? gem(th.gem) : chest(), X(it.cell), Y(it.cell) - 3 + (it.kind === 'gem' ? hop : 0));
        if (it.kind === 'chest' && wanted) label(wanted, X(it.cell), Y(it.cell) - 24 + hop, 8); // what a friend at home asked for
        if ((t * 1.5 + i * 0.7) % 3 < 0.3) {
          ctx.fillStyle = '#fff';
          const sx = X(it.cell) + 4,
            sy = Y(it.cell) - 14 + hop;
          ctx.fillRect(sx - 2, sy, 5, 1);
          ctx.fillRect(sx, sy - 2, 1, 5);
        }
      },
    ]);
  });
}
function addBoss(list, th, t, dt, small) {
  const goal = bossSpot(),
    B = (bossAt = bossAt || goal),
    bd = Math.hypot(goal.x - B.x, goal.y - B.y),
    bs = Math.min(bd, Math.max(26, bd * 2) * dt);
  if (bd > 0.1) {
    B.x += ((goal.x - B.x) / bd) * bs;
    B.y += ((goal.y - B.y) / bd) * bs;
  }
  const big = (0.9 + Math.min(world.island, 15) * 0.03) * (twistOf(world.island)?.big || 1),
    act = world.shield ? moodNow() : '',
    mood = world.hp === 0 ? 'happy' : bossAwake() && act !== 'sleepy' ? 'awake' : 'sleep',
    bi = (world.island - 1) % THEMES.length;
  list.push([
    Y(map.portal) - 1,
    () => {
      put(rainbow(), X(map.portal), Y(map.portal) + (portalOpen() ? Math.sin(t * 4) * 1.5 : 0));
    },
  ]);
  if (inRoom() && !portalOpen()) return; // nobody guards a secret room
  if (portalOpen()) {
    if (Math.random() < dt * 14) burst(X(map.portal), Y(map.portal) - 8, 1, PARTY, 30);
  } else if (act === 'shy')
    // dressed up as a tree or a rock, and not very good at keeping still
    list.push([
      B.y,
      () => {
        const giggle = Math.sin(t * 1.6) > 0.3;
        shadow(B.x, B.y - 1, 16);
        put(block(th.blocks[0][0]), B.x + (giggle ? Math.sin(t * 40) * (calm ? 0.6 : 1.5) : 0), B.y);
        if (giggle) label('hee hee', B.x, B.y - 34, small * 0.9);
      },
    ]);
  else
    list.push([
      B.y + 1,
      () => {
        bossHit = Math.max(0, bossHit - dt);
        const wob = mood === 'awake' ? Math.abs(Math.sin(t * 4)) * 3 : 0,
          squash = 1 + Math.sin(t * (mood === 'sleep' ? 1.5 : 6)) * 0.03 + bossHit * 0.4;
        shadow(B.x, B.y, 32);
        ctx.save();
        ctx.translate(B.x, B.y - wob);
        ctx.scale(squash * big, (2 - squash) * big);
        put(boss(bi, bossHit ? 'happy' : mood), bossHit ? Math.sin(t * 60) : 0, 0);
        if (royal()) put(crown(), 0, -36);
        ctx.restore();
        if (world.shield && moodNow() === 'tag') put(gem(th.gem), B.x, B.y - 44 * big - wob);
        if (world.shield && moodNow() === 'bubble') {
          // a wobbly bubble
          ctx.beginPath();
          ctx.ellipse(B.x, B.y - 19 * big - wob, 27 * big + Math.sin(t * 3), 25 * big - Math.sin(t * 3), 0, 0, 7);
          ctx.fillStyle = '#d5f6ff66';
          ctx.fill();
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 2;
          ctx.stroke();
          ctx.fillStyle = '#fff';
          ctx.fillRect(B.x - 14, B.y - 34 * big, 5, 3);
        }
        if (act === 'sleepy') label('Zzz… ROAR!', B.x, B.y - 42 * big, small, '#ff8a5c', true);
        else if (mood === 'sleep') label('z'.repeat(1 + (Math.floor(t) % 3)), B.x + 14, B.y - 42, small);
        else {
          const tag = label(
            act === 'tag' ? 'Catch me!' : world.shield ? 'Pop me!' : bossHit ? 'Hee hee!' : th.boss,
            B.x,
            B.y - 42 * big - (royal() ? 16 : 8),
            small,
            undefined,
            true,
          );
          tickleBar(tag);
        }
      },
    ]);
}
function addPlayers(list, t, dt, small) {
  const everyone = { ...players, me };
  for (const id in actors) if (!everyone[id]) delete actors[id];
  for (const [id, p] of Object.entries(everyone)) {
    if (p.seed !== world.seed) continue;
    const tx = X(p.cell),
      ty = Y(p.cell) - 1;
    let a = actors[id];
    if (!a || a.seed !== p.seed) a = actors[id] = { x: tx, y: ty, px: tx - 10, py: ty, seed: p.seed, until: 0, emotes: p.emotes };
    const dx = tx - a.x,
      dy = ty - a.y,
      dist = Math.hypot(dx, dy),
      go = Math.min(dist, Math.max(100, dist * 5) * dt);
    if (dist > 0.01) {
      a.x += (dx / dist) * go;
      a.y += (dy / dist) * go;
      if (dx) a.flip = dx < 0;
    }
    const moving = dist > 0.5;
    const fx = a.x - a.px,
      fy = a.y - a.py,
      far = Math.hypot(fx, fy);
    if (far > 13) {
      a.px += (fx / far) * (far - 13);
      a.py += (fy / far) * (far - 13);
    }
    if (p.streak > (a.streak || 0)) a.jump = 0.5;
    a.streak = p.streak;
    a.jump = Math.max(0, (a.jump || 0) - dt);
    if (p.streak >= 3 && !calm && Math.random() < dt * Math.min(p.streak, 10) * 3)
      bits.push({
        x: a.x + Math.random() * 14 - 7,
        y: a.y - 4,
        vx: 0,
        vy: -45,
        life: 0.5,
        col: pick(p.streak >= 8 ? PARTY : ['#ff6a2f', '#ffb347', '#ffe14d']),
      }); // on fire!
    if (p.emotes !== a.emotes) {
      a.emotes = p.emotes;
      if (p.emote === ROAR && t > a.until - 1.5) {
        roar(); // at most one a second from each player
        shake = 0.4;
        burst(a.x, a.y - 14, 16, ['#ff8a5c', '#ffe14d', '#fff']);
      }
      a.until = t + 2.5;
      a.jump = 0.5;
    }
    // Friends on one tile stand a little apart.
    const pals = Object.keys(everyone)
      .filter(k => everyone[k].seed === world.seed && everyone[k].cell === p.cell)
      .map(k => everyone[k].name + everyone[k].look.kind)
      .sort();
    const nudgeX = pals.length > 1 ? (pals.indexOf(p.name + p.look.kind) - (pals.length - 1) / 2) * 9 : 0,
      x = a.x + nudgeX;
    if (p.look.pet)
      list.push([
        a.py - 0.5,
        () => {
          shadow(a.px, a.py, 8);
          drawPet(put, p.look, a.px, a.py - Math.abs(Math.sin(t * 6)) * 2, t, fx < 0);
        },
      ]);
    // a best friend from home walks behind, but not on its own island
    const along = (p.decor.pal || 0) - 1;
    if (along >= 0 && THEMES[along] !== theme()) {
      const bx = a.px - (a.x - a.px) * 0.9,
        by = a.py - (a.y - a.py) * 0.9;
      list.push([
        by - 1,
        () => {
          shadow(bx, by, 11);
          mini(boss(along, 'happy'), bx, by - (calm ? 0 : Math.abs(Math.sin(t * 4)) * 2), 0.4);
        },
      ]);
    }
    list.push([
      a.y,
      () => {
        shadow(x, a.y, 12);
        if (id === 'me') {
          ctx.strokeStyle = '#fff';
          ctx.lineWidth = 1;
          ctx.strokeRect(Math.round(x) - 8.5, Math.round(a.y) - 4.5, 17, 6);
        }
        const y =
          a.y -
          (moving ? Math.abs(Math.sin(t * 14)) * 2 : Math.sin(t * 2.5) > 0.6 ? 1 : 0) -
          (calm ? 0 : Math.sin(a.jump * 2 * Math.PI) * 12);
        drawGlow(put, p.look, x, y, t, false);
        drawCape(put, p.look, x, y);
        put(hero(p.look, moving ? 1 + (Math.floor(t * 8) % 2) : 0), x, y, a.flip);
        drawGlow(put, p.look, x, y, t, true);
        if (p.look.hand) drawHeld(p, x, y, a.flip, a.until - t);
      },
    ]);
    const ny = a.y - 29 - (pals.length > 1 ? pals.indexOf(p.name + p.look.kind) * small * 1.6 : 0);
    list.push([
      1000 + a.y,
      () => {
        // alone, the name is enough: a short tag hides less of the map
        label(
          id === 'me' && alone() ? p.name : `${SUBJECTS[SUBS[p.sub]].icon}${p.at} ${p.name}`,
          x,
          ny,
          small,
          id === 'me' ? '#ffe89a' : undefined,
          true,
        );
        if (p.streak >= 2)
          label(
            '🔥' + p.streak,
            x,
            ny - small * 1.7,
            small * (1 + Math.min(p.streak, 10) * 0.04) + a.jump * 4,
            p.streak >= 8 ? '#ffd1ec' : '#ffd98a',
          );
        if (t < a.until && p.emote === ROAR)
          label('ROAR!', x, ny - small * 3.4, small * (calm ? 2 : 2 + Math.sin(t * 25) * 0.25), '#ff8a5c');
        else if (t < a.until) label(EMOTES[p.emote], x + (a.flip ? 14 : -14), a.y - 16, small * 1.6);
      },
    ]);
  }
}
// left: seconds until the emote ends. Each emote moves the thing in the hand its own way.
function drawHeld(p, x, y, flip, left) {
  const k = 2.5 - left,
    [up, turn] =
      left > 0
        ? [
            [6, Math.sin(k * 10) * 0.7],
            [11, 0],
            [5, Math.sin(k * 40) * 0.25],
            [8, k * 9],
            [9, Math.sin(k * 30) * 0.4],
            [5, Math.abs(Math.sin(k * 8)) * 1.6],
          ][p.emote]
        : [0, 0.2];
  ctx.save();
  ctx.translate(Math.round(x) + (flip ? -7 : 7), Math.round(y) - 6 - up);
  if (flip) ctx.scale(-1, 1);
  ctx.rotate(calm ? 0 : turn);
  ctx.scale(1.5, 1.5); // big enough to see on a phone
  put(held(PARTS.hand[p.look.hand]), 0, 1);
  ctx.restore();
}
function drawStars(dt) {
  for (const z of zaps) {
    // stars fly to the monster
    z.t += dt * 1.8;
    if (z.t < 0) continue;
    const k = Math.min(z.t, 1);
    if (z.to) {
      // pulled by a magnet
      const a = actors[z.to] || actors.me;
      if (!a) continue;
      z.x = z.x0 + (a.x - z.x0) * k * k;
      z.y = z.y0 + (a.y - 8 - z.y0) * k * k - Math.sin(k * Math.PI) * 14;
      put(z.kind === 'gem' ? gem(theme().gem) : chest(), z.x, z.y);
      if (k === 1) {
        beep(784 + Math.random() * 200, 1100);
        burst(a.x, a.y - 12, 10, [theme().gem, '#fff', '#ffe14d']);
      }
      continue;
    }
    z.x = z.x0 + (bossAt.x - z.x0) * k;
    z.y = z.y0 + (bossAt.y - 20 - z.y0) * k - Math.sin(k * Math.PI) * 26;
    ctx.fillStyle = '#ffe14d';
    ctx.fillRect(z.x - 3, z.y - 1, 7, 3);
    ctx.fillRect(z.x - 1, z.y - 3, 3, 7);
    ctx.fillStyle = '#fff';
    ctx.fillRect(z.x - 1, z.y - 1, 3, 3);
    if (k === 1) {
      bossHit = 0.35;
      shake = 0.12;
      burst(bossAt.x, bossAt.y - 20, 6, ['#ffe14d', '#fff', '#ff8ac4']);
    }
  }
  zaps = zaps.filter(z => z.t < 1);
}
function drawBits(dt) {
  for (const b of bits) {
    b.life -= dt;
    if (!b.text) b.vy += 160 * dt;
    b.x += b.vx * dt;
    b.y += b.vy * dt;
    if (b.text) {
      label(b.text, b.x, b.y, Math.max(6, (11 * VIEW_W) / $('map').clientWidth), '#ffe14d');
      continue;
    }
    ctx.fillStyle = b.col;
    ctx.fillRect(Math.round(b.x), Math.round(b.y), 2, 2);
  }
  bits = bits.filter(b => b.life > 0);
}
function portrait(c, look, frame, bob, t = 0) {
  const g = c.getContext('2d');
  g.imageSmoothingEnabled = false;
  g.clearRect(0, 0, c.width, c.height);
  const draw = (img, x, y) => g.drawImage(img, Math.round(x - img.width / 2), Math.round(y - img.height));
  drawGlow(draw, look, 21, 35, t, false);
  drawCape(draw, look, 21, 35);
  g.drawImage(hero(look, frame), 11, 9);
  drawGlow(draw, look, 21, 35, t, true);
  if (look.pet) drawPet(draw, look, 49, 36 - bob, t);
  if (look.hand) g.drawImage(held(PARTS.hand[look.hand]), 24, 7, 20, 24);
}
const drawPreview = t => portrait($('preview'), me.look, calm ? 0 : [0, 1, 0, 2][Math.floor(t * 4) % 4], Math.floor(t * 3) % 2, t);
// Tap a player to see how they are doing. It only shows good news: misses are nobody else's business.
let inspecting = null;
// The friend standing on the tile with its corner at x, y. Never me: my card is under "Change", and a near miss should not stop a walk.
const friendAt = (x, y) =>
  Object.entries(players).find(
    ([id, p]) =>
      p.seed === world.seed && actors[id] && Math.abs(actors[id].x - x - T / 2) < 12 && actors[id].y - y > 4 && actors[id].y - y < 28,
  )?.[0];
function showScore(id) {
  const open = !!id && inspecting === id; // just fresh numbers for a card that is already up
  inspecting = id;
  const p = id === 'me' ? me : players[id];
  $('score').hidden = !p;
  if (p && !open) $('toast').hidden = true; // make room
  if (!p) return;
  const c = Object.assign(document.createElement('canvas'), { width: 60, height: 39 }),
    text = document.createElement('div'),
    line = (t, tag = 'p') => text.append(Object.assign(document.createElement(tag), { textContent: t }));
  portrait(c, p.look, 0, 0);
  line(p.name, 'b');
  const titles = id === 'me' ? bitsOf('cape') : p.titles;
  TITLES.forEach((x, i) => x && has(titles, i) && line(x[0]));
  const town = id === 'me' ? { home, gild } : p;
  line(`🏠 ${rankOf(town)}`);
  if (p.wins) line(`🏆 ${p.wins} ${p.wins === 1 ? 'win' : 'wins'}`);
  if (p.powers) line(`💪 Powers: ${powerIcons(p.powers)}`);
  line(`⭐ ${p.right} right`);
  line(`🔥 Best: ${p.top} in a row${p.top ? `, ${SUBJECTS[SUBS[p.topSub]].icon} level ${p.topAt}` : ''}`);
  line(`🎁 ${p.loot} ${p.loot === 1 ? 'treasure' : 'treasures'}`);
  const s = SUBJECTS[SUBS[p.sub]],
    n = Math.min(p.at, s.levels.length);
  line(`${s.icon} ${s.name}: level ${n} of ${s.levels.length}`);
  if (n < s.levels.length || s === SUBJECTS.sounds) {
    // after the last Sounds level comes reading
    const fill = document.createElement('i'),
      bar = Object.assign(document.createElement('div'), { className: 'bar' });
    fill.style.width = `${Math.min(p.climb / 8, 1) * 100}%`;
    bar.append(fill);
    bar.setAttribute('role', 'img');
    bar.setAttribute('aria-label', `${Math.min(p.climb, 8)} of 8 to the next level`);
    text.append(bar);
  }
  if (open) return [...$('score').children].slice(0, 2).forEach((e, i) => e.replaceWith([c, text][i])); // leave the buttons be, someone may be tapping one
  const row = document.createElement('div');
  row.className = 'actions';
  row.append(
    button(id === 'me' ? '🏠 Home' : '🏠 Visit', () => openHome(id)),
    ...(canAsk(id)
      ? [
          button('📋 Report', () => {
            showScore('');
            askReport(id);
          }),
        ]
      : []),
    ...(id === 'me'
      ? SUBS.filter(k => k !== subject).map(k => button(SUBJECTS[k].icon, () => switchSubject(k), `Play ${SUBJECTS[k].name}`))
      : []),
    // while listening these are only here, where a quick finger does not find them
    ...(id === 'me' && listening() && !visit
      ? [
          ['−', 'easier'],
          ['+', 'harder'],
        ]
          .filter(([, k]) => !$(k).disabled)
          .map(([icon, k]) => button(icon, () => ($(k).click(), showScore('me')), $(k).getAttribute('aria-label')))
      : []),
    button('OK', () => showScore(null)),
  );
  $('score').replaceChildren(c, text, row);
}

function hud() {
  $('emotes')
    .querySelector('[aria-label="Roar"]')
    ?.classList.toggle('pulse', world.shield && moodNow() === 'sleepy');
  if (inspecting) showScore(inspecting);
  const total = map.items.filter(t => t.kind === 'gem').length,
    left = gemsLeft();
  const waits = streak > 0 && !atOwnLevel(subject);
  $('fire').replaceChildren(
    `🔥 ${streak}${waits ? ' 💤' : ''}`,
    ...[...Array(toolEvery()).keys()].map(i => {
      const e = document.createElement('i');
      e.className = streak && i <= (streak - 1) % toolEvery() ? 'on' : '';
      return e;
    }),
    '🧰',
  );
  $('fire').setAttribute('aria-label', `${streak} in a row${waits ? '. It waits here, as this is an easier level.' : ''}`);
  $('card').classList.toggle('hot', streak >= 3);
  $('card').classList.toggle('quiet', listening());
  $('homeNow').classList.toggle('mail', hasMail());
  const [lit, all] = world.team;
  $('team').hidden = all < 2;
  $('team').replaceChildren(
    `🤝 x${world.combo}`,
    ...[...Array(all).keys()].map(i => Object.assign(document.createElement('i'), { className: i < lit ? 'on' : '' })),
  );
  $('team').setAttribute('aria-label', `Team combo ${world.combo}. ${lit} of ${all} have got one right for the next one.`);
  $('steps').textContent = `👣 ${steps} ${steps === 1 ? 'step' : 'steps'}`;
  $('island').textContent = `${islandName(world.island)}: ${twistOf(world.island)?.icon || ''} ${theme().name}`.replace('  ', ' ');
  const goal =
    left || !stage()
      ? left
        ? `💎 ${total - left} of ${total}`
        : world.shield
          ? moodTip()
          : world.hp
            ? `💬 Talk to ${bossName()}!`
            : world.door
              ? isHost
                ? '🗝️ Secret door! Go in?'
                : `⏳ Waiting for ${players.host?.name || 'your friend'} to pick: secret room or rainbow`
              : world.picks
                ? `🦊 ${isHost ? 'You pick' : `${players.host?.name || 'Your friend'} picks`} the way!`
                : '🌈 Go to the rainbow!'
      : questGoal();
  if (goal !== goalWas) goalHow = ''; // on to the next thing
  goalWas = goal;
  const line = goalHow || goal;
  if ($('goal').textContent === line) return;
  $('goal').textContent = line;
  pop($('goal')); // something new to do
}
