// How the valley feels: the land, the light, what drifts on the wind, and the three who tell the story: Pip, Fig and Puff.

// ---------- the land ----------
// Soft patches instead of squares: a number from 0 to 1 that changes slowly from place to place.
function patches(seed, size) {
  const rnd = rng(seed),
    grid = Array.from({ length: 1024 }, rnd),
    at = (x, y) => grid[((y & 31) << 5) | (x & 31)],
    ease = v => v * v * (3 - 2 * v);
  return (x, y) => {
    const i = Math.floor(x / size),
      j = Math.floor(y / size),
      u = ease(x / size - i),
      v = ease(y / size - j),
      mix = (a, b, k) => a + (b - a) * k;
    return mix(mix(at(i, j), at(i + 1, j), u), mix(at(i, j + 1), at(i + 1, j + 1), u), v);
  };
}
// Land with a wavy coast. x, y, w, h: where the ground is, in pixels. look: { water, sand, a, b, dot, detail }
function paintLand(r, seed, { water, sand, a, b, dot, detail }, x, y, w, h) {
  const rnd = rng(seed),
    some = (from, to) => from + Math.floor(rnd() * (to - from + 1)),
    bumps = Array.from({ length: Math.round((w + h) / 9) }, () => [some(0, 3), rnd(), some(9, 26), some(1, 3)]);
  const shore = (pad, dy, col) => {
    const X0 = x - pad,
      Y0 = y - pad + dy,
      wide = w + 2 * pad,
      tall = h + 2 * pad;
    for (const [i, k] of [
      [9, 0],
      [6, 1],
      [4, 2],
      [2, 4],
      [1, 6],
      [0, 9],
    ])
      r(X0 + i, Y0 + k, wide - 2 * i, tall - 2 * k, col);
    for (const [side, along, long, deep] of bumps) {
      const room = (side < 2 ? wide : tall) - long - 24,
        at = 12 + Math.round(along * room);
      for (let n = 1; n <= deep; n++) {
        const len = long - n * 3;
        if (side === 0) r(X0 + at + n, Y0 - n, len, 1, col);
        if (side === 1) r(X0 + at + n, Y0 + tall + n - 1, len, 1, col);
        if (side === 2) r(X0 - n, Y0 + at + n, 1, len, col);
        if (side === 3) r(X0 + wide + n - 1, Y0 + at + n, 1, len, col);
      }
    }
  };
  shore(10, 2, shade(water, 0.22));
  shore(8, 3, shade(water, 0.5));
  shore(7, 3, shade(sand, -0.32));
  shore(7, 0, sand);
  shore(4, 0, shade(sand, 0.3));
  shore(2, 1, shade(b, -0.25));
  shore(2, 0, a);
  const at = patches(seed + 7, 26),
    fine = patches(seed + 8, 7),
    pale = shade(a, 0.13);
  for (let py = y - 1; py < y + h + 1; py += 2)
    for (let px = x - 1; px < x + w + 1; px += 2) {
      const n = at(px, py) * 0.75 + fine(px, py) * 0.25;
      if (n > 0.57) r(px, py, 2, 2, b);
      else if (n < 0.36) r(px, py, 2, 2, pale);
    }
  const spots = Math.round((w * h) / 210);
  for (let i = 0; i < spots; i++) {
    const px = some(x + 2, x + w - 8),
      py = some(y + 3, y + h - 6);
    LAND_DETAILS[detail](r, px, py, dot, rnd);
  }
}
const flower = (r, x, y, col) => {
  r(x - 1, y, 3, 1, col);
  r(x, y - 1, 1, 3, col);
  r(x, y, 1, 1, '#fff8dc');
};
const LAND_DETAILS = {
  tuft(r, x, y, dot, rnd) {
    const k = rnd();
    if (k < 0.72) {
      r(x, y, 1, 3, dot[0]);
      r(x + 2, y - 1, 1, 4, dot[0]);
      r(x + 4, y, 1, 3, dot[0]);
      if (k < 0.3) r(x + 2, y - 1, 1, 1, shade(dot[0], 0.4));
    } else if (k < 0.9) {
      const col = dot[1 + (k > 0.81)];
      flower(r, x, y, col);
      flower(r, x + 5, y + 2, col);
      if (k > 0.77) flower(r, x + 2, y + 5, col);
    } else {
      r(x, y, 3, 2, '#b9b6a8'); // a pebble
      r(x, y + 1, 3, 1, '#8f8d86');
    }
  },
  ripple(r, x, y, dot, rnd) {
    const k = rnd();
    if (k < 0.7) {
      r(x, y, 5, 1, dot[0]);
      r(x + 4, y + 1, 4, 1, dot[0]);
    } else if (k < 0.85) {
      r(x, y, 3, 2, dot[2]); // a shell
      r(x + 1, y - 1, 1, 1, dot[2]);
      r(x + 1, y, 1, 2, dot[1]);
    } else r(x, y, 2, 1, dot[1]);
  },
  glint(r, x, y, dot, rnd) {
    if (rnd() < 0.6) {
      r(x, y, 6, 1, dot[0]);
      r(x + 1, y + 1, 3, 1, dot[0]);
    } else flower(r, x, y, '#ffffff');
  },
  crack(r, x, y, dot, rnd) {
    const k = rnd(),
      col = k < 0.2 ? dot[1] : dot[0];
    r(x, y, 4, 1, col);
    r(x + 3, y + 1, 1, 2, col);
    r(x + 4, y + 3, 3, 1, col);
    if (k > 0.8) r(x + 1, y + 4, 2, 1, dot[2]);
  },
  crater(r, x, y, dot, rnd) {
    const k = rnd();
    if (k < 0.35) {
      r(x + 1, y, 4, 1, dot[0]);
      r(x, y + 1, 6, 2, dot[0]);
      r(x + 1, y + 3, 4, 1, dot[1]);
    } else if (k < 0.5) flower(r, x, y, dot[2]);
    else r(x, y, 2, 1, dot[k < 0.75 ? 0 : 1]);
  },
};

