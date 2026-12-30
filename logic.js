// Pure game logic: words, subjects, questions, levels, island maps. No DOM, so logic.test.js can run it in node.

const w = s => s.trim().split(/\s+/).map(p => { const [word, pic] = p.split(':'); return { word, pic }; });
const f = s => s.trim().split('\n').map(l => { const [text, opts] = l.split('|'); const o = opts.trim().split(' '); return { text: text.trim(), word: o[0], opts: o }; });

const pairs = s => s.trim().split(/[|\n]/).map(p => { const [word, def] = p.trim().split('='); return { word, def }; });

const silly = s => s.split('|').map(t => ({ text: t.slice(1), word: t[0] === '+' ? 'true' : 'silly' }));

// Each level adds one spelling pattern. In sentences, the first option is the right one.
const LEVELS = [
  { name: 'Short words', words: w('cat:🐱 dog:🐶 pig:🐷 bus:🚌 sun:☀️ hat:🎩 bed:🛏️ bug:🐛 fox:🦊 hen:🐔 cup:🥤 ant:🐜 box:📦 bat:🦇 pen:🖊️ leg:🦵 web:🕸️ van:🚐 gem:💎 nut:🥜 egg:🥚 jet:🛩️ rat:🐀 can:🥫 net:🥅'),
    fill: f(`The dog can ___. | run rug red
             The pig is in the ___. | mud mad map
             I sat on the ___. | bed bad big
             The sun is ___. | hot hat hop
             A bug is on the ___. | rug rag run
             The fox hid in a ___. | box bus bat
             I had a nap in ___. | bed bad bid
             The cat ran at the ___. | rat rot rut
             Dad has a big red ___. | van vet web
             The hen sat on an ___. | egg add ant`),
    silly: silly('+A cat can run.|-A dog has ten legs.|+The sun is hot.|-A hen is a red bus.|+A pig can get in the mud.|-You can sip a rug.|+A van can go.|-A fox can fit in a cup.|+You can get wet in the tub.|-A bug is as big as a bus.') },
  { name: 'sh, ch, th, ck', words: w('ship:🚢 fish:🐟 duck:🦆 sock:🧦 shell:🐚 chick:🐥 bath:🛁 lock:🔒 ring:💍 cash:💵 dish:🍽️ kiss:💋 sick:🤒 thumb:👍 bell:🔔 shop:🏪 luck:🍀 song:🎵 hug:🤗 back:🔙'),
    fill: f(`The duck is on a ___. | ship chip shin
             I can ___ the ball. | kick thick king
             The fish is in the ___. | shop shot chop
             The chick sat on a ___. | rock rush ring
             Shut the ___. | shed then chat
             I wish I had a big ___. | dish wish rich
             The shell is in the ___. | sack such shock
             He has a rash on his ___. | chin thin ship
             I ___ I am sick. | think thick thing
             The king had a gold ___. | ring rang rung`),
    silly: silly('+A fish can swim.|-A sock can sing a song.|+A duck can quack.|-You can lock a door with a fish.|+You can sit in a bath.|-A ship is as thin as a pin.|+A chick is a baby hen.|-A rock is soft.|+A bell can ring.|-You wash a dish with mud.') },
  { name: 'Blends', words: w('frog:🐸 crab:🦀 drum:🥁 flag:🚩 truck:🚚 tent:⛺ dress:👗 clock:⏰ sled:🛷 swim:🏊 brick:🧱 skunk:🦨 hand:✋ milk:🥛 gift:🎁 plug:🔌 mask:😷 golf:⛳ squid:🦑 swan:🦢 sloth:🦥 clap:👏'),
    fill: f(`The frog can ___ up. | jump just junk
             I ___ in the tent. | slept slip stamp
             The crab is in the ___. | sand send stand
             We ___ on the grass. | stand stamp stink
             The truck is ___. | stuck stick snack
             The skunk has a strong ___. | smell small spell
             We went on a ___ to the pond. | trip trap drip
             Hold my ___! | hand hard hint
             The clock went tick ___. | tock tick tack
             She ___ the gift in a box. | left lift loft`),
    silly: silly('+A frog can jump.|-A crab can drive a truck.|+Milk is a drink.|-You sleep in a drum.|+A swan can swim.|-A brick is soft to hug.|+You can camp in a tent.|-A sled is best on hot sand.|+Plants must get sun.|-A clock can help you sniff.') },
  { name: 'Magic e', words: w('cake:🎂 bike:🚲 snake:🐍 bone:🦴 rose:🌹 whale:🐋 plane:✈️ grapes:🍇 globe:🌍 smile:😄 game:🎮 phone:📱 five:5️⃣ nine:9️⃣ fire:🔥 dice:🎲 nose:👃 vase:🏺'),
    fill: f(`I ___ my bike to the lake. | rode ride rod
             The snake can ___ in the hole. | hide hid hose
             We ___ a cake at home. | made mad mode
             The kite is up in the ___ sky. | wide wade wine
             I ___ you can come! | hope hop hole
             The whale ___ in the waves. | dives dive dove
             Please ___ the gate. | close clothes chose
             We ran a race and I came in ___. | fifth five fine
             She ___ her name on the page. | wrote rope wove
             The stone was the same ___ as a plate. | size side slide`),
    silly: silly('+You can ride a bike.|-A snake has five noses.|+A cake can have plates next to it.|-A bone is made of lace.|+Fire is hot.|-A whale can hide in a vase.|+You smell with your nose.|-Mice drive planes.|+A rose is a plant.|-You bake a cake in a lake.') },
  { name: 'Vowel teams', words: w('rain:🌧️ moon:🌙 boat:⛵ tree:🌳 goat:🐐 sheep:🐑 bee:🐝 leaf:🍃 snail:🐌 train:🚂 spoon:🥄 queen:👸 cheese:🧀 bread:🍞 cloud:☁️ mouse:🐭 house:🏠 key:🔑 road:🛣️ soap:🧼 pie:🥧 tooth:🦷 crown:👑 cow:🐮'),
    fill: f(`The goat will ___ the leaf. | eat oat east
             We ___ for the train. | wait wheat want
             I can see the moon ___ night. | each reach coach
             The queen put on a green ___. | coat cheat coach
             The boat can ___ on the sea. | float flat fleet
             The snail left a ___ on the road. | trail trial tail
             Clean your ___ with soap. | feet feed feel
             The owl can ___ at night. | hoot hot hook
             We ___ a loud noise. | heard hoard head
             The cow is eating ___. | hay how hoe`),
    silly: silly('+A bee can fly.|-A sheep reads books at sea.|+The moon is in the sky at night.|-A train eats green cheese.|+You brush your teeth.|-A snail is the fastest beast.|+Rain falls from clouds.|-A mouse is as heavy as a house.|+A queen may have a crown.|-You eat soup with a key.') },
  { name: 'Bossy r and two beats', words: w('star:⭐ shark:🦈 bird:🐦 corn:🌽 horse:🐴 car:🚗 rabbit:🐰 robot:🤖 pizza:🍕 tiger:🐯 spider:🕷️ rocket:🚀 pencil:✏️ carrot:🥕 dragon:🐉 monkey:🐵 turtle:🐢 lemon:🍋 panda:🐼 camel:🐫 guitar:🎸 hammer:🔨 zebra:🦓 parrot:🦜 lobster:🦞 cactus:🌵'),
    fill: f(`The rabbit ran across the ___. | garden garlic carton
             The spider is ___ the bed. | under ever other
             The shark swam in the ___ water. | dark dirt dart
             The dragon ate my ___! | dinner diner finger
             It is ___ to pet a horse. | better butter batter
             The parrot sat on my ___. | shoulder solder colder
             I put a ___ on my letter. | sticker stick sicker
             The zebra ran ___ than the camel. | faster fester feaster
             Turn the ___ to open the jar. | cover clover corner
             The robot is in the ___. | corner corn coroner`),
    silly: silly('+A tiger has fur.|-A turtle can win a car race.|+A lemon is sour.|-A pencil is a kind of lizard.|+You can climb a ladder.|-A carrot barks at spiders.|+A cactus has sharp parts.|-A hammer is good for brushing hair.|+A rocket can go into space.|-A rabbit has seven ears.') },
  { name: 'Long words', words: w('octopus:🐙 dinosaur:🦕 elephant:🐘 umbrella:☂️ banana:🍌 volcano:🌋 butterfly:🦋 crocodile:🐊 strawberry:🍓 pineapple:🍍 unicorn:🦄 kangaroo:🦘 telescope:🔭 avocado:🥑 helicopter:🚁 broccoli:🥦 microscope:🔬 astronaut:👩‍🚀 flamingo:🦩 hamburger:🍔 saxophone:🎷 ambulance:🚑 motorcycle:🏍️ calendar:📅 sunflower:🌻 watermelon:🍉 basketball:🏀'),
    fill: f(`The dinosaur was absolutely ___! | enormous generous nervous
             The astronaut began an ___ into space. | adventure advantage advertise
             We ___ a secret cave behind the waterfall. | discovered delivered disappeared
             The volcano might ___ tomorrow. | erupt interrupt erase
             The octopus can ___ its color. | change chance charge
             We saw a ___ jump out of the sea. | dolphin dolmen define
             The parade was the best ___ of the summer. | celebration calculation concentration
             The museum has a ___ of old coins. | collection correction connection
             My brother is ___ of thunder. | terrified terrific territory
             The scientist made an ___ discovery. | important impatient imported`),
    silly: silly('+An elephant has a trunk.|-A banana can play the saxophone.|+An umbrella keeps you dry.|-Crocodiles are famous for knitting.|+An ambulance helps people in an emergency.|-A strawberry is larger than a volcano.|+A butterfly was once a caterpillar.|-A helicopter is powered by broccoli.|+An astronaut may travel to a space station.|-Dinosaurs invented the telephone.') },
  { name: 'Grown-up tricky', fillRate: 0.7, // pairs that sound alike, such as lose and loose, are only in sentences, where the meaning decides
    words: w('though through thorough thought tough quiet quite angel angle conscience conscious personal personnel moral morale choir chair casual causal diary dairy trial trail'),
    fill: f(`Take a deep ___ before you dive. | breath breathe breadth
             The new teaching ___ start on Monday. | personnel personal personals
             The win lifted the whole team's ___. | morale moral mural
             He was ___ after the fall, but dizzy. | conscious conscience cautious
             She gave the kitchen a ___ clean. | thorough through though
             We hiked up a rocky ___. | trail trial trill
             The link was ___, not just luck. | causal casual casually
             I hope we don't ___ the game. | lose loose loss
             My tooth is ___ and wiggles. | loose lose loss
             We had cake for ___. | dessert desert deserted
             Camels can cross the ___. | desert dessert deserts
             It is hard to ___ in thick smoke. | breathe breath breadth
             They will ___ a puppy from the shelter. | adopt adapt adept
             Animals ___ to life in the cold. | adapt adopt adept
             A phone is a handy ___. | device devise devices
             We must ___ a clever plan. | devise device devises
             Please ___ my thanks for the gift. | accept except expect
             Everyone came ___ Tom. | except accept expect
             The medicine had a strange ___ on him. | effect affect defect
             Lack of sleep can ___ your mood. | affect effect infect
             I would rather walk ___ drive. | than then that`) },
  // Levels 9 to 11 are for grown-ups. Nobody is moved up into them.
  { name: 'Word wizard', mode: 'def', words: pairs(`ephemeral=lasting a very short time|ubiquitous=found everywhere|gregarious=fond of company|laconic=using very few words
    candid=honest and direct|frugal=careful with money|obsolete=out of date|benevolent=kind and generous|arduous=very hard work|lucid=clear and easy to follow
    tenacious=not giving up|ambiguous=having more than one meaning|meticulous=very careful about details|nostalgia=longing for the past
    placid=calm and peaceful|verbose=using too many words|novice=a beginner|pragmatic=practical|zealous=full of passion|cacophony=a harsh mix of sounds`) },
  { name: 'Spelling boss', mode: 'type', words: w('rhythm necessary separate definitely embarrass mischievous privilege occurrence bureaucracy conscience maintenance pronunciation millennium harass vacuum queue lieutenant restaurant guarantee parallel') },
  { name: 'Impossible', mode: 'flash', words: w('chrysanthemum onomatopoeia idiosyncrasy paraphernalia entrepreneur connoisseur surveillance hemorrhage kaleidoscope reconnaissance Mediterranean fluorescent acquiesce phlegm ptarmigan camaraderie rendezvous sacrilegious') },
];

