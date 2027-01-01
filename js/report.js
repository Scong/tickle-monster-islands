// The grown-up page: how one reader is doing, the numbers to copy, their own word list, and backups. Everything stays on this device.

const el = (tag, text = '', kids = []) => {
  const e = document.createElement(tag);
  if (text) e.textContent = text;
  e.append(...kids);
  return e;
};
const panel = (title, ...kids) => Object.assign(el('section', '', [el('h2', title), ...kids]), { className: 'panel' });

// The sounds mixed up most, such as [{ pair: 'ch and sh', n: 4, words: 'chip for ship' }].
function mixUps(mix) {
  const seen = {};
  for (const [want, got] of mix) {
    const m = mixUp(want, got);
    if (!m) continue;
    const k = m.join(' and ');
    seen[k] = { pair: k, n: (seen[k]?.n || 0) + 1, words: `picked “${got}” for “${want}”` };
  }
  return Object.values(seen).sort((a, b) => b.n - a.n);
}

function showReport(name) {
  giveUp();
  holdBack();
  $('lobby').hidden = true;
  $('report').hidden = false;
  scrollTo(0, 0);
  const names = Object.keys(saves),
    back = button('◀ Back to the start page', () => {
      $('report').hidden = true;
      $('lobby').hidden = false;
      $('name').oninput(); // pick up any changes
    }),
    who = el(
      'select',
      '',
      names.map(n => new Option(n, n, false, n === name)),
    );
  who.setAttribute('aria-label', 'Reader');
  who.onchange = () => showReport(who.value);
  const top = panel('👪 For grown-ups', back);
  if (names.length) top.append(who);
  else top.append(el('p', 'Play a game first, then come back to see how it went.'));
  $('report').replaceChildren(top, ...(names.includes(name) ? readerPanels(name) : []), backupPanel());
}

// First on the page: one button that copies all of it, for asking somebody, or an AI helper, what to change.
function copyPanel(title, text) {
  const box = el('textarea'),
    note = el('p'),
    more = el('details', '', [el('summary', 'See what it says'), box]);
  box.value = text;
  box.readOnly = true;
  box.setAttribute('aria-label', 'All the numbers');
  note.setAttribute('role', 'status');
  return panel(
    title,
    el(
      'p',
      'Copy this report and paste it where you ask for changes. It has no names and none of your own words, and it only goes where you paste it, or to a player you said OK to.',
    ),
    Object.assign(
      button('📋 Copy the report', () => {
        more.open = true; // only text that can be seen can be copied
        box.select();
        note.textContent = document.execCommand('copy')
          ? '✅ Copied! Paste it, and add how old they are and how it went.'
          : 'Press and hold the text to copy it.'; // the newer way needs https
      }),
      { className: 'main' },
    ),
    note,
    more,
  );
}

// Where a reader sails through and where they get stuck, from the rows in js/metrics.js.
function climbPanel(st) {
  const p = panel('📈 How the climb is going'),
    line = (name, r, note) =>
      el('li', '', [
        el('b', name),
        el('br'),
        `${r.pct}% right alone · ${r.first}% with or without help · ${r.n} answers · ${r.secs} s each · help ${r.help}%${note ? ` · ${note}` : ''}`,
      ]);
  if (!st.log.length) {
    p.append(el('p', 'Nothing yet. It fills up from the next game on.'));
    return p;
  }
  const luck = luckRows(st.log).filter(r => r.far < 1.6),
    kinds = kindRows(st.log)
      .filter(r => r.n >= 5)
      .slice(0, 5),
    [fast, wrong] = fastWrong(st.log),
    words = wordLists(st.log);
  p.append(
    el('p', 'The newest steps. “Right alone” means the first time, with nothing read aloud:'),
    el(
      'ul',
      '',
      climbRows(st.log)
        .slice(-8)
        .map(r => line(stepName(r.k), r, fitOf(r))),
    ),
    ...(kinds.length
      ? [
          el('p', 'Kinds of question, hardest first:'),
          el(
            'ul',
            '',
            kinds.map(r => line(KINDS[r.k], r)),
          ),
        ]
      : []),
    ...(luck.length
      ? [
          el('p', 'Where guessing may be happening, next to what pure luck would get:'),
          el(
            'ul',
            '',
            luck.slice(0, 6).map(r => el('li', luckLine(r))),
          ),
        ]
      : []),
    ...[
      ['✅ Words known, right on two days', words.known],
      ['🌱 Words being learned', words.learning],
      ['💪 Words not right yet', words.notYet],
    ].flatMap(([title, list]) => (list.length ? [el('p', `${title} (${list.length}): ${list.slice(-40).join(', ')}`)] : [])),
    el('p', 'The newest plays:'),
    el(
      'ul',
      '',
      playRows(st.log)
        .slice(-5)
        .reverse()
        .map(x => el('li', x)),
    ),
    ...(wrong ? [el('p', `Wrong taps in under 2 seconds: ${fast} of ${wrong}. Many of these may mean guessing.`)] : []),
  );
  return p;
}