// ---------- light and air ----------
// Warm light from one corner and soft shade in the others. Painted once, small, as it covers the whole view on every frame.
const light = Object.assign(document.createElement('canvas'), { width: VIEW_W, height: VIEW_H });
{
  const g = light.getContext('2d'),
    sun = g.createRadialGradient(VIEW_W * 0.2, 0, 0, VIEW_W * 0.2, 0, VIEW_W * 0.9);
  sun.addColorStop(0, '#ffeeb04a');
  sun.addColorStop(0.55, '#ffeeb000');
  sun.addColorStop(1, '#1d1a4a38');
  g.fillStyle = sun;
  g.fillRect(0, 0, VIEW_W, VIEW_H);
}
const drawLight = () => ctx.drawImage(light, cam.x, cam.y, VIEW_W / zoom, VIEW_H / zoom);

// Leaves, petals, snow or sparks on the wind. rise: pixels a second, up if it is below 0.
function drawAir({ colors, rise, drift = 6, glow }, t) {
  if (calm) return;
  for (let i = 0; i < 18; i++) {
    const speed = 0.7 + (i % 5) * 0.15,
      wrap = (v, max) => ((v % max) + max) % max,
      x = cam.x + wrap(i * 61 + t * drift * speed + Math.sin(t * 0.9 + i) * 9, VIEW_W / zoom),
      y = cam.y + wrap(i * 43 + t * rise * speed, VIEW_H / zoom);
    if (glow && Math.sin(t * 1.7 + i * 2.1) < 0) continue; // it blinks
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(Math.round(x), Math.round(y), glow || Math.sin(t * 3 + i) > 0 ? 2 : 1, glow ? 2 : 1);
  }
}