// Join in the extra reading from words.js.
const EXTRA = typeof MORE === 'undefined' ? require('./words.js').MORE : MORE;
EXTRA.forEach((m, i) => {
  const L = LEVELS[i];
  L.more = m.more.split(' ').map(word => ({ word })).filter(x => !L.words.some(y => y.word === x.word));
  L.fake = m.fake ? m.fake.split(' ') : [];
  L.riddles = f(m.riddles); L.fill.push(...f(m.fill)); L.silly.push(...silly(m.silly));
  L.stories = m.stories.trim().split('\n').map(line => {
    const [text, ...qs] = line.split('#').map(x => x.trim());
    return { text, qs: qs.map(q => { const [ask, o] = q.split(' = '); return { ask, opts: o.split('|') }; }) };
  });
});
// The part of a word that rhymes: from its first vowel on. Odd ones out are left alone.
const rime = word => word.slice(word.search(/[aeiou]/));
const canRhyme = word => !/qu|^swan$|^egg$/.test(word);

// ---------- other subjects ----------
const facts = s => s.trim().split('\n').map(l => { const [text, o] = l.split('='); const opts = o.split('|').map(x => x.trim()); return { text: text.trim(), word: opts[0], opts }; });
const SCIENCE = [
  { name: 'Nature', facts: facts(`Which one can fly? = owl|pig|fish
    What do bees make? = honey|milk|bread
    What is a baby dog called? = puppy|kitten|chick
    What do plants need to grow? = sunlight|candy|socks
    What does ice melt into? = water|sand|air
    How many legs does a spider have? = 8|6|4
    Which one lives in the sea? = shark|lion|goat
    What do we breathe? = air|sand|juice
    Which one has feathers? = duck|dog|frog
    What color is grass? = green|pink|purple
    Where does a bird keep its eggs? = nest|sock|cup
    Which one is hot? = fire|ice|snow
    Which one is a fruit? = apple|carrot|bread
    What do you use to see? = eyes|ears|toes`) },
  { name: 'Earth and space', facts: facts(`How many legs does an insect have? = 6|8|4
    What pulls things down to the ground? = gravity|wind|light
    Which planet do we live on? = Earth|Mars|Venus
    What is the closest star to us? = the Sun|the Moon|Mars
    What can a caterpillar turn into? = butterfly|spider|bird
    Which one is a mammal? = whale|shark|frog
    Which part of a tree is under the ground? = roots|leaves|bark
    What does boiling water turn into? = steam|ice|sand
    How many planets go around our Sun? = 8|5|12
    Which animal carries its baby in a pouch? = kangaroo|horse|tiger
    What do we call frozen water? = ice|steam|fog
    What lights up the Moon? = the Sun|fire|the sea
    Which one will a magnet pull? = iron nail|wood stick|plastic cup
    What is a baby frog called? = tadpole|kitten|cub`) },
  { name: 'Young scientist', facts: facts(`What is the biggest planet near our Sun? = Jupiter|Saturn|Earth
    Which one is called the red planet? = Mars|Venus|Neptune
    Which gas do plants take in to make food? = carbon dioxide|helium|hydrogen
    Which part of the body pumps blood? = heart|lungs|stomach
    What is H2O? = water|salt|air
    What slows down things that slide? = friction|gravity|sound
    What are animals that eat only plants? = herbivores|carnivores|omnivores
    How long does Earth take to go around the Sun? = one year|one day|one month
    What gives you your shape and holds you up? = skeleton|skin|blood
    Which planet is closest to the Sun? = Mercury|Venus|Earth
    What do we call an animal with no backbone? = invertebrate|mammal|reptile
    What is melted rock on the ground called? = lava|granite|fossil
    What do your lungs take in? = air|food|blood cells only
    What are clouds made of? = tiny drops of water|cotton|smoke`) },
  { name: 'Professor', facts: facts(`What is the symbol for gold? = Au|Ag|Gd
    Which part of a cell makes most of its energy? = mitochondria|nucleus|ribosome
    What is the most common gas in our air? = nitrogen|oxygen|carbon dioxide
    What is the hardest natural mineral? = diamond|quartz|topaz
    How many chromosomes are in most human cells? = 46|23|48
    About how fast is light, in km per second? = 300,000|30,000|3,000
    Which element has atomic number 1? = hydrogen|helium|oxygen
    Which particle has no charge? = neutron|proton|electron
    What does DNA stand for? = deoxyribonucleic acid|dinitrogen acid|dynamic nuclear acid
    What is the chemical symbol for sodium? = Na|So|S
    Which organ makes insulin? = pancreas|liver|kidney
    What is the unit of electrical resistance? = ohm|volt|watt
    Which planet spins on its side? = Uranus|Mars|Mercury
    What is the bending of light called? = refraction|reflection|radiation`) },
];
const WORLD = [
  { name: 'My world', facts: facts(`What is the big blue part of a globe? = ocean|land|snow
    What helps you find your way? = map|spoon|hat
    Which one is the biggest? = country|town|house
    Where does the sun come up? = east|west|north
    How many days are in a week? = 7|5|10
    How many months are in a year? = 12|10|7
    Which one is a season? = winter|Monday|night
    Where is there lots of sand? = desert|forest|library
    What is very tall and made of rock? = mountain|lake|road
    What do we call a place with lots of trees? = forest|desert|beach
    Which one can cross the ocean? = ship|bike|bus
    Which season is the coldest? = winter|summer|spring
    What is land with water all around it? = island|hill|street
    What do we call a very big town? = city|farm|room`) },
  { name: 'Explorer', facts: facts(`How many continents are there? = 7|5|9
    Which country looks like a boot on a map? = Italy|Spain|Japan
    Where are the pyramids of Giza? = Egypt|Peru|China
    Where do wild kangaroos live? = Australia|Canada|France
    What is the capital of France? = Paris|London|Rome
    What is the biggest ocean? = Pacific|Atlantic|Indian
    Which country is just north of the main part of the USA? = Canada|Mexico|Brazil
    Where is the Great Wall? = China|India|Greece
    Which place is at the bottom of the globe? = Antarctica|Africa|Europe
    What is the capital of the USA? = Washington, D.C.|New York|Chicago
    Which country is just south of the USA? = Mexico|Canada|Peru
    What line goes around the middle of Earth? = equator|border|coast
    Where is the Eiffel Tower? = France|Germany|Kenya
    Which continent has lions and elephants in the wild? = Africa|Europe|Antarctica`) },
  { name: 'Globe trotter', facts: facts(`What is the capital of Japan? = Tokyo|Kyoto|Seoul
    What is the biggest country by land? = Russia|Canada|China
    What is the highest mountain above sea level? = Everest|K2|Kilimanjaro
    Which continent is most of Egypt in? = Africa|Asia|Europe
    Which river runs through the Grand Canyon? = Colorado|Mississippi|Amazon
    What is the biggest hot desert? = Sahara|Gobi|Mojave
    What do most people speak in Brazil? = Portuguese|Spanish|French
    Where is Machu Picchu? = Peru|Mexico|Chile
    What is the capital of Spain? = Madrid|Barcelona|Lisbon
    Which country is Mount Fuji in? = Japan|China|Nepal
    Which ocean is between Africa and Australia? = Indian|Atlantic|Arctic
    What is the capital of Egypt? = Cairo|Luxor|Tunis
    Which country is the Taj Mahal in? = India|Iran|Turkey
    What is the smallest continent? = Australia|Europe|Antarctica`) },
  { name: 'Map master', facts: facts(`What is the capital of Australia? = Canberra|Sydney|Melbourne
    What is the capital of Canada? = Ottawa|Toronto|Montreal
    What is the capital of Turkey? = Ankara|Istanbul|Izmir
    What is the smallest country? = Vatican City|Monaco|San Marino
    What is the deepest lake? = Baikal|Superior|Tanganyika
    Which strait is between Spain and Morocco? = Gibraltar|Hormuz|Bering
    What is the capital of New Zealand? = Wellington|Auckland|Christchurch
    What is the capital of Mongolia? = Ulaanbaatar|Astana|Tashkent
    What is the capital of Brazil? = Brasília|Rio de Janeiro|São Paulo
    What is the capital of Switzerland? = Bern|Zurich|Geneva
    Which country has the city of Timbuktu? = Mali|Chad|Niger
    What is the capital of Vietnam? = Hanoi|Ho Chi Minh City|Bangkok
    Which sea has no coast? = Sargasso|Baltic|Coral
    What is the capital of Morocco? = Rabat|Casablanca|Marrakesh`) },
];
const roll = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const MATH = [ // each returns [question, answer]
  { name: 'Add to 10', make() { const a = roll(1, 6), b = roll(1, 10 - a); return [`${a} + ${b}`, a + b]; } },
  { name: 'Take away to 10', make() { const a = roll(3, 10), b = roll(1, a - 1); return [`${a} − ${b}`, a - b]; } },
  { name: 'Up to 20', make() { const a = roll(5, 12), b = roll(3, 8); return roll(0, 1) ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a]; } },
  { name: 'Up to 100', make() { const a = roll(12, 60), b = roll(11, 39); return roll(0, 1) ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a]; } },
  { name: 'Times 2, 5, 10', make() { const a = [2, 5, 10][roll(0, 2)], b = roll(2, 10); return [`${b} × ${a}`, a * b]; } },
  { name: 'Times tables', make() { const a = roll(3, 9), b = roll(3, 9); return [`${a} × ${b}`, a * b]; } },
  { name: 'Sharing', make() { const a = roll(2, 9), b = roll(2, 10); return [`${a * b} ÷ ${a}`, b]; } },
  { name: 'Find the number', make() { const a = roll(3, 12), b = roll(3, 12); return [`___ × ${a} = ${a * b}`, b]; } },
  { name: 'Brain bender', make() { const a = roll(3, 12), b = roll(3, 9), c = roll(2, 9); return [[`${c} + ${a} × ${b}`, c + a * b], [`${a}² − ${c}`, a * a - c], [`${b * 5}% of ${c * 20}`, b * c]][roll(0, 2)]; } },
  { name: 'Human calculator', make() { const a = roll(12, 39), b = roll(12, 29); return [`${a} × ${b}`, a * b]; } },
];
// auto: the highest level a player is moved up to without asking.
const SUBJECTS = {
  read: { name: 'Reading', icon: '📖', levels: LEVELS, auto: 7 },
  math: { name: 'Math', icon: '🔢', levels: MATH, auto: 8 },
  science: { name: 'Science', icon: '🔬', levels: SCIENCE, auto: 3 },
  world: { name: 'World', icon: '🌍', levels: WORLD, auto: 3 },
};

