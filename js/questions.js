// What players are asked: levels, subjects, choosing a question, moving up, and bringing missed words back.
const f = s =>
  s
    .trim()
    .split('\n')
    .map(l => {
      const [text, opts] = l.split('|');
      const o = opts.trim().split(' ');
      return { text: text.trim(), word: o[0], opts: o };
    });

const pairs = s =>
  s
    .trim()
    .split(/[|\n]/)
    .map(p => {
      const [word, def] = p.trim().split('=');
      return { word, def };
    });

const silly = s => s.split('|').map(t => ({ text: t.slice(1), word: t[0] === '+' ? 'true' : 'silly' }));

// Each level adds one spelling pattern. In sentences, the first option is the right one.
const LEVELS = [
  {
    name: 'Short words',
    words: w(
      'cat:🐱 dog:🐶 pig:🐷 bus:🚌 sun:☀️ hat:🎩 bed:🛏️ bug:🐛 fox:🦊 hen:🐔 cup:🥤 ant:🐜 box:📦 bat:🦇 pen:🖊️ leg:🦵 web:🕸️ van:🚐 log:🪵 nut:🥜 egg:🥚 jet:🛩️ rat:🐀 can:🥫 net:🥅',
    ),
    fill: f(`Fig can ___. | run rug red
             The pig is in the ___. | mud mad map
             Gus sat on the ___. | bed bad big
             The sun is ___. | hot hat hop
             A bug is on the ___. | rug run big
             The fox hid in a ___. | box bad big
             I had a nap in ___. | bed bad bid
             The cat ran at the ___. | rat ran rip
             Fig has a big red ___. | van wet had
             The hen sat on an ___. | egg add if`),
    silly: silly(
      '+A cat can run.|-A dog has ten legs.|+The sun is hot.|-A hen is a red bus.|+A pig can get in the mud.|-You can sip a rug.|+A van can go.|-A fox can fit in a cup.|+You can get wet in the tub.|-A bug is as big as a bus.',
    ),
  },
  {
    name: 'sh, ch, th, ck',
    words: w(
      'ship:🚢 fish:🐟 duck:🦆 sock:🧦 shell:🐚 chick:🐥 bath:🛁 lock:🔒 ring:💍 cash:💵 dish:🍽️ kiss:💋 sick:🤒 pack:🎒 bell:🔔 shop:🏪 luck:🍀 song:🎵 hug:🤗 back:🔙',
    ),
    fill: f(`The duck is on a ___. | ship shut such
             I can ___ the rock. | kick thick king
             The fish is in the ___. | shop shot chop
             The chick sat on a ___. | rock rich rush
             Shut the ___. | shed then chat
             I wish I had a big ___. | dish rich which
             The shell is in the ___. | sack such shock
             Gus has a rash on his ___. | chin thin chop
             Gus said, "I ___ I am sick." | think thick thing
             Fig had a big ___. | ring rang rich`),
    silly: silly(
      '+A fish can get wet.|-A sock can sing a song.|+A duck can quack.|-You can lock a shed with a fish.|+You can sit in a bath.|-A ship is as thin as a pin.|+A chick is a baby hen.|-A rock can kiss a duck.|+A bell can ring.|-You wash a dish with mud.',
    ),
  },
  {
    name: 'Blends',
    words: w(
      'frog:🐸 crab:🦀 drum:🥁 flag:🚩 truck:🚚 tent:⛺ dress:👗 clock:⏰ sled:🛷 swim:🏊 brick:🧱 skunk:🦨 hand:✋ milk:🥛 gift:🎁 plug:🔌 mask:😷 golf:⛳ squid:🦑 nest:🪺 sloth:🦥 clap:👏',
    ),
    fill: f(`The frog can ___ up. | jump just junk
             I ___ in the tent. | slept sled slim
             The crab is in the ___. | sand send stand
             We ___ on the grass. | stand sand stem
             The ship is ___. | stuck stick snack
             The skunk has a strong ___. | smell spill still
             Fig went on a ___ to the pond. | trip trap drip
             Hold my ___! | hand hard hint
             The clock went tick ___. | tock tuck tack
             Gus ___ the gift in a box. | left lift loft`),
    silly: silly(
      '+A frog can jump.|-A crab can lift a truck.|+Milk is a drink.|-You sleep in a drum.|+A frog can swim.|-A brick is soft to hug.|+You can camp in a tent.|-A sled is best on hot sand.|+Plants must get sun.|-A clock can help you sniff.',
    ),
  },
  {
    name: 'Magic e',
    words: w(
      'cake:🎂 bike:🚲 snake:🐍 bone:🦴 rose:🌹 whale:🐋 plane:✈️ grapes:🍇 globe:🌍 smile:😄 game:🎮 phone:📱 five:5️⃣ nine:9️⃣ fire:🔥 dice:🎲 nose:👃 vase:🏺',
    ),
    fill: f(`Gus ___ his bike to the lake. | rode rod rude
             The snake can ___ in the hole. | hide hid hose
             Fig ___ a cake at home. | made mad mode
             The lake is ___ and long. | wide wade wine
             I ___ you can come! | hope hop hole
             The whale ___ in the waves. | dives dive dime
             Please ___ the gate. | close clothes chose
             We ran a race and I came in ___. | fifth five fin
             Fig ___ her name on the page. | wrote rope vote
             The stone was the same ___ as a plate. | size side slide`),
    silly: silly(
      '+You can ride a bike.|-A snake has five noses.|+A cake can have plates next to it.|-A bone is made of lace.|+Fire is hot.|-A whale can hide in a vase.|+You smell with your nose.|-Mice drive planes.|+A rose is a plant.|-You bake a cake in a lake.',
    ),
  },
  {
    name: 'Vowel teams',
    words: w(
      'rain:🌧️ moon:🌙 boat:⛵ tree:🌳 goat:🐐 sheep:🐑 bee:🐝 leaf:🍃 snail:🐌 train:🚂 spoon:🥄 queen:👸 cheese:🧀 bread:🍞 cloud:☁️ mouse:🐭 house:🏠 key:🔑 road:🛣️ soap:🧼 pie:🥧 tooth:🦷 crown:👑 cow:🐮',
    ),
    fill: f(`The goat will ___ the leaf. | eat oat east
             We ___ for the train. | wait wheat want
             Moon Munch looks at the moon ___ night. | each reach coach
             Fig put on a green ___. | coat cheat coach
             The boat can ___ on the sea. | float flat fleet
             The snail left a ___ on the road. | trail trial tail
             Clean your ___ with soap. | feet feed feel
             The owl can ___ at night. | hoot hot hook
             We ___ a loud noise. | heard hoard head
             The cow is eating ___. | hay how hoe`),
    silly: silly(
      '+A bee can fly.|-A sheep reads books at sea.|+The moon is in the sky at night.|-A train eats green cheese.|+You brush your teeth.|-A snail is the fastest beast.|+Rain falls from clouds.|-A mouse is as heavy as a house.|+A queen may have a crown.|-You eat soup with a key.',
    ),
  },
  {
    name: 'Bossy r and two beats',
    words: w(
      'star:⭐ shark:🦈 bird:🐦 corn:🌽 horse:🐴 car:🚗 rabbit:🐰 robot:🤖 pizza:🍕 tiger:🐯 spider:🕷️ rocket:🚀 pencil:✏️ carrot:🥕 dragon:🐉 monkey:🐵 turtle:🐢 lemon:🍋 panda:🐼 camel:🐫 guitar:🎸 hammer:🔨 zebra:🦓 parrot:🦜 lobster:🦞 cactus:🌵',
    ),
    fill: f(`The rabbit ran across the ___. | garden garlic carton
             The spider is ___ the bed. | under ever other
             The shark swam in the ___ water. | dark dirt dart
             The dragon ate my ___! | dinner thinner sooner
             I was sick, but now I feel ___. | better butter batter
             The parrot sat on my ___. | shoulder solder colder
             I put a ___ on my letter. | sticker sicker stuck
             The zebra ran ___ than the camel. | faster fester feaster
             Pull the ___ over the bed. | cover clover corner
             The robot is in the ___. | corner born torn`),
    silly: silly(
      '+A tiger has fur.|-A turtle can win a car race.|+A lemon is sour.|-A pencil is a kind of lizard.|+You can climb a ladder.|-A carrot barks at spiders.|+A cactus has sharp parts.|-A hammer is good for brushing hair.|+A rocket can go into space.|-A rabbit has seven ears.',
    ),
  },
  {
    name: 'Word parts', // rain + bow, un + happy, help + ful
    words: w(
      'rainbow:🌈 snowman:⛄ cupcake:🧁 football:🏈 ladybug:🐞 pancake:🥞 popcorn:🍿 mailbox:📫 backpack:🎒 keyboard:⌨️ teacher:👩‍🏫 farmer:🧑‍🌾 singer:🧑‍🎤 bathtub:🛁 notebook:📓 suitcase:🧳 snowflake:❄️ handshake:🤝 sailboat:⛵',
    ),
    fill: [],
    silly: [],
  },
  {
    name: 'Long words',
    words: w(
      'octopus:🐙 dinosaur:🦕 elephant:🐘 umbrella:☂️ banana:🍌 volcano:🌋 butterfly:🦋 crocodile:🐊 strawberry:🍓 pineapple:🍍 unicorn:🦄 kangaroo:🦘 telescope:🔭 avocado:🥑 helicopter:🚁 broccoli:🥦 microscope:🔬 astronaut:👩‍🚀 flamingo:🦩 hamburger:🍔 saxophone:🎷 ambulance:🚑 motorcycle:🏍️ calendar:📅 sunflower:🌻 watermelon:🍉 basketball:🏀',
    ),
    fill: f(`The dinosaur was as big as a house. It was ___! | enormous generous nervous
             The astronaut began an ___ into space. | adventure advantage advertise
             We ___ a secret cave behind the waterfall. | discovered delivered disappeared
             The volcano might ___ tomorrow. | erupt interrupt erase
             The octopus can ___ its color. | change chance charge
             We saw a ___ jump out of the sea. | dolphin dolmen define
             The parade was the best ___ of the summer. | celebration calculation concentration
             The museum has a ___ of old coins. | collection correction connection
             My brother is ___ of thunder. | terrified terrific territory
             The scientist made an ___ discovery. | important impatient imported`),
    silly: silly(
      '+An elephant has a trunk.|-A banana can play the saxophone.|+An umbrella keeps you dry.|-Crocodiles are famous for knitting.|+An ambulance helps people in an emergency.|-A strawberry is larger than a volcano.|+A butterfly was once a caterpillar.|-A helicopter is powered by broccoli.|+An astronaut may travel to a space station.|-Dinosaurs invented the telephone.',
    ),
  },
  {
    name: 'Grown-up tricky',
    fillRate: 0.7, // pairs that sound alike, such as lose and loose, are only in sentences, where the meaning decides
    words: w(
      'though through thorough thought tough quiet quite angel angle conscience conscious personal personnel moral morale choir chair casual causal diary dairy trial trail',
    ),
    fill: f(`Take a deep ___ before you dive. | breath breathe breadth
             The new teaching ___ start on Monday. | personnel personal personals
             The win lifted the whole team's ___. | morale moral mural
             He was ___ after the fall, but dizzy. | conscious conscience conscientious
             She gave the kitchen a ___ clean. | thorough through though
             We hiked up a rocky ___. | trail trial trill
             The link was ___, not just luck. | causal casual casually
             I hope we don't ___ the game. | lose loose loss
             My tooth is ___ and wiggles. | loose lose loss
             We had cake for ___. | dessert desert deserted
             Camels can cross the ___. | desert dessert deserted
             It is hard to ___ in thick smoke. | breathe breath breadth
             They will ___ a puppy from the shelter. | adopt adapt adept
             Animals ___ to life in the cold. | adapt adopt adept
             A phone is a handy ___. | device devise devices
             We must ___ a clever plan. | devise device devises
             Please ___ my thanks for the gift. | accept except expect
             Everyone came ___ Tom. | except accept expect
             The medicine had a strange ___ on him. | effect affect defect
             Lack of sleep can ___ your mood. | affect effect infect
             I would rather walk ___ drive. | than then that
             ___ going to be late. | They're Their There
             The dog wagged ___ tail. | its it's it
             ___ time to go home. | It's Its Is
             Is this ___ coat? | your you're you
             ___ very kind. | You're Your Yours
             The ___ of the school spoke first. | principal principle principled
             I wrote the letter on nice ___. | stationery stationary station
             The car was ___ at the red light. | stationary stationery station
             May I have a ___ of cheese? | piece peace peas
             The queen's ___ lasted ten years. | reign rain rein
             He ran ___ the shop. | past passed paste
             An hour ___ by. | passed past paste
             I need some good ___. | advice advise advised
             What do you ___ me to do? | advise advice adverse`),
  },
  {
    name: 'Strong words',
    mode: 'def',
    words:
      pairs(`ancient=very, very old|fragile=easy to break|curious=wanting to know more|exhausted=very, very tired|furious=very angry|generous=happy to share
    ordinary=not special|peculiar=strange|cautious=careful|abandon=to leave behind|vanish=to go out of sight|gloomy=dark and sad|hazard=a danger|journey=a long trip
    observe=to watch closely|predict=to say what will happen next|require=to need|rescue=to save from danger|scatter=to throw all around|shabby=worn and untidy
    silent=with no sound|stubborn=not willing to change your mind|sturdy=strong and solid|swift=very fast|tremble=to shake|triumph=a great win|vacant=empty
    clumsy=likely to drop or bump things|ferocious=fierce and wild|glance=to take a quick look|harvest=to gather crops|nibble=to take tiny bites
    reveal=to show something hidden|soar=to fly high|drowsy=almost asleep|expand=to get bigger`),
  },
  // Levels 11 to 13 are for grown-ups. They have to be earned.
  {
    name: 'Word wizard',
    mode: 'def',
    words: pairs(`ephemeral=lasting a very short time|ubiquitous=found everywhere|gregarious=fond of company|laconic=using very few words
    candid=honest and direct|frugal=careful with money|obsolete=out of date|benevolent=kind and generous|arduous=very hard work|lucid=clear and easy to follow
    tenacious=not giving up|ambiguous=having more than one meaning|meticulous=very careful about details|nostalgia=longing for the past
    placid=calm and peaceful|verbose=using too many words|novice=a beginner|pragmatic=practical|zealous=full of passion|cacophony=a harsh mix of sounds
    altruistic=putting others first|resilient=quick to recover|superfluous=more than is needed|enigma=a puzzle or mystery|inevitable=sure to happen
    mundane=ordinary and dull|opulent=rich and luxurious|reluctant=not willing|skeptical=full of doubt|spontaneous=done without planning
    volatile=likely to change suddenly|ominous=hinting at something bad|trivial=not important|elated=very happy|futile=with no chance of success
    impartial=fair to both sides|plausible=likely to be true|scarce=hard to find|wary=on guard against danger|hinder=to get in the way|mitigate=to make less bad`),
  },
  {
    name: 'Spelling boss',
    mode: 'type',
    words: w(
      'rhythm necessary separate definitely embarrass mischievous privilege occurrence bureaucracy conscience maintenance pronunciation millennium harass vacuum queue lieutenant restaurant guarantee parallel accommodate acquaintance conscientious disappear exaggerate fascinate government hierarchy immediately independent knowledgeable leisure miniature noticeable perseverance questionnaire recommend schedule twelfth weird',
    ),
  },
  {
    name: 'Impossible',
    mode: 'flash',
    words: w(
      'chrysanthemum onomatopoeia idiosyncrasy paraphernalia entrepreneur connoisseur surveillance hemorrhage kaleidoscope reconnaissance Mediterranean fluorescent acquiesce phlegm ptarmigan camaraderie rendezvous sacrilegious silhouette pneumonia Fahrenheit choreographer soliloquy rheumatism archaeology hypocrisy labyrinth pharaoh psychiatrist ventriloquist mnemonic liaison tyrannosaurus ricochet medieval bourgeois',
    ),
  },
];