// ---------- the storytellers ----------
const pagesRead = (list = notes) => PAGE_TITLES.filter((_, i) => list.includes(pageId(i + 1))).length;
const metPuff = () => notes.includes(pageId(10)); // until then nobody knows who the little cloud is
const metFig = () => notes.includes(pageId(2));
// Pip keeps the book, and gets taller with every page.
const pip = open =>
  sprite('pip' + open, 58, 62, (r, d) => {
    const cap = '#d8573f',
      stem = '#f6e7c8';
    for (let i = 0; i < 30; i++) r(20 - (i > 20 ? (i - 20) >> 1 : 0), 30 + i, 18 + (i > 20 ? i - 20 : 0), 1, stem);
    r(34, 31, 4, 29, shade(stem, -0.14));
    dome(r, 28.5, 4, 26, 25, cap);
    r(8, 29, 42, 3, shade(stem, -0.22)); // under the cap
    for (let x = 10; x < 49; x += 4) r(x, 29, 1, 3, shade(stem, -0.4));
    for (const [x, y, s] of [
      [17, 14, 4],
      [31, 9, 3],
      [42, 18, 4],
      [28, 21, 2.4],
      [9, 23, 2],
    ]) {
      d(x, y, s, '#fff3da');
      d(x, y + 1, s - 1.4, '#f3dcb4');
    }
    // a kind old face
    for (const x of [22, 32]) {
      if (open) {
        r(x, 38, 3, 4, INK);
        r(x, 38, 1, 2, '#fff');
      } else r(x - 1, 40, 4, 1, INK);
      r(x - 1, 35, 5, 1, '#a08a5e');
    }
    r(24, 46, 9, 1, INK);
    r(23, 45, 1, 1, INK);
    r(33, 45, 1, 1, INK);
    r(19, 43, 3, 2, '#f4a99a');
    r(35, 43, 3, 2, '#f4a99a');
    // moss, a small door and grass
    r(15, 57, 27, 3, '#6f9d45');
    for (const x of [13, 18, 38, 43]) r(x, 54, 1, 6, '#5b8a3a');
    r(8, 52, 6, 8, stem); // the little one next to Pip
    dome(r, 10.5, 46, 6, 7, '#e2a13d');
  });
// step: 0 to stand, 1 or 2 for a foot up. dozing: the hat is down.
const fig = (step = 0, dozing = false) =>
  sprite(`fig${step}${dozing}`, 26, 32, (r, d) => {
    const fur = '#e0813a',
      cream = '#fff0d8',
      coat = '#2f4a78';
    d(21, 22, 3.4, fur); // tail
    d(22, 18, 2.4, cream);
    r(8, 27, 3, step === 1 ? 1 : 3, INK);
    r(14, 27, 3, step === 2 ? 1 : 3, INK);
    r(7, 18, 11, 10, coat);
    r(11, 18, 3, 10, '#d8483f');
    r(12, 20, 1, 1, '#ffd447');
    r(12, 23, 1, 1, '#ffd447');
    r(5, 19, 2, 6, coat);
    r(18, 19, 2, 6, coat);
    r(5, 25, 2, 1, fur);
    r(18, 25, 2, 1, fur);
    r(6, 9, 13, 8, fur);
    r(7, 8, 11, 10, fur);
    r(5, 5, 3, 5, fur);
    r(17, 5, 3, 5, fur);
    r(6, 13, 4, 4, cream);
    r(15, 13, 4, 4, cream);
    r(9, 14, 7, 4, cream);
    r(11, 14, 3, 2, INK);
    r(9, 11, 2, 2, INK);
    r(14, 11, 2, 2, INK);
    r(9, 11, 1, 1, '#fff');
    r(14, 11, 1, 1, '#fff');
    const down = dozing ? 5 : 0;
    r(4, 6 + down, 17, 3, '#33304a'); // the hat
    r(7, 3 + down, 11, 4, '#33304a');
    r(5, 5 + down, 15, 1, '#ffd447');
    r(11, 3 + down, 3, 2, cream);
  });
// mood: shy, sad (a storm) or glad
const puff = mood =>
  sprite('puff' + mood, 34, 24, (r, d) => {
    const c = { shy: '#cfd8ea', sad: '#8490b4', glad: '#ffffff', red: '#ff8a80' }[mood],
      happy = mood === 'glad' || mood === 'red';
    for (const [x, y, s] of [
      [8, 15, 5],
      [25, 15, 5],
      [16.5, 11, 8],
      [16.5, 16, 5],
    ])
      d(x, y + 1, s, shade(c, -0.16));
    for (const [x, y, s] of [
      [8, 14, 4.4],
      [25, 14, 4.4],
      [16.5, 10, 7.4],
      [16.5, 14, 5],
    ])
      d(x, y, s, c);
    for (const x of [12, 19]) {
      if (happy) {
        r(x, 11, 3, 1, INK);
        r(x, 12, 1, 1, INK);
        r(x + 2, 12, 1, 1, INK);
      } else {
        r(x, 11, 2, 3, INK);
        r(x, 11, 1, 1, '#fff');
      }
    }
    if (happy) {
      r(15, 14, 4, 2, INK);
      r(16, 15, 2, 1, '#ff8f9d');
    } else r(15, 15, 4, 1, INK);
    r(9, 14, 2, 1, '#f7b3c2');
    r(22, 14, 2, 1, '#f7b3c2');
    if (mood === 'sad') for (const x of [8, 15, 23]) r(x, 20, 1, 3, '#7cc0ec');
  });
