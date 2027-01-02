// Run: node test/multiplayer.test.js (needs Chrome and internet, takes about 30 seconds)
// Three real pages play over real peer-to-peer links, and every island must be the same for everyone.
const assert = require('assert'),
  fs = require('fs'),
  http = require('http'),
  path = require('path');
const { launch, sleep } = require('./chrome.js');
const root = path.join(__dirname, '..'),
  types = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html' };
const server = http.createServer((req, res) => {
  const file = path.join(root, decodeURIComponent(req.url.split('?')[0]).replace(/\/$/, '/index.html'));
  if (!file.startsWith(root) || !fs.existsSync(file)) return res.writeHead(404).end();
  res.writeHead(200, { 'Content-Type': types[path.extname(file)] || 'text/plain' }).end(fs.readFileSync(file));
});
// What a player sees. Gems, chests, walls and puzzles must match, not only the data that was sent.
const SEES = `return JSON.stringify([world.island, world.stage, world.taken, world.hp, map.start, map.portal, map.items, [...map.blocked], map.doors, stage()?.cells, bossAwake(), me.seed === world.seed])`;
const WALK = `const go = async c => { steps = 99; walk(path(solid(), me.cell, c)); for (let i = 0; i < 150 && me.cell !== c; i++) await new Promise(r => setTimeout(r, 30)); };`;