const W = 15, H = 10;

function rng(seed) { // mulberry32: every browser builds the same island from the same seed
  return () => {
    seed = (seed + 0x6D2B79F5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const shuffle = (a, rnd = Math.random) => {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
};

// Cells are numbers: y * W + x. Returns Map(cell -> previous cell) in nearest-first order.
function flood(blocked, from) {
  const prev = new Map([[from, null]]);
  for (const c of prev.keys()) {
    const x = c % W;
    for (const n of [x > 0 && c - 1, x < W - 1 && c + 1, c >= W && c - W, c < W * (H - 1) && c + W])
      if (n !== false && !blocked.has(n) && !prev.has(n)) prev.set(n, c);
  }
  return prev;
}
function path(blocked, from, to) {
  const prev = flood(blocked, from), out = [];
  if (!prev.has(to)) return out;
  for (let c = to; c !== from; c = prev.get(c)) out.unshift(c);
  return out;
}

// Map kinds: 0 to 2 are the theme's trees and rocks, WATER and WALL can't be chopped.
const WATER = 3, WALL = 4;
const xy = c => [c % W, Math.floor(c / W)];
const apart = (a, b) => Math.abs(a % W - b % W) + Math.abs(Math.floor(a / W) - Math.floor(b / W));
const LAYOUTS = {
  meadow: { start: 5 * W + 7, min: 95, at: (x, y, rnd) => rnd() < 0.2 },
  lake: { start: 5 * W, min: 80, at: (x, y, rnd, s) => ((x - 7) / 4.6) ** 2 + ((y - 4.5) / 2.7) ** 2 < 0.9 + Math.sin(x * 2 + s) * 0.2 ? WATER + 1 : rnd() < 0.13 },
  river: { start: 5 * W + 1, min: 90, at: (x, y, rnd, s) => Math.abs(x - 7 - Math.round(Math.sin(y * 0.8 + s) * 1.4)) < 1 ? (y === 1 + s % 3 || y === 6 + s % 3 ? 0 : WATER + 1) : rnd() < 0.15 },
  maze: { start: 4 * W + 6, min: 65, at: (x, y, rnd) => x % 2 && y % 2 },
  castle: { start: 5 * W + 1, min: 95, at: (x, y, rnd, s) => x === 4 || x === 10 ? (y === (x === 4 ? 2 + s % 6 : 2 + (s >> 3) % 6) ? 0 : WALL + 1) : rnd() < 0.08 },
};
// 'at' answers false/0 for open ground, true for a random tree or rock, or a kind + 1.
function makeMap(seed, gems, style = 'meadow') {
  const rnd = rng(seed), L = LAYOUTS[style] || LAYOUTS.meadow, s = seed % 1000;
  for (;;) {
    const blocked = new Map(), doors = [], bridges = [];
    for (let c = 0; c < W * H; c++) {
      const [x, y] = xy(c), k = L.at(x, y, rnd, s), kind = Math.floor(rnd() * 3);
      if (k) blocked.set(c, k === true || k === 1 ? kind : k - 1);
      if (style === 'maze' && x % 2 && y % 2 && rnd() < 0.8) { // each hedge post grows one arm
        const arm = [c - 1, x < W - 1 ? c + 1 : c, c - W, y < H - 1 ? c + W : c][Math.floor(rnd() * 4)];
        blocked.set(arm, kind);
      }
    }
    if (style === 'castle') for (const x of [4, 10]) for (let y = 0; y < H; y++) if (!blocked.has(y * W + x)) doors.push(y * W + x);
    if (style === 'river') for (let c = 0; c < W * H; c++) if (blocked.get(c - 1) !== WATER && !blocked.has(c) && blocked.get(c - W) === WATER && blocked.get(c + W) === WATER) bridges.push(c);
    const start = L.start;
    blocked.delete(start);
    const reach = [...flood(blocked, start).keys()];
    if (reach.length < L.min) continue;
    const portal = reach[reach.length - 1];
    if (style === 'castle' && portal % W < 11) continue;
    // Nothing hides behind the big monster that sits on the portal.
    const [px, py] = xy(portal), hidden = c => { const [x, y] = xy(c); return Math.abs(x - px) <= 2 && py - y <= 3 && y - py <= 1; };
    const spots = shuffle(reach.slice(4, -1).filter(c => !hidden(c) && !doors.includes(c)), rnd);
    const count = Math.min(Math.max(gems, 0), 15), items = spots.slice(0, count).map(cell => ({ cell, kind: 'gem' }));
    items.push({ cell: spots[spots.length - 1], kind: 'chest' });
    return { blocked, start, portal, items, doors, bridges, free: spots.slice(count, -1) };
  }
}

// ---------- quests: puzzles that are solved by reading ----------
// A quest is a list of stages. In a castle, solving a stage opens the next door.
const sorts = s => s.trim().split('\n').map(l => { const [ask, good, bad] = l.split('|').map(x => x.trim()); return { ask, good: good.split(' '), bad: bad.split(' ') }; });
const SORTS = [
  sorts(`Find words that rhyme with cat | hat bat rat mat | hot bed sun pig
    Find words that rhyme with bug | rug hug mug jug | bag big leg rat
    Find the animals | pig hen fox dog | cup bed hat jet`),
  sorts(`Find words that start with sh | ship shell shop shed | chip shy? thin sock
    Find words that end with ck | duck sock kick back | dish bath much ring
    Find words that rhyme with ring | king sing wing thing | song rich pink rash`.replace('shy?', 'chat')),
  sorts(`Find words that start with st | stop step stamp stick | slip spot snack trip
    Find words that end with nd | hand pond sand wind | tent milk jump nest
    Find the animals | frog crab skunk swan | drum flag tent plug`),
  sorts(`Find words that rhyme with cake | lake snake bake shake | bike rock cape luck
    Find words with a long i sound | bike time slide five | bit rose lid fish
    Find words that rhyme with bone | cone stone phone zone | bun nose ton bus`),
  sorts(`Find words that rhyme with rain | train plane chain brain | run ran rail moon
    Find words that rhyme with bee | tree key sea three | bed boat they pie
    Find words that rhyme with boat | goat coat note float | boot out bat road`),
  sorts(`Find words with the ar sound in car | star farm shark garden | bird corn water fork
    Find the animals | tiger zebra monkey turtle | pencil rocket hammer guitar
    Find words that rhyme with sir | her fur stir blur | star for hair fire`),
  sorts(`Find words with three beats | banana dinosaur umbrella volcano | rabbit elephant's? helicopter rocket
    Find the foods | pineapple broccoli hamburger spaghetti | saxophone telescope ambulance calendar
    Find words that mean very big | enormous gigantic massive colossal | miniature invisible delicate narrow`.replace("elephant's?", 'pencil')),
];
const NUM = 'zero one two three four five six seven eight nine ten'.split(' ');
const PLACE = ['first', 'second', 'last'];
const RIDDLE = { 1: 'how many noses you have', 2: 'how many wings a bird has', 3: 'how many sides a triangle has', 4: 'how many legs a horse has', 5: 'how many fingers are on one hand', 6: 'how many legs an insect has', 7: 'how many days are in a week', 8: 'how many legs a spider has', 9: 'one less than ten' };
const SUSPECT = { // words for the parts of a character, matching PARTS in art.js
  kind: ['kid', 'cat', 'bunny', 'frog', 'bear', 'dino', 'robot'],
  top: ['red', 'orange', 'yellow', 'green', 'blue', 'purple', 'pink', 'black'],
  hat: ['no hat', 'cap', 'bow', 'party hat', 'crown'],
};
const LOOT = [['cake', '🎂'], ['gem', '💎'], ['drum', '🥁'], ['map', '🗺️'], ['bell', '🔔'], ['ring', '💍']];
const NAMES = ['Max', 'Kim', 'Peg', 'Ben', 'Dot', 'Gus', 'Jen', 'Zed'];

function spread(cells, n, gap) { // n cells that are not too close together
  for (; ; gap--) {
    const out = [];
    for (const c of shuffle(cells)) if (out.length < n && out.every(o => apart(o, c) >= gap)) out.push(c);
    if (out.length === n || gap < 1) return out;
  }
}
const STAGES = {
  jobs(cells, level, n) { return { type: 'jobs', cells: spread(cells, n, 3) }; }, // one spot for each player
  spell(cells, level) {
    const { word, pic } = shuffle(LEVELS[Math.min(level, 7) - 1].words.filter(x => x.pic && x.word.length >= 3 && x.word.length <= 8))[0];
    const extra = shuffle([...'aeioustmprln'].filter(c => !word.includes(c))).slice(0, 2);
    const letters = shuffle([...word, ...extra]);
    return { type: 'spell', word, pic, letters, cells: spread(cells, letters.length, 2) };
  },
  sort(cells, level) {
    const { ask, good, bad } = shuffle(SORTS[Math.min(level, 7) - 1])[0], words = shuffle([...good, ...bad]);
    return { type: 'sort', ask, words, good: good.map(g => words.indexOf(g)), cells: spread(cells, 8, 3) };
  },
  code(cells, level) {
    const digits = [0, 0, 0].map(() => roll(1, 9));
    const say = d => level <= 2 ? NUM[d] : level <= 4 ? `one ${d > 4 ? 'less' : 'more'} than ${NUM[d > 4 ? d + 1 : d - 1]}` : RIDDLE[d];
    return { type: 'code', code: Number(digits.join('')), texts: digits.map((d, i) => `The ${PLACE[i]} number is ${say(d)}.`), cells: spread(cells, 4, 3) };
  },
  mystery(cells, level) {
    for (;;) {
      const kinds = shuffle([...SUSPECT.kind.keys()]), names = shuffle(NAMES);
      const suspects = [0, 1, 2, 3, 4].map(i => ({ name: names[i], look: { kind: kinds[i % 4], skin: roll(1, 9), hair: roll(0, 5), hairColor: roll(0, 7), top: roll(0, 2) * 3 + 1 - (roll(0, 1)), hat: [0, 0, 1, 2, 4][roll(0, 4)] } }));
      const who = roll(0, 4), me = suspects[who].look, tricky = level >= 5;
      const facts = [
        [`The thief has a ${SUSPECT.top[me.top]} top.`, `Someone saw the thief in a ${SUSPECT.top[me.top]} shirt.`, l => l.top === me.top],
        me.hat ? ['The thief has a hat on.', 'The thief was wearing something on their head.', l => l.hat > 0] : ['The thief has no hat.', 'Nothing was on top of the thief\'s head.', l => l.hat === 0],
        ...shuffle(SUSPECT.kind.keys ? [...SUSPECT.kind.keys()].filter(k => k !== me.kind) : []).map(k => [`The thief is not a ${SUSPECT.kind[k]}.`, `We are sure the thief is not a ${SUSPECT.kind[k]}.`, l => l.kind !== k]),
      ];
      let left = suspects.map(x => x.look); const texts = [];
      for (const [easy, hard, fits] of shuffle(facts)) {
        const next = left.filter(fits);
        if (next.length < left.length) { left = next; texts.push(tricky ? hard : easy); }
        if (left.length === 1) break;
      }
      if (left.length !== 1 || texts.length !== 3) continue; // every clue must matter
      const [thing, pic] = shuffle(LOOT)[0];
      return { type: 'mystery', thing, pic, who, suspects, texts, cells: spread(cells, 8, 3) }; // 3 clues, then 5 suspects
    }
  },
};
// ---------- character jobs ----------
// Each kind of character solves its own kind of puzzle, at that player's own level. 'ease' counts requests for an easier one.
// mode 'choose': pick the answer from opts. mode 'order': tap the tiles in the order of answer.
const COLORS = [['red', '🔴'], ['blue', '🔵'], ['green', '🟢'], ['yellow', '🟡'], ['purple', '🟣'], ['orange', '🟠']];
const JOBS = {
  frog(L, lvl, few) { // hop along a sentence
    const lines = (L.silly || []).filter(x => x.word === 'true').map(x => x.text).concat(L.fill.map(x => x.text.replace('___', x.word)));
    const short = lines.sort((a, b) => a.split(' ').length - b.split(' ').length), text = shuffle(few ? short.slice(0, 3) : short)[0];
    return { mode: 'order', title: '🐸 Hop on the words to make a sentence!', answer: text.split(' '), joiner: ' ' };
  },
  cat(L, lvl, few) { // sniff out the odd one
    const { ask, good, bad } = shuffle(SORTS[Math.min(lvl, 7) - 1])[0], odd = shuffle(bad)[0];
    return { mode: 'choose', title: '🐱 Sniff out the word that does not belong!', text: ask.replace('Find the', 'Look for').replace('Find', 'Look for') + '. Which one is wrong?', answer: odd, opts: [odd, ...shuffle(good).slice(0, few ? 1 : 3)] };
  },
  bunny(L, lvl, few) { // dig up letters
    const words = LEVELS[Math.min(lvl, 7) - 1].words.filter(x => x.pic && x.word.length >= 3 && x.word.length <= 9).sort((a, b) => a.word.length - b.word.length);
    const { word, pic } = shuffle(few ? words.slice(0, 5) : words)[0];
    return { mode: 'order', title: '🐰 Dig up the letters in order!', text: pic, answer: [...word], joiner: '' };
  },
  bear(L, lvl, few) { // push the right rock
    const x = shuffle(L.fill)[0];
    return { mode: 'choose', title: '🐻 Push the rock with the right word!', text: x.text, answer: x.word, opts: few ? x.opts.slice(0, 2) : x.opts };
  },
  dino(L, lvl, few) { // smash the silly wall
    const S = LEVELS[Math.min(lvl, 7) - 1].silly, bad = shuffle(S.filter(x => x.word === 'silly'))[0].text;
    return { mode: 'choose', long: true, title: '🦕 Smash the silly one!', answer: bad, opts: [bad, ...shuffle(S.filter(x => x.word === 'true')).slice(0, few ? 1 : 2).map(x => x.text)] };
  },
  robot(L, lvl, few) { // follow the orders
    const c = shuffle(COLORS).slice(0, few ? 2 : lvl <= 2 ? 3 : 4), n = c.map(x => x[0]);
    const text = few || lvl <= 2 ? `Press ${n.join(', then ')}.`
      : lvl <= 4 ? `First press ${n[0]}. Next press ${n[1]}. After that, press ${n[2]}. Press ${n[3]} last.`
      : `Finish with ${n[3]}. Start with ${n[0]}. Press ${n[2]} just before the end. Press ${n[1]} right after ${n[0]}.`;
    return { mode: 'order', title: '🤖 Beep! Follow the orders!', text, answer: c.map(x => x[1]), joiner: ' ' };
  },
  kid(L, lvl, few) { // listen to the islanders
    const [a, b, c] = shuffle(NAMES), [x, y, z] = shuffle(['a hat', 'a map', 'a cup', 'a net', 'a bag', 'a drum']);
    if (few || lvl <= 2) { const two = few; return { mode: 'choose', title: '🧒 Read what they say!', text: `${a} has ${x}. ${b} has ${y}.${two ? '' : ` ${c} has ${z}.`} Who has ${y}?`, answer: b, opts: two ? [a, b] : [a, b, c] }; }
    if (lvl <= 4) return { mode: 'choose', title: '🧒 Read what they say!', text: `${a} gave ${x} to ${b}. Then ${b} gave it to ${c}. Who has it now?`, answer: c, opts: [a, b, c] };
    const top = roll(0, 1);
    return { mode: 'choose', title: '🧒 Read what they say!', text: `${b} is older than ${c}. ${a} is older than ${b}. Who is the ${top ? 'oldest' : 'youngest'}?`, answer: top ? a : c, opts: [a, b, c] };
  },
};
function makeJob(kind, level, ease = 0) {
  const lvl = Math.max(1, Math.min(level, 8) - 2 * ease); // two levels easier each time, then fewer pieces
  const job = JOBS[kind](LEVELS[lvl - 1], lvl, ease > 0 && Math.min(level, 8) - 2 * ease < 1);
  return { ...job, opts: job.opts && shuffle(job.opts), tiles: job.mode === 'order' ? shuffle(job.answer) : undefined };
}

const ADVENTURES = [ // one per island, then round again with a new mix of maps
  { layout: 'meadow', stages: [] }, { layout: 'lake', stages: ['spell'] }, { layout: 'meadow', stages: ['mystery'] },
  { layout: 'castle', stages: ['jobs', 'code'] }, { layout: 'river', stages: ['sort'] }, { layout: 'maze', stages: [] },
  { layout: 'river', stages: ['mystery'] }, { layout: 'castle', stages: ['sort', 'code'] }, { layout: 'lake', stages: ['jobs'] },
  { layout: 'maze', stages: ['spell'] }, { layout: 'castle', stages: ['spell', 'mystery'] },
];
const adventure = island => ADVENTURES[(island - 1) % ADVENTURES.length];
// Build each stage in the part of the map players can reach by then.
function makeQuest(names, map, level, players = 1) {
  const seen = new Set();
  return names.map((name, i) => {
    const open = flood(new Map([...map.blocked, ...map.doors.slice(i).map(d => [d, WALL])]), map.start);
    const cells = map.free.filter(c => open.has(c) && !seen.has(c));
    for (const c of open.keys()) seen.add(c);
    return STAGES[name](cells, level, players);
  });
}

const looksLike = (a, b) =>
  [...new Set(a)].filter(c => b.includes(c)).length + 2 * (a[0] === b[0]) + 2 * (a.slice(-1) === b.slice(-1)) - Math.abs(a.length - b.length);

// A question: { key, ask, prompt, style, answer, opts: [{ word, label }], say, after, free, hard, input, tiles, flash }
// free: hearing it costs nothing. hard: earns extra. input: type it. tiles: letters to put in order.
// want: the key of a word or sentence to ask again.
function readQuestion(level, last, want, boss) {
  const L = LEVELS[level - 1], fresh = a => shuffle(a.filter(i => (i.text || i.word) !== last?.key))[0];
  const find = a => want ? a?.find(i => (i.text || i.word) === want) : a && fresh(a), dice = want ? 0 : Math.random();
  const kind = want ? ['fill', 'silly', 'riddles'].find(k => find(L[k])) || 'word'
    : !L.stories ? (dice < (L.fillRate || 0) ? 'fill' : 'word')
    : dice < (boss ? 0.3 : 0.12) ? 'stories' : dice < 0.45 ? shuffle(['fill', 'silly', 'riddles'])[0] : 'word';
  if (kind === 'stories') { // each story has two questions, one after the other
    const st = fresh(L.stories);
    return st.qs.reduceRight((next, x, n) => ({ key: n ? st.text + n : st.text, ask: '📖 Read the story.', prompt: st.text, question: x.ask, style: 'story', answer: x.opts[0], opts: shuffle(x.opts.map(word => ({ word }))),
      say: `${st.text} ${x.ask}`, after: x.opts[0], hard: true, story: true, next }), undefined);
  }
  if (kind === 'fill') {
    const i = find(L.fill);
    return { key: i.text, ask: 'Tap the missing word.', prompt: i.text, style: 'sentence', answer: i.word, opts: i.opts.map(word => ({ word })),
      say: i.text.replace('___', ', something, '), after: i.text.replace('___', i.word) };
  }
  if (kind === 'riddles') {
    const i = find(L.riddles);
    return { key: i.text, ask: 'Read the riddle. What is it?', prompt: i.text, style: 'sentence', answer: i.word, opts: i.opts.map(word => ({ word })), say: i.text, after: i.word };
  }
  if (kind === 'silly') {
    const i = find(L.silly);
    return { key: i.text, ask: 'Read it. Is it true or silly?', prompt: i.text, style: 'sentence', answer: i.word, opts: [{ word: 'true', label: '👍 true' }, { word: 'silly', label: '🤪 silly' }], say: i.text, after: i.text };
  }
  const all = [...L.words, ...(L.more || [])], i = (want && find(all)) || fresh(Math.random() < 0.6 ? L.words : all), base = { key: i.word, answer: i.word, say: i.word, after: i.word };
  if (L.mode === 'type') return { ...base, ask: 'Listen. Type the word.', prompt: '👂', style: 'big', input: true, free: true, hard: true, talk: true };
  if (L.mode === 'flash') return { ...base, ask: 'Look fast! Then type it.', prompt: i.word, input: true, flash: true, hard: true };
  const near = shuffle((i.pic || L.mode ? L.words : all).filter(x => x !== i)).sort((a, b) => looksLike(b.word, i.word) - looksLike(a.word, i.word));
  const three = [i, ...shuffle(near.slice(0, 5)).slice(0, level >= 3 && level <= 7 ? 3 : 2)]; // four choices from level 3, so guessing pays less
  if (L.mode === 'def') return { ...base, ask: 'What does it mean?', prompt: i.word, style: 'long', free: true, opts: three.map(o => ({ word: o.word, label: o.def })) };
  const hear = { ...base, ask: 'Listen. Tap the word.', prompt: '👂', style: 'big', free: true, talk: true, opts: three.map(o => ({ word: o.word })) };
  const pals = level <= 4 && canRhyme(i.word) ? all.filter(x => x !== i && canRhyme(x.word) && rime(x.word) === rime(i.word)) : [];
  const games = [];
  if (pals.length) { const p = shuffle(pals)[0]; games.push({ ...base, ask: 'Which word rhymes?', prompt: i.word, answer: p.word, after: `${i.word}, ${p.word}`, opts: [p, ...shuffle(near.filter(x => rime(x.word) !== rime(i.word) && canRhyme(x.word)).slice(0, 8)).slice(0, 2)].map(o => ({ word: o.word })) }); }
  if (L.fake?.length) games.push({ ...base, ask: 'Tap the real word. The rest are made up!', prompt: '🕵️', style: 'big', opts: [i.word, ...shuffle(L.fake).slice(0, 2)].map(word => ({ word })) });
  const spell = { ...base, ask: i.pic ? 'Spell it! Tap the letters.' : 'Listen. Spell it! Tap the letters.', prompt: i.pic || '👂', style: 'big', free: true, hard: true, talk: true, tiles: shuffle([...i.word]) };
  const canSpell = i.word.length <= 6 ? [spell] : [];
  if (!i.pic) return shuffle([hear, ...canSpell, ...games])[0];
  if (games.length && Math.random() < 0.2) return shuffle(games)[0];
  const vowels = [...i.word].map((c, n) => 'aeiou'.includes(c) ? n : -1).filter(n => n >= 0), n = shuffle(vowels)[0];
  // Only about 1 in 7 of these speaks a word out loud that is also on a button.
  const see = { ...base, ask: 'Read it. Tap the picture.', prompt: i.word, style: 'pics', opts: three.map(o => ({ word: o.word, label: o.pic })) };
  const match = { ...base, ask: 'Tap the word that matches.', prompt: i.pic, style: 'big', opts: three.map(o => ({ word: o.word })) };
  return shuffle([
    hear, see, see, match, match,
    ...canSpell,
    ...(level <= 2 ? [{ ...base, answer: i.word[n], ask: 'Tap the missing letter.', prompt: `${i.pic} ${i.word.slice(0, n)}_${i.word.slice(n + 1)}`, free: true, talk: true,
      opts: [i.word[n], ...shuffle([...'aeiou'].filter(c => c !== i.word[n])).slice(0, 2)].map(word => ({ word })) }] : []),
  ])[0];
}
function mathQuestion(level, last) {
  let text, n;
  do [text, n] = MATH[level - 1].make(); while (text === last?.key);
  const wrong = shuffle([n + 1, n - 1, n + 2, n + 10, n - 10, n - 2].filter(x => x > 0)).slice(0, 2);
  const say = text.replace('___', 'what').replace('−', 'minus').replace('×', 'times').replace('÷', 'divided by').replace('²', ' squared').replace('%', ' percent');
  return { key: text, ask: 'Work it out.', prompt: text.includes('=') ? text : `${text} = ?`, answer: String(n), opts: [n, ...wrong].map(x => ({ word: String(x) })), say, after: String(n), free: true };
}
function factQuestion(levels, level, last) {
  const i = shuffle(levels[level - 1].facts.filter(x => x.text !== last?.key))[0];
  return { key: i.text, ask: 'Tap the answer.', prompt: i.text, style: 'sentence', answer: i.word, opts: i.opts.map(word => ({ word })), say: i.text, after: i.word, free: true };
}
// due: words this reader missed on another day, as { key, level }. boss: a monster is awake, so stories come up more.
function makeQuestion(subject, level, last, review = [], due = [], boss = false) {
  if (last?.next && last.subject === subject && last.level === level) return { ...last.next, subject, level };
  const again = subject === 'read' && Math.random() < 0.4 ? shuffle(due.filter(d => d.key !== last?.key))[0] : null;
  if (again) { const q = readQuestion(again.level, last, again.key); return { ...q, subject, level: again.level, comeback: true, opts: q.opts && shuffle(q.opts) }; }
  const old = review.filter(q => q.subject === subject && q.key !== last?.key);
  const q = old.length && Math.random() < 0.35 ? shuffle(old)[0]
    : subject === 'read' ? readQuestion(level, last, null, boss) : subject === 'math' ? mathQuestion(level, last) : factQuestion(SUBJECTS[subject].levels, level, last);
  return { level, ...q, subject, opts: q.opts && shuffle(q.opts) };
}

const passed = hist => hist.length >= 10 && hist.slice(-10).filter(Boolean).length >= 8;
// The hardest levels are locked, even for grown-ups. Passing the highest open level opens the next one.
const firstOpen = subject => Math.min(SUBJECTS[subject].auto + 1, SUBJECTS[subject].levels.length);
const opens = (subject, level, open, hist) => level === open && open >= firstOpen(subject) && open < SUBJECTS[subject].levels.length && passed(hist);
// hist: true = right first time with no help.
function nextLevel(level, hist, auto = 7) {
  const good = a => a.filter(Boolean).length;
  if (passed(hist) && level < auto) return level + 1;
  if (hist.length >= 6 && good(hist.slice(-6)) <= 2 && level > 1) return level - 1;
  return level;
}

// Missed words come back on later days, with longer gaps each time they go well. After the last gap they are learned.
const GAPS = [1, 3, 7, 16];
function practice(tricky, q, misses, clean, today) { // returns [new list, learned?]
  const old = tricky[q.key], next = { ...tricky };
  if (misses) next[q.key] = { level: q.level, box: 0, due: today + GAPS[0] };
  else if (old && clean && old.due <= today) {
    if (old.box + 1 >= GAPS.length) { delete next[q.key]; return [next, true]; }
    next[q.key] = { ...old, box: old.box + 1, due: today + GAPS[old.box + 1] };
  }
  const keys = Object.keys(next);
  if (keys.length > 60) delete next[keys[0]]; // enough to work on
  return [next, false];
}

// Steps earned by one answer. A retry still moves you: nobody gets stuck.
const stepsFor = (clean, streak, misses = 0) => !clean ? [3, 2, 1][Math.min(misses, 2)] : streak >= 3 ? 8 : 5;
// The island monster needs this many tickles. An answer gives 1 to 3.
const tickles = (clean, streak) => !clean ? 1 : streak >= 3 ? 3 : 2;
const bossSize = (players, island) => players * (10 + 2 * Math.min(island, 20));

// Secret words forgive spelling: each typed word becomes the closest real one.
const CODE_WORDS = LEVELS.slice(0, 7).flatMap(l => l.words.map(x => x.word));
function typos(a, b) { // edit distance
  let row = [...Array(b.length + 1).keys()];
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i - 1] !== b[j - 1]));
    row = next;
  }
  return row[b.length];
}
const fixWord = t => CODE_WORDS.includes(t) ? t : CODE_WORDS.reduce((best, c) => typos(t, c) < typos(t, best) ? c : best);
const parseCode = s => s.toLowerCase().trim().split(/[^a-z]+/).filter(Boolean).map(fixWord).join('-');

// What each island's monster can do. Tricks build up, and none of them ever takes anything away.
const tricks = island => ({ splats: island >= 2, dash: island >= 3, bubbles: island < 4 ? 0 : island % 6 === 0 ? 2 : 1 });
// Tickling stops at the next bubble point until someone pops the bubble.
function tickled(w, n) {
  if (w.shield) return w;
  const all = tricks(w.island).bubbles, stop = w.pops < all ? Math.ceil(w.max * (all - w.pops) / (all + 1)) : 0;
  const hp = Math.max(stop, w.hp - n);
  return { ...w, hp, shield: hp === stop && stop > 0 };
}

if (typeof module !== 'undefined') module.exports = { firstOpen, opens, practice, readQuestion, rime, LEVELS, SUBJECTS, bossSize, W, H, flood, path, makeMap, makeQuestion, nextLevel, stepsFor, tickles, parseCode, tricks, tickled, LAYOUTS, ADVENTURES, STAGES, SORTS, makeQuest, makeJob, JOBS, WALL };
