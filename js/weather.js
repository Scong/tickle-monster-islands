// Waves and storms. They are only for looks: a storm never gets in the way, and it stops when the monster is a friend.

// One wave: h rows high, with white foam on top.
function crest(x, y, w, h, color) {
  for (let n = 0; n < h; n++) {
    ctx.fillStyle = n === h - 1 ? '#ffffff' : color;
    ctx.fillRect(Math.round(x) + n * 2, Math.round(y) - n, w - n * 4, 1);
  }
}
// The pirate ship always starts in a storm, and about half of the islands with blue water do. The world's number decides, so all of us see the same.
const snowy = () => theme() === THEMES[2];
const hasStorm = () => world.layout === 'ship' || (!inRoom() && world.island > 1 && THEMES.indexOf(theme()) < 3 && world.seed % 2 === 0);
const stormy = () => hasStorm() && !portalOpen();

function drawWaves(th, t) {
  const wild = stormy(),
    color = shade(th.water, 0.45),
    roll = calm ? 0 : t * (wild ? 22 : 8),
    wide = (W + 2) * T,
    tall = (H + 2) * T;
  for (let i = 0; i < 40; i++) {
    const edge = i % 4,
      bob = calm ? 0 : Math.sin(t * (wild ? 5 : 2) + i),
      along = (i * 53 + roll) % (edge < 2 ? wide : tall),
      [x, y] = [
        [along, 5 + bob],
        [along, tall - 3 + bob],
        [bob, along],
        [wide - 9 + bob, along],
      ][edge];
    crest(x, y, edge < 2 ? 14 : 9, edge < 2 && wild ? 4 : i % 3 ? 2 : 3, color);
  }
  for (const [cell, k] of map.blocked)
    if (k === WATER)
      crest(X(cell) - 5 + (calm ? 0 : Math.sin(t * 1.5 + cell) * 2), (Math.floor(cell / W) + 1) * T + 11, 10, wild ? 3 : 2, color); // ponds and moats
}
// The open sea around the pirate ship. It rushes past when the ship is ready to sail.
function drawShipSea(th, t) {
  const sea = (W - 5) * T,
    speed = sailing() ? 70 : stormy() ? 30 : 10,
    color = shade(th.water, 0.45),
    deck = (x, y) => onShip(Math.floor(x / T) - 1, Math.floor(y / T) - 1);
  for (let i = 0; i < 60; i++) {
    const x = 6.5 * T + sea - ((i * 97 + (calm ? 0 : t * speed)) % sea),
      y = ((i * 41) % ((H + 2) * T)) + (calm ? 0 : Math.sin(t * 3 + i) * 2);
    if (![0, 7, 14].some(dx => deck(x + dx, y + 2) || deck(x + dx, y - 5) || deck(x + dx, y - 16)))
      crest(x, y, 14, stormy() ? 4 : 2, color);
  }
}
// Rain falls behind everything you read. There is lightning, but the screen never flashes, as that can make some people ill.
function drawStorm(t) {
  ctx.fillStyle = '#16244a40';
  ctx.fillRect(cam.x, cam.y, VIEW_W, VIEW_H);
  if (calm) return;
  const snow = snowy();
  ctx.fillStyle = snow ? '#ffffffd0' : '#d5ecffa0';
  for (let i = 0; i < 90; i++) {
    const speed = snow ? 30 + (i % 4) * 8 : 190 + (i % 5) * 20,
      fall = (i * 67 + t * speed) % (VIEW_H + 12),
      x = (i * 89 + VIEW_W * 4 - fall * 0.3 + (snow ? Math.sin(t + i) * 6 : 0)) % VIEW_W;
    for (let n = 0; n < (snow ? 1 : 3); n++)
      ctx.fillRect(Math.round(cam.x + x) - n, Math.round(cam.y + fall) - 12 + n * 3, snow ? 2 : 1, snow ? 2 : 3);
  }
  const strike = Math.floor(t / 9);
  if (snow || t % 9 > 0.35) return;
  ctx.fillStyle = '#fff3a8';
  let x = cam.x + 20 + ((strike * 83) % (VIEW_W - 40));
  for (let n = 0; n < 9; n++) {
    ctx.fillRect(Math.round(x), cam.y + n * 7, 2, 8);
    const to = x + (n % 3 === 1 ? 7 : -5);
    ctx.fillRect(Math.round(Math.min(x, to)), cam.y + n * 7 + 6, 8, 2);
    x = to;
  }
}