// A small cloud keeps turning up at the edge of things. It is the storm, in plain sight, long before anyone says so.
let cloudAt = null, // where the cloud is on the map now, if it can be seen
  cloudShy = 0, // it has been tapped, and stays away until then
  cloudTaps = 0,
  trick = null; // { i: which one of CLOUD_DOES, from: when, x, y, size, mood }
const TRICK_READ = 1.3, // seconds to read the word before it happens
  TRICK_LONG = 4.3;
function startTrick(x, y, size, mood) {
  if (trick) return;
  const i = cloudTaps++ % CLOUD_DOES.length;
  trick = { i, from: Date.now(), x: x - cam.x, y: y - cam.y, size, mood }; // it stays with the screen
  beep(880, 1175);
}
// The word, and then the cloud does what it says.
function drawTrick() {
  const k = (Date.now() - trick.from) / 1000,
    { i, size, mood } = trick,
    x = trick.x + cam.x,
    y = trick.y + cam.y,
    does = CLOUD_DOES[i][0],
    a = Math.max(0, k - TRICK_READ), // seconds since it began
    part = Math.min(1, a / (TRICK_LONG - TRICK_READ)),
    up = Math.sin(part * Math.PI); // there and back again
  if (k > TRICK_LONG) {
    trick = null;
    cloudShy = Date.now() + 1000;
    return;
  }
  ctx.save();
  ctx.translate(
    x + (does === 'run' ? Math.sin(a * 30) * (a && !calm ? 1 : 0) + up * 60 : 0),
    y - (does === 'hop' && a && !calm ? Math.abs(Math.sin(a * 6)) * 12 : 0),
  );
  if (does === 'spin' && !calm) {
    ctx.translate(0, -12);
    ctx.rotate(part * Math.PI * 4);
    ctx.translate(0, 12);
  }
  ctx.scale(size * (does === 'big' ? 1 + up * 1.2 : 1), size * (does === 'big' ? 1 + up * 1.2 : 1));
  put(puff(a && does === 'red' ? 'red' : a && does === 'wet' ? 'sad' : mood), 0, 0);
  ctx.restore();
  if (a && does === 'wet') {
    ctx.fillStyle = '#7cc0ec';
    for (let n = 0; n < 14; n++) ctx.fillRect(x - 13 + ((n * 7) % 27), y + ((n * 11 + (calm ? 0 : a * 50)) % 14), 1, 4);
  }
  if (a && does === 'nap') label('z z z', x + 10, y - 26 - up * 4, 7, '#d5f0ff');
  label(CLOUD_DOES[i][Math.min(1, letterBand())], x, y + 16, Math.max(9, (16 * VIEW_W) / $('map').clientWidth), '#fff6da');
}
function drawCloud(t) {
  cloudAt = null;
  if (inRoom()) return;
  if (trick) return; // it is drawn on top now (js/draw.js)
  if (Date.now() < cloudShy) return;
  const wide = VIEW_W / zoom,
    go = calm ? 0 : t;
  if (metPuff()) {
    return putCloud('glad', cam.x + wide - 24 + Math.sin(go * 0.5) * 6, cam.y + 30 + Math.sin(go * 1.4) * 2);
  }
  if (stormy()) return putCloud('sad', cam.x + wide / 2 + Math.sin(go * 0.3) * wide * 0.32, cam.y + 26 + Math.sin(go * 1.2) * 2);
  const beat = (go + (world.seed % 20)) % 24, // it peeks out, sees you looking, and is gone
    out = calm ? 1 : Math.min(1, Math.max(0, beat - 12), Math.max(0, 22 - beat));
  if (out) putCloud('shy', cam.x + wide + 12 - out * 24, cam.y + 40);
}
function putCloud(mood, x, y) {
  cloudAt = [x, y];
  put(puff(mood), x, y);
}
// Tap it, and a word comes up, and it does what the word says. Now and then it says a line and ducks away instead.
// There is nothing to win, so nobody stops reading to hunt for it.
function tapCloud(px, py) {
  if (!cloudAt || Math.abs(px - cloudAt[0]) > 24 || Math.abs(py + 10 - cloudAt[1]) > 22) return false;
  burst(cloudAt[0], cloudAt[1] - 6, 12, ['#8fd0ff', '#d5f0ff']);
  if (cloudTaps % 4) {
    startTrick(Math.min(cloudAt[0], cam.x + VIEW_W - 44), cloudAt[1] + 16, 1, metPuff() ? 'glad' : 'shy');
    return true;
  }
  const lines = CLOUD_SAYS[metPuff() ? 1 : 0];
  toast(`☁️ ${lines[(cloudTaps++ / 4) % lines.length][Math.min(1, letterBand())]}`);
  beep(1175, 1568, 1319);
  cloudShy = Date.now() + 6000;
  return true;
}
// Captain Fig is never just standing there. She walks to a place, does a job for a while, and goes on to the next one.
const FIG_TURN = 9, // seconds for each job, with the walk to it
  FIG_WALK = 2.5,
  DECK = [
    // where each job is done on the ship: across, down
    [9, 7],
    [11, 9],
    [15, 4],
    [13, 7],
    [12, 4],
  ];
