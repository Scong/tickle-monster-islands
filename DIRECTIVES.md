# What this game is for

The working document for every decision. If a change does not serve one of these, leave it out.

## The directives

1. **Kids become good readers.** Reading is the way to do things, never a toll to pay first. Words are taught before they are used. Made with dyslexic readers in mind.
2. **It is fun first.** Just enough game to keep them coming back, and learning itself should be the fun part: secrets, letters, clues, a story worth finishing.
3. **The family plays together.** 1 to 6 players on one island, each at their own level. A six year old and a grown-up both matter.
4. **One world, one story.** Everything has a reason inside the story. Cohesion beats features.
5. **Kind.** No violence, no clocks on reading, nothing is lost by being away, and a miss is never punished. Everyone who seems bad has a reason, and is won over by listening and a fair deal, never by force.
6. **Sensible progression.** Everyone starts at level 1 and climbs in small steps. There is always a next thing, and it is clear what it is.
7. **Simple to use, simple to keep up.** No server, no accounts, plain files. Progress is never lost by an update.

## The world

A cozy valley of islands. Toadstool cottages, warm light, old trees, a fox who bakes badly.

| Who                                       | What they are for                                                                                        |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| **Pip**, a giant toadstool                | Keeps the Big Book at home. Grows with every page.                                                       |
| **Captain Fig**, a fox with a bakery boat | Sails you between islands, and talks to you when you land. Everyone thinks she did it. A terrible baker. |
| **The six monsters and their families**   | Blown out of the book. They live with you and write letters.                                             |
| **A small cloud**                         | Keeps turning up at the edge of things.                                                                  |

The whole story, with its twist, is at the top of `js/book.js`. **It is a spoiler. Do not tell the kids.**

How the story explains the game:

| In the game                            | In the story                                                                                                                  |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Talking to a monster (`js/talks.js`)   | The ink got wet, so it forgot who it is. Somebody listens, it laughs, and the laugh brings it back. Words are what tickle it. |
| Practice sentences                     | What Fig, Pip and the monsters get up to                                                                                      |
| Science, world and math                | Things they love in the real world (`FANS` in `js/questions.js`)                                                              |
| 11 islands                             | 11 pages                                                                                                                      |
| Playing again, with a twist each round | The first book is done and everyone stays home. Somebody says "Again!", and wants to make Book Two                            |
| The chest on each island               | It holds a clue for the next page (`CHEST` in `js/book.js`)                                                                   |
| Secret rooms                           | Where the best bits were hidden                                                                                               |
| Storms                                 | See the story                                                                                                                 |
| Charms, and the way to go              | A new friend gives you something for the trip, and Captain Fig asks which way to sail. What each gives is only in the words   |
| Rare visitors                          | The storm swept up more than monsters. Somebody new needs help, a part on each trip, and then lives by your home              |
| A friend who lost something            | The storm blew their things about too. A riddle says what it is                                                               |
| Fig's Kitchen                          | She is a terrible baker who finds recipes hard to read. You read, she bakes. Crops make food, never gems.                     |
| Home, letters, building                | Everyone the storm blew away needs a home                                                                                     |

## The loop

**Read a letter → take a trip → bring something home → a friend is happy and home grows → the next letter.**

| How long      | What pulls you on                                                      |
| ------------- | ---------------------------------------------------------------------- |
| A minute      | A right answer gives steps, and steps reach the next clue              |
| 10 minutes    | An island: a puzzle to solve, a monster to talk to, a page of the book |
| An evening    | A letter answered, something built, a heart won                        |
| Weeks         | Reading levels, five letters from each friend, the mystery             |
| After the end | A new round with a twist, one more page each round, secret rooms       |

## Telling the story

- The mystery plays fair. Every clue is found before it is explained, and readers can work it out.
- Someone is only in trouble if we had time to like them first.
- Each page has one thing that is funny and one thing that matters. The easy version tells the same story, not a smaller one.
- Short words alone do not sound like a story. So for levels 1 to 5 Pip tells it out loud, in real sentences, and the reader has the moment that matters. The question is about what was read, and Pip never gives it away.
- What a reader thinks is never marked wrong, and somebody remembers it.
- The ending belongs to the reader. It comes at the end of the first 11 islands, it is made of what they did (`js/ending.js`), and nothing they earned is taken away.
- Things people say wait to be put away. Reading has no clock.

## Real facts

