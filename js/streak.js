// Streaks: right first time, again and again. One only grows at your own level, so it means as much to a new reader
// as to a grown-up. At an easier level it waits: it does not grow, and a miss does not hurt it.

const PRIZES = { 25: 15, 50: 40, 100: 100 }; // gems at each streak, and 100 more at every hundred after that
const cleanMarks = m => Object.fromEntries(SUBS.map(k => [k, int(m?.[k], SUBJECTS[k].levels.length) || levels[k]]));
const cleanTop = t => ({
  top: int(t?.top, 1e6),
  topSub: int(t?.topSub, SUBS.length - 1),
  topAt: Math.max(1, int(t?.topAt, LEVELS.length)),
});
// Sounds counts for someone who is new to reading.
const atOwnLevel = sub => levels[sub] >= marks[sub] && (sub !== 'sounds' || marks.read <= 2);
// Your own level goes up when you do. It only comes down when the game moves you, not when you tap −.
const climbTo = (sub, n) => (marks[sub] = Math.max(marks[sub], n));
let shieldUsed; // the island where the shield power has done its work
// After each answer. Returns true if the streak grew.
function countStreak(sub, clean, misses) {
  if (!atOwnLevel(sub)) return false;
  if (!clean) {
    if (misses && streak && hasPower('shield') && shieldUsed !== world?.seed) {
      shieldUsed = world?.seed; // one for each island, or a streak would not mean much
      toast(`🛡️ Your shield kept your streak at ${streak}!`);
    } else if (misses) streak = Math.floor(streak / 2); // a slip costs half, not everything
    if (streak < 10) prized = 0; // a new run can win the prizes again
    return false;
  }
  streak++;
  if (streak > me.top || (streak === me.top && levels[sub] > me.topAt))
    me = { ...me, top: streak, topSub: SUBS.indexOf(sub), topAt: levels[sub] };
  return true;
}
// Harder levels win bigger prizes. Each prize comes once in a run.
const prizeFor = (n, level) => Math.round((PRIZES[n] || (n % 100 ? 0 : 100)) * (1 + level / 10));
function streakPrize(sub) {
  const won = streak > prized ? prizeFor(streak, levels[sub]) : 0;
  if (!won) return;
  prized = streak;
  addGems(won);
  toast(`🔥 WOW! ${streak} in a row! You win ${won} 💎!`);
  beep(523, 659, 784, 1047, 1319);
  if (streak >= 100) wearCape(STREAK_CAPE);
}