const figClock = t => {
  const n = Math.floor(t / FIG_TURN);
  return { job: n % FIG_JOBS.length, was: (n + FIG_JOBS.length - 1) % FIG_JOBS.length, at: t - n * FIG_TURN };
};
// Fig with what she needs for the job. go: seconds, or 0 when things should keep still.
function drawFig(x, y, job, go) {
  const box = (dx, dy, w, h, col) => {
      ctx.fillStyle = col;
      ctx.fillRect(Math.round(x + dx), Math.round(y + dy), w, h);
    },
    swing = Math.round(Math.sin(go * 5) * 4);
  if (job === 4) {
    // sitting down, with her hat over her eyes
    put(fig(0, true), x, y + 3 + Math.round(Math.sin(go * 1.5)));
    return label('z'.repeat(1 + (Math.floor(go * 1.5) % 3)), x + 16, y - 26, 7, '#d5f0ff');
  }
  if (job === 0) box(-14 + swing, -1, 15, 2, '#bfe6fb'); // a wet patch
  put(fig(), x, y - (job === 3 ? Math.abs(Math.round(Math.sin(go * 8))) : 0));
  if (job === 0) {
    for (let i = 0; i < 20; i++) box(-9 + (swing * i) / 20 - i * 0.2, -21 + i, 2, 1, '#e0a45c');
    box(-18 + swing, -3, 12, 4, '#f4efe2');
    box(-18 + swing, 0, 12, 1, '#c9bfa6');
  } else if (job === 1) {
    for (let i = 0; i < 14; i++) box(9 + i, -12 - i * 0.6, 2, 1, '#8a5a2b');
  } else if (job === 2) {
    const lift = Math.round(Math.sin(go) * 2);
    box(6, -22 + lift, 7, 3, '#c98d2e');
    box(13, -23 + lift, 6, 5, '#ffd447');
  } else {
    box(-7, -18, 13, 6, INK);
    box(-6, -17, 11, 4, '#c98d4a');
    box(-5, -18, 9, 2, '#f0c684');
    if (Math.sin(go * 8) > 0.6) box(8, -21, 3, 3, '#ffe14d'); // clang
  }
}
// What is on her line hangs over the rail, so it is drawn in front of it: a hat, of course.
function drawCatch(x, y, go) {
  const bob = Math.round(Math.sin(go * 3) * 3);
  ctx.fillStyle = '#e8f1fa';
  ctx.fillRect(x + 23, y - 20, 1, 42 + bob);
  ctx.fillStyle = INK;
  ctx.fillRect(x + 19, y + 20 + bob, 9, 6);
  ctx.fillRect(x + 16, y + 26 + bob, 15, 3);
  ctx.fillStyle = '#ffd447';
  ctx.fillRect(x + 19, y + 24 + bob, 9, 1);
}
// Who can be tapped for a line to read: { x, y, w, icon, words }. Filled in as they are drawn.
let folk = [],
  folkQuiet = 0;
