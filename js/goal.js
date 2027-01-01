// What to do now: the line above the map. Tap it to see where to go and how. It shows every place to look, never which one is right.

const GOAL_TIME = 6, // seconds the places are pointed at
  GOAL_IDLE = 45000; // somebody with steps to use who has not walked for this long gets a nudge
let goalUntil = 0,
  goalHow = '', // how to do it, for a moment after a tap
  goalWas,
  goalBack;
// What to do, and the places for it.
function whereNow() {
  const st = stage();
  if (st) {
    const all = st.cells.flatMap((c, i) => (world.done.includes(i) ? [] : [[c, i]]));
    if (!SIGNED.includes(st.type)) return { how: GOAL_HOW[st.pics ? 'pics' : st.type], cells: all.map(x => x[0]) };
    const signs = all.filter(([, i]) => i < 3 && !found.has(i));
    return signs.length
      ? { how: GOAL_HOW.signs, cells: signs.map(x => x[0]) }
      : { how: GOAL_HOW.last, cells: st.cells.filter((_, i) => i >= 3) };
  }
  if (gemsLeft())
    return { how: GOAL_HOW.gems, cells: map.items.flatMap((x, i) => (x.kind === 'gem' && !world.taken.includes(i) ? [x.cell] : [])) };
  if (world.shield) return { how: moodTip(), cells: moodNow() === 'shy' ? [] : [bossCell()] }; // where it hides is for you to find
  if (world.hp) return { how: GOAL_HOW.laugh, cells: [bossCell()] };
  return { how: GOAL_HOW.rainbow, cells: [map.portal] };
}
function pointAtGoal() {
  goalUntil = performance.now() / 1000 + GOAL_TIME;
  pop($('goal'));
}
$('goal').onclick = () => {
  if (!world || inspecting) return;
  const { how } = whereNow(),
    say = steps || (!stage() && world.hp) ? how : GOAL_HOW.steps;
  if (atlas) closeMap();
  pointAtGoal();
  goalHow = `👇 ${say}`; // in the same bar, so it covers nothing
  hud();
  clearTimeout(goalBack);
  goalBack = setTimeout(() => {
    goalHow = '';
    if (world) hud();
  }, GOAL_TIME * 1000);
  // reading what to do is part of the game, so the voice is for those who do not read yet, or who picked it
  const st = stage();
  if (listening() || !me.lvl || voice === 'any')
    speak(
      [st?.type === 'sort' ? st.ask + '.' : '', st?.type === 'trail' ? sayLine(st.texts[world.done.length]) : '', say].join(' ').trim(),
    );
};
const pointing = t => t < goalUntil;
// A glow on the ground at each place, so nothing on the map gets covered. An arrow only if they are all out of sight.
function drawGoal(t, small) {
  if (!pointing(t)) return;
  const all = whereNow().cells,
    seen = all.filter(c => X(c) > cam.x && X(c) < cam.x + VIEW_W && Y(c) > cam.y && Y(c) < cam.y + VIEW_H),
    grow = calm ? 1 : 1 + Math.sin(t * 6) * 0.15;
  ctx.strokeStyle = '#ffe14d';
  ctx.lineWidth = 2.5;
  for (const c of seen) {
    ctx.beginPath();
    ctx.ellipse(X(c), Y(c) - 4, 13 * grow, 7 * grow, 0, 0, 7);
    ctx.stroke();
  }
  const near = [...all].sort((a, b) => apart(a, me.cell) - apart(b, me.cell))[0];
  if (!seen.length && near !== undefined) label('👇', X(near), Y(near) - 20, small * 1.3, '#ffe14d', true);
}
let goalSeen = { at: '', since: 0 };
setInterval(() => {
  if (!world || visit || atlas || document.hidden) return;
  const at = [world.seed, world.stage, world.done.length, me.cell, steps > 2].join();
  if (at !== goalSeen.at) goalSeen = { at, since: performance.now() };
  else if (steps > 2 && $('note').hidden && performance.now() - goalSeen.since > GOAL_IDLE) {
    goalSeen.since = performance.now();
    pointAtGoal();
  }
}, 3000);
// The map gets what the lines above it leave, so its bottom edge and the notes stay on the screen.
new ResizeObserver(([x]) => document.documentElement.style.setProperty('--top', `${Math.ceil(x.target.offsetHeight) + 32}px`)).observe(
  document.querySelector('header'),
);