// The same text as on the page, to send to another player.
const reportText = name => readerPanels(name)[0].querySelector('textarea').value;
function readerPanels(name) {
  const s = saves[name] || {},
    at = cleanLevels(s.levels).read,
    levelNow = partName(at, Math.min(lastPart(at), int(s.rung ?? (s.slipped?.read ? 0 : 9), 9))),
    st = cleanStats(s.stats),
    words = cleanWords(s.own),
    now = today(),
    week = [6, 5, 4, 3, 2, 1, 0].map(d => st.days[now - d] || 0),
    total = week.reduce((a, b) => a + b, 0);
  const play = panel(
    `📅 ${name}'s last 7 days`,
    el(
      'p',
      total
        ? `${total} ${total === 1 ? 'answer' : 'answers'} on ${week.filter(Boolean).length} ${week.filter(Boolean).length === 1 ? 'day' : 'days'}. A little most days works best.`
        : 'No answers yet.',
    ),
    ...(timeRow(st, now) ? [el('p', timeRow(st, now))] : []),
  );
  const rows = mysteryRows(st),
    mystery = panel(
      '🕵️ Mystery words',
      el(
        'p',
        'Now and then the game asks about a word it never teaches. More right over the months means the skill is growing, not just memory.',
      ),
      ...(rows.length ? rows.map(r => el('p', r)) : [el('p', 'None yet. They come about once in 15 reading questions, up to Level 8.')]),
      el('p', 'Guessing gets about 1 in 4, so wait for 20 or more before you read much into it.'),
    );
  const levelRows = Object.entries(st.levels).flatMap(([k, [right, all]]) => {
    const [sub, n] = k.split(':'),
      l = SUBJECTS[sub]?.levels[n - 1];
    return l && all ? [{ sub, n: Number(n), name: l.name, pct: Math.min(100, Math.round((right / all) * 100)), all }] : [];
  });
  levelRows.sort((a, b) => SUBS.indexOf(a.sub) - SUBS.indexOf(b.sub) || a.n - b.n);
  const right = panel(
    '✅ Right first time, by level',
    el('p', `📖 Reading now: ${levelNow}`),
    ...(levelRows.length
      ? levelRows.map(r => {
          const fill = el('i'),
            bar = Object.assign(el('div', '', [fill]), { className: 'bar' });
          fill.style.width = r.pct + '%';
          return Object.assign(
            el('div', '', [el('span', `${SUBJECTS[r.sub].icon} ${r.n}. ${r.name} (${r.all})`), bar, el('span', r.pct + '%')]),
            { className: 'row' },
          );
        })
      : [el('p', 'Nothing yet.')]),
    el('p', 'About 80% is a good fit. Below 60% may be too hard for now.'),
  );
  const mixes = mixUps(st.mix).slice(0, 5),
    hard = Object.entries(cleanTricky(s.tricky, words)).flatMap(([k, x]) => (x.sub ? [] : [k]));
  const practice = panel(
    '💪 What to practice',
    ...(mixes.length
      ? [
          el('p', 'Mixes up these sounds or letters:'),
          el(
            'ul',
            '',
            mixes.map(m => el('li', `${m.pair}: ${m.n} ${m.n === 1 ? 'time' : 'times'} (${m.words})`)),
          ),
        ]
      : []),
    ...(hard.length
      ? [
          el('p', `Missed lately. The game brings these back by itself (${hard.length}):`),
          el(
            'ul',
            '',
            hard.slice(-20).map(k => el('li', k)),
          ),
        ]
      : [el('p', mixes.length ? 'No missed words waiting.' : 'Nothing yet. Missed words will show up here.')]),
  );
  const box = el('textarea'),
    note = el('p');
  box.value = words.join('\n');
  box.setAttribute('aria-label', `Extra words for ${name}`);
  note.setAttribute('role', 'status');
  const list = panel(
    `📝 ${name}'s own words`,
    el('p', 'Type school spelling words, one on each line. They turn up now and then in reading, and never change the level.'),
    box,
    button('Save words', () => {
      const typed = box.value.split(/[\s,]+/).filter(Boolean),
        kept = cleanWords(typed);
      saves[name].own = kept;
      persist(name);
      box.value = kept.join('\n');
      const lost = new Set(typed.map(x => x.toLowerCase().replace(/’/g, "'"))).size - kept.length;
      note.textContent =
        `✅ Saved ${kept.length} ${kept.length === 1 ? 'word' : 'words'}.` +
        (lost ? ` Left out ${lost}: use single words of 2 to 14 letters, 40 at most.` : '');
    }),
    note,
  );
  const again = panel(
    '🔄 Start levels over',
    el('p', `${name} goes back to level 1 in everything and climbs again. Treasure, outfits, islands and practice words stay.`),
  );
  const start = button('Start over', () => {
    if (start.textContent === 'Start over') return (start.textContent = `Yes, move ${name} to level 1`);
    const { levels, open, hist, rung, slipped, marks, streak } = s,
      put = x => {
        Object.assign(saves[name], x);
        persist(name);
      };
    put({ levels: {}, open: {}, hist: {}, rung: undefined, slipped: {}, marks: {}, streak: 0 }); // a new climb gets a new streak
    again.replaceChildren(
      again.firstChild,
      el('p', `✅ ${name} starts at level 1 next game.`),
      button('Undo', () => {
        put({ levels, open, hist, rung, slipped, marks, streak });
        showReport(name);
      }),
    );
  });
  again.append(start);
  const climb = climbPanel(st),
    copy = copyPanel(
      '📋 Help make the game better',
      numbersText(st, [
        `Version ${VERSION}`,
        `Reading now: ${levelNow}`,
        `Mixes up: ${mixes.map(m => `${m.pair} ${m.n}`).join(', ') || 'nothing yet'}`,
        ...mysteryRows(st).map(r => `Mystery words, ${r}`),
        timeRow(st, now),
        `Answers on each of the last 7 days: ${week.join(', ')}`,
        `Missed lately: ${
          hard
            .filter(k => !words.includes(k))
            .slice(-30)
            .join(' / ') || 'nothing'
        }`,
        '',
        'RIGHT FIRST TIME, by level, since the start',
        ...levelRows.map(r => `${SUBJECTS[r.sub].icon} ${r.n}. ${r.name}: ${r.pct}% of ${r.all}`),
      ]),
    );
  return [copy, practice, climb, list, mystery, right, play, again];
}