const stories = s =>
  s
    .trim()
    .split('\n')
    .map(line => {
      const [text, ...qs] = line.split('#').map(x => x.trim());
      return {
        text,
        qs: qs.map(q => {
          const [ask, o] = q.split(' = ');
          return { ask, opts: o.split('|') };
        }),
      };
    });
// Join in the extra reading from words.js.
MORE.forEach((m, i) => {
  const L = LEVELS[i];
  L.more = m.more
    .split(' ')
    .map(word => ({ word }))
    .filter(x => !L.words.some(y => y.word === x.word));
  L.fake = m.fake ? m.fake.split(' ') : [];
  L.riddles = f(m.riddles);
  L.fill.push(...f(m.fill));
  L.silly.push(...silly(m.silly));
  L.stories = stories(m.stories);
});
HEART.forEach((h, i) => {
  LEVELS[i].heart = h.words.split(' ').map(x => ({ word: x.replace(/[()]/g, ''), parts: x.split(/[()]/) })); // parts: before, by heart, after
  LEVELS[i].fill.push(...f(h.fill));
});
const meanings = Object.fromEntries([...pairs(MEANINGS), ...LEVELS.flatMap(L => L.words.filter(x => x.def))].map(x => [x.word, x.def]));
const meaning = word => meanings[word.toLowerCase()];
for (const [n, m] of Object.entries(HARD)) {
  const L = LEVELS[n - 1];
  L.stories = stories(m.stories);
  if (m.fill) L.fill = f(m.fill);
}
// The part of a word that rhymes: from its first vowel on. Odd ones out are left alone.
const rime = word => word.slice(word.search(/[aeiou]/));
// How many letters at the end of two words are alike.
const rimeLike = (a, b) => [...rime(a)].filter((c, n) => c === rime(b)[n]).length;
const canRhyme = word => !/qu|^swan$|^egg$/.test(word);

