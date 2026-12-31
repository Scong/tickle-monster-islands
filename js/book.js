// The Big Book: the one story behind the whole game. Each monster you befriend gives back the next page.
//
// SPOILERS. Pip keeps a book, and everyone in the valley lives in it. A storm blew the pages away, and the monsters went with them.
// The ink got wet, so they forgot who they are, and a good laugh brings it back. Fig the fox pirate is blamed, and did not do it.
// The storm is Puff, a small cloud who can not read yet, because the letters will not sit still. Puff only wanted to know the end.
// At the end Puff says "Again!", and that is why there are more rounds. Each round is changed by an idea of Puff's.
// The secret rooms are where Puff hid the best bits, with notes that get longer as Puff learns to read.
// The last page of all: the book was blank until you came. You did the things in it, so it is yours.
//
// Pages 1 to 11 go with the first 11 islands. After that there is one more page for each round won.
// Each page is written three times, like the letters: for levels 1 and 2, for 3 to 5, and for 6 and up.
const PAGE_TITLES = [
  'The Big Gust',
  'Fig and the Net',
  'Wet Spots',
  'An Odd Stack',
  'Ask Fig',
  'A Drip in Bed',
  'It Will Not Let Up',
  'Let It In',
  'On the Rug',
  'It Was Me',
  'The End?',
  'Mix It Up',
  'Puff Hid the Sun',
  'Big, Big, Big',
  'Drip, Drip, Clink',
  'As Big as a Bug',
  'Puff Has a Pen',
  'The Blank Book',
];
const FIRST_PAGE = 'Pip has a big book. It got wet, and the bits are not in it! Can you get them?'; // before any page is found
const FIRST_READ = 11; // pages in the first round
const page = s => {
  const [text, rest] = s.split('#').map(x => x.trim()),
    [ask, opts] = rest.split('=').map(x => x.trim());
  return { text, ask, opts: opts.split('|') };
};
const BOOK = [
  `Pip has a big book. You can sit and read it. But it got wet! It got bad! Up, up, up go the bits of the book. # What did Pip have? = a big book|a red van|ten cups
Fig has a big hat. Fig has a big, big tub. "I can get the bits of the book," said Fig. "Hop in!" # What can Fig get? = the bits of the book|a bun|a pet pig
We got a bit of the book. It is wet! But the sun is up, and the mud is not wet. "Did you do it, Fig?" "No," said Fig. # What is wet? = the bit of the book|the mud|the sun
We got in a hut. It has six bits of the book in it. A cat is on it. A pig is on it. But the bits you read? No, not in the hut! # What was in the hut? = the cat bit and the pig bit|the bits you read|a fox and a hen
"Fig did it!" said Mud Blob. "Did you ask me?" said Fig. We go to the tub. Not a bit of it is wet. "I was bad to you," said Mud Blob. But Fig is not mad. Hug! # Did Fig do it? = No, it was not Fig.|Yes, it was Fig.|Yes, Fig and a pig.
The sun is not up. Pip has a nap. Pit, pat! I get wet on my leg. "Can you read it to me?" it said. I got up, but it ran! # What did it say? = Can you read it to me?|Can you get me a bun?|Go to bed!
It is wet on the tub, and Fig is mad. But I read to Fig, and it is not so wet! I do not read. It is wet! I read. It is not wet! # When is it not wet? = when I read|when I nap|when Fig is mad
"I bet it is not bad," said Pip. "I bet it is sad. Let it in. Read to it." So we set a big red rug on top of the hut, and we sat. # What did Pip say? = It is not bad. It is sad.|It is hot. Get a fan!|It is a bug. Run!
I sat on the rug, and I read. I did not get up. I did not yell. Pit, pat. It sat on the rug. It was not big. It was not bad. It was Puff. # Who sat on the rug? = Puff|a big bad dog|Dad
"It was me," said Puff. "I can not read. It hops! It zips! I was sad, and I got mad, and up go the bits." "I get it," said Fig. "It hops on me. You can sit on my lap." # Why was Puff sad? = Puff can not read yet.|Puff had no hat.|Puff got a cut.
It is the end of the book. I read it to Puff. Puff is up on my lap. "Read it to me!" said Puff. "Do it! Do it!" And up, up, up go the bits. Pip is not mad. "Hop in!" said Fig. # What did Puff want? = to read the book again|to go to bed|to be bad
Puff can read a bit! "Go, pig, go!" said Puff. "But I get it. I can tell! It is not fun if I can tell. Let me mix it up!" # What did Puff do? = Puff did a big mix.|Puff got in a van.|Puff had a nap.
"It is fun to read in bed," said Puff. So Puff hid the sun. Bam! Fig hit a log. But Pip lit up, and we sat and read. # Who lit up? = Pip|the log|a bug
"It hops if it is not big," said Puff. "If it is big, I can read it!" So Puff got the book to be as big as a bus. But the pals in the book got big, big, big! # What got big? = the book and the pals|a bun|the mud
Puff read to me! It was a lot, and Puff did it. "Yes, Puff!" I said. Puff got so wet. "I am not sad," said Puff. "I am so up, I get wet!" Pit, pat, 💎! # Is Puff sad? = No, Puff is not sad.|Yes, Puff is sad.|Yes, Puff is mad.
"I can not get up to the book," said a bug. "I am not big." So Puff got us to be as big as the bug. We sat on a nut, and Puff read to us. # Where did we sit? = on a nut|in a van|on a bed
Puff has a pen and a pad! "I can do a bit of the book," said Puff. "If it is a box and you can not get in, I did it! Is it fun?" "Yes, Puff. It is." # What has Puff got? = a pen and a pad|a pot and a lid|a cat and a dog
Puff read us the book, and Puff got to the end. "Did you do it, Pip?" "No," said Pip. "It had not a dot in it. You ran. You read. You got us a hug. And it got in the book! It is not my book. It is you." # Who is in the book? = you|a red hen|ten men`,
  `Pip has a big, big book. My friends are in it. Then the wind hit! It bent the trunk. It split the book. Bits of the book went up, up, up. And when they went, my friends went with them. # What did the wind do? = It split the book.|It sang a song.|It shut the shop.
A fox in a black hat stands on a ship. "I am Fig," she said. "I went to fish, and this was in my net." It was a bit of the book! "I will help you. But I want you to read it to me." # What does Fig want? = to have the book read to her|a big fish|a hat from the shop
This bit of the book is wet. But the grass is not wet. There was not a drop on it! The spots are just on the book. "I think a sad thing sat on it," said Pip. # Why is it odd that the book is wet? = The grass is not wet.|It is a red book.|Fig can swim.
There is an odd stack in the den. It is bits of the book! One has a duck on it. One has a ship on it. But the bits you have to read are not there. "Who is it that does not want to read?" said Fig. # What was not in the stack? = the bits you have to read|the bit with the duck|the bit with the ship
"Fig did it! She has a black hat," said Sand Grump. "A hat is not a bad thing," said Pip. "Did you ask Fig?" So we went to ask. Fig lifts the lid of the chest. Not one thing is wet. "I was wrong," said Sand Grump. "I am glad you did ask," said Fig. # What did Sand Grump get wrong? = He said it was Fig.|He lost his lunch.|He fell off the ship.
I was in bed. Then I felt a drip on my neck. "What is next in the book?" it said, as soft as a hush. I sat up. "Who is there?" But it went. It left one wet spot on the rug. # What did it want to do? = get to the next bit of the book|get in the bath|get rid of the rug
The wind is at the back of the ship. If we go left, it will go left. "I can not get rid of it!" said Fig. So I read to Fig, and the wind fell. I had to stop, and the wind got up. Then I read, and it fell! # When does the wind stop? = when I read|when we go left|when Fig is mad
"That is not a bad wind," said Pip. "It wants to get to the end of the book, and it has no one to ask." "Then we will not hunt it," said Fig. "We will ask it in." So we put a rug on the hill, and we left a lamp on. # What will they do? = ask the wind in|hunt the wind|run from the wind
I sat on the rug and read. When I got stuck, I went back, and then I got it. Drip, drip. A soft black puff sat on the end of the rug. It was as big as a cat. "Do not stop," it said. "You got stuck, and then you got it! Can I do that?" # What did I do when I got stuck? = I went back.|I ran off.|I shut the book.
"I am Puff," it said. "The wind was me. When I want to read, the b and the d jump and swap. I was so sad that I got mad. I went huff, just to get to the end. And it split." No one said a thing. Then Fig said, "They jump when I read, too. We can do it as a crew." # Why did Puff huff? = to get to the end of the book|to sink the ship|to get a hat
It is the last bit of the book, and my friends are back. I read it to them. "The end," I said. Then Puff said, "Again!" Huff! Up went the book, and up went my friends. But they had a big grin! "Again!" said Fig. "Get on the ship!" # Why did Puff do it this time? = to read it again with us|to be bad to Fig|to get the ship wet
"Big! Red! Hen! I can read that!" said Puff. "But I can tell what is next. That is not much fun. Let me mix it up!" So if a friend naps when you think it will jump, that was Puff. # Why did Puff mix it up? = It is fun when you can not tell what is next.|Puff was mad at Fig.|Puff lost the end.
"Kids get to read in bed when the sun is gone," said Puff. "I want that!" So Puff hid the sun. Bump! Fig hit a rock. Then Pip lit up from top to end, and we sat and read in the soft red glint. # How did we get to read? = Pip lit up.|Fig hit a rock.|The sun was up.
"I have a trick!" said Puff. "When it is big, it does not jump. I stop at one, and then I go to the next." So Puff went huff, and the book got as big as a shed. But my friends are in that book! They got big from top to end. # When can Puff read best? = when it is big|when it is wet|when it is in a shed
Puff sat on the deck and read to us. When Puff got stuck, Puff went back, and then got it. No one had to help. At the end, drops fell from Puff. "Are you sad?" I said. "No! I am so glad that I drip!" And the drops went clink, clink, clink. # Why did Puff drip? = Puff was glad.|Puff was sad.|Puff fell in the pond.
A bug wants to read with us, but it can not get up on the bench. "I was left at the back as well," said Puff. "It is no fun." So Puff went huff, and we shrank! We sat with the bug on a nut shell, and Puff read to it. # Why did Puff help the bug? = Puff was left at the back as well.|The bug had a big ship.|Pip was mad at the bug.
Puff has a pen! "I want to do some of the book," said Puff. "I put in locks and traps and a trick with bells. You will think and think. Then you will jump up and yell, I got it!" "That is the best thing a book can do," said Pip. # What does Puff want you to do? = think|nap|give up
Puff read the book to us, from top to end. "Pip, who did this book?" said Puff. "Was it you?" "No," said Pip. "It was blank! Then a friend got to us and read, and did not give up. As they did it, it went in the book." Pip put it in my hands. "It is not my book. It is your book." # Who did the things in the book? = you did|the wind did|Fig did`,
  `Pip is older than the hills and wider than a cottage, and Pip keeps the Big Book. Everyone in the valley lives inside its pages. One night a howling storm tore the book apart. When the pages flew away, everyone on them flew too, and the wet ink made them forget who they were. "Laughter dries ink," said Pip. "It always has." # Why did the monsters forget who they were? = The ink on their pages got wet.|They had been asleep for a year.|Pip told them to forget.
Captain Fig is a fox, a pirate and an excellent baker. She hauled a soggy page out of her fishing net and squinted at it for a long time. "I'll sail you anywhere," she said at last. "My price is this: you read the pages out loud." She did not explain why, and she went rather pink when I asked. # What might Captain Fig be hiding? = Reading is not easy for her.|She stole the page herself.|She cannot really sail.
This page was dripping, yet the grass around it was perfectly dry. Pip bent down and tasted one of the drops. "Salty," Pip murmured. "Rain isn't salty." Then Pip went quiet, the way old things do when they have understood something and would like you to get there on your own. # What do the salty drops tell us? = Someone had been crying on the page.|The page had been lost at sea.|Pip spilled the soup.
Under the castle stairs we found a neat stack of missing pages. There was the page with the duck, the page with the ship, and the page with the picnic. Every one had a picture on it. The pages that were only words had been left outside in a heap. "A thief who doesn't want the words?" said Fig. "What kind of thief is that?" # What is the best guess about whoever made the stack? = They like the story but cannot read the words.|They are planning to sell the pictures.|They have never seen a duck.
By morning everyone had decided that the pirate did it. She had the net, the hat and the ship. "Those are reasons to wonder," said Pip. "They are not reasons to be sure." So we went and asked her. Fig opened every chest on board, and there was nothing inside but flour. The monsters were ashamed. Fig baked them all a pie, which made them feel even worse. # Why did the pie make the monsters feel worse? = Fig was kind after they were unfair to her.|The pie was burned on the bottom.|They had wanted cake.
I woke up because something had dripped on my nose. The lamp was out. "What happens next?" whispered a voice, so close that it tickled. "In the story. You stopped at the good part." By the time I found the matches, there was only a small puddle on the floor, and the window was swinging. # What does the visitor want? = to hear more of the story|to steal the lamp|to scare everyone away
The storm chased our ship for three days. It turned when we turned. On the third night I read to the crew to keep them calm, and the thunder stopped in the middle of a rumble. I closed the book, and it started again. I opened the book. Silence. Fig looked up at the sky. "It isn't chasing us," she said slowly. "It's following the story." # How did Fig work it out? = The storm went quiet whenever the book was read.|She found the answer on an old map.|The storm told her its name.
"We could trap it," said Sand Grump. "We could," Pip agreed, "and then we would have a sad storm in a box." Nobody spoke for a while. In the end we carried a rug, a lamp and a plate of buns to the top of the hill. We left one place empty. That was the entire plan. # Why did they leave one place empty? = to invite the storm to sit with them|because somebody was late|so that there was room to run
I read slowly. When a word beat me, I went back and tried again, and I didn't pretend otherwise. Somewhere behind me it began to drizzle. I kept my eyes on the page. A cloud no bigger than a cat had settled on the empty place, holding very still. "You got one wrong," it said, amazed. "And you just kept going. Are you allowed to do that?" # What surprised the little cloud? = Making a mistake did not stop the reader.|The rug was already warm.|The reader never made mistakes.
"My name is Puff," said the cloud. "I'm the storm. When I look at a page, the letters swim about, and everybody else makes it look so easy. I only wanted to know the ending. I blew to turn the page, and I blew too hard." Nobody shouted. Captain Fig took off her hat. "They swim for me too," she said. "I have been a captain for thirty years, and I'll tell you what I do. I go slowly, and I don't sail alone." # Why does Fig tell Puff about herself? = so that Puff knows it is not the only one|so that Puff will leave the ship|because she wants to win
We put the last page back, and I read the whole thing to Puff, right to the end. All my friends were home. The book was finished. For a moment there was only the sound of the sea. Then a very small voice said, "Again?" Puff took a deep breath. Pages went everywhere, and so did the monsters, whooping. Pip sighed happily. "Nobody ever learned to love a book by reading it once," said Pip. "Captain, your ship." # Why does Pip not mind this time? = A good story is worth reading again.|Pip did not like those pages.|The ship needed repairs anyway.
Puff can read eleven words now, and uses them constantly. But there was a problem. "I know what everybody does next," Puff complained. "That isn't a story. That's a list." So Puff shuffled the monsters' moods when nobody was looking. "Now you'll have to pay attention," said Puff, extremely pleased. So would I be, if I had just discovered what surprises are for. # What did Puff discover about stories? = Not knowing what comes next is part of the fun.|Lists are better than stories.|Eleven words are enough.
"In books, people are read to at bedtime," Puff announced, and pulled the night over the valley like a blanket. It was a lovely idea. It was also dark, and Captain Fig walked into a tree. Then Pip began to glow, softly at first, from the edges in. "I didn't know you could do that," said Puff. "Neither did I," said Pip. "Nobody ever needed me to." # What did the dark help Pip to find out? = Pip could light the way for others.|Pip was afraid of the night.|Pip could walk.
Puff has made a discovery. When the letters are enormous, they hold still, and when you slide a finger under them, they march in a line. "Why did no one tell me you're allowed to make it easier?" So Puff blew the whole book up to the size of a barn. We had forgotten that the monsters live in it. They have never been so tall, or so smug. # What does Puff learn about making reading easier? = Using a trick that helps is allowed.|Only small letters are real reading.|Monsters should read more.
Tonight Puff read us a whole page. It took eleven minutes, and nobody helped, because nobody was asked to. When it was over, Puff burst into tears. "You're sad!" cried Lava Lump. "I'm not!" sobbed Puff. "It's just that there isn't enough room in me!" The drops hit the deck and rang like bells, and when we looked down, they were jewels. # Why is Puff crying? = Puff is proud and very happy.|The page was too long.|Lava Lump was unkind.
A beetle asked if it could join in, but it could not see over the edge of the page. The monsters said it could listen from down there. Puff went dark gray. "I know all about listening from down there," said Puff, and breathed in instead of out. Down we went, until the clover stood over us like trees. Puff read the story from the top of an acorn, and the beetle had the best seat. # Why did Puff turn dark gray? = Puff remembered being left out.|It was about to rain anyway.|Puff disliked the beetle.
Puff has started writing. There are locks in the book now, and codes, and a riddle that made Moon Munch lie down. "Is it too hard?" asked Puff, peering at my face. "I wanted it to be hard in the way that turns nice at the end." I told Puff that this was the best description of reading I had ever heard. Puff wrote it down. # What does Puff want the puzzles to feel like? = hard at first, and then a pleasure|easy from the start|impossible for monsters
Puff read us the whole book. It took all evening, and we would not have missed a word. "Pip," said Puff at the end, "who wrote it?" Pip opened the cover, where the writer's name should be. "I only keep it," said Pip. "This book was blank. Then somebody came up the beach, slowly, one word at a time, and made friends with everyone they met. Each thing they did became a page. I have been waiting for the right moment to give it back." And Pip held the book out to me. # Who has been writing the Big Book all along? = the person who is reading it|Captain Fig, in secret|the storm`,
].map(band => band.split('\n').map(page));
// The notes in the secret rooms, in the order you find them: [for levels 1 and 2, for everyone else].
const WET_NOTES = [
  ['Hi.', 'Hi. It is me.'],
  ['I can not read it yet.', 'I kept the one with the duck. I can not read the rest.'],
  [
    'I sat on top of the hut. You read, and I got to the end of it!',
    'I sit on top of the hut when you read. Do not stop to look at the drips.',
  ],
  ['It hops. If I tap it, it is not so bad.', 'The b and the d still swap. So I put my thumb on them, and they sit.'],
  ['Pig. Pig! I can read pig!', 'I can read pig! It was on a box. It was on a bus. Pig is in so many spots!'],
  ['I got ten bad. I got six bad. Yes! I got six in a run!', 'I got ten of them wrong. Then six. Then two. I do not get mad at the ten.'],
  [
    'I hid the top bit in a box. It is so it can not get wet. But I am wet!',
    'I hid the best bit in this den so that the wind can not get it. Then I felt silly. I am the wind.',
  ],
  [
    'It was a bad go. Fig had a bun. We sat. It was not so bad.',
    'I did not want to read, so I did not. Fig had a bun and we split it. Then I did want to.',
  ],
  [
    'I read to a bug. It did not get up. It sat to the end!',
    'I read to a bug, and it did not go until the end. I think it is my best friend.',
  ],
  [
    'Mud Blob is sad. So I read to him. I did it! Me!',
    'Mud Blob was sad, so I read to him. I did not know that I can be the one who does that.',
  ],
  [
    'If you get sad, and it hops and it zips, sit on the rug. I can sit on it. I can read to you.',
    'You read to me when I was wet and mad and did not ask well. If you get stuck, sit on the rug. I will be there. Love from Puff.',
  ],
];
// What the small cloud says when it is tapped: [easy, full]. First before you have met, when it will not say who it is, and then after.
const CLOUD_SAYS = [
  [
    ['It is not me! I am a bit of fog!', 'You did not spot me. I am just a bit of fog.'],
    ['Do not get up! You are at the fun bit!', 'Do not stop! That was the best bit!'],
    ['Is it the end? Do not tell me!', 'Do not tell me the end! No, do! No, do not!'],
    ['Pit, pat? It is not me. It is a bug.', 'That drip was not me. It was a fish.'],
  ],
  [
    ['Hi! It is me!', 'It is me! I got you wet. That is how I hug.'],
    ['I can read "hat"! Ask me!', 'I can read "stop"! So I did.'],
    ['I am up on top! I can nod at you!', 'I am up on top. I can spot all of my friends!'],
  ],
];
const pageId = n => `b-${n}`;
// The next page this player has not read, from 1, or 0 if it is not time for one yet. rounds: how many have been won.
const nextPage = (notes, rounds) => {
  const n = PAGE_TITLES.findIndex((_, i) => !notes.includes(pageId(i + 1))) + 1;
  return n <= FIRST_READ + rounds ? n : 0;
};
function bookQuestion(n, band) {
  const { text, ask, opts } = BOOK[band][n - 1];
  return {
    key: text,
    ask: `📖 The Big Book, page ${n}: ${PAGE_TITLES[n - 1]}`,
    prompt: text,
    question: ask,
    style: 'story',
    answer: opts[0],
    opts: shuffle(opts.map(word => ({ word }))),
    say: `${text} ${ask}`,
    after: opts[0],
    subject: 'read',
    level: [1, 4, 8][band],
    hard: true,
    story: true,
    tale: true,
    page: n,
  };
}