function backupPanel() {
  const note = el('p'),
    file = Object.assign(el('input'), { type: 'file', accept: '.json,application/json' });
  note.setAttribute('role', 'status');
  file.setAttribute('aria-label', 'Load a backup file');
  file.onchange = async () => {
    try {
      const names = loadBackup(await file.files[0].text());
      showReport(names[0]);
      drawReaders();
      $('report').lastChild.append(el('p', `✅ Loaded ${names.join(', ')}.`));
    } catch (e) {
      note.textContent = e.message === 'no' ? 'Nothing was changed.' : 'That is not a backup file from this game.';
    }
  };
  return panel(
    '💾 Backup',
    el(
      'p',
      'Progress lives only in this browser. Save a file to keep it safe, or to move it to another device. It has the names and progress of everyone who plays here.',
    ),
    button('Save a backup file', () => {
      const a = el('a');
      a.href = URL.createObjectURL(new Blob([makeBackup()], { type: 'application/json' }));
      a.download = 'tickle-monster-islands-backup.json';
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
      note.textContent = '✅ Look for tickle-monster-islands-backup.json in your downloads.';
    }),
    el('p', 'Load a backup file:'),
    file,
    note,
  );
}
const makeBackup = () => JSON.stringify({ game: 'tickle-monster-islands', saves });
// Names not in the file are left alone. Replacing someone who already plays here needs a yes.
function loadBackup(text, ask = names => confirm(`Replace the progress on this device for ${names.join(', ')}?`)) {
  const d = JSON.parse(text),
    list = Object.entries(d?.game === 'tickle-monster-islands' && d.saves && typeof d.saves === 'object' ? d.saves : {}).filter(
      ([n, s]) => n.trim() && n.length <= 12 && s && typeof s === 'object',
    );
  if (!list.length) throw Error('bad');
  const clash = list.map(([n]) => n).filter(n => Object.keys(saves).includes(n));
  if (clash.length && !ask(clash)) throw Error('no');
  for (const [n, s] of list) {
    saves[n] = s;
    persist(n);
  }
  return list.map(([n]) => n);
}
$('grown').onclick = () => showReport(readerName() in saves ? readerName() : Object.keys(saves)[0]);
// This is the last file, so everything the pictures need has loaded.
requestAnimationFrame(frame);
