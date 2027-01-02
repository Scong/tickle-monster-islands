// The game's files are plain scripts that share names, so tests load them together. Files that need a page are left out.
const fs = require('fs'),
  path = require('path');
const files = [
  'util',
  'say',

  'words',
  'sounds',
  'questions',
  'parts',
  'metrics',
  'passages',
  'tales',
  'book',
  'visitors',
  'talks',
  'codes',
  'secrets',
  'letters',
  'island',
  'start',
  'buildings',
  'town',
  'recipes',
  'songs',
  'unlocks',
  'playhouse',
  'plans',
  'progress',
  'powers',
  'charms',
  'ways',
  'errand',
];
globalThis.stats = { log: [] };
globalThis.hist = {}; // the reader's newest answers, from a file that needs a page
const code = files.map(f => fs.readFileSync(path.join(__dirname, '../js', f + '.js'), 'utf8')).join('\n');
const names =
  'POWERS, spokenPick, CHARMS, CHARM_ASK, newCharms, cleanCharms, charmChoice, WAYS, WAY_ASK, wilder, waysFor, lostIt, lostNews, GOT_IT, LOST, makeErrand, sentencesDue, oftenAsked, canRhyme, heartTries, wordLists, stuckAfter, wrongPlaces, inShort, greens, SAID, missingWord, SONGS, STYLES, VOICES, KEYS, SECTIONS, SONG_BARS, BAR, barOf, pitch, DISHES, TASTES, FEAST, isRipe, cleanKitchen, starsFor, FINALE, luckTest, luckRows, guessedKinds, placeLine, soundsOnly, heardStory, IN_SOUNDS, QUEST_NEWS, sayLine, picFor, GOAL_HOW, GROWS, HELPS, isBig, cleanHelp, helpersOf, lovedBy, SUBJECT_OF, LIT, shineOf, starsOn, findRoom, crowded, builtOn, pathsOf, plantBits, withBeds, strolling, KINDS, playRows, puzzleRows, rowLines, kindOf, cleanLog, climbRows, kindRows, fitOf, fastWrong, numbersText, stepName, TALKS, TURNS, talkOn, talkDue, talkQuestion, CLOUD_SAYS, CHEST, HAIL, HAIL_AGAIN, FIG_JOBS, CROC_SAYS, BOAT_HELLO, pirateDay, blendQuestion, sayAll, hailFor, bookQuestion, PIP_TELLS, VISITORS, VISITS, PARTS_EACH, visitQuestion, partsMet, newsOf, movedIn, linesOf, BOOK, FIRST_PAGE, PAGE_TITLES, WET_NOTES, FIRST_READ, nextPage, pageId, LETTERS, ENDING, SMALL_WISHES, SMALL_THINGS, lastPart, partOf, levelAt, allText, partMove, partName, ORDERS, islandName, PASSAGES, sumStory, hops, TALES, nextTale, turnPage, taleQuestion, cleanTale, taleBand, moodOf, twistOf, soundJob, picFor, meaning, RHYMES, STARTS, twins, ownQuestion, cleanWords, mixUp, alike, LEVELS, practice, readQuestion, SUBJECTS, bossSize, makeMap, flood, path, makeQuestion, nextLevel, stepsFor, tickles, tricks, tickled, LAYOUTS, ADVENTURES, adventure, rested, SORTS, makeQuest, makeJob, JOBS, WALL, parseCode, startOf, likeWord, legAt, legsOf, cleanSaved, wrongStep, HOME, SEATS, FAKES, UNTAUGHT, mysteryQuestion, piecesOf, codeOf, NAMES, HINTS, SECRETS, SYMBOLS, secretText, keySounds, secretBand, THANKS, soundsIn, NEAR, lockStage, secretRoom';
module.exports = new Function(`${code}\nreturn { ${names} };`)();
