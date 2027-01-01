// The night on the rug: how the Big Book ends. It comes after page 11, and it can be seen again from the book at home.
// One part at a time, each put away by the reader, because reading has no clock. The words are FINALE in js/book.js.

const SEEN_END = 'e-0';
// The parts, for this player. at: who is talking (a monster, or pip, fig, puff or me).
function finaleParts() {
  const band = letterBand(),
    best = bonds.reduce((a, b, i) => (b.n > bonds[a].n ? i : a), 0),
    vote = VOTES.findIndex(v => notes.includes(v)),
    built = HOME.map((_, i) => i)
      .filter(i => has(home, i))
      .sort((a, b) => HOME[b][1] - HOME[a][1])[0],
    part = (at, who, words, more) => ({ at, who, text: words[band], ...more });
  return [
    part('pip', 'Pip', FINALE.pip),
    part(best, nameOf(best), FINALE.friend),
    ...(built === undefined ? [] : [part((best + 1) % 6, nameOf((best + 1) % 6), FINALE.built, { show: built })]),
    part('fig', 'Captain Fig', FINALE.fig[vote < 0 ? 2 : vote]),
    part('puff', 'Puff', FINALE.puff),
    part('me', 'The last page', FINALE.write),
    part('fig', 'Captain Fig reads', FINALE.read),
    part('me', 'The Big Book', FINALE.cover, { cover: true }),
    part('puff', 'Puff', FINALE.again),
  ];
}
// Everybody who played tonight did it, and each player is first in their own book.
const writers = () => [myName(), ...Object.values(players).map(p => p.name)].filter(Boolean);
function openEnding() {
  if ($('ending')) return;
  const box = Object.assign(document.createElement('dialog'), { id: 'ending' }),
    c = Object.assign(document.createElement('canvas'), { width: 260, height: 150 }),
    parts = finaleParts(),
    friends = Object.values(players).slice(0, 3);
  let n = 0;
  c.setAttribute('aria-hidden', 'true');
  const show = () => {
    const p = parts[n],
      last = n === parts.length - 1,
      title = Object.assign(document.createElement('h2'), { textContent: p.who }),
      next = button(last ? '📖 The end' : '▶ Next', () => {
        if (last) return box.close();
        n++;
        show();
      }),
      back = button('◀', () => (n--, show()), 'Back');
    next.className = 'main';
    back.disabled = !n;
    box.replaceChildren(
      c,
      title,
      ...(p.cover ? [Object.assign(document.createElement('p'), { className: 'by', textContent: `by ${writers().join(' and ')}` })] : []),
      ...(p.show === undefined ? [] : [thing(p.show)]),
      Object.assign(document.createElement('p'), { textContent: p.text }),
      rowOf(
        back,
        button('🔊', () => speak(p.text), 'Hear it'),
        next,
      ),
    );
    box.scrollTop = 0;
    next.focus({ preventScroll: true });
    if (p.cover) beep(523, 659, 784, 1047, 1319);
    if (listening()) speak(p.text);
  };
  const draw = now => {
    if (!box.isConnected) return;
    drawRug(c.getContext('2d'), parts[n], calm ? 0 : now / 1000, friends);
    requestAnimationFrame(draw);
  };
  box.onclose = () => {
    box.remove();
    speak('');
    notes = [...new Set([...notes, SEEN_END])];
    world ? save() : saveHome();
  };
  document.body.append(box);
  box.showModal();
  show();
  requestAnimationFrame(draw);
}
// Night, the hill, the rug and the lamp, with everyone in a ring. Whoever is talking hops a little.
function drawRug(g, { at, cover }, t, friends) {
  const box = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.fillRect(Math.round(x), Math.round(y), w, h);
    },
    oval = (x, y, w, h, col) => {
      g.fillStyle = col;
      g.beginPath();
      g.ellipse(x, y, w, h, 0, 0, 7);
      g.fill();
    },
    stand = (img, who, x, y, size = 1) => {
      const up = at === who ? Math.abs(Math.sin(t * 4)) * 4 : 0;
      oval(x, y, (img.width * size) / 3, 3, '#0003');
      g.drawImage(
        img,
        Math.round(x - (img.width * size) / 2),
        Math.round(y - img.height * size - up),
        Math.round(img.width * size),
        Math.round(img.height * size),
      );
    };
  g.imageSmoothingEnabled = false;
  box(0, 0, 260, 150, '#1d2348');
  for (let i = 0; i < 40; i++) if (Math.sin(t * 1.5 + i) > -0.7) box((i * 67) % 260, (i * 29) % 62, 1, 1, i % 3 ? '#cfd8ff' : '#fff6da');
  oval(226, 20, 9, 9, '#fff3c4');
  oval(222, 18, 8, 8, '#1d2348');
  oval(130, 150, 190, 84, '#35543f');
  oval(130, 156, 176, 84, '#41664a');
  const glow = g.createRadialGradient(130, 104, 6, 130, 104, 118 + Math.sin(t * 7) * 2);
  glow.addColorStop(0, '#ffdf8aaa');
  glow.addColorStop(1, '#ffdf8a00');
  box(0, 0, 260, 150, glow);
  oval(130, 120, 92, 25, '#8f2f35');
  oval(130, 119, 88, 22, '#c8484a');
  oval(130, 119, 74, 17, '#d9605a');
  stand(pip(true), 'pip', 130, 92);
  [0, 1, 2, 3, 4, 5].forEach(i => stand(boss(i, 'happy'), i, [34, 72, 188, 226, 48, 212][i], [88, 84, 84, 88, 116, 116][i], 0.8));
  stand(fig(), 'fig', 92, 124);
  stand(puff('glad'), 'puff', 168, 118 + Math.sin(t * 1.5) * 2);
  box(147, 105, 2, 14, '#5d3a22'); // the lamp
  box(144, 98, 8, 8, '#ffe79a');
  box(143, 96, 10, 2, '#5d3a22');
  friends.forEach((p, i) => stand(hero(p.look, 0), 'friend', [108, 152, 176][i], 140));
  stand(hero(me.look, 0), 'me', 130, 138);
  if (cover) {
    box(84, 14, 92, 74, '#3a2030');
    box(86, 16, 88, 70, '#b3423f');
    box(90, 20, 80, 62, '#c9564c');
    box(86, 16, 6, 70, '#8f2f35');
    g.drawImage(pip(true), 112, 20, 40, 43);
    box(98, 68, 66, 9, '#ffe9b8');
    for (let i = 0; i < (calm ? 10 : 40); i++)
      box((i * 67 + Math.sin(t + i) * 8 + 260) % 260, (i * 41 + t * (14 + (i % 5) * 5)) % 150, 2, 3, PARTY[i % PARTY.length]);
  }
}
