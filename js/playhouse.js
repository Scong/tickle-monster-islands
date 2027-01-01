// Life on a home island: monsters and pets use the things you build, and you walk to whatever you tap.

// Where a friend sits: across and up from the middle of the thing's foot. k runs from 0 to 1 while they play.
const drift = t => Math.sin(t * 0.6) * 5; // how the flying ship sways
const SEATS = {
  tent: () => [0, 0],
  treehouse: () => [0, -17],
  castle: () => [0, -24],
  swing: (k, t) => [Math.sin(t * 3) * 4, -7],
  slide: k => {
    const down = (k * 3) % 1; // three goes
    return [-7 + down * 20, -23 + down * 21];
  },
  pond: (k, t) => [Math.sin(t) * 7, -4],
  boat: () => [-4, -8],
  'book nook': () => [0, -1],
  'flying ship': (k, t) => [drift(t), -22],
};
const TURN = 24, // seconds: walk about, go and play, come back
  SEAT_SIZE = 0.7;
const seatOf = (p, i, k, t) => {
  const [x, y] = spotOf(p.decor, i),
    size = sizeOf(i, p) / SMALL,
    [dx, dy] = SEATS[HOME[i][0]](k, t);
  return [x + dx * size, y + dy * size, y + 1];
};
// Friend i of n, who would be at [x, y] on their walk. Each turn everyone gets a different thing to play on.
// Returns where to draw them, how far down the screen they count as, and their size.
function playing(p, i, n, [x, y], t) {
  const busy = new Set((p.decor.plans || []).flatMap(x => x.steps.map(([what]) => what - GO))), // kept free for friends with a plan
    places = HOME.flatMap(([name], k) => (SEATS[name] && has(p.home, k) && !busy.has(k) ? [k] : [])),
    clock = calm ? 0.7 : t / TURN,
    turn = Math.floor(clock),
    slot = (((i - turn * 3) % n) + n) % n;
  if (slot >= places.length) return { x, y, front: y, size: 1, sat: false };
  const go = 0.25 + (i % 4) * 0.05, // they don't all set off at once
    now = clock - turn,
    near = Math.max(0, Math.min(1, (now - go) / 0.1, (1 - now) / 0.1)),
    k = Math.max(0, Math.min(1, (now - go - 0.1) / (0.8 - go))),
    [sx, sy, front] = seatOf(p, places[(slot + turn) % places.length], k, calm ? 0 : t);
  return {
    x: x + (sx - x) * near,
    y: y + (sy - y) * near,
    front: near > 0.5 ? front : y,
    size: 1 - (1 - SEAT_SIZE) * near,
    sat: near === 1,
  };
}
// You: in the open, or at the thing you tapped.
let standing = { x: 136, y: 128, front: 128, size: 1 };
function heroSpot(p, t) {
  const [hx, hy] = roomOn(p).you;
  let to = { x: hx, y: hy, front: hy, size: 1 };
  if (visit !== 'me' || miniature) return to;
  if (homeTab === 'build' && moving < 0 && choice < HOME.length && has(p.home, choice)) {
    const [x, y] = spotOf(p.decor, choice);
    if (SEATS[HOME[choice][0]]) {
      const [sx, sy, front] = seatOf(p, choice, (t / 6) % 1, calm ? 0 : t);
      to = { x: sx, y: sy, front: front + 1, size: SEAT_SIZE };
    } else to = { x: x - (HOME[choice][4] / 2) * sizeOf(choice, p) - 9, y: y + 2, front: y + 2, size: 1 };
  }
  const by = calm ? 1 : 0.08;
  standing = {
    x: standing.x + (to.x - standing.x) * by,
    y: standing.y + (to.y - standing.y) * by,
    front: to.front,
    size: standing.size + (to.size - standing.size) * by,
  };
  return standing;
}
