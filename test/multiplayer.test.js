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
    // Finding the last word finishes a word hunt, with nothing else to do.
    await host.run('setWorld(newWorld(5)); sync()');
    await sleep(250);
    await ann.run(
      `${WALK} const st = stage(); for (const g of st.good) { await go(st.cells[g]); answerQuest(g); await new Promise(r => setTimeout(r, 200)); }`,
    );
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return bossAwake()'))), [true, true, true], 'the word hunt wakes the monster');
    // Tapping a friend shows their score card, and progress to the next level survives a new game.
    const card = await host.run("showScore(Object.keys(players).find(id => players[id].name === 'Ann')); return $('score').innerText");
    assert.match(card, /Ann[^]*[1-9]\d* right/);
    await host.run('showScore(null)');
    const kept = await ann.run(
      "$('level').value = levels.read; const before = hist.read.join(); save(); ready(); return [before, hist.read.join()]",
    );
    assert(kept[0].length && kept[0] === kept[1], 'progress is kept');
    // Everyone sees what a friend holds, and using a tool puts it in the hand.
    await ann.run("me.look = { ...me.look, hand: 0 }; $('hand').click(); $('emotes').querySelector('[aria-label=\"Send 🎉\"]').click()");
    await bo.run('tools[3] = 1; if (!q || q.done) ask(); useTool(3)');
    await sleep(400);
    const hands = await host.run('return Object.values(players).map(p => [p.name, PARTS.hand[p.look.hand], EMOTES[p.emote]]).sort()');
    assert.deepEqual(hands, [
      ['Ann', 'axe', '🎉'],
      ['Bo', 'light', '✨'],
    ]);
    await ann.run("$('emotes').querySelector('[aria-label=\"Roar\"]').click()");
    await sleep(400);
    assert.equal(await bo.run("return EMOTES[Object.values(players).find(p => p.name === 'Ann').emote]"), '🦖', 'friends see a roar');
    // Two friends right at about the same time make a team move, once, and everyone sees it.
    const right = 'me = { ...me, right: me.right + 1, streak: me.streak + 1 }; sync()';
    await sleep(200);
    await Promise.all([ann.run(right), bo.run(right)]);
    await sleep(400);
    assert.deepEqual(await Promise.all(pages.map(p => p.run('return world.combo'))), [1, 1, 1], 'a team move');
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