The story is made up. Facts never are. A monster can love history, but history is told as it happened, and nobody from the story is ever put into it. Sad parts are told plainly, with no jokes.

## Before adding something

1. Does someone in the story have a reason to want it?
2. Is reading how you do it?
3. Can a careful, slow reader win at it?
4. Can it use a part that is here already? One kind of money, one chest on each island, four pages at home.
5. What can be taken out to make room?

## Words

- Text for levels 1 and 2 uses short words that can be sounded out, plus the few heart words taught by then. Levels 3 to 5 add blends and pairs of letters. `test/logic.test.js` checks each letter and page.
- The mystery words (`UNTAUGHT` in `js/progress.js`) may not appear anywhere else. They show whether reading is really growing, so "mushroom" is not in the game: say "toadstool" or "Pip".
- Practice text at levels 1 to 5 keeps its spelling pattern first. Then it uses the people of the valley. The stories from level 6 up are about the same people, and there the thinking comes first: what is hinted, what is a joke, what must be true. No practice text names the small cloud, tells a page of the Big Book early, or shows Captain Fig reading.
- A wrong answer is about the same thing as the question. It is wrong because of what it says, never because it is random, so nobody can pick the right one without reading. Nor may a second answer fit.
- Nobody meets a word before they can push sounds together: Sounds ends with blending and first words, and someone who misses most of the first reading part goes back there by themselves. Sentences come after words.
- A reward a grown-up gives needs the grown-up: a sum to type, never just a button.
- Tapping anything, fast, is never quicker than trying. Only a child who rushes is slowed, and a slow miss is a real try.
- Hearts and stars open things up: a monster's hearts, or a subject's stars, let its buildings grow. What a building gives on a trip is steps, tools or listens, never an answer, and two help at a time.
- What to do now is the biggest line on the screen, above the map. Tapping it shows where and how, never the answer.
- Someone who is not reading yet sees only what they can use now, and the shared puzzles turn into pictures and sounds.
- Learning shows in the world: right answers in a subject put stars on its buildings at home. Everything a child makes or grows is seen by friends too.
- The voice never says the answer while a child is meant to read it, and never names the pictures next to a word.
- Moving up must be out of reach for a guesser. Work out the odds before changing a goal.
- Most reading happens on trips, so what is new should be a reason to go on one. Home gives the reason, and the trip is where the reading is.
- Questions make sense. A silly one is a rare joke, never a filler: about 1 in 20, no made-up words next to real ones, and only one answer can fit.
- Ask only what the words on the page can answer. Never mark a feeling, or what somebody would say, as wrong.
- If a grown-up gets a kind of question wrong, the question is broken.
- A choice must be read to be made: the picture alone never says enough. Two or three to pick from, never more.
- Help is as small as it can be: one word before the whole sentence, its sounds before the word, and a longer text one line at a time. Nobody moves up a level on single words alone.
- A miss brings help. It never brings a punishment.

## Measuring the climb

Change levels because of what the numbers say, not a hunch. Each answer leaves one row (`js/metrics.js`), and the grown-up page adds them up.

- About 80% right first time is a good fit. Under 60% after 10 answers is too hard. 40 answers on one step is a long stay. 95% after 20 is too easy.
- One child on one day is a hint. Look for the same trouble in more than one reader, or over several days.
- Leaving right after misses, or with a puzzle open, is the clearest sign of something too hard. Ask what happened, as numbers can not see a child laugh.
- The numbers are for grown-ups. A child never sees a score for speed, and no clock is ever shown.
- They stay on the device, and the text to copy has no names.

## The report card

Grade each from A to F, with a reason and proof (a test, a screenshot, something a child did). Fix the lowest first.

| Factor             | An A means                                                                         |
| ------------------ | ---------------------------------------------------------------------------------- |
| Learning           | Decodable text at every level, spaced review, meaning as well as sounding out      |
| Progression        | A next step at every time scale above, and no walls                                |
| Story and cohesion | You can say why each thing exists in one sentence of story                         |
| Fun                | A child asks to play again                                                         |
| Family             | Three players of very different levels finish an island together                   |
| Heart              | A moment that makes somebody smile or go quiet                                     |
| Look               | Every screen looks like the same place                                             |
| Ease of use        | A six year old gets from the start page to playing alone, on a phone or a computer |
| Easy to keep up    | One job for each file, all checks pass, nothing left over                          |
