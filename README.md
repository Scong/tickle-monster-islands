# Word Hop

A co-op pixel-art learning game for 1 to 6 players, made with dyslexic readers in mind. Answer questions to earn steps, solve the island's puzzle (gems, giant spelling, word hunts, mysteries and escape castles), then tickle the monster together. Everyone plays the same island at their own level.

- **Subjects:** reading and spelling (11 levels), math (10), science (4), world (4) as separate adventures.
- **Play:** one player starts a game. The others type its 3 secret words. Keep the starter's page open, because that browser runs the world.
- **Voice help:** the reader stays hidden until a miss or 15 seconds of being stuck. Choose "Any time" for a child who needs more.

## Host your own

These are plain files with nothing to build. Fork this repo and turn on GitHub Pages (Settings, Pages, deploy from `main`), or put the files on any static host. To play on one Wi-Fi, run `python3 -m http.server 8000` here and open `http://<this computer's IP>:8000` on each device.

## Good to know

- Players connect directly (WebRTC). The free PeerJS service only introduces them. VPNs and some strict networks block direct links.
- Names, characters and progress are saved only in each player's browser. Players in the same game see each other's name and character.
- Reading content lives in `words.js` and `logic.js`. Missed words come back after 1, 3, 7 and 16 days. Test with `node logic.test.js`.
- `peerjs.min.js` is PeerJS 1.5.5 (MIT license, included in the file).