async function main() {
  await new Promise(r => server.listen(0, '127.0.0.1', r));
  const url = `http://localhost:${server.address().port}/`,
    chrome = await launch();
  try {
    const pages = await Promise.all([chrome.page(url), chrome.page(url, 820, 1100), chrome.page(url, 390, 844)]),
      [host, ann, bo] = pages;
    await Promise.all(pages.map(p => p.run('window.mic = await navigator.mediaDevices.getUserMedia({ audio: true })')));
    const code = await host.run(`$('name').value = 'Host'; $('host').click();
      for (let i = 0; i < 100 && !/type/.test($('invite').textContent); i++) await new Promise(r => setTimeout(r, 100));
      return peer.id.replace(PREFIX, '')`);
    await Promise.all(
      [
        [ann, 'Ann'],
        [bo, 'Bo'],
      ].map(([p, name]) =>
        p.run(`$('name').value = '${name}'; $('code').value = '${code}'; $('join').click();
      for (let i = 0; i < 150 && !world; i++) await new Promise(r => setTimeout(r, 100)); if (!world) throw Error($('msg').textContent)`),
      ),
    );
    await sleep(500);
    assert.equal(await host.run('return Object.keys(players).length'), 2, 'both friends joined');

    for (let island = 1; island <= 11; island++) {
      if (island > 1) {
        await host.run(`setWorld(newWorld(${island})); sync()`);
        await sleep(250);
      }
      const [a, b, c] = await Promise.all(pages.map(p => p.run(SEES)));
      assert.equal(b, a, `island ${island} looks the same to Ann`);
      assert.equal(c, a, `island ${island} looks the same to Bo`);
    }
    // The sea map opens for everyone on the way to a new island, then closes by itself.
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return !!atlas'))), [true, true, true]);
    await sleep(3200);
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return !!atlas'))), [false, false, false]);
    // A friend picks up a gem and opens the chest once, and the host sees both.
    await host.run('setWorld(newWorld(1)); sync()');
    await sleep(250);
    const got = await ann.run(`${WALK} const chest = map.items.findIndex(t => t.kind === 'chest'), before = owned.length;
      await go(map.items[0].cell); await go(map.items[chest].cell); await new Promise(r => setTimeout(r, 300));
      const beside = near4(me.cell).find(c => !solid().has(c)), cell = me.cell; await go(beside); await go(cell); await new Promise(r => setTimeout(r, 300));
      return { treasures: owned.length - before, chest }`);
    assert.equal(got.treasures, 1, 'one chest gives one treasure');
    assert.deepEqual(
      await host.run(`return [0, ${got.chest}].map(i => world.taken.includes(i))`),
      [true, true],
      'the host sees what Ann picked up',
    );
    // A friend's answers tickle an awake monster, and a bubble stops them until a friend walks over and pops it.
    await host.run('setWorld(newWorld(4)); setWorld({ ...world, stage: world.quest.length, done: [] }); sync()');
    await sleep(250);
    const answer = 'q = null; ask(); correct(); await new Promise(r => setTimeout(r, 250))',
      hp = () => host.run('return world.hp');
    const full = await hp();
    await ann.run(answer);
    const less = await hp();
    assert(less < full, 'a friend can tickle the monster');
    await host.run('setWorld({ ...world, shield: true }); sync()');
    await sleep(250);
    await ann.run(answer);
    assert.equal(await hp(), less, 'the bubble keeps tickles out');
    assert.match(await ann.run("return $('say').textContent"), /bubble/);
    await ann.run(
      `${WALK} for (let i = 0; i < 6 && world.shield; i++) await go(near4(bossCell()).find(c => !solid().has(c) && path(solid(), me.cell, c).length) ?? me.cell)`,
    );
    await sleep(250);
    assert.equal(await host.run('return world.shield'), false, 'a friend can pop the bubble');
    // When one of them is still working on sounds, riddles turn into sounds to push together, and everyone sees the same pictures.
    await ann.run(
      "const was = subject; subject = 'sounds'; me = { ...me, lvl: questLevel(), sub: SUBS.indexOf('sounds') }; sync(); subject = was",
    );
    await sleep(250);
    await host.run('setWorld(newWorld(10)); sync()');
    await sleep(250);
    assert.deepEqual(await bo.run('return [stage().type, stage().pics, / · /.test(questGoal())]'), ['trail', true, true]);
    await ann.run(
      `${WALK} const st = stage(); for (const g of st.good) { await go(st.cells[g]); answerQuest(g); await new Promise(r => setTimeout(r, 200)); }`,
    );
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return bossAwake()'))), [true, true, true], 'the sounds wake the monster');
    await Promise.all(pages.map(p => p.run('rung = 9; me = { ...me, lvl: questLevel(), sub: 0 }; sync()'))); // from here on they all read words
    await sleep(250);
    // A report goes straight to the player who asked, after an OK, with no names in it. One that nobody asked for is thrown away.
    const annId = await ann.run('return peer.id'),
      tapRest = t => `[...$('rest').querySelectorAll('button')].find(b => b.textContent.includes('${t}')).click()`;
    await Promise.all(pages.map(p => p.run("$('rest').hidden = true")));
    await bo.run("hostConn.send({ report: 'junk' })");
    await host.run(`askReport('${annId}')`);
    await sleep(300);
    assert.deepEqual(
      [await ann.run("return !$('rest').hidden"), await bo.run("return $('rest').hidden"), await host.run("return $('rest').hidden")],
      [true, true, true],
    );
    await ann.run(tapRest('OK'));
    await sleep(400);
    const [report, name, heads] = [
      await host.run("return $('rest').querySelector('textarea').value"),
      await ann.run('return me.name'),
      await host.run('return Object.keys(players).length'),
    ];
    assert(report.startsWith('Tickle Monster Islands') && report.includes('ROW BY ROW') && !report.includes(name) && heads === 2);
    await host.run(tapRest('Done'));
    // Finding the last word finishes a word hunt, with nothing else to do.
    await host.run("const w = newWorld(5); w.quest = makeQuest(['sort'], makeMap(w.seed, w.gems, w.layout), 1, 3); setWorld(w); sync()");
    await sleep(250);
    await ann.run(
      `${WALK} const st = stage(); for (const g of st.good) { await go(st.cells[g]); answerQuest(g); await new Promise(r => setTimeout(r, 200)); }`,
    );
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return bossAwake()'))), [true, true, true], 'the word hunt wakes the monster');
    // One friend cracks the secret message, and everybody gets the page.
    await host.run(
      "const w = newWorld(5); w.quest = makeQuest(['secret'], makeMap(w.seed, w.gems, w.layout), 1, 3, notes); setWorld(w); sync()",
    );
    await sleep(250);
    assert.deepEqual(
      await ann.run(`
        ${WALK} const st = stage(); for (const c of st.cells) { await go(c); drawNote(); }
        const tap = t => [...$('note').querySelectorAll('button')].find(b => b.textContent === t).click();
        tap(st.words.join(''));
        return [st.type, st.thing]`),
      ['secret', 's0-0'],
    );
    await sleep(400);
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return [bossAwake(), notes.includes("s0-0")]'))), Array(3).fill([true, true]));
    // In a secret room, a friend opens the locks with the host's notebook, and the door opens for everybody.
    await host.run(
      "notes = ['s0-0', 's0-2', 's1-2']; setWorld(newWorld(5, { layout: 'room', stages: ['lock', 'secret', 'code'] })); sync()",
    );
    await sleep(250);
    assert.deepEqual(
      await ann.run(
        `${WALK} const st = stage(); for (const g of st.good) { await go(st.cells[g]); answerQuest(g); await new Promise(r => setTimeout(r, 200)); } return [st.type, st.good.length]`,
      ),
      ['lock', 2],
    );
    await sleep(300);
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return [world.layout, stage().type]'))), Array(3).fill(['room', 'secret']));
    // Each clue in the room is for one player only.
    const readers = await Promise.all(pages.map(p => p.run('return [0, 1, 2].filter(i => !signFor(stage(), i))')));
    assert.deepEqual(
      readers.map(r => r.length),
      [1, 1, 1],
    );
    assert.deepEqual(readers.flat().sort(), [0, 1, 2]);
    // A secret door: friends hear of it, and can't leave without the host, who is still choosing.
    await host.run('setWorld({ ...newWorld(1), again: true, quest: [], gems: 0 }); sync()');
    await sleep(250);
    await host.run('setWorld({ ...world, taken: map.items.map((_, i) => i), hp: 1 }); setWorld({ ...world, hp: 0 }); sync()');
    await sleep(250);
    assert.equal(await ann.run('return world.door'), true, 'friends hear of the door');
    await ann.run(`${WALK} await go(map.portal)`);
    await sleep(500);
    assert.equal(await host.run('return world.go'), false, 'nobody leaves while the host is choosing');
    assert.match(await ann.run("return $('goal').textContent"), /Waiting for Host/);
    await host.run('doorUntil = 1; sync()'); // the time is up
    await sleep(600);
    assert.equal(await host.run("return $('rest').hidden && !world.door && (world.go || world.island === 2)"), true, 'nobody is stuck');
    await host.run('setWorld({ ...newWorld(1), again: true, quest: [], gems: 0, taken: map.items.map((_, i) => i), hp: 0 }); sync()');
    await sleep(300);
    await ann.run(`${WALK} await go(map.portal)`);
    await sleep(300);
    await host.run("[...$('rest').querySelectorAll('button')].find(b => b.textContent === 'Not now').click()");
    await sleep(600);
    assert.equal(await host.run('return world.go || world.island === 2'), true, 'then they can');
    // Tapping a friend shows their score card, and progress to the next level survives a new game.
    const card = await host.run("showScore(Object.keys(players).find(id => players[id].name === 'Ann')); return $('score').innerText");
    assert.match(card, /Ann[^]*[1-9]\d* right/);
    await host.run('showScore(null)');
    const kept = await ann.run(
      "$('level').value = levels.read; hist.read = [true, false, SAID]; const before = hist.read.join(); save(); ready(); return [before, hist.read.join()]",
    );
    assert(kept[0].length && kept[0] === kept[1], 'progress is kept');
    // Everyone sees what a friend holds, and using a tool puts it in the hand.
    await ann.run("me.look = { ...me.look, hand: 0 }; $('hand').click(); $('emotes').querySelector('[aria-label=\"Send 🎉\"]').click()");
    await bo.run('tools[3] = 1; if (!q || q.done) ask(); useTool(3)');
    await sleep(400);
    const hands = await host.run('return Object.values(players).map(p => [p.name, PARTS.hand[p.look.hand], EMOTES[p.emote]]).sort()');
    // Reading goes part by part after a first miss, and the part is saved.
    assert.deepEqual(
      await ann.run(`
        const was = [levels.read, unlocked.read, rung, slipped.read, hist.read, marks.read], log = stats.log; stats.log = ['read:1.5', 'read:1.5'].map(s => [1, s, 'gap', 30, 0, '', '', 3, 1, '', 0, '']); const turn = by => { hist.read = by; moveLevel('read'); return [levels.read, rung]; }, yes = Array(20).fill(true), no = Array(10).fill(false);
        levels.read = 2; unlocked.read = 2; rung = 0; slipped.read = true;
        const out = [turn(yes.slice(0, 5)), turn(yes.slice(0, 6)), turn(no.slice(0, 6)), turn(no.slice(0, 6)), turn(yes)];
        rung = lastPart(2); out.push(turn(no)); save(); out.push(saves[me.name].rung);
        [levels.read, unlocked.read, rung, slipped.read, hist.read, marks.read] = was; stats.log = log; save(); return out`),
      [[2, 0], [2, 1], [2, 0], [1, 5], [2, 0], [2, 5], 5],
    );
    // Gems for reading to a grown-up need the grown-up's sum, not just a tap. Two misses put it away.
    assert.deepEqual(
      await ann.run(`
        const was = [q, purse], send = n => { $('sum').value = n; $('gate').requestSubmit(); }, out = [];
        q = { tale: true, level: 2 }; offerAloud(); $('aloud').click(); $('aloud').click(); send(1); out.push(purse - was[1], $('gate').hidden); send(2); out.push(purse - was[1], $('gate').hidden);
        offerAloud(); $('aloud').click(); const [x, y] = $('gate').textContent.match(/[0-9]+/g); send(x * y); out.push(purse - was[1], $('gate').hidden);
        [q, purse] = was; save(); return out`),
      [0, false, 0, true, 5, true],
    );
    // A quick wrong tap makes the next answers sleep for a while. A slow miss does not, and a right answer wears it off.
    assert.deepEqual(
      await ann.run(`
        const was = [q, voice, hist, review, streak, steps, purse], out = [], wait = ms => new Promise(r => setTimeout(r, ms)), asleep = () => [...$('opts').children].every(b => b.disabled);
        const fresh = () => { for (let i = 0; i < 3000; i++) { taleDue = false; ask(); if (q.opts?.length > 2 && !q.talk && !q.vote && !q.mystery && !q.chat) return; } };
        rush = 0; fresh(); out.push(asleep()); miss('no'); out.push(rush); fresh(); out.push(asleep()); speak(''); await wait(2400); out.push(asleep());
        shownAt = performance.now() - 5000; miss('no'); out.push(rush); fresh(); out.push(asleep());
        [q, voice, hist, review, streak, steps, purse] = was; rush = 0; save(); ask(); return out`),
      [false, 1, true, false, 0, false],
    );
    // What is planted at home is seen by friends, and a plant that was moved stays there.
    await ann.run(
      'window.was = [purse, decor]; purse = 9; openHome(); choice = PLANT_AT; sow(0); moving = PLANT_AT; moveTo(120, 160); moving = -1; drawShop(); sync()',
    );
    await sleep(600);
    assert.deepEqual(
      await bo.run(
        "const a = Object.values(players).find(p => p.name === 'Ann'); return [plantIn(a, 0), spotOf(a.decor, PLANT_AT).join()]",
      ),
      [1, '120,160'],
    );
    await ann.run('closeHome(); [purse, decor] = was; save(); sync()');
    // A wrong picture for a letter rests all of them for a moment, and the report says how many tries it took.
    assert.deepEqual(
      await ann.run(`
        const was = [bonds[0], stats.log, decor]; home |= 1; bonds[0] = { n: 0, read: false, got: false, day: 0, trip: 0 }; openHome(); session.friend = 0; homeTab = 'friends'; drawShop();
        const pics = () => [...$('home').querySelectorAll('.wish')], rests = () => pics().every(b => b.disabled), out = [pics().length > 1, rests()];
        answerWish(0, false); out.push(rests()); await new Promise(r => setTimeout(r, 1700)); out.push(rests()); answerWish(0, true); const r = stats.log.at(-1); out.push(r[2], r[4], bonds[0].read);
        closeHome(); [bonds[0], stats.log, decor] = was; save(); return out`),
      [true, false, true, false, 'letter', 1, true],
    );
    // When all is golden the tower still gives crowns, and there is always one more rank.
    assert.deepEqual(
      await ann.run(
        'const all = 2 ** HOME.length - 1, at = floors => rankOf({ home: all, gild: all, floors }); return [at(0), at(11), at(12), at(120), nextRank(48)[0], nextRank(52)[0], nextRank(0)[0]]',
      ),
      ['Kingdom of the Stars', 'Kingdom of the Stars', 'Kingdom of the Stars ⭐1', 'Kingdom of the Stars ⭐10', 52, 56, 3],
    );
    // A friend's magnet brings the chest from anywhere, on an island with a puzzle too.
    await host.run(
      "window.was = world; setWorld({ ...world, taken: [], quest: makeQuest(['sort'], map, 1, 3), stage: 0, done: [] }); sync()",
    );
    await sleep(300);
    await ann.run('tools[1] = 1; useTool(1)');
    await sleep(400);
    assert.deepEqual(await host.run('return [loose().length, world.quest.length - world.stage]'), [0, 1]);
    assert.equal(await ann.run('return tools[1]'), 0);
    await host.run('setWorld(window.was); sync()');
    await sleep(300);
    // A talk: the question is about what was said, then you say something kind. At the end the monster thanks you, before its gift.
    assert.deepEqual(
      await ann.run(`
        const was = [q, turns, world, charms], out = []; $('rest').hidden = true; q = { ...talkQuestion(1, 2, 0, 'X') }; turns = 2; const said = q.reply; correct(); out.push($('prompt').textContent === said, turns);
        world = { ...world, max: 9, hp: 0 }; charms = { ...newCharms(1), due: 1 }; drawPowers(); endTalk(); out.push(speaking(), getComputedStyle($('powers')).display);
        $('rest').querySelector('.said').click(); out.push(getComputedStyle($('powers')).display !== 'none'); endTalk(); out.push(speaking());
        [q, turns, world, charms] = was; drawPowers(); return out`),
      [true, 3, true, 'none', true, false],
    );
    // Each sign gives what it says.
    assert.deepEqual(
      await ann.run(`
        const was = [steps, tools, world], out = [], go = way => { world = { ...world, way }; const a = [steps, tools.reduce((x, y) => x + y)]; tools = [...tools]; wayOnIsland(); out.push(steps - a[0], tools.reduce((x, y) => x + y) - a[1]); };
        tools = [0, 0, 0, 0]; go('sand'); go('flag'); go('sun'); [steps, tools, world] = was; return out`),
      [8, 0, 0, 1, 0, 0],
    );
    // A charm: three to pick from, one box at a time, it adds up, it is saved, and a new round starts without any.
    assert.deepEqual(
      await ann.run(`
        const was = [charms, purse, streak, tools], out = []; charms = { ...newCharms(1), due: 1 }; drawPowers();
        const all = [...$('powers').querySelectorAll('button')]; out.push(all.length, getComputedStyle($('asking')).display); all[0].click();
        out.push($('powers').hidden, charms.got.reduce((a, b) => a + b), $('charms').hidden, JSON.parse(localStorage.tickle).Ann.charms.due);
        charms = { ...newCharms(1), got: CHARMS.map(() => 1), eggs: 4 }; const p = purse; layEgg(); out.push(purse - p, toolEvery());
        const at = world; world = { ...world, island: 12 }; charmsOnIsland(false); out.push(charm('hen')); world = { ...world, island: 3 }; charms.got[3] = 1; charmsOnIsland(false); out.push(charm('hen')); world = at;
        [charms, purse, streak, tools] = was; drawPowers(); save(); return out`),
      [4, 'none', true, 1, false, 0, 3, 3, 0, 1],
    );
    // A friend who lost something: a wrong thing costs part of the thanks, the right one ends it, and the report has both.
    assert.deepEqual(
      await ann.run(`
        const was = [errand, purse, me.cell, stats.log]; $('rest').hidden = true; const c = map.free.slice(0, 4), shut = () => $('rest').querySelector('.said').click();
        errand = { ...makeErrand([{ text: 'It is a pet.', word: 'dog', opts: ['dog', 'cup', 'hat'] }], c), who: 0 }; const out = [], go = cell => { me.cell = cell; meetErrand(); };
        go(c[errand.words.indexOf('dog') + 1]); out.push(!!errand); go(c[0]); out.push(errand.asked, speaking()); shut();
        go(errand.cells[errand.words.indexOf('cup')]); out.push(errand.tried.join()); shut(); const p = purse; go(errand.cells[errand.words.indexOf('dog')]); out.push(purse - p, errand, stats.log.at(-1)[2], stats.log.at(-1)[4]); shut();
        [errand, purse, me.cell, stats.log] = was; save(); sync(); return out`),
      [true, true, true, 'cup', 4, null, 'errand', 1],
    );
    // A visitor: walk up to it, and its story is the next question. The third part moves it in.
    assert.deepEqual(
      await ann.run(`
        const was = [notes, purse, me.cell, q, steps, streak]; $('rest').hidden = true; notes = [...notes, 'w-0', 'w-1']; guest = { n: 2, at: map.free[0] }; me.cell = map.free[0];
        meetGuest(); const out = [q.visit, !!q.told === letterBand() < 2, guestDue];
        correct(); out.push(partsMet(notes), guest, livingHere({ met: partsMet(notes) }), cleanPlayer({ met: 99 }).met); sync(); out.push(me.met);
        [notes, purse, me.cell, q, steps, streak] = was; ask(); save(); sync(); return out`),
      [3, true, false, 3, null, 1, 0, 3],
    );
    // The door is the way out of every page, asks first, and "Play on" goes back to the game.
    assert.deepEqual(
      await ann.run(`
        const see = () => [!visit, !atlas, !$('rest').hidden, !!$('rest').querySelector('.leave')], out = [];
        for (const open of [openHome, openMap]) { open(); $('stop').click(); out.push(see().join()); [...$('rest').querySelectorAll('button')].find(b => /Play on/.test(b.textContent)).click(); }
        openMap(); $('mapBack').click(); return [...out, !atlas]`),
      ['true,true,true,true', 'true,true,true,true', true],
    );
    // Tapping the goal points at every place to look, right or wrong, and the words in a word hunt say what they are for.
    assert.deepEqual(
      await host.run(`
        const was = world; world = { ...world, quest: makeQuest(['sort'], map, 1, 3), stage: 0, done: [] }; const { cells } = whereNow(), st = stage();
        hud(); $('goal').click(); const out = [cells.length === st.cells.length, /^👇/.test($('goal').textContent), NOTE.sort(st, 0)[0].textContent === st.ask, String(frame).includes('drawGoal')]; world = was; goalHow = ''; hud(); return out`),
      [true, true, true, true],
    );
    // Missing nearly all of the first reading part leads back to blending, with reading still open.
    assert.deepEqual(
      await ann.run(`
        const was = [levels, unlocked, rung, hist, marks, subject, chosen]; levels = { ...levels, read: 1, sounds: 4 }; unlocked = { ...unlocked }; marks = { ...marks }; rung = 0; hist = { ...hist, read: Array(6).fill(false) };
        moveLevel('read'); const out = [subject, levels.sounds, levels.read, hist.read.length];
        [levels, unlocked, rung, hist, marks, subject] = was; chooseAdventure(was[6]); me = { ...me, lvl: questLevel() }; save(); ask(); return out`),
      ['sounds', 5, 1, 0],
    );
    // A friend at home with no steps wanders about, even if a start spot was picked.
    const still = await ann.run(`
      const was = decor; decor = cleanDecor({ ...decor, plans: [{ who: 100, at: 100080, steps: [] }] });
      const p = { decor, home: 0, best: 2, pets: 0 }, out = stepsOf(p, 100).length; decor = was; return out`);
    assert.equal(still, 0);
    assert.deepEqual(hands, [
      ['Ann', 'axe', '🎉'],
      ['Bo', 'light', '✨'],
    ]);
    await ann.run("$('emotes').querySelector('[aria-label=\"Roar\"]').click()");
    await sleep(400);
    assert.equal(await bo.run("return EMOTES[Object.values(players).find(p => p.name === 'Ann').emote]"), '🦖', 'friends see a roar');
    // The team combo grows once everyone has got one right. Nobody has to be fast, a miss costs nothing, and nobody waits for a friend who is away.
    const right = 'me = { ...me, right: me.right + 1, firsts: me.firsts + 1 }; sync()',
      miss = 'me = { ...me, right: me.right + 1 }; sync()',
      combo = async () => (await sleep(400), await Promise.all(pages.map(p => p.run('return [world.combo, ...world.team].join()'))));
    await host.run(
      'for (const x of scored.values()) Object.assign(x, { lit: false, at: Date.now() }); setWorld({ ...world, combo: 0 }); sync()',
    );
    assert.deepEqual(await combo(), ['0,0,3', '0,0,3', '0,0,3']);
    await ann.run(`${right}; ${right}`); // two from one player count once
    await bo.run(miss);
    assert.deepEqual(await combo(), ['0,1,3', '0,1,3', '0,1,3']);
    await bo.run(right);
    const stepsWere = await ann.run('return steps');
    await host.run(right);
    assert.deepEqual(await combo(), ['1,0,3', '1,0,3', '1,0,3']);
    assert.equal(await ann.run('return steps'), stepsWere + 3);
    assert.match(await ann.run("return $('team').textContent + $('team').hidden"), /x1false/);
    await host.run('for (const p of Object.keys(players)) if (players[p].name === "Bo") scored.get(p).at = 0; sync()');
    await ann.run(right);
    await host.run(right);
    assert.deepEqual(await combo(), ['2,0,2', '2,0,2', '2,0,2'], 'Bo is away');
    // Friends can visit each other's homes.
    await ann.run('owned = [...new Set([...owned, "pet:3"])]; home = 5; sync()');
    await sleep(400);
    assert.deepEqual(
      await bo.run(
        "const id = Object.keys(players).find(id => players[id].name === 'Ann'); openHome(id); const t = $('home').innerText; closeHome(); return [players[id].home, has(players[id].pets, 3), /Ann/.test(t)]",
      ),
      [5, true, true],
    );
    // Befriending the last monster gives everyone the golden axe, once, and it never runs out.
    await host.run('setWorld(newWorld(11)); sync()');
    await sleep(250);
    await host.run('setWorld({ ...world, stage: world.quest.length, done: [], hp: 0 }); sync()');
    await sleep(500);
    for (const p of pages)
      assert.deepEqual(
        await p.run(
          "tools[0] = 0; drawTools(); return [owned.filter(x => x === 'hand:6').length, PARTS.hand[me.look.hand], $('tools').children[0].disabled]",
        ),
        [1, 'golden axe', false],
      );
    // Friends solve a mystery and befriend the monster.
    await host.run('setWorld(newWorld(3)); sync()');
    await sleep(250);
    await bo.run(
      `${WALK} const st = stage(); await go(st.cells[3 + st.who]); answerQuest(st.who); await new Promise(r => setTimeout(r, 300)); giveTickles(9)`,
    );
    await sleep(300);
    const [h, g] = await Promise.all([host, bo].map(p => p.run('return [bossAwake(), world.hp < world.max]')));
    assert.deepEqual(
      [h, g],
      [
        [true, true],
        [true, true],
      ],
      'the solved mystery wakes the monster for everyone',
    );
    // A second tap that arrives late must not answer the next puzzle.
    await host.run('setWorld(newWorld(7)); sync()');
    await sleep(250);
    const spoiled = await host.run(`const st = stage(), last = st.good.at(-1);
      setWorld({ ...world, done: st.good.slice(0, -1) });
      act({ seed: world.seed, act: 2, arg: last, on: 0 }); act({ seed: world.seed, act: 2, arg: 1, on: 0 });
      return [world.stage, world.done.length]`);
    assert.deepEqual(spoiled, [1, 0]);
    // One player on the rainbow calls the others, and the island only changes once everyone is there.
    await host.run(
      'setWorld({ ...newWorld(2), again: false }); setWorld({ ...world, stage: world.quest.length, done: [], hp: 0 }); sync()',
    );
    await sleep(300);
    await ann.run('me = { ...me, cell: map.portal }; sync()');
    for (let i = 0; i < 40 && !(await Promise.all(pages.map(p => p.run('return world.go')))).every(Boolean); i++) await sleep(100);
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return [world.island, world.go]'))), [
      [2, true],
      [2, true],
      [2, true],
    ]);
    await Promise.all([host, bo].map(p => p.run('me = { ...me, cell: map.portal }; sync()')));
    await sleep(500);
    // The host reads two signs and picks the way. Everybody knows what they wait for, and gets what the sign said.
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return [world.island, world.picks, $("goal").textContent]'))), [
      [2, true, '🦊 You pick the way!'],
      [2, true, '🦊 Host picks the way!'],
      [2, true, '🦊 Host picks the way!'],
    ]);
    const way = await host.run(
      "const two = [...$('rest').querySelectorAll('.way')]; window.signs = two.length; waysNow.two[0] = 'sun'; $('rest').hidden = true; sync(); $('rest').querySelector('.way').click(); return [window.signs, world.way]",
    );
    assert.deepEqual(way, [2, 'sun']);
    await sleep(500);
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return world.island'))), [3, 3, 3], 'everyone leaves together');
    // Three tabs of one browser share the saves, and nobody erases anybody.
    for (const p of pages) await p.run('save()');
    assert.deepEqual(await bo.run('return Object.keys(JSON.parse(localStorage.tickle)).sort()'), ['Ann', 'Bo', 'Host']);
    // News waits behind a quick message, and news that is no longer true is skipped.
    await bo.run('await new Promise(r => setTimeout(r, TRIP * 1000))'); // the new island says hello first
    assert.deepEqual(
      await bo.run(
        "clearTimeout(toastTimer); $('toast').hidden = true; waiting = []; headline = null; toast('Level up!'); news('old', () => false); news('fresh'); const first = $('toast').textContent; await new Promise(r => setTimeout(r, 3300)); return [first, $('toast').textContent, waiting.some(n => n.text === 'old')]",
      ),
      ['Level up!', 'fresh', false],
    );
    // Bo arranges the island, Ann visits, sees it that way and leaves a gift. One gift for each island they play.
    await bo.run('home = 7; openHome(); choice = 0; moving = 0; moveTo(100, 100); moving = -1; setDecor({ land: 2, isle: 1 })');
    await sleep(500);
    const id = await ann.run('return Object.keys(players).find(id => players[id].decor.land === 2)');
    assert.deepEqual(await ann.run(`return [spotOf(players['${id}'].decor, 0), isleName(players['${id}'].decor.isle)]`), [
      [100, 100],
      'Happy Hill',
    ]);
    await ann.run(`openHome('${id}'); note = 3; drawShop(); leaveGift(1)`);
    await sleep(700);
    assert.deepEqual(await bo.run('return [decor.gifts.map(giftText), JSON.parse(localStorage.tickle)[me.name].decor.gifts.length]'), [
      [`🎈 ${await ann.run('return me.name')}: You read so well!`],
      1,
    ]);
    assert.equal(await host.run('return decor.gifts.length'), 0, 'only the friend it was for gets it');
    assert.equal(await ann.run("const n = $('home').textContent.includes('Pick a note'); closeHome(); return n"), false, 'one gift each');
    assert.deepEqual(
      await bo.run(
        'closeHome(); return cleanDecor({ spots: [-5, 999999, "x"], land: 99, isle: 1e9, gifts: [{ from: "a".repeat(99) }] }).gifts[0].from.length',
      ),
      12,
    );
    // Both give to the castle: it adds up the same for each of them.
    // Every right answer adds a stone to the family castle, and nothing is taken from anyone's home.
    await host.run('gave = 0');
    const stone = 'gave = 9; q = { ...makeQuestion("read", 1, null), done: false }; clean = true; misses = 0; correct(); save(); sync()';
    await bo.run(stone);
    await ann.run(stone);
    await sleep(700);
    const castle = 'return [givenBy(family()), family().length]';
    assert.deepEqual(
      [await host.run(castle), await ann.run(castle), await bo.run(castle)],
      [
        [20, 3],
        [20, 3],
        [20, 3],
      ],
    );
    assert.deepEqual(await bo.run('return gave'), 10);
    // Island 6: splats do nothing while the monster sleeps, so they are out of sight. A tap on it roars, and then they work.
    assert.deepEqual(
      await host.run(`
        const drawn = () => { const real = ctx.fillRect; let n = 0; ctx.fillRect = () => n++; drawSplats(theme()); ctx.fillRect = real; return n > 0; };
        setWorld(newWorld(6)); closeMap();
        setWorld({ ...world, stage: world.quest.length, done: [], taken: map.items.flatMap((t, i) => (t.kind === 'gem' ? [i] : [])) });
        nextMove = 1e15; tickle(999);
        const asleep = [world.shield, moodNow()], hp = world.hp;
        setWorld({ ...world, splats: [me.cell] }); sync();
        const same = world.hp === hp && world.splats.length === 1, hidden = !drawn();
        tapMonster(); sync();
        return [...asleep, same, hidden, world.shield, world.hp < hp, world.splats.length]`),
      [true, 'sleepy', true, true, false, true, 0],
    );
    // At home each friend plays on a different thing, and never on something that is not built.
    assert.deepEqual(
      await ann.run(`
        const only = name => 2 ** HOME.findIndex(h => h[0] === name), sat = (home, t) => [0, 1, 2].map(i => playing({ decor, home }, i, 3, [0, 0], t)).filter(x => x.sat);
        const at = TURN * 0.7, three = sat(only('tent') + only('treehouse') + only('pond'), at);
        return [three.length, new Set(three.map(x => x.front)).size, sat(only('tent'), at).length, sat(only('flag'), at).length, sat(only('tent'), 1).length]`),
      [3, 3, 1, 0, 0],
    );
    // After 20 minutes, a new monster friend brings a place to stop. Playing on puts it away.
    assert.deepEqual(
      await ann.run(`
        const r = $('rest'), won = world; charms.due = 0; drawPowers(); world = { ...world, stage: world.quest.length, hp: 0, done: [], taken: map.items.map((_, i) => i) }; powers = 2 ** POWERS.length - 1; session.played = 19; offerRest(); const early = r.hidden; session.played = 20; offerRest(); const shown = !r.hidden;
        [...r.querySelectorAll('button')].find(b => /Play on/.test(b.textContent)).click(); world = won; powers = 0; return [early, shown, r.hidden, session.played]`),
      [true, true, true, 0],
    );
    // A short word gets its sounds straight away, and the whole word only after a try. For a sentence, waiting brings help to start.
    assert.deepEqual(
      await ann.run(`
        const was = q, b = $('speak'), look = () => (b.style.visibility ? 'hidden' : b.textContent), old = [listens, voice, subject];
        listens = 0; voice = 'try'; listened = false; clean = true;
        q = { subject: 'read', level: 1, style: 'big', prompt: 'dig', say: 'dig', answer: 'dig', opts: [{ word: 'dog' }, { word: 'dig' }] };
        lockVoice(); const first = look(); lockVoice(true); const then = look(); b.click(); const heard = $('say').textContent, still = clean && !helped, all = look();
        clean = false; lockVoice(); const after = look();
        clean = true; begun = false; q = { ...q, style: 'sentence', prompt: 'The cat sat.', say: 'The cat sat.' }; lockVoice(); const line = look(); lockVoice(true); const stuck = look();
        q = was; [listens, voice, subject] = old; clean = true; lockVoice();
        begun = false; return [first, then, heard, still, all, after, line, stuck, likeWord('knee'), likeWord('city'), likeWord('the'), likeWord('chip'), likeWord('chorus')]`),
      [
        '👄 Say the sounds',
        '👄 Say the sounds',
        '👄 d · i · g',
        true,
        '👄 Say the sounds',
        '🔊 Hear it',
        'hidden',
        '👄 Help me start',
        '',
        'sun',
        'that',
        'chin',
        '',
      ],
    );
    // Plans: steps run in order and loop, a dance ends where it began, friends get them, and a job is only done by the right plan.
    const pond = await ann.run('return GO + HOME.findIndex(h => h[0] === "pond")');
    assert.deepEqual(
      await ann.run(`
        const steps = [[${pond}, 3], [NAP, 5]], plans = [{ who: 100, at: 100080, steps: [...steps, [999, 5]] }, 7];
        decor = cleanDecor({ ...decor, plans }); sync();
        const p = { decor: { ...decor, plans: [{ who: 100, at: 100080, steps }] }, home: 2 ** (${pond} - GO), best: 2, pets: 0 }, at = t => legAt(legsOf(p, 100), t).leg.i;
        const dance = { ...p, decor: { ...p.decor, plans: [{ who: 100, at: 100080, steps: [[5, 3], [4, 3], [30, 2]] }] } }, d = legsOf(dance, 100), three = newJob(6);
        return [at(0), at(4.4), at(4.6), at(9.4), at(11.1), decor.plans[0].at, decor.plans[1].steps.length,
          d.length, d[0].to.x, d[1].to.x, following(dance, 100, [0, 0], planFrom + 7).shout,
          wrongStep(steps, steps), wrongStep([steps[0]], steps), wrongStep([[${pond}, 5], steps[1]], steps), wrongStep(three.steps, three.steps), wrongStep([], steps)]`),
      [0, 0, 1, 1, 0, 100080, 0, 3, 122, 80, 'ROAR!', 0, 2, 1, 0, 1],
    );
    await sleep(500);
    assert.deepEqual(await host.run(`return Object.values(players).find(p => p.decor.plans.length)?.decor.plans[0].steps[0]`), [pond, 3]);
    // A brother types his name on the same page while a lost game is looked for: nothing is written over hers.
    assert.deepEqual(
      await ann.run(`
        const keep = { world, map, q, me, purse, peer, hostConn, name: $('name').value }, mine = me.name; save(); const before = localStorage.tickle;
        world = peer = null; $('name').value = 'Zoe'; $('name').oninput(); purse = 7; addGems(3); saveHome();
        const all = JSON.parse(localStorage.tickle), out = [JSON.stringify(all[mine]) === JSON.stringify(JSON.parse(before)[mine]), all.Zoe.purse, myHome().name, myHome().best];
        delete all.Zoe; delete saves.Zoe; localStorage.tickle = JSON.stringify(all);
        $('name').value = mine; $('name').oninput(); ({ world, map, q, me, purse, peer, hostConn } = keep); return out`),
      [true, 10, 'Zoe', 1],
    );
    // Tapping a friend at home picks it, tapping the ground moves its start, and a saved plan goes to anyone.
    assert.deepEqual(
      await ann.run(`
        const was = [decor, savedPlans, me, visit, session.pal, homeTab], out = [];
        decor = cleanDecor({}); savedPlans = []; me = { ...me, best: 4 }; visit = 'me'; homeTab = 'plans'; session.pal = 0;
        const all = palsOf(myHome()), last = all[all.length - 1];
        for (const x of all) drawnAt[x.who] = [40, 60];
        drawnAt[last.who] = [200, 160];
        tapHome(200, 150); out.push(myPal().who === last.who, (decor.plans || []).length);
        tapHome(100, 100); out.push(decor.plans[0].at);
        savePlan([[5, 3], [32, 5]]); session.pal = 0; setPlan({ steps: savedPlans[0] }); out.push(stepsOf(myHome(), all[0].who), saves[me.name].savedPlans.length);
        [decor, savedPlans, me, visit, session.pal, homeTab] = was; session.beforeAll = null; saveHome(); return out`),
      [
        true,
        0,
        106100,
        [
          [5, 3],
          [32, 5],
        ],
        1,
      ],
    );
    // The start screen has a button for each reader. A new player gets a name box, an empty one does not start a game.
    assert.deepEqual(
      await ann.run(`
        const mine = me.name, was = me, see = () => [readerName(), $('namebox').hidden, $('setup').open, Number($('level').value)];
        saves.Sam = { v: 3, levels: { read: 3 }, open: { read: 4 }, best: 2 }; drawReaders();
        const tap = n => [...$('readers').children].find(b => b.textContent.includes(n)).click(), out = [];
        tap('New player'); $('myHome').click(); out.push(see(), ready() || !!visit); tap('Sam'); out.push(see(), $('plan').textContent);
        delete saves.Sam; pickReader(mine); me = was; $('msg').textContent = ''; return out`),
      [['', false, false, 1], false, ['Sam', true, false, 3], '⚙️ 📖 Reading, Level 3, Island 1'],
    );
    // A mystery word is one try, leaves the level and the streak alone, and is written down for the grown-up page. So is time.
    assert.deepEqual(
      await ann.run(`
        const was = q, h = hist.read.length, st = streak, old = stats; stats = cleanStats({}); subject = 'read'; const out = [];
        const go = right => {
          q = null; taleDue = false; sinceMystery = 99; const dice = Math.random; Math.random = () => 0.2; const lv = levels.read; levels.read = 1; const st2 = world;
          world = { ...world, hp: 0 }; ask(); Math.random = dice; world = st2; levels.read = lv;
          const i = q.opts.findIndex(o => (o.word === q.answer) === right); out.push(!!q.mystery); choose(q.opts[i], $('opts').children[i]);
        };
        go(true); go(false);
        const [k, v] = Object.entries(stats.fresh)[0];
        out.push(v, hist.read.length - h, streak - st, stats.asked.length, cleanStats(stats).fresh[k]);
        touched = performance.now(); wasAt = me.cell; countTime(); visit = 'me'; countTime(); visit = null; out.push(stats.time[today()]);
        stats = old; q = was; return out`),
      [true, true, [1, 2], 0, 0, 2, [1, 2], [5, 0, 5]],
    );
    // A new name typed after a saved one starts at level 1, with nothing left of the other reader's choices.
    assert.deepEqual(
      await ann.run(`
        const mine = me.name, was = me; saves.Sam = { v: 3, levels: { math: 5 }, open: { math: 6 }, voice: 'any', subject: 'math' };
        const see = n => { $('name').value = n; $('name').oninput(); return [chosen, Number($('level').value), $('voice').value]; };
        const out = [see('Sam'), see('Sammy')]; delete saves.Sam; see(mine); me = was; return out`),
      [
        ['math', 5, 'any'],
        ['read', 1, 'try'],
      ],
    );
    assert.equal(await ann.run('return cleanWorld({ ...world, seed: 1.5 }).seed'), 1);
    // The 25 prize comes from a real answer. The shield saves one miss on each island. A won island counts as done.
    assert.deepEqual(
      await ann.run(`
        const was = q, one = makeQuestion('read', 1, null), lv = levels.read;
        powers = 0; gave = 9; streak = 24; prized = 0; purse = 0; q = { ...one, level: lv, done: false }; clean = true; misses = 0; correct(); const paid = purse;
        powers = 1 << POWERS.findIndex(x => x[0] === 'shield'); session.shieldUsed = 0; streak = 40;
        countStreak('read', false, 1); const saved = streak; countStreak('read', false, 1); const half = streak;
        powers = 0; q = was;
        const now = islandNow(), won = world; world = { ...world, stage: world.quest.length, hp: 0, done: [], taken: map.items.map((_, i) => i) }; const next = islandNow(); world = won;
        return [paid > 0, saved, half, next - world.island]`),
      [true, 40, 20, 1],
    );
    // Someone leaves: the monster gets smaller for those who stay.
    const big = await host.run('return world.max');
    await bo.run('peer.destroy()');
    await sleep(700);
    const [max, left] = await host.run('return [world.max, Object.keys(players).length]');
    assert(left === 1 && max < big, `${left} left, ${max} of ${big}`);
    // Bo has gone, but Bo's island and what Bo gave are remembered, even after a reload.
    assert.deepEqual(
      await ann.run(
        "save(); friends = cleanKin(JSON.parse(localStorage.tickle)[me.name].friends); const b = homeOf('kin:' + friends.find(f => f.decor.land === 2).name); return [givenBy(family()), isleName(b.decor.isle), spotOf(b.decor, 0)]",
      ),
      [20, 'Happy Hill', [100, 100]],
    );
    // The game stops while Ann is looking at her home: she keeps her level, and can play again.
    await ann.run('levels.read = unlocked.read = 4; openHome()');
    await host.run('peer.destroy()');
    await sleep(700);
    // A brother types his own name while her game is being looked for: her progress must stay hers.
    assert.deepEqual(
      await ann.run(
        "const mine = me.name; $('name').value = 'Zoe'; $('name').oninput(); const stopped = !waitUntil && !peer; $('name').value = mine; $('name').oninput(); return [stopped, saves[mine].levels.read, levels.read]",
      ),
      [true, 4, 4],
    );
    // The grown-up page stops the search too, or rejoining would undo what is changed there.
    assert.deepEqual(
      await ann.run(
        "waitUntil = 1; showReport(me.name); const r = [!waitUntil, !peer]; $('report').hidden = true; $('lobby').hidden = false; return r",
      ),
      [true, true],
    );
    assert.deepEqual(
      await ann.run(
        "stopWaiting(); const at = $('level').value; $('host').click(); return [at, levels.read, $('game').classList.contains('visiting'), $('game').hidden, visit]",
      ),
      ['4', 4, false, false, null],
    );
    // A pretend voice: news brings a cut-off question back, but never talks over what the child touched since.
    assert.deepEqual(
      await ann.run(`
        const said = [], voice = { speaking: false, pending: false, now: null,
          cancel() { const u = this.now; this.now = null; this.speaking = false; if (u) setTimeout(() => u.onerror?.()); },
          speak(u) { said.push(u.text); this.now = u; this.speaking = true; },
          end() { const u = this.now; this.now = null; this.speaking = false; u.onend?.(); } };
        Object.defineProperty(window, 'speechSynthesis', { value: voice, configurable: true });
        const tick = () => new Promise(r => setTimeout(r, 20));
        q = { ...q, talk: true, say: 'QUESTION', done: false };
        speak(q.say); speakNews('NEWS'); voice.end(); await tick();
        speakNews('MORE'); speak('TOUCHED'); await tick();
        return said`),
      ['QUESTION', 'NEWS', 'QUESTION', 'MORE', 'TOUCHED'],
    );
    // A round won gives its trophy at once, and it is saved.
    assert.deepEqual(
      await ann.run(
        'setWorld(newWorld(11)); const n = wins; winRound(); return [wins - n, JSON.parse(localStorage.tickle)[me.name].wins - wins]',
      ),
      [1, 0],
    );
    // A win gives a power to keep. The same three wait until one is picked, and it is saved and does its job.
    assert.deepEqual(
      await ann.run(`
        wins = 1; powers = 0; drawPowers();
        const three = powerOffer().join(), shown = !$('powers').hidden;
        const same = powerOffer().join() === three;
        takePower(powerOffer()[0]);
        const after = [$('powers').hidden, powerCount(JSON.parse(localStorage.tickle)[me.name].powers)];
        const one = makeQuestion('read', 1, null), gain = mask => { powers = mask; q = { ...one, done: false }; clean = true; misses = 0; streak = 0; gold = false; steps = 0; correct(); return steps; };
        return [shown, same, ...after, gain(1) - gain(0)]`),
      [true, true, true, 1, 2],
    );
    // A streak grows at your own level, waits at an easier one, and is still there next time. Harder levels win more.
    assert.deepEqual(
      await ann.run(`
        powers = 0; owned = owned.filter(x => x !== 'cape:' + STREAK_CAPE);
        levels.read = unlocked.read = marks.read = 5; streak = 24; prized = 0; me = { ...me, top: 0 }; purse = 0;
        const grew = countStreak('read', true, 0); streakPrize('read'); const paid = purse; streakPrize('read');
        levels.read = 1; countStreak('read', true, 0); countStreak('read', false, 1); const waited = streak;
        levels.read = 5; countStreak('read', false, 1); const half = streak;
        streak = 99; countStreak('read', true, 0); streakPrize('read');
        save(); const name = me.name; me = { ...me, name: '', top: 0 }; streak = 0; $('level').value = 5; ready();
        return [grew, paid, purse === paid + prizeFor(100, 5), waited, half, streak, me.top, me.topAt, hasCape(STREAK_CAPE), prizeFor(25, 11) > prizeFor(25, 1)]`),
      [true, 23, true, 25, 12, 100, 100, 5, true, true],
    );
    // The locks are chosen when the room opens, not before: a friend who reads less may have just joined.
    assert.deepEqual(
      await host.run(`
        notes = ['s1-0', 's1-1']; players = {}; me.lvl = 3;
        setWorld({ ...newWorld(1), again: true, quest: [], gems: 0, taken: map.items.map((_, i) => i), hp: 0 });
        offerRoom(); const could = canLock(); me.lvl = 1;
        [...$('rest').querySelectorAll('button')].find(b => /Go in/.test(b.textContent)).click();
        return [could, world.layout, world.quest.length, world.quest.every(q => q.cells.length > 0)]`),
      [true, 'room', 3, true],
    );
    // Hopping about on the sea map gives no steps or tools. Only winning an island does.
    assert.deepEqual(
      await host.run(
        'powers = 2 ** POWERS.length - 1; const had = [steps, listens, tools.join()]; for (const n of [4, 8, 4]) setWorld(newWorld(n)); return [steps, listens, tools.join()].map((x, i) => x === had[i])',
      ),
      [true, true, true],
    );
    // Steps and tools go on from last time, so a refresh loses nothing. Somebody new starts with a few.
    assert.deepEqual(
      await host.run(
        "steps = 47; tools = [3, 1, 5, 2]; dispatchEvent(new Event('pagehide')); steps = 0; tools = []; ready(); return [steps, tools.join()]",
      ),
      [47, '3,1,5,2'],
    );
    // The notebook opens with no game running.
    assert.equal(
      await ann.run(
        "world = null; notes = ['s0-0']; voice = 'any'; openHome(); homeTab = 'clues'; drawShop(); $('home').querySelector('.page').click(); return $('home').querySelectorAll('.page').length",
      ),
      1,
    );
    for (const p of pages) assert.deepEqual(p.errors, []);
    console.log('ok');
  } finally {
    chrome.close();
    server.close();
  }
}
main().then(
  () => process.exit(),
  e => {
    console.error(e.message);
    process.exit(1);
  },
);