// ---------- other subjects ----------
const facts = s =>
  s
    .trim()
    .split('\n')
    .map(l => {
      const [text, o] = l.split('=');
      const opts = o.split('|').map(x => x.trim());
      return { text: text.trim(), word: opts[0], opts };
    });
// Every fact here is true in the real world. The story is made up, and what its people wonder about is not.
// Each level belongs to somebody who loves it. History is always told straight, never changed to fit the story.
const FANS = {
  science: ['Mud Blob', 'Frost Chomp', 'Gum Gus', 'Moon Munch', 'Moon Munch', 'Lava Lump', 'Lava Lump', 'Lava Lump'],
  world: ['Captain Fig', 'Gum Gus', 'Captain Fig', 'Sand Grump', 'Captain Fig', 'Sand Grump', 'Captain Fig', 'Captain Fig'],
};
const SCIENCE = [
  {
    name: 'Nature',
    facts: facts(`Which one can fly? = owl|pig|fish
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
    What do you use to see? = eyes|ears|toes
    Where do fish live? = water|trees|nests
    What do cows give us? = milk|eggs|honey
    Which one is an insect? = ant|spider|worm
    What is a baby cat called? = kitten|puppy|calf
    When can you see the most stars? = night|noon|morning
    What falls from clouds? = rain|sand|leaves
    What do you use to hear? = ears|eyes|knees
    Which one grows on a tree? = apple|carrot|potato`),
  },
  {
    name: 'Animals',
    facts: facts(`Which animal has a trunk? = elephant|crocodile|bear
    Which animal has black and white stripes? = zebra|lion|camel
    What do we call a baby cow? = calf|cub|lamb
    What do we call a baby bear? = cub|calf|chick
    Which bird cannot fly? = penguin|owl|robin
    Which animal makes a web? = spider|ant|bee
    Which animal builds dams in streams? = beaver|rabbit|fox
    What does a panda eat most? = bamboo|little fish|nuts
    How many arms does an octopus have? = 8|6|10
    Which animal has a shell on its back? = turtle|elephant|frog
    Which animal is the tallest? = giraffe|horse|elephant
    Which animal is the biggest of all? = blue whale|elephant|hippo
    Which one hatches from an egg? = chick|kitten|puppy
    What does a fish use to breathe? = gills|lungs|fins
    What do we call a group of wolves? = pack|flock|school
    What do we call a group of birds? = flock|litter|herd
    Which animal can change its color? = chameleon|hippopotamus|pig
    Which animal hops and lives in a pond? = frog|snail|duck
    Which one is awake at night? = owl|hen|sheep
    What do we call an animal that hunts others? = predator|pet|plant
    Where does a polar bear live? = on ice and snow|in a rainy jungle|in a desert
    What keeps a sheep warm? = wool|scales|feathers
    Which animal stores fat in its hump? = camel|giraffe|goat
    What do we call animals that lived long ago and are all gone? = extinct|asleep|hidden`),
  },
  {
    name: 'My body',
    facts: facts(`How many bones does a grown-up have? = 206|50|1,000
    What covers your whole body? = skin|hair|bone
    Which part of your body tastes your food? = tongue|elbow|chin
    What does your stomach do? = breaks down food|helps you hear music|pumps blood
    What carries oxygen around your body? = blood|bones|skin
    What do you call the joint in the middle of your leg? = knee|elbow|wrist
    What do you call the joint in the middle of your arm? = elbow|knee|ankle
    Which bones protect your heart and lungs? = ribs|toes|skull
    What protects your brain? = skull|ribs|spine
    What pulls on your bones to move you? = muscles|nerves|hair
    How many senses do most people learn about first? = 5|3|9
    What should you do to remove germs from your hands? = wash with soap|dry them on a sock|shake them
    Which one helps your teeth stay healthy? = brushing|sticky candy|soda
    What does your body need after a long day? = sleep|noise|paint
    What do we call the bones down your back? = spine|ribs|jaw
    What is the hard white outside of a tooth? = enamel|gum|marrow
    What do doctors use to hear your heart? = stethoscope|magnifying glass|ruler
    What do doctors use to see bones? = X-ray|mirror|scale
    What do kidneys help clean? = blood|teeth|hair
    Which food gives you lots of protein? = beans|lettuce|soda
    What does your nose do with dust? = traps it|eats it|melts it
    What makes a scab? = dried blood|mud and dirt|paint
    What do your eyelids do? = keep your eyes wet and clean|help you hear|hold your hair
    What happens to your body when you are too hot? = You sweat.|You shiver.|You shrink.`),
  },
  {
    name: 'Earth and space',
    facts: facts(`How many legs does an insect have? = 6|8|4
    What pulls things down to the ground? = gravity|wind|light
    Which planet do we live on? = Earth|Mars|Venus
    What is the closest star to us? = the Sun|the Moon|Mars
    What can a caterpillar turn into? = butterfly|hummingbird|spider
    Which one is a mammal? = whale|shark|frog
    Which part of a tree is under the ground? = roots|leaves|bark
    What does boiling water turn into? = steam|ice|sand
    How many planets go around our Sun? = 8|5|12
    Which animal carries its baby in a pouch? = kangaroo|horse|tiger
    What do we call frozen water? = ice|steam|fog
    What lights up the Moon? = the Sun|fire|the sea
    Which one will a magnet pull? = iron nail|wood stick|plastic cup
    What is a baby frog called? = tadpole|duckling|cub
    What is a baby sheep called? = lamb|calf|foal
    What do bees carry from flower to flower? = pollen|honey|seeds
    Which animal sleeps hanging upside down? = bat|owl|fox
    What covers a fish? = scales|fur|feathers
    Which season comes after winter? = spring|fall|summer
    What shows how hot or cold it is? = thermometer|magnifying glass|clock
    Which one is a reptile? = lizard|frog|mouse
    How long does Earth take to spin around once? = one day|one week|one year`),
  },
  {
    name: 'Young scientist',
    facts: facts(`What is the biggest planet in our solar system? = Jupiter|Saturn|Earth
    Which one is called the red planet? = Mars|Venus|Neptune
    Which gas do plants take in to make food? = carbon dioxide|helium|hydrogen
    Which part of the body pumps blood? = heart|lungs|stomach
    What is H2O? = water|salt|air
    What slows down things that slide? = friction|electricity|sound
    What are animals that eat only plants? = herbivores|carnivores|omnivores
    How long does Earth take to go around the Sun? = one year|one day|one month
    What gives you your shape and holds you up? = skeleton|skin|blood
    Which planet is closest to the Sun? = Mercury|Venus|Earth
    What do we call an animal with no backbone? = invertebrate|mammal|reptile
    What is melted rock on the ground called? = lava|granite|fossil
    What do your lungs take in? = air|food|sand
    What are clouds made of? = tiny drops of water|very soft white cotton|smoke
    What are animals that eat only meat? = carnivores|herbivores|omnivores
    What is the middle of an atom called? = nucleus|electron|shell
    Which organ do you think with? = brain|liver|heart
    What is the path of a planet around the Sun? = orbit|axis|crater
    What do we call water turning into a gas? = evaporation|freezing|melting
    Which planet has the brightest rings? = Saturn|Mars|Venus
    Who studies rocks? = geologist|biologist|chemist
    What carries messages around your body? = nerves|bones|muscles`),
  },
  {
    name: 'Forces and weather',
    facts: facts(`What do we call a push or a pull? = force|sound|color
    What tool measures temperature? = thermometer|magnifying glass|scale
    What do we call a spinning, funnel-shaped storm? = tornado|blizzard|drought
    What do we call a long time with almost no rain? = drought|flood|storm
    What makes a rainbow? = sunlight and water drops|strong wind and dry dust|clouds and snow
    A storm is far away. Which comes first? = the flash|the thunder|both at once
    What kind of energy do solar panels use? = sunlight|wind|coal
    What turns a windmill? = moving air|bright sunlight|magnets
    What are the three states of water? = solid, liquid, gas|boiling, warm, cold|salt, fresh, wet
    What do we call water that falls as balls of ice? = hail|dew|fog
    Which simple machine is a ramp? = inclined plane|pulley|lever
    Which simple machine is a seesaw? = lever|screw|wheel
    What happens to most things when they get hot? = They expand.|They vanish.|They turn blue.
    Which one lets electricity flow easily? = copper|rubber|plastic
    What do two north poles of magnets do? = push apart|pull together|melt
    What does a compass needle point toward? = north|the Sun|the sea
    What makes sound? = things shaking|things glowing|things melting
    Where can sound not travel? = empty space|water|steel
    What falls from clouds as six-sided ice crystals? = snow|dew|mist
    What do we call the air all around Earth? = atmosphere|ocean|crust
    What force keeps the Moon going around Earth? = gravity|friction|wind
    What do we call energy stored in food and batteries? = chemical energy|electrical energy|light energy
    Which one floats because it is less dense than water? = wood|iron nail|stone
    What do we call the usual weather of a place over many years? = climate|season|forecast`),
  },
  {
    name: 'Lab scientist',
    facts: facts(`What do we call a guess that you can test? = hypothesis|result|theory
    What do plants make in photosynthesis, besides sugar? = oxygen|carbon dioxide|nitrogen
    What is the green stuff in leaves called? = chlorophyll|glucose|pollen
    Which blood cells carry oxygen? = red blood cells|white blood cells|platelets
    What is the center of an atom made of? = protons and neutrons|electrons|molecules
    What is the smallest unit of life? = cell|atom|organ
    What do we call rock formed from cooled lava or magma? = igneous|sedimentary|metamorphic
    What do we call rock made of pressed layers? = sedimentary|igneous|metamorphic
    Which large spiral galaxy is closest to ours? = Andromeda|Sombrero|Whirlpool
    What is table salt made of? = sodium and chlorine|iron and oxygen|carbon and hydrogen
    What is the unit of energy? = joule|newton|volt
    What does an acid taste like, as in lemons? = sour|sweet|salty
    What do we call a change that makes a new substance? = chemical change|physical change|phase change
    To find speed, what do you divide distance by? = time|weight|heat
    Which gas do fires need to burn? = oxygen|helium|nitrogen
    What do we call a scientist who studies living things? = biologist|geologist|astronomer
    What do we call the layer of rock under Earth's crust? = mantle|core|magma
    What scale is often used to rate tornadoes? = Fujita scale|Richter scale|pH scale
    Who wrote On the Origin of Species? = Charles Darwin|Isaac Newton|Marie Curie
    Who discovered radium and polonium with her husband? = Marie Curie|Rosalind Franklin|Ada Lovelace
    What do we call an animal's place and job in nature? = niche|nest|orbit
    What do we call passing traits from parent to child? = heredity|gravity|digestion
    What is the boiling point of water at sea level? = 100 °C|50 °C|212 °C
    Which group in a test gets no treatment, so you can compare? = control group|test group|sample`),
  },
  {
    name: 'Professor',
    facts: facts(`What is the symbol for gold? = Au|Ag|Gd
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
    What is the bending of light called? = refraction|reflection|radiation
    What is the symbol for iron? = Fe|Ir|I
    What is the pH of pure water? = 7|1|14
    What is the unit of force? = newton|joule|watt
    What is the largest organ of the human body? = skin|liver|brain
    Which planet has a day longer than its year? = Venus|Mars|Neptune
    What kind of bond is made by sharing electrons? = covalent|ionic|magnetic
    Which cells fight infection? = white blood cells|red blood cells|nerve cells
    What does a light-year measure? = distance|time|brightness`),
  },
];
const WORLD = [
  {
    name: 'My world',
    facts: facts(`What is the big blue part of a globe? = ocean|land|snow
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
    What do we call a very big town? = city|farm|room
    What covers most of Earth? = water|sand|trees
    Where does the sun go down? = west|east|north
    What flows from the hills to the sea? = river|road|fence
    Which season is the hottest? = summer|winter|fall
    Which day comes after Monday? = Tuesday|Sunday|Friday
    What is the low land between two hills? = valley|island|beach
    Which month comes first? = January|June|May
    What do we call land right next to the sea? = coast|valley|street`),
  },
  {
    name: 'People and places',
    facts: facts(`Who puts out fires? = firefighter|baker|farmer
    Who grows our food? = farmer|pilot|teacher
    Who helps you when you are sick? = doctor|painter|singer
    Who flies a plane? = pilot|baker|vet
    Where can you borrow books? = library|post office|farm
    Where do you go to see old things from long ago? = museum|playground|shop
    What do we use to buy things? = money|sand|socks
    What do we call the people who live near you? = neighbors|firefighters|kings
    What tells drivers to stop? = red light|green light|blue light
    What do we call rules that everyone must follow? = laws|games|songs
    Which one goes on tracks? = train|truck|boat
    Which one goes under the sea? = submarine|bus|plane
    What do you do with trash to keep a park clean? = put it in a bin|hide it under a bush|drop it
    What is paper made from? = trees|sand|milk
    What is glass made from? = sand|wood|wool
    What do we call a picture of a place from above? = map|clock|song
    What does a flag stand for? = a country|a meal|a shoe
    How do people pick a leader? = They vote.|They race.|They nap.
    What can we do with old cans and paper? = recycle them|plant them in a garden|eat them
    What do we call the biggest kind of town? = city|village|street
    Who brings letters to your home? = mail carrier|vet|chef
    What do we call a place where ships stop? = harbor|garage|airport
    Which tool shows north, south, east, and west? = compass|clock|ruler
    What do we call a person who makes bread? = baker|driver|nurse`),
  },
  {
    name: 'Explorer',
    facts: facts(`How many continents are there? = 7|5|9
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
    Which continent has lions and elephants in the wild? = Africa|Europe|Antarctica
    What is the capital of England? = London|Paris|Dublin
    Where do polar bears live? = the Arctic|Antarctica|Africa
    Which continent is Brazil in? = South America|Africa|Asia
    Which country is the city of Rome in? = Italy|Spain|Greece
    How many states are in the USA? = 50|48|52
    What is the longest river in South America? = Amazon|Nile|Danube
    Where do giant pandas live in the wild? = China|Japan|Brazil
    Which continent is the biggest? = Asia|Africa|Europe`),
  },
  {
    name: 'Long ago',
    facts: facts(`Who were the rulers of ancient Egypt? = pharaohs|knights|presidents
    What did a knight wear in battle? = armor|a raincoat|a cape of leaves
    What did people use for light before electricity? = candles|flashlights|phones
    Where did a king and queen often live? = castle|igloo|cave
    What were the pyramids built as? = tombs|schools|farms
    Who sailed in longships? = Vikings|knights|pharaohs
    What did cave people paint on? = cave walls|paper|computers
    What did the first people use to make tools? = stone|plastic|steel
    Which animal did many people ride before cars? = horses|sheep|cows
    What do we call an Egyptian body wrapped in cloth? = mummy|statue|knight
    Which people built the Colosseum? = Romans|Vikings|Aztecs
    What do we call writing that uses pictures in ancient Egypt? = hieroglyphs|emojis|braille
    What did pirates look for? = treasure|homework|snow
    What do we call people who dig up things from long ago? = archaeologists|astronauts|firefighters
    Which came first? = the wheel|the car|the plane
    What did a blacksmith make things from? = hot metal|wet clay|cloth
    Where were the first Olympic Games held? = Greece|Egypt|Japan
    How did people send news before phones? = letters|texts|videos
    What pulled a plow on an old farm? = oxen|cats|robots
    Who was the first president of the USA? = George Washington|Abraham Lincoln|Benjamin Franklin
    What did a sail use to move a ship? = wind|steam|oil
    What was a quill pen made from? = a feather|a crayon|a key
    What ran under some Roman cities to carry away dirty water? = sewers|trains|rivers of lava
    What do we call a hundred years? = century|decade|month`),
  },
  {
    name: 'Globe trotter',
    facts: facts(`What is the capital of Japan? = Tokyo|Kyoto|Seoul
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
    What is the smallest continent? = Australia|Europe|Antarctica
    What is the capital of Germany? = Berlin|Munich|Hamburg
    What is the capital of Greece? = Athens|Rome|Sparta
    What is the capital of China? = Beijing|Shanghai|Hong Kong
    What is the capital of India? = New Delhi|Mumbai|Kolkata
    What is the capital of Mexico? = Mexico City|Cancún|Guadalajara
    Which ocean is the smallest? = Arctic|Indian|Atlantic
    Which sea is between Europe and Africa? = Mediterranean|Caribbean|Baltic
    Which country has the most people? = India|USA|Russia`),
  },
  {
    name: 'History makers',
    facts: facts(`Who was the first person to walk on the Moon? = Neil Armstrong|Buzz Aldrin|Yuri Gagarin
    Who was the first person in space? = Yuri Gagarin|Neil Armstrong|John Glenn
    Who gave the "I Have a Dream" speech? = Martin Luther King Jr.|Abraham Lincoln|Barack Obama
    Who refused to give up her bus seat in 1955? = Rosa Parks|Harriet Tubman|Amelia Earhart
    Who helped people escape slavery on the Underground Railroad? = Harriet Tubman|Rosa Parks|Betsy Ross
    Who painted the Mona Lisa? = Leonardo da Vinci|Vincent van Gogh|Pablo Picasso
    Who wrote Romeo and Juliet? = William Shakespeare|Charles Dickens|Mark Twain
    Who led India to independence with peaceful protest? = Mahatma Gandhi|Nelson Mandela|Winston Churchill
    Who became president of South Africa after 27 years in prison? = Nelson Mandela|Desmond Tutu|Mahatma Gandhi
    Which wall came down in 1989? = Berlin Wall|Great Wall|Hadrian's Wall
    Which ship sank in 1912 after hitting an iceberg? = Titanic|Mayflower|Santa Maria
    In which year did World War II end? = 1945|1918|1963
    Who was the first woman to fly alone across the Atlantic? = Amelia Earhart|Sally Ride|Bessie Coleman
    Which country gave the Statue of Liberty to the USA? = France|Germany|Italy
    What did Johannes Gutenberg bring to Europe? = printing press|electric light bulb|steam engine
    Who invented a way of reading with raised dots? = Louis Braille|Alexander Graham Bell|Samuel Morse
    Who wrote a famous diary while hiding in World War II? = Anne Frank|Marie Curie|Florence Nightingale
    Which empire was ruled by Genghis Khan? = Mongol|Ottoman|Inca
    Which explorer's crew was first to sail around the world? = Magellan|Columbus|Cook
    Which queen of Egypt met Julius Caesar? = Cleopatra|Nefertiti|Victoria
    Which people built Machu Picchu? = Inca|Aztec|Maya
    What was signed in the USA on a famous date in 1776? = Declaration of Independence|Emancipation Proclamation|Magna Carta
    Who is known as the founder of modern nursing? = Florence Nightingale|Clara Barton|Marie Curie
    What did the Montgolfier brothers send into the sky in 1783? = hot air balloon|gunpowder rocket|glider`),
  },
  {
    name: 'World thinker',
    facts: facts(`What do we call buying goods from another country? = importing|exporting|taxing
    What do we call selling goods to another country? = exporting|importing|voting
    What do we call moving to live in a new country? = immigration|vacation|navigation
    What do we call money that people pay to the government? = taxes|wages|gifts
    What do we call a ruler with total power? = dictator|ambassador|senator
    How many branches does the US government have? = 3|2|5
    Which group makes the laws in the USA? = Congress|the Supreme Court|the Army
    What is the head office city of the United Nations? = New York|Washington, D.C.|Tokyo
    What currency does Japan use? = yen|won|yuan
    What currency does the United Kingdom use? = pound|euro|dollar
    Which language has the most native speakers? = Mandarin Chinese|English|French
    Which continent has the most countries? = Africa|South America|Oceania
    What do lines of latitude measure? = distance north or south|distance east or west|height above the sea
    What do we call it when prices keep going up? = inflation|recession|trade
    What was the name of the trade route between China and Europe? = Silk Road|Oregon Trail|Route 66
    Which line of longitude is zero degrees? = prime meridian|Tropic of Cancer|equator
    What do we call a long period of extra-cold climate? = ice age|monsoon|eclipse
    Which canal joins the Atlantic and Pacific oceans? = Panama|Suez|Erie
    Which mountains run down the west side of South America? = Andes|Alps|Rockies
    Which mountains lie between France and Spain? = Pyrenees|Alps|Urals
    What do we call farmland watered by pipes or channels? = irrigated|abandoned|frozen
    What do we call a country ruled by a king or queen? = monarchy|republic|colony
    What do we call the number of people in a place? = population|temperature|location
    Which gas do cars and factories add that warms the climate? = carbon dioxide|oxygen|helium`),
  },
  {
    name: 'Map master',
    facts: facts(`What is the capital of Australia? = Canberra|Sydney|Melbourne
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
    What is the capital of Morocco? = Rabat|Casablanca|Marrakesh
    What is the capital of Kazakhstan? = Astana|Almaty|Tashkent
    What is the capital of Nigeria? = Abuja|Lagos|Accra
    What is the capital of Pakistan? = Islamabad|Karachi|Lahore
    What is the capital of Slovenia? = Ljubljana|Bratislava|Zagreb
    What is the capital of Myanmar? = Naypyidaw|Yangon|Mandalay
    Which country is completely surrounded by South Africa? = Lesotho|Botswana|Namibia
    Which desert is the driest place outside the poles? = Atacama|Sahara|Gobi
    Which canal joins the Red Sea and the Mediterranean? = Suez|Panama|Kiel`),
  },
];
const MATH = [
  // each returns [question, answer]
  {
    name: 'Add to 10',
    make() {
      const a = roll(1, 6),
        b = roll(1, 10 - a);
      return [`${a} + ${b}`, a + b];
    },
  },
  {
    name: 'Take away to 10',
    make() {
      const a = roll(3, 10),
        b = roll(1, a - 1);
      return [`${a} − ${b}`, a - b];
    },
  },
  {
    name: 'Up to 20',
    make() {
      const a = roll(5, 12),
        b = roll(3, 8);
      return roll(0, 1) ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a];
    },
  },
  {
    name: 'Up to 100',
    make() {
      const a = roll(12, 60),
        b = roll(11, 39);
      return roll(0, 1) ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a];
    },
  },
  {
    name: 'Times 2, 5, 10',
    make() {
      const a = [2, 5, 10][roll(0, 2)],
        b = roll(2, 10);
      return [`${b} × ${a}`, a * b];
    },
  },
  {
    name: 'Times tables',
    make() {
      const a = roll(3, 9),
        b = roll(3, 9);
      return [`${a} × ${b}`, a * b];
    },
  },
  {
    name: 'Sharing',
    make() {
      const a = roll(2, 9),
        b = roll(2, 10);
      return [`${a * b} ÷ ${a}`, b];
    },
  },
  {
    name: 'Find the number',
    make() {
      const a = roll(3, 12),
        b = roll(3, 12);
      return [`___ × ${a} = ${a * b}`, b];
    },
  },
  {
    name: 'Times first, then add',
    make() {
      const a = roll(3, 12),
        b = roll(3, 9),
        c = roll(2, 9);
      return [`${c} + ${a} × ${b}`, c + a * b];
    },
  },
  {
    name: 'Squares',
    make() {
      const a = roll(3, 12),
        b = roll(1, 9);
      return roll(0, 1) ? [`${a}²`, a * a] : [`${a}² − ${b}`, a * a - b];
    },
  },
  {
    name: 'Percent power',
    make() {
      const a = roll(1, 19),
        b = roll(1, 10);
      return [`${a * 5}% of ${b * 20}`, a * b];
    },
  },
  {
    name: 'Human calculator',
    make() {
      const a = roll(12, 39),
        b = roll(12, 29);
      return [`${a} × ${b}`, a * b];
    },
  },
];
const SUBJECTS = {
  read: { name: 'Reading', icon: '📖', levels: LEVELS },
  sounds: { name: 'Sounds', icon: '👂', levels: SOUNDS },
  math: { name: 'Math', icon: '🔢', levels: MATH },
  science: { name: 'Science', icon: '🔬', levels: SCIENCE },
  world: { name: 'World', icon: '🌍', levels: WORLD },
};

