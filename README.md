# Tickle Monster Islands

A co-op pixel-art learning game for 1 to 6 players, made with dyslexic readers in mind. Answer questions to earn steps, solve the island's puzzle (gems, giant spelling, word hunts, mixed-up stories, riddle trails, codes, mysteries, big castles and a pirate ship), then tickle the monster together. Everyone plays the same island at their own level.

- **Subjects:** reading and spelling (13 levels, with levels 1 to 6 in 36 small parts), sounds (4), math (12), science (8) and world, with history (8), as separate adventures.
- **Goal:** befriend the monsters on 11 islands to win the golden axe. Then come more rounds of 11, each with a twist (surprise moods, night, giants, gem rain, tiny monsters, extra puzzles, then two at a time) and a trophy. Each win also gives a power to keep, one of three, and monsters get a little tougher.
- **Secret rooms:** secret messages, solved mysteries and rooms fill a detective notebook. Tap a finished island on the sea map and finish it again to find the escape room under it, with locks that ask about the notebook. With friends, each clue there is for one player to read out loud. The secret messages plan a party, which happens at home once a chapter is full.
- **Home:** gems and subject points build an island that grows from a camp to a kingdom, with a tower that never ends. Move things, name it, pick the ground, and leave gifts on friends' islands.
- **Play:** one player starts a game. The others type its 3 secret words. Keep the starter's page open, because that browser runs the world.
- **Voice help:** the reader stays hidden until a miss. After 15 seconds, "Help me start" sounds out a short word or reads most of a sentence. Tap again to hear it all. Choose "Any time" for a child who needs more.

## Host your own

These are plain files with nothing to build. Fork this repo and turn on GitHub Pages (Settings, Pages, deploy from `main`), or put the files on any static host. To play on one Wi-Fi, run `python3 -m http.server 8000` here and open `http://<this computer's IP>:8000` on each device.

## Good to know

- Players connect directly (WebRTC). The free PeerJS service only introduces them. VPNs and some strict networks block direct links.
- Names, characters and progress are saved only in each player's browser. Players in the same game see each other's name and character.
- The team combo grows each time everyone has got one right first time. It has no clock, a miss costs nothing, and nobody waits for a friend who stopped answering.
- Missed words come back after 1, 3, 7 and 16 days. Everyone starts at level 1 and opens levels by playing: 8 of the last 10 right moves up. After a first miss, reading levels 1 to 6 go part by part, one new spelling pattern at a time (4 of the last 5 right), and then the whole level together. Going back up to a level you slipped from takes 18 of 20, so nobody bounces. Some questions come from earlier levels to keep them fresh.
- `lib/peerjs.min.js` is PeerJS 1.5.5 (MIT license, included in the file).
- The letter sounds in `tools/sounds` (and their copies in `audio/`) are from [Ramble Hollow Phonics Sounds](https://github.com/mdostal/ramble-hollow-phonics-sounds) (MIT license, included there). The other clips were made with [Kokoro](https://github.com/hexgrad/kokoro) (Apache 2.0).

## Changing the code

Plain scripts, loaded in the order listed at the bottom of `index.html`. They share one set of names, so there are no imports.

| File | Job |
| --- | --- |
| `js/words.js` | Extra words, riddles and stories. **Start here to add your own.** |
| `js/passages.js` | Science and world reading passages, number stories and number lines |
| `js/wear.js` | Glows, pet extras and master capes |
| `js/tales.js` | Chapter stories, one page after each monster |
| `js/buildings.js` | Everything you can build at home: art, prices, places |
| `js/progress.js` | Mystery words that show if the skill is growing |
| `js/say.js`, `js/clips.js`, `audio/` | The recorded voice. After changing words, run `tools/lines.js` and `tools/voice.py` to record the new ones |
| `js/home.js` | Home islands: spending gems and visiting friends |
| `js/powers.js` | Powers to keep, one for each round won |
| `js/streak.js` | Streaks, when they grow, and their prizes |
| `js/weather.js` | Waves and storms |
| `js/playhouse.js` | Friends playing on what you build |
| `js/rest.js` | A gentle place to stop |
| `js/secrets.js`, `js/notebook.js` | Secret messages, and the detective notebook that keeps them and opens secret rooms |
| `js/start.js` | "Help me start" hints |
| `js/plans.js` | Plans: steps, loops and saved plans for friends at home |
| `js/kingdom.js` | The family kingdom: everyone's islands and the shared castle |
| `js/sounds.js` | Rhymes, first sounds and letters, for children who are not reading yet |
| `js/questions.js` | Levels, subjects, choosing questions, moving up, repeating missed words |
| `js/parts.js` | The small parts of reading levels 1 to 6, with their extra sentences |
| `js/island.js` | Maps, puzzles, character jobs, monster rules |
| `js/world.js` | The shared island, run by the starter's browser, and checks on data from other players |
| `js/net.js`, `js/codes.js` | Connecting players, secret words |
| `js/play.js`, `js/quests.js` | Answering, tools, treasure, walking, puzzle notes |
| `js/draw.js`, `js/atlas.js`, `js/art.js` | The island, the sea map, pixel art |
| `js/state.js`, `js/lobby.js`, `js/util.js` | Shared state and saving, start screen, small helpers |
| `js/report.js` | The grown-up page: progress, own words, backups |

Raise `VERSION` in `index.html` with every release, so nobody plays with old files.

Tests: `node test/logic.test.js` (instant) and `node test/multiplayer.test.js` (three real Chrome pages, needs Node 22 or newer and Chrome).
