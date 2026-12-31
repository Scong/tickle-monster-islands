// Chapter stories: one page after each monster, two stories for level 1, then two for each pair of levels.
// A page is: text # question = right answer|wrong|wrong. Pages use spelling patterns taught by that level.
const TALES = [
  [
    `The Big Dig
Max got a map. It had a red dot on it. "I can dig at the dot!" # What is on the map? = a red dot|a big cat|a wet dog
He ran to the dot. He dug and dug. He got hot. # Why did Max get hot? = He dug a lot.|He sat in a tub.|He had ten hats.
Tap! He hit a tin. A bug sat on it. The bug did not get up. # What did he hit? = a tin|a log|a bed
Max let the bug sit in his hat. Can he get the lid up? Yes, he can! # Where is the bug? = in his hat|in the tin|in the mud
In the tin is a bag. In the bag is a bun! Max had a bit. The bug had a bit. Yum! # Who had a bit? = Max and the bug|a pig and a hen|a man in a van`,
    `The Cat on the Van
Pam had a van. A cat sat on top of the van. "Get off, cat!" # Where did the cat sit? = on top of the van|in a big red box|on a bed
The cat did not get off. Pam got a can of ham. The cat ran to it. # What did Pam get? = a can of ham|a red net|a big hat
Pam got in the van. Hum, hum! But the cat got in too. # Who is in the van? = Pam and the cat|a dog and a pig|ten men in hats
The van is hot. The cat can not nap. Pam fans the cat with a map. # Why can the cat not nap? = The van is hot.|The bed is wet.|The dog is mad.
Pam is at the hut. She lets the cat in. It can nap on the bed. It is her cat! # Where can the cat nap? = on the bed|in the mud|on the bus`,
  ],
  [
    `The Red Box
Max and his dog Gus dig in the mud. Thud! They hit a big red box. # What did they hit? = a red box|a big rock|a bus
The box has a lock. Max can not get in. Gus can dig up ham. # Why can Max not get in? = It has a lock.|It is too hot to hold.|It is wet.
A hen ran up. The hen had a thin ring on its leg. The ring had a bit of tin. It can fit the lock! # What did the hen have on its leg? = a ring|a hat|a sock
Yes! The lid is up. In the box is a map. The map has a big red X. # What is in the box? = a map|a fish|a hat
They run to the X. They dig and dig. Yum! It is a ham for Gus and a cup for Max. # What did Gus get? = a ham|a cup|a map`,
    `The Wish Fish
Meg met a fish in the tub. "I am a wish fish," said the fish. "You can have a wish." # Where was the fish? = in the tub|in a bag|on a bed
"I wish to get as big as a hill," said Meg. Pop! Up, up, up! # What was the wish? = to get big|to get a pet|to get rich
Meg is so big! Her leg is on a bus. Her hat is on a shop. "This is not fun," said Meg. # What is on the shop? = her hat|her leg|a bus
Meg can not fit in the tub. The fish is sad. "I wish to be Meg again!" said Meg. # What can Meg not do? = fit in the tub|run up a hill|sing a song
Pop! Meg is not big. She put the fish in a pond with his chum. "That was my wish!" said the fish. # Where is the fish? = in a pond|in the tub|on a hill`,
  ],
  [
    `The Lost Flute
Jane went to the lake at dusk. A flute sat on a flat stone. No one was there. # What did Jane find? = a flute|a lamp|a kite
She put it to her lips. One long note rose up. The lake began to shake! # What did the lake do? = It began to shake.|It turned into thick ice.|It went black.
Up came a huge snake in a red cape. "That is my flute," it said. "I lost it when I swam." # Who lost the flute? = the snake|Jane|a king
Jane gave it back. The snake smiled. "Ride on my back," it said. "I will take you to my home." # Where will they go? = to the snake's home|to a shop on the hill|to a camp
They swam past nine caves. In the last cave sat ten small snakes with flutes. What a band! Jane sang until the sun rose. # Who was in the band? = ten small snakes|five frogs in black hats|nine whales`,
    `The Cake Case
Gran made a plum cake. She left it on the shelf. When she came back, just a crumb was left! # What was left? = a crumb|a cup|a note
Kate got a lamp and went to hunt. She spotted white dust on the step. It was the shape of a small hand. # What was on the step? = white dust|red jam|black mud
The dust went up to the big clock. Kate froze. Crunch, crunch! Something was in there! # Where was the crunch? = in the clock|on the shelf|in a drum
Five mice sat in the clock in a line. They had plum on their chins. "Do not be mad," said the smallest. "It is Mom's big day." # Why did they take the cake? = It was Mom's big day.|They were mad.|They did not like Gran.
Kate smiled. She and Gran made a fresh cake with five small plates. The mice sang to Mom, and Gran sang too. # How did it end? = with a song|with a fight|with a nap`,
  ],
  [
    `The Night Train
Each night, Rosa heard a train go by. But there was no track in her town. One night she took her coat and a flashlight and ran out to see. # Why was the train strange? = The town had no track.|It was much too loud to sleep.|It was yellow.
The train was as small as a sheep! Smoke puffed from its roof. A mouse in a blue cap leaned out. "All aboard!" she shouted. "We are late!" # Who was on the train? = a mouse in a cap|a sheep|a boy in a coat
"I am too big," said Rosa. The mouse gave her a green bean. Rosa ate it, and the street began to grow. No! Rosa was getting smaller. # What did the bean do? = It made Rosa small.|It made her sleepy.|It made the train grow.
The train zoomed under the street and past the roots of trees. It stopped by a deep hole. The bridge was out! "We need a thread and a strong girl," said the mouse. # What was the problem? = The bridge was out.|The train had no smoke.|Rosa was lost.
Rosa pulled a long thread from her coat. The mice made a new bridge, and the train rolled over it. At home, she found a tiny blue cap on her pillow. # What did Rosa use? = thread from her coat|a green bean from the mouse|a tree root`,
    `The Quiet Farm
The farm was never quiet. Then one morning, no rooster crowed. No cow mooed. Carter ran to the barn in his socks. # What was odd that morning? = There was no sound.|It was too loud.|The barn was gone.
The cows were there. The sheep were there. But when they opened their mouths, nothing came out! In the corner sat a large jar with a cork in it. # What was in the corner? = a large jar|a rooster|a pair of socks
The jar was shaking. Carter put his ear to it. "Moo," it said softly. "Baa. Cluck!" Someone had hidden all the sounds! # What was in the jar? = the sounds|all the fresh milk|corn
"I did it," said a small owl. "I sleep in the day, and it is so loud here." She looked at her feet. "I am sorry." # Why did the owl do it? = She could not sleep.|She was hungry.|She liked jars.
Carter popped the cork. MOO! Then he turned an old hat into a soft, dark nest at the far end of the farm. The owl slept all day. # How did Carter help the owl? = He made her a nest.|He kept the jar.|He sent her away.`,
  ],
  [
    `The Museum After Dark
Nadia fell asleep under a bench on the school trip. When she woke up, the museum was locked and silent. Then something enormous yawned. # Why was Nadia alone? = She had fallen asleep.|She was hiding from a friend.|The bus broke down.
The dinosaur skeleton stretched its neck. "Finally, a visitor," it whispered. "Every night I count my bones, and tonight one is missing. Will you help me?" # What was the dinosaur's problem? = A bone was missing.|It was hungry.|It wanted to go home.
They searched together. In the Egypt room, a trail of dust led behind a golden statue. Nadia noticed that the dust had tiny paw prints in it. # What clue did Nadia find? = paw prints in dust|a golden key|a broken window
Behind the statue slept the night guard's puppy, hugging a bone twice its size. "He only wanted something to chew," Nadia laughed. She traded it for half of her sandwich. # How did Nadia get the bone back? = She traded her sandwich.|She called the guard.|She woke the statue.
The skeleton clicked its bone back into place. By morning, everything stood perfectly still. But on the next school trip, the dinosaur winked at only one person. # Who did the dinosaur wink at? = Nadia|the guard|the teacher`,
    `The Lighthouse Letters
A bottle washed up at Theo's feet. The message inside said, "Our light has gone out. Ships are in danger. Please hurry." It was signed by the lighthouse keeper. # Why did the keeper need help? = The light had gone out.|He had lost a bottle.|His boat was too slow.
Theo and his grandmother rowed to the island. The door was open, but nobody answered. On the table sat a warm cup of tea. # What did the tea show? = Someone was there not long ago.|The keeper did not like hot tea at all.|Nobody lived there.
A thumping sound came from upstairs. They climbed one hundred steps. The keeper was stuck behind a jammed door, shouting himself hoarse. # What was the thumping? = the keeper at the door|the waves|a loose window in the wind
Together they pulled the door open. "The lamp is fine," the keeper said, "but the mirror that turns the beam is cracked." Grandmother opened her handbag and took out a small round mirror. # What was broken? = the mirror|the lamp|the stairs
The beam swept across the water just as a ship came near the rocks. It turned away in time. A week later, another bottle arrived. This one said only, "Thank you, from forty sailors." # Who sent the second bottle? = the ship's crew|the keeper|Grandmother`,
  ],
  [
    `The Clockmaker's Apprentice
The clockmaker left Ines one rule: never wind the clock without hands. He did not say why. That evening, alone in the shop, she noticed it was already ticking. # What is strange about the clock? = It ticks, though nobody should have wound it.|It is too expensive for the little shop to sell.|It shows the wrong time.
She held a candle close. Instead of numbers, the dial had names. The clockmaker's was near the top, and next to it, freshly painted, was her own. # What can we guess from the fresh paint? = Her name was added not long ago.|The clock had just arrived in the shop.|Ines had painted it.
When the clockmaker returned, he looked relieved rather than angry. "Every keeper before me tried to stop it," he said. "You only looked. That is why it chose you." # Why was Ines chosen? = She was curious but careful.|She broke the rule.|She was the only one left.
"It does not measure time," he explained. "It measures attention. Each tick is someone, somewhere, truly listening." Ines listened. The ticking slowed until it matched her breath. # What does the clock measure? = how closely people listen|the hours of the day|how old people are
Years later, a boy asked about the clock without hands. Ines smiled and gave him one rule. She did not say why. # Why did Ines not explain? = She wanted to see what he would do.|She had forgotten the reason for the rule.|She was angry with him.`,
    `The Cartographer's Error
The famous map showed an island where there was only open sea. Sailors had mocked the error for a century. Professor Adeyemi was not laughing. The coastline was far too detailed to be a mistake. # Why did the professor doubt it was a mistake? = It was drawn in great detail.|It was older than all the other maps.|Sailors had visited it.
In the archive she found the mapmaker's diary. One page had been cut out neatly, and the next began, "They have agreed to keep silent, and so shall I." # What does the missing page suggest? = Someone wanted to hide something.|The diary was badly made.|The mapmaker ran out of paper.
Her assistant noticed that the paper still held faint dents from the missing page. Shading it softly with a pencil, they read: "low tide, once in nineteen years." # How did they read the missing page? = by shading the dents it left|by finding it in a drawer|by asking a sailor
She checked the tables twice. The last such tide had been eighteen years and eleven months ago. She closed the diary and booked a boat. # Why did she book a boat right away? = The tide would come in a month.|The archive was closing for the summer.|She wanted a vacation.
The sea drew back at dawn, and the island rose, dripping and green with weed. On the highest rock was a carved message: "Now you must decide whether to tell." # What choice did she face? = whether to share the secret|whether to sell the map|whether to learn to sail`,
  ],
].map(band =>
  band.map(t => {
    const [title, ...pages] = t.split('\n');
    return {
      title,
      pages: pages.map(p => {
        const [text, q] = p.split(' # '),
          [ask, opts] = q.split(' = ');
        return { text, ask, opts: opts.split('|') };
      }),
    };
  }),
);
const taleBand = level => Math.min(TALES.length - 1, level >> 1);
// tale: { band, n, page, read }. A story is always finished before the next one starts, then unread ones come first.
const cleanTale = t => {
  const band = int(t?.band, TALES.length - 1),
    n = int(t?.n, 1);
  return (
    t && { band, n, page: int(t.page, TALES[band][n].pages.length - 1), read: (Array.isArray(t.read) ? t.read : []).map(String).slice(-20) }
  );
};
function nextTale(level, read = []) {
  const band = taleBand(level),
    n = TALES[band].findIndex((_, i) => !read.includes(`${band}-${i}`));
  return { band, n: Math.max(0, n), page: 0, read: n < 0 ? read.filter(x => !x.startsWith(band + '-')) : read };
}
function taleQuestion(tale) {
  const { title, pages } = TALES[tale.band][tale.n],
    p = pages[tale.page];
  return {
    key: p.text,
    ask: `📖 ${title}: page ${tale.page + 1} of ${pages.length}`,
    prompt: p.text,
    question: p.ask,
    style: 'story',
    answer: p.opts[0],
    opts: shuffle(p.opts.map(word => ({ word }))),
    say: `${p.text} ${p.ask}`,
    after: p.opts[0],
    subject: 'read',
    level: Math.max(1, tale.band * 2),
    hard: true,
    story: true,
    tale: true,
  };
}
// After the page is answered: returns [the new place in the story, was that the end?]
function turnPage(tale, level) {
  if (tale.page + 1 < TALES[tale.band][tale.n].pages.length) return [{ ...tale, page: tale.page + 1 }, false];
  return [nextTale(level, [...tale.read, `${tale.band}-${tale.n}`]), true];
}