function addFig(list, t, small) {
  const { job, was, at } = figClock(calm ? FIG_WALK : t),
    place = n => [X(DECK[n][1] * W + DECK[n][0]), Y(DECK[n][1] * W + DECK[n][0])],
    [ax, ay] = place(was),
    [bx, by] = place(job),
    k = Math.min(1, at / FIG_WALK),
    x = ax + (bx - ax) * k,
    y = ay + (by - ay) * k;
  folk.push({ x, y, w: 12, icon: '🦊', words: FIG_JOBS[job][1] });
  if (job === 1 && k === 1) list.push([y + 3 * T, () => drawCatch(Math.round(x), Math.round(y), calm ? 0 : t)]);
  list.push([
    y,
    () => {
      shadow(x, y - 1, 16);
      if (k < 1) put(fig(1 + (Math.floor(t * 6) % 2)), x, y - (Math.floor(t * 6) % 2), bx < ax);
      else drawFig(x, y, job, calm ? 0 : t);
      label(k < 1 ? 'Captain Fig' : FIG_JOBS[job][0][Math.min(1, letterBand())], x, y - 36, small, '#ffc58a'); // not white, as a puzzle's words are
    },
  ]);
}
// Tap somebody and they say something, to read. It never stops you from walking there.
function tapFolk(px, py) {
  const who = Date.now() > folkQuiet && folk.find(({ x, y, w }) => Math.abs(px - x) < w && py < y + 3 && py > y - 32);
  if (!who) return;
  const words = who.words[letterBand()];
  folkQuiet = Date.now() + 5000;
  toast(`${who.icon} ${words}`);
  if (listening()) speak(words);
}
// What makes the boat a bakery: crates and sacks up on the rail, smoke from the ovens, and flags and lights between the masts.
function addBakery(list, t) {
  const at = (x, y) => [X(y * W + x), Y(y * W + x)],
    go = calm ? 0 : t;
  for (const [art, cx] of [
    [crate(), 11],
    [sack(), 12],
    [crate(), 16],
    [sack(), 8],
  ]) {
    const [x, y] = at(cx, SHIP.mid - 4);
    list.push([y + 1, () => put(art, x, y - 3)]);
  }
  for (const cx of [9, 12, 15]) {
    const [x, y] = at(cx, SHIP.mid + 3);
    list.push([
      y + 1,
      () => {
        for (let i = 0; i < 3; i++) {
          const up = (go * 0.5 + i / 3 + cx) % 1;
          ctx.fillStyle = `rgba(255,255,255,${0.6 * (1 - up)})`;
          ctx.fillRect(Math.round(x + 5 + Math.sin(up * 5 + i) * 2), Math.round(y - 25 - up * 16), 3 + up * 3, 3 + up * 3);
        }
      },
    ]);
  }
  const [ax, ay] = at(10, SHIP.mid - 3),
    [bx] = at(14, SHIP.mid - 3),
    [cx] = at(SHIP.inner, SHIP.mid - 3);
  list.push([
    ay + 1,
    () => {
      for (const [from, to] of [
        [ax, bx],
        [bx, cx],
      ])
        for (let i = 1; i < 8; i++) {
          const k = i / 8,
            x = Math.round(from + (to - from) * k),
            y = Math.round(ay - 24 + Math.sin(k * Math.PI) * 7);
          ctx.fillStyle = INK;
          ctx.fillRect(x - 4, y, 8, 1);
          ctx.fillStyle = i % 2 ? PARTY[i % PARTY.length] : Math.sin(go * 3 + i) > 0 ? '#ffe98a' : '#ffb53d';
          ctx.fillRect(x - 2, y + 1, 4, 3);
          if (i % 2) ctx.fillRect(x - 1, y + 4, 2, 2);
        }
    },
  ]);
}
// A crocodile swims along the front of the moat and up one side, then back, and next time up the other side.
// It stays away from the bridge and the back wall, which would hide it, and it is only smiling.
const CROC_TIME = 50; // seconds there and back
function addCroc(list, t, small) {
  const { left, bottom, gate } = CASTLE,
    across = gate - 2 - (left - 1),
    trip = calm ? 0.1 : t / CROC_TIME,
    flip = Math.floor(trip) % 2 ? -1 : 1, // the right half is the left one in a mirror
    beat = (trip % 1) * 2,
    far = (beat < 1 ? beat : 2 - beat) * (across + bottom - 2),
    side = far < across,
    x = (gate - flip * (2 + Math.min(far, across)) + 1.5) * T,
    y = (bottom + 1 - Math.max(0, far - across) + 2) * T - 2 + (calm ? 0 : Math.round(Math.sin(t * 2)));
  folk.push({ x, y, w: side ? 18 : 10, icon: '🐊', words: CROC_SAYS[Math.floor(t / 8) % CROC_SAYS.length] });
  list.push([
    y - T, // behind whoever stands on the bank
    () => {
      ctx.fillStyle = '#ffffff60';
      ctx.fillRect(Math.round(x - (side ? 20 : 9)), Math.round(y - 1), side ? 40 : 18, 1);
      put(croc(side), x, y, side && flip > 0 === beat < 1);
    },
  ]);
  list.push([2000, () => label(letterBand() ? 'croc' : 'Hi!', x, y - 17, small * 0.9, '#ffc58a')]);
}
// Who is at home: Pip from the start, Fig once you have met, and Puff at the end of the first read.
function addStorytellers(list, p, t) {
  const read = p.notes ? pagesRead(p.notes) : Math.min(FIRST_READ, p.best - 1), // friends do not send their books
    [px, py] = PIP_AT,
    [fx, fy] = roomOn(p).fig,
    go = calm ? 0 : t,
    size = 0.5 + 0.35 * Math.min(1, read / FIRST_READ);
  list.push([
    py,
    () => {
      shadow(px, py - 1, 34 * size);
      ctx.save();
      ctx.translate(px, py);
      ctx.scale(size * (1 + Math.sin(go * 1.3) * 0.012), size * (1 - Math.sin(go * 1.3) * 0.012));
      put(pip(go % 5 > 0.18), 0, 0);
      ctx.restore();
    },
  ]);
  if (read >= 2)
    list.push([
      fy,
      () => {
        shadow(fx, fy - 1, 14);
        ctx.save();
        ctx.translate(fx, fy);
        ctx.scale(0.85, 0.85);
        drawFig(0, 0, figClock(go).job, go);
        ctx.restore();
      },
    ]);
  if (read >= 10 && metPuff())
    list.push([
      997,
      () =>
        trick && !miniature ? drawTrick() : mini(puff('glad'), px - 34 + Math.sin(go * 0.6) * 9, py - 34 + Math.sin(go * 1.5) * 3, 0.8),
    ]);
}
// Tapping one of them. Pip opens the book.
function tapStoryteller(px, py) {
  const near = ([x, y], w, h) => Math.abs(px - x) < w && py < y + 3 && py > y - h,
    say = (icon, t) => {
      toast(`${icon} ${t}`);
      speak(t);
      return true;
    };
  if (metPuff() && near([PIP_AT[0] - 34, PIP_AT[1] - 32], 20, 24)) return (startTrick(PIP_AT[0] - 34, PIP_AT[1] - 34, 0.8, 'glad'), true);
  if (near(PIP_AT, 20, 50)) {
    openNotebook();
    return true;
  }
  return metFig() && near(roomOn(myHome()).fig, 13, 30) && say('🦊', 'I will help you!');
}
// A small view of the valley, behind you on the start screen.
function valley(w, h) {
  const view = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = view.getContext('2d'),
    ground = h - 12,
    at = (img, x, y, size) =>
      g.drawImage(img, Math.round(x - (img.width * size) / 2), Math.round(y - img.height * size), img.width * size, img.height * size);
  g.imageSmoothingEnabled = false;
  ['#f7d9a8', '#f3e3bd', '#cfe3cf', '#a9d3cd'].forEach((col, i) => {
    g.fillStyle = col;
    g.fillRect(0, (i * ground) / 4, w, ground / 4 + 1);
  });
  g.fillStyle = '#7fb3a0'; // hills far away
  for (let x = 0; x < w; x++) g.fillRect(x, Math.round(ground - 6 - 4 * Math.sin(x / 9) - 2 * Math.sin(x / 4)), 1, 14);
  g.fillStyle = '#93c25b';
  g.fillRect(0, ground, w, 12);
  g.fillStyle = '#80b04f';
  for (let i = 0; i < 14; i++) g.fillRect((i * 23) % w, ground + 2 + ((i * 5) % 9), 4, 1);
  at(block('amber'), 8, ground + 4, 1);
  at(block('oak'), 24, ground + 1, 0.7);
  at(pip(true), 32, ground + 5, 0.36);
  at(block('pine'), 102, ground + 1, 0.8);
  at(block('cottage'), 88, ground + 4, 0.9);
  return view.toDataURL();
}
$('stage').style.backgroundImage = `url(${valley(110, 39)})`;
