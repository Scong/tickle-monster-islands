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