const looksLike = (a, b) =>
  [...new Set(a)].filter(c => b.includes(c)).length +
  2 * (a[0] === b[0]) +
  2 * (a.slice(-1) === b.slice(-1)) -
  Math.abs(a.length - b.length);

// Egg sounds too much like leg and beg to put side by side.
const eggy = (a, b) => (a === 'egg' || b === 'egg') && /egg?$/.test(a) && /egg?$/.test(b);
// Words that sound the same, so hearing one can't tell you which it is.
const SAME =
  "there their they're|to too two|sea see|son sun|hear here|no know|right write|by buy bye|for four|ate eight|one won|new knew|our hour|meat meet|blue blew|red read|rode road|week weak|wear where|tail tale|sail sale|pail pale|flour flower|night knight|peace piece|threw through|wait weight|whole hole|would wood|dear deer|bear bare|hair hare|its it's|your you're|male mail|made maid|plain plane|rain reign rein|some sum|stair stare|steal steel|toe tow|which witch|tied tide|nose knows|pair pear|cell sell|not knot|be bee|cent sent scent|close clothes|rose rows|beach beech|heal heel|main mane|pause paws|rap wrap|root route|sore soar|waist waste|way weigh|board bored|aloud allowed"
    .split('|')
    .map(g => g.split(' '));
