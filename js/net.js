// Joining browsers together. Only messages pass through here; js/world.js decides what they mean.

// ---------- connecting ----------
const PREFIX = `tickle-${VERSION}-`;
const newCode = () => [0, 0, 0].map(() => pick(CODE_WORDS)).join('-');
// PeerJS's own relay servers are gone, so give it working address finders.
// ponytail: direct links only. Add a TURN relay here if a strict network ever blocks a player.
const PEER_OPTS = { config: { iceServers: [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }] } };

function openPeer(id) {
  const p = id ? new Peer(id, PEER_OPTS) : new Peer(PEER_OPTS);
  // Losing the matchmaker doesn't stop a running game. Reconnect so late friends can still join.
  p.on('disconnected', () =>
    setTimeout(() => {
      if (!p.destroyed && p.disconnected) p.reconnect();
    }, 3000),
  );
  return p;
}
// Only the same version can play together, so say when this page is old.
async function checkVersion() {
  try {
    const page = await (await fetch(location.pathname, { cache: 'no-store' })).text(),
      old = Number(page.match(/VERSION = (\d+)/)?.[1]) > VERSION;
    $('update').hidden = !old;
    if (old && isHost && !$('refresh')) {
      const b = button('🔄 Update', () => location.reload()); // the game comes back afterwards
      b.id = 'refresh';
      $('invite').append(' New version! ', b);
      $('invite').classList.add('open');
    }
  } catch {} // no internet: nothing to compare with
}
$('update').onclick = () => location.reload();
checkVersion();
setInterval(checkVersion, 60000);
document.addEventListener('visibilitychange', () => document.hidden || checkVersion());

// The host's game is kept in this tab, so an accidental reload doesn't end it for everyone.
let hostCode = '';
function keepGame() {
  try {
    if (hostCode) sessionStorage.game = JSON.stringify({ code: hostCode, world });
  } catch {}
}
function keptGame() {
  try {
    const g = JSON.parse(sessionStorage.game);
    return g.world && parseCode(g.code) ? g : null;
  } catch {
    return null;
  }
}
function resume() {
  const g = keptGame();
  stopWaiting();
  isHost = true;
  setWorld(cleanWorld(g.world));
  startGame();
  invite(parseCode(g.code), 12);
}
// Guests whose host vanished keep looking for a while, in case it was only a reload.
let waitUntil = 0,
  waitTimer;
function stopWaiting() {
  waitUntil = 0;
  clearTimeout(waitTimer);
  const p = peer;
  peer = hostConn = null;
  p?.destroy();
}
// Someone does something else while a game is being looked for: rejoining would save over what they do.
function giveUp() {
  if (world || !(peer || waitUntil)) return;
  stopWaiting();
  $('join').disabled = $('host').disabled = false;
  $('msg').textContent = '';
}
function host() {
  stopWaiting();
  isHost = true;
  setWorld(newWorld(Math.min(Number($('where').value) || 1, reached(me.name))));
  startGame();
  invite();
}
// tries: how often to ask for the same words again. After a reload the old page may still be holding them.
function invite(code = newCode(), tries = 0) {
  $('invite').textContent = 'Getting your secret words…';
  const p = (peer = openPeer(PREFIX + code));
  p.on('open', () => {
    hostCode = code;
    keepGame();
    const link = location.href.split('#')[0] + '#' + code;
    const b = button('🔗 Copy link', async () => {
      try {
        await navigator.clipboard.writeText(link);
        b.textContent = '✅ Copied';
      } catch {
        prompt('Copy this link:', link);
      } // clipboard is blocked on plain http
    });
    $('invite').replaceChildren(
      `Friends type: ${code.replaceAll('-', ' ')} `,
      ...(/^(localhost|127\.)/.test(location.hostname) ? [] : [b]),
    ); // a localhost link only works on this computer
  });
  p.on('error', e => {
    if (e.type === 'unavailable-id') {
      p.destroy();
      if (tries) setTimeout(() => invite(code, tries - 1), 2500);
      else invite();
    } else if (!p.open && !guests.size) $('invite').textContent = 'Playing alone (no internet)';
  });
  p.on('connection', c => {
    if (guests.size >= MAX_PLAYERS - 1) {
      c.on('open', () => {
        c.send({ full: true });
        setTimeout(() => c.close(), 500);
      });
      return;
    }
    const gone = () => {
      if (guests.delete(c.peer)) {
        delete players[c.peer];
        shrinkBoss();
        sync();
      }
    };
    c.on('open', () => {
      guests.set(c.peer, c);
      sync();
    });
    c.on('data', d => {
      if (gotMail(c.peer, d)) return;
      const old = players[c.peer],
        p = (players[c.peer] = cleanPlayer(d)),
        n = newTickles(old, p);
      c.seen = Date.now();
      if (!old) {
        toast(`👋 ${p.name} is here!`);
        beep(659, 880);
      }
      if (n) {
        if (!world.shield) zap(c.peer);
        tickle(Math.min(n, 9));
      }
      if (old && p.acts > old.acts) act(p);
      cheer(old, p);
      sync();
    });
    c.on('close', gone);
    c.on('error', gone);
  });
}
const CANT = 'We could not link up. Be on the same Wi-Fi. Grown-ups: turn off any VPN (like WARP), then join again.';
function join(code, again = false) {
  if (!again) {
    stopWaiting();
    $('msg').textContent = `Looking for ${code.replaceAll('-', ' ')}…`;
    $('join').disabled = $('host').disabled = true;
  }
  history.replaceState(null, '', '#' + code); // a page reload keeps the code
  const mine = (peer = openPeer());
  let started = false;
  const fail = text => {
    if (peer !== mine) return;
    clearTimeout(timer);
    peer = hostConn = null;
    mine.destroy();
    $('join').disabled = $('host').disabled = false;
    if (started) save(); // before the island is forgotten
    leaveHome();
    world = map = q = null;
    players = {};
    actors = {};
    walking++;
    $('game').hidden = true;
    $('lobby').hidden = false;
    $('msg').textContent = text;
    if (!again) $('msg').scrollIntoView({ block: 'center' }); // not on every try to rejoin
    checkVersion();
    if (started) waitUntil = Date.now() + 90000;
    if (Date.now() < waitUntil) {
      $('msg').textContent = '⏳ The game stopped. Waiting for it to come back…';
      waitTimer = setTimeout(() => join(code, true), 3000);
    } else if (again) $('msg').textContent = 'The game stopped. You can join again.';
    if (started) $('name').oninput(); // show the level and island reached
  };
  const timer = setTimeout(() => fail(CANT), again ? 9000 : 20000);
  mine.on('open', () => {
    if (hostConn || peer !== mine) return; // matchmaker reconnect, already joined
    const c = (hostConn = mine.connect(PREFIX + code, { reliable: true }));
    c.on('data', d => {
      if (peer !== mine) return;
      if (gotMail('host', d)) return;
      if (d?.full) return fail('That game is full.');
      if (d?.bye && started) {
        save();
        started = false; // so nobody waits for it to come back
        fail('');
        $('name').oninput();
        return ($('msg').textContent = '🌙 The game is over for today. All saved!'); // last, or it would be written over
      }
      if (!d?.world) return;
      clearTimeout(timer);
      seenHost = Date.now();
      const next = Object.fromEntries(
        Object.entries(d.players || {})
          .slice(0, MAX_PLAYERS)
          .map(([id, p]) => [id, cleanPlayer(p)]),
      );
      const zappers = world ? Object.keys(next).filter(id => newTickles(players[id], next[id])) : [];
      for (const id in next) cheer(players[id], next[id]);
      players = next;
      setWorld(cleanWorld(d.world));
      if (!world.shield) zappers.forEach(zap);
      if (!started) {
        started = true;
        waitUntil = 0;
        $('join').disabled = $('host').disabled = false;
        startGame();
        $('invite').textContent = '';
      }
    });
    c.on('close', () => fail('The game stopped. You can join again.'));
    c.on('error', () => fail(CANT));
    leave = fail;
  });
  mine.on('error', e => {
    if (started) return;
    fail(
      e.type === 'peer-unavailable'
        ? 'No game has those words. Check them. Still stuck? Everyone reload the page, then tap Play.'
        : 'We could not connect. Check the internet and try again.',
    );
  });
}
addEventListener('pagehide', () => peer?.destroy()); // say goodbye right away
// Heartbeat: a closed laptop or sleeping tablet doesn't always say goodbye.
let seenHost = 0,
  leave = null;
setInterval(() => {
  if (!world) return;
  if (isHost) {
    for (const [id, c] of guests)
      if (players[id] && Date.now() - c.seen > 15000) {
        delete players[id];
        shrinkBoss();
      }
  } else if (Date.now() - seenHost > 20000) return leave('The game stopped. You can join again.');
  sync();
}, 2000);