const alike = (a, b) => eggy(a, b) || SAME.some(g => g.includes(a) && g.includes(b));

// A grown-up's own words, such as this week's spelling list.
const cleanWords = v =>
  [
    ...new Set(
      (Array.isArray(v) ? v : []).map(x => String(x).toLowerCase().replace(/’/g, "'")).filter(x => /^[a-z][a-z'-]{1,13}$/.test(x)),
    ),
  ].slice(0, 40);
function ownQuestion(word, own) {
  const base = { key: word, answer: word, say: word, after: word, means: meaning(word), free: true, talk: true, own: true, style: 'big' };
  const near = [...new Set([...own, ...LEVELS.slice(0, 9).flatMap(l => [...l.words, ...(l.more || [])].map(x => x.word))])]
    .filter(x => x !== word && !alike(x, word))
    .map(x => [looksLike(x, word), x])
    .sort((a, b) => b[0] - a[0])
    .slice(0, 6)
    .map(x => x[1]);
  if (Math.random() < 0.4)
    return {
      ...base,
      ask: '📝 Your word! Listen, then tap it.',
      prompt: '👂',
      opts: [word, ...shuffle(near).slice(0, 2)].map(x => ({ word: x })),
    };
  if (word.length <= 8) return { ...base, ask: '📝 Your word! Spell it.', prompt: '👂', hard: true, tiles: shuffle([...word]) };
  return {
    ...base,
    ask: '📝 Your word! Fill the gaps. Type it all.',
    prompt: word[0] + word.slice(1).replace(/[aeiou]/g, '_'),
    hard: true,
    input: true,
  };
}

// What got mixed up when one word was picked for another: ['ch', 'sh'] for ship and chip. Null if they differ in several places.
const sounds = x => x.toLowerCase().match(/tch|igh|sh|ch|th|ck|wh|ng|ai|ay|ea|ee|oa|ow|ou|oo|oi|oy|ar|er|ir|or|ur|./g) || [];
function mixUp(a, b) {
  const p = sounds(a),
    r = sounds(b);
  while (p.length && r.length && p[0] === r[0]) (p.shift(), r.shift());
  while (p.length && r.length && p.at(-1) === r.at(-1)) (p.pop(), r.pop());
  return p.length === 1 && r.length === 1 ? [p[0], r[0]].sort() : null;
}

// A question: { key, ask, prompt, style, answer, opts: [{ word, label }], say, after, free, hard, input, tiles, flash }
// free: hearing it costs nothing. hard: earns extra. input: type it. tiles: letters to put in order.
// want: the key of a word or sentence to ask again.
const HEARTS = LEVELS.slice(0, HEART.length).map(l => l.heart.map(x => x.word));
// Each story has two questions, one after the other.
function storyQuestion(st) {
  return st.qs.reduceRight(
    (next, x, n) => ({
      key: n ? st.text + n : st.text,
      ask: '📖 Read the story.',
      prompt: st.text,
      question: x.ask,
      style: 'story',
      answer: x.opts[0],
      opts: shuffle(x.opts.map(word => ({ word }))),
      say: `${st.text} ${x.ask}`,
      after: x.opts[0],
      hard: true,
      story: true,
      next,
    }),
    undefined,
  );
}
// A sentence with a gap, a riddle, or a sentence that is true or silly.
function sentenceQuestion(kind, i, level) {
  if (kind === 'fill') {
    return {
      key: i.text,
      ask: 'Tap the missing word.',
      prompt: i.text,
      style: 'sentence',
      answer: i.word,
      opts: i.opts.map(word => ({ word })),
      say: i.text.replace('___', ', something, '),
      after: i.text.replace('___', i.word),
      means: level >= 9 && meaning(i.word),
    };
  }
  if (kind === 'riddles') {
    return {
      key: i.text,
      ask: 'Read the riddle. What is it?',
      prompt: i.text,
      style: 'sentence',
      answer: i.word,
      opts: i.opts.map(word => ({ word })),
      say: i.text,
      after: i.word,
    };
  }
  if (kind === 'silly') {
    return {
      key: i.text,
      ask: 'Read it. Is it true or silly?',
      prompt: i.text,
      style: 'sentence',
      answer: i.word,
      opts: [
        { word: 'true', label: '👍 true' },
        { word: 'silly', label: '🤪 silly' },
      ],
      say: i.text,
      after: i.text,
    };
  }
}
// A word to learn by heart: heard, then tapped or spelled.
function heartQuestion(i, level, teach = false) {
  const tries = heartTries(stats.log, i.word),
    easy = level <= 3 && tries.filter(r => !r[4]).length < 2; // look-alikes and spelling only once the word is known a little
  const base = {
    key: i.word,
    answer: i.word,
    say: i.word,
    after: i.word,
    heart: i.parts,
    prompt: '❤️',
    style: 'big',
    free: true,
    talk: true,
  };
  const near = [...HEARTS.slice(0, level), LEVELS.slice(0, level).flatMap(l => [...l.words, ...(l.more || [])].map(x => x.word))]
    .flat()
    .filter(x => x !== i.word && !alike(x, i.word))
    .map(x => [looksLike(x, i.word) + Math.random(), x])
    .sort((a, b) => (easy ? a[0] - b[0] : b[0] - a[0]))
    .slice(0, 5);
  const opts = [i.word, ...shuffle(near.map(x => x[1])).slice(0, 2)].map(word => ({ word }));
  if (teach && easy && (!tries.length || tries.at(-1)[4]))
    return { ...base, ask: '❤️ This is a heart word. Look and listen. Tap it.', prompt: i.word, teach, opts };
  if (!easy && i.word.length > 2 && i.word.length < 7 && Math.random() < 0.35)
    return { ...base, ask: '❤️ Heart word! Listen. Spell it!', hard: true, tiles: shuffle([...i.word]) };
  return { ...base, ask: '❤️ Heart word! Listen. Tap it.', opts };
}
// The hard levels: the word is typed.
function typedQuestion(base, i, mode) {
  const typing = Math.random();
  // The first letter and the consonants stay.
  if ((mode === 'type' && typing < 0.4) || (mode === 'flash' && typing < 0.25))
    return {
      ...base,
      ask: 'Fill the gaps. Type the whole word.',
      prompt: i.word[0] + i.word.slice(1).replace(/[aeiou]/g, '_'),
      input: true,
      free: true,
      hard: true,
      talk: true,
    };
  if (mode === 'type' || (mode === 'flash' && typing < 0.5))
    return { ...base, ask: 'Listen. Type the word.', prompt: '👂', style: 'big', input: true, free: true, hard: true, talk: true };
  if (mode === 'flash') return { ...base, ask: 'Look fast! Then type it.', prompt: i.word, input: true, flash: true, hard: true };
}
// part: how much of the level has been taught. All of it, if left out.
// The very first part of reading comes straight after Sounds, so it starts with what was just learned: a word, its sounds, and pictures.
const isBridge = (level, part) => level === 1 && part === 0;
const BRIDGE = [0.4, 0.3, 0.2]; // how many are like that, in the first parts
// Heart words come three at a time: the ones known by now, and the next three. The first time, and after a miss, the word is shown and said first.
const HEARTS_AT_ONCE = 3,
  TEACH_TO = 3; // the last level that works like this
function heartsNow(list) {
  const last = i => heartTries(stats.log, i.word),
    known = i =>
      last(i).length > 1 &&
      last(i)
        .slice(-2)
        .every(r => !r[4]),
    fresh = list.filter(i => !known(i)).slice(0, HEARTS_AT_ONCE);
  return fresh.length && Math.random() < 0.75 ? fresh : list.filter(i => known(i) || fresh.includes(i));
}
function readQuestion(level, last, want, boss, part) {
  const bridge = !want && isBridge(level, part);
  if (!want && level === 1 && Math.random() < BRIDGE[part]) return blendQuestion(BLEND + 1, last, levelAt(level, part).words);
  const L = levelAt(level, want ? undefined : part),
    newer = a => {
      const some = L.newest?.(a) || [];
      return some.length > 2 && Math.random() < 0.7 ? some : a; // mostly the new pattern, with the older ones mixed in
    },
    fresh = a =>
      rested(
        newer(a).filter(i => (i.text || i.word) !== last?.key),
        i => i.text || i.word,
      );
  const find = a => (want ? a?.find(i => (i.text || i.word) === want) : a && fresh(a)),
    dice = want ? 0 : Math.random();
  const kind = want
    ? ['fill', 'silly', 'riddles'].find(k => find(L[k])) || 'word'
    : dice < (boss ? 0.3 : 0.12) && L.stories.length > 2
      ? 'stories'
      : dice < (sentencesDue(level, part) ? 0.9 : L.fillRate || 0.45)
        ? shuffle(['fill', 'silly', 'riddles'].filter(k => L[k]?.length > 2))[0]
        : 'word';
  if (kind === 'stories') return storyQuestion(fresh(L.stories));
  if (kind !== 'word') return sentenceQuestion(kind, find(L[kind]), level);
  const known = want && L.heart?.find(x => x.word === want);
  // To begin with there are few heart words, and always the same ones, so they can be learned.
  if (known || (!want && L.heart && Math.random() < (bridge ? 0.15 : 0.3)))
    return heartQuestion(known || (level > TEACH_TO ? fresh(L.heart) : rested(heartsNow(L.heart), x => x.word)), level, !want);
  const all = [...L.words, ...(L.more || [])],
    i = (want && find(all)) || fresh(Math.random() < 0.6 ? L.words : all),
    base = { key: i.word, answer: i.word, say: i.word, after: i.word, means: level >= 9 && !L.mode?.includes('def') && meaning(i.word) };
  return typedQuestion(base, i, L.mode) || wordQuestion(base, i, level, all, L);
}
// Games with one word: read it, hear it, match it, spell it, rhyme it.
function wordQuestion(base, i, level, all, L) {
  const near = shuffle((i.pic || L.mode ? [...L.words, ...(L.before || [])] : all).filter(x => x !== i && !alike(x.word, i.word))).sort(
    (a, b) => looksLike(b.word, i.word) - looksLike(a.word, i.word),
  );
  const three = [i, ...shuffle(near.slice(0, 5)).slice(0, level >= 3 && level <= 8 ? 3 : 2)]; // four choices from level 3, so guessing pays less
  if (L.mode === 'def' && Math.random() < 0.5)
    return {
      ...base,
      ask: 'Which word means this?',
      prompt: i.def,
      style: 'sentence',
      say: i.def,
      free: true,
      opts: three.map(o => ({ word: o.word })),
    };
  if (L.mode === 'def')
    return {
      ...base,
      ask: 'What does it mean?',
      prompt: i.word,
      style: 'long',
      free: true,
      opts: three.map(o => ({ word: o.word, label: o.def })),
    };
  const hear = {
    ...base,
    ask: 'Listen. Tap the word.',
    prompt: '👂',
    style: 'big',
    free: true,
    talk: true,
    opts: three.map(o => ({ word: o.word })),
  };
  const pals = level <= 4 && canRhyme(i.word) ? all.filter(x => x !== i && canRhyme(x.word) && rime(x.word) === rime(i.word)) : [];
  const games = [];
  if (pals.length) {
    const p = shuffle(pals)[0];
    games.push({
      ...base,
      ask: `Which word rhymes with ${i.word}?`,
      prompt: i.word,
      answer: p.word,
      after: `${i.word}, ${p.word}`,
      // Hearing it comes before reading it: in level 1 the voice says all of it, as in Sounds.
      ...(level === 1 && { talk: true, free: true, names: true, lead: `Which word rhymes with ${i.word}?` }),
      // In level 1 the others neither start nor sound like it: cat goes with hat, next to pig. Look-alikes come after that.
      opts: [
        p,
        ...shuffle(
          near
            .filter(x => rime(x.word) !== rime(i.word) && canRhyme(x.word) && (level > 1 || x.word[0] !== i.word[0]))
            .sort((a, b) => (level > 1 ? 0 : rimeLike(a.word, i.word) - rimeLike(b.word, i.word)))
            .slice(0, 8),
        ).slice(0, 2),
      ].map(o => ({
        word: o.word,
      })),
    });
  }
  if (L.fake?.length > 1)
    games.push({
      ...base,
      ask: 'Tap the real word. The rest are made up!',
      prompt: '🕵️',
      style: 'big',
      opts: [i.word, ...shuffle(L.fake).slice(0, 2)].map(word => ({ word })),
    });
  const spell = {
    ...base,
    ask: i.pic ? 'Spell it! Tap the letters.' : 'Listen. Spell it! Tap the letters.',
    prompt: i.pic || '👂',
    style: 'big',
    free: true,
    hard: true,
    talk: true,
    tiles: shuffle([...i.word]),
  };
  const canSpell = i.word.length <= 6 ? [spell] : [];
  if (!i.pic) return shuffle([hear, ...canSpell, ...games])[0];
  if (games.length && Math.random() < 0.2) return shuffle(games)[0];
  const vowels = [...i.word].map((c, n) => ('aeiou'.includes(c) ? n : -1)).filter(n => n >= 0),
    n = shuffle(vowels)[0];
  // Only about 1 in 7 of these speaks a word out loud that is also on a button.
  const see = {
    ...base,
    ask: 'Read it. Tap the picture.',
    prompt: i.word,
    style: 'pics',
    opts: three.map(o => ({ word: o.word, label: o.pic })),
  };
  const match = { ...base, ask: 'Tap the word that matches.', prompt: i.pic, style: 'big', opts: three.map(o => ({ word: o.word })) };
  return shuffle([
    hear,
    see,
    see,
    match,
    match,
    ...canSpell,
    ...(level <= 2
      ? [
          {
            ...base,
            answer: i.word[n],
            ask: 'Tap the missing letter.',
            prompt: `${i.pic} ${i.word.slice(0, n)}_${i.word.slice(n + 1)}`,
            free: true,
            talk: true,
            opts: [i.word[n], ...shuffle([...'aeiou'].filter(c => c !== i.word[n])).slice(0, 2)].map(word => ({ word })),
          },
        ]
      : []),
  ])[0];
}
// A missed sentence comes back as its missing word first. Once that goes well, the whole sentence comes again on a later day.
function missingWord(level, text) {
  const L = LEVELS[level - 1],
    word = L.fill.find(x => x.text === text)?.word.toLowerCase();
  return level <= 3 && [...L.words, ...(L.more || []), ...(L.heart || [])].some(x => x.word === word) ? word : '';
}
// Turns a question into: is this right? The true one is q.prompt, the false one is lie.
function yesNo(q, lie) {
  const yes = Math.random() < 0.5,
    prompt = yes ? q.prompt : lie;
  return {
    ...q,
    ask: 'Is this right?',
    prompt,
    say: q.fact ? prompt.replace(' 👉', '') : q.say, // the answer to judge is read out too
    style: 'sentence',
    answer: yes ? 'yes' : 'no',
    opts: [
      { word: 'yes', label: '👍 yes' },
      { word: 'no', label: '👎 no' },
    ],
  };
}
function mathQuestion(level, last) {
  const make = () => MATH[level - 1].make(),
    sums = [...new Map(Array.from({ length: 12 }, make))].filter(x => x[0] !== last?.key); // each sum once
  while (!sums.length) sums.push(...[make()].filter(x => x[0] !== last?.key));
  const [text, n] = rested(sums, x => x[0]);
  // Wrong answers are ones a real slip would give, so the last digit alone never settles it.
  const [, a, b] = text.match(/^(\d+) × (\d+)$/)?.map(Number) || [],
    adding = text.match(/^(\d+) \+ (\d+) × (\d+)$/)?.map(Number), // adding first
    square = text.match(/^(\d+)²(?: − (\d+))?$/)?.map(x => Number(x) || 0), // doubling, not squaring
    slips = !a ? [1, -1, 2, -2, 10, -10] : a > 10 ? [10, -10, 20, -20] : [a, -a, b, -b];
  const wrong = shuffle([...new Set(slips.map(d => n + d))].filter(x => x > 0)).slice(0, 2);
  const classic = adding ? (adding[1] + adding[2]) * adding[3] : square ? 2 * square[1] - square[2] : 0;
  if (classic > 0 && classic !== n && !wrong.includes(classic)) wrong[0] = classic; // the mistake this level is about
  const out = (t, x) => (t.includes('___') ? t.replace('___', x) : `${t} = ${x}`);
  const aloud = t =>
    t
      .replace('___', 'what')
      .replace('−', 'minus')
      .replace('×', 'times')
      .replace('÷', 'divided by')
      .replace('²', ' squared')
      .replace('%', ' percent');
  const base = { key: text, sum: String(n), say: aloud(text), free: true },
    others = sums.filter(x => x[1] !== n && !x[0].includes('=')).slice(0, 2);
  const told = Math.random() < 0.3 && sumStory(text);
  if (told) {
    const [story, question] = told.split(' # ');
    return {
      ...base,
      ask: '🔢 Help Captain Fig count!',
      prompt: story,
      question,
      style: 'story',
      say: `${story} ${question}`,
      answer: String(n),
      opts: [n, ...wrong].map(x => ({ word: String(x) })),
      after: aloud(out(text, n)),
      hard: true,
    };
  }
  const kind = Math.random();
  if (kind < 0.2) return yesNo({ ...base, prompt: out(text, n), after: aloud(out(text, n)) }, out(text, wrong[0]));
  if (kind < 0.45 && others.length === 2 && !text.includes('='))
    return {
      ...base,
      ask: `Which one makes ${n}?`,
      prompt: String(n),
      say: `Which one makes ${n}?`,
      answer: text,
      after: aloud(out(text, n)),
      opts: [text, ...others.map(x => x[0])].map(word => ({ word })),
    };
  return {
    ...base,
    ask: 'Work it out.',
    prompt: text.includes('=') ? text : `${text} = ?`,
    answer: String(n),
    opts: [n, ...wrong].map(x => ({ word: String(x) })),
    after: String(n),
  };
}
function factQuestion(subject, level, last, key) {
  const fan = FANS[subject][level - 1],
    all = SUBJECTS[subject].levels[level - 1].facts,
    i =
      all.find(x => x.text === key) ||
      rested(
        all.filter(x => x.text !== last?.key),
        x => x.text,
      );
  const claim = x => `${i.text} 👉 ${x}`;
  if (Math.random() < 0.3 && !i.text.startsWith('Which'))
    // "which one" needs its choices
    return {
      ...yesNo({ key: i.text, prompt: claim(i.word), say: i.text, after: i.word, free: true, fact: true }, claim(pick(i.opts.slice(1)))),
      ask: `${fan} asks: is this right?`,
    };
  return {
    key: i.text,
    ask: `${fan} wants to know:`,
    prompt: i.text,
    style: 'sentence',
    answer: i.word,
    opts: i.opts.map(word => ({ word })),
    say: i.text,
    after: i.word,
    free: true,
    fact: true,
  };
}
// due: words this reader missed on another day, as { key, level }. boss: a monster is awake, so stories come up more.
function makeQuestion(subject, level, last, review = [], due = [], boss = false, own = [], part) {
  if (last?.next && last.subject === subject && last.level === level) return { ...last.next, subject, level };
  // Missed words wait until the first part is done: there can be a lot of them, from when it was all too hard.
  const again =
    !(subject === 'read' && isBridge(level, part)) && Math.random() < 0.4
      ? shuffle(
          due.filter(
            d =>
              (d.sub || 'read') === subject &&
              d.key !== last?.key &&
              !(subject === 'read' && sillyWaits(level, part) && LEVELS[0].silly.some(x => x.text === d.key)),
          ),
        )[0]
      : null;
  if (again) {
    const drill = subject === 'read' && !again.box && missingWord(again.level, again.key),
      q =
        subject !== 'read'
          ? factQuestion(subject, again.level, last, again.key)
          : own.includes(again.key)
            ? ownQuestion(again.key, own)
            : readQuestion(again.level, last, drill || again.key);
    return sayAll({ ...q, key: again.key, drill, subject, level: again.level, comeback: true, opts: q.opts && shuffle(q.opts) });
  }
  const next = () =>
    subject === 'read'
      ? readQuestion(level, last, null, boss, part)
      : subject === 'sounds'
        ? soundQuestion(level, last)
        : subject === 'math'
          ? mathQuestion(level, last)
          : Math.random() < 0.35
            ? passageQuestion(subject, level, last)
            : factQuestion(subject, level, last);
  const mine = own.filter(x => x !== last?.key);
  if (subject === 'read' && mine.length && Math.random() < 0.25) {
    const q = ownQuestion(rested(mine), own);
    return { ...q, subject, level, opts: q.opts && shuffle(q.opts) };
  }
  const old = review.filter(q => q.subject === subject && q.key !== last?.key);
  let q = old.length && Math.random() < 0.35 ? shuffle(old)[0] : next();
  if (q.ask === last?.ask) q = next(); // one more try for a different kind of question
  return sayAll({ level, ...q, subject, opts: q.opts && shuffle(q.opts) });
}

// Everyone starts at level 1 and climbs. hist: this level's answers, true = right first time with no help.
// fast: no misses yet, so a strong reader gets to the right level quickly.
// back: this level was passed before, so going up again takes 18 of the last 20.
// With less, a steady reader bounces between two levels. With more, many slip further down before they get back up.
const goalFor = back => (back ? { right: 18, of: 20 } : { right: 8, of: 10 });
function nextLevel(level, hist, max, fast = false, back = false) {
  const right = n => hist.slice(-n).filter(Boolean).length,
    goal = goalFor(back),
    low = (n, most) => hist.length >= n && right(n) <= most;
  if (level < max && ((hist.length >= goal.of && right(goal.of) >= goal.right) || (fast && right(5) === 5))) return level + 1;
  if (level > 1 && (low(6, 1) || low(10, 3) || low(15, 6))) return level - 1;
  return level;
}

// Missed words come back on later days, with longer gaps each time they go well. After the last gap they are learned.
const GAPS = [1, 3, 7, 16];
function practice(tricky, q, misses, clean, today) {
  // returns [new list, learned?]
  const old = tricky[q.key],
    next = { ...tricky };
  if (misses) next[q.key] = { ...(q.fact && { sub: q.subject }), level: q.level, box: 0, due: today + GAPS[0] };
  else if (old && clean && old.due <= today) {
    if (old.box + 1 >= GAPS.length) {
      delete next[q.key];
      return [next, true];
    }
    next[q.key] = { ...old, box: old.box + 1, due: today + GAPS[old.box + 1] };
  }
  const keys = Object.keys(next);
  if (keys.length > 60) delete next[keys[0]]; // enough to work on
  return [next, false];
}

// Steps earned by one answer. A retry still moves you: nobody gets stuck.
const stepsFor = (clean, streak, misses = 0) => (!clean ? [3, 2, 1][Math.min(misses, 2)] : streak >= 3 ? 8 : 5);
