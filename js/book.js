// The Big Book: the one story behind the whole game. Each monster you befriend gives back the next page.
//
// SPOILERS. Pip keeps a book, and everyone in the valley lives in it. A storm blew the pages away, and the monsters went with them.
// The ink got wet, so they forgot who they are, and a good laugh brings it back.
// Captain Fig, a fox with a bakery boat, is blamed for pages 3 to 6. She is wet, the picture pages turn up on her ship, and she is hiding something.
// What she hides is that she can hardly read: she held a page upside down, and her lists are drawings.
// The storm is Puff, a small cloud who can not read either, because the letters will not sit still. Puff only wanted to know the end.
// Puff saw the upside down page and left Fig the pictures as a present, so the worst clue against her was a kindness.
// Fig's buns are terrible. The monsters eat them to say sorry, and Puff is the first who ever liked one.
// The last page is blank, and it always was: the book wrote itself from what you did, so it is yours.
// You end it on the rug with everyone (FINALE, js/ending.js), and Fig, who hid that she can hardly read, reads the last line out loud.
// Everyone stays home. Then Puff says "Again!" and wants to make Book Two. The monsters go and hide in it for fun, and that is why there are more rounds.
// Each round is changed by an idea of Puff's.
// The secret rooms are where Puff hid the best bits, with notes that get longer as Puff learns to read.
// The last page of all: Puff's book is done, and one more blank book waits for somebody whose letters swim.
//
// Each island also has a clue in its chest (CHEST) and a line from Fig or Pip (HAIL). They tease the page and never name Puff before page 9.
// Pages 1 to 11 go with the first 11 islands. After that there is one more page for each round won.
// Each page is written three times, like the letters: for levels 1 and 2, for 3 to 5, and for 6 and up. Pip tells part of the first two (PIP_TELLS).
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
  'The Last Page',
  'Mix It Up',
  'Puff Hid the Sun',
  'Big, Big, Big',
  'Drip, Drip, Clink',
  'As Big as a Bug',
  'Puff Has a Pen',
  'One Last Book',
];
const FIRST_PAGE = 'Pip has a big book. It got wet, and the bits are not in it! Can you get them?'; // before any page is found
const FIRST_READ = 11; // pages in the first round
const page = s => {
  const [text, rest] = s.split('#').map(x => x.trim()),
    [ask, opts] = rest.split('=').map(x => x.trim());
  return { text, ask: ask.replace('*', ''), opts: opts.split('|'), vote: ask[0] === '*' }; // a vote has no wrong answer
};
// Short words can not tell a story, so for levels 1 to 5 Pip tells it out loud, and the reader has the moment that matters.
// The question is about what was read, never about what Pip said. From level 6 up the page is read whole.
const PIP_TELLS = [
  'I am Pip, and I keep the Big Book. Everyone in our valley lives in its pages. Then one night, a storm came. It blew the pages away, and it blew my friends away with them! By morning, only the cover was left. You and I looked inside.',
  'You said that you would help me. So you went down to the sea, and there was a ship. The captain was a fox in a big black hat. Her name was Fig, and she called her ship the tub. She gave you a bun, and it was as hard as a rock. Then she held up something wet. It was a page of my book!',
  'The next page was on the beach. The sand was dry. The grass was dry. But the page was dripping wet! How could that be? We all looked around. And there stood Captain Fig, right behind us.',
  'That night, we went to get a blanket from the back of the ship. Under it was a heap of pages! They were our lost pages, and every one was a picture. Nobody said a word. We all turned to look at Fig.',
  'By morning, everyone was sure that Fig took the pages. But being sure is not the same as knowing. Has anybody asked her? I said. Nobody had. So you went and sat down next to Fig.',
  'That night, you were the only one who stayed on the ship with Fig. She snores like a bear. You were nearly asleep when something cold dripped on your nose. Then a small voice spoke, right by your ear.',
  'You told everyone about the voice in the night. My friends felt very bad. They said sorry to Fig, and each of them ate one of her awful buns. Then a storm came up behind the ship. When we turned, it turned. Read to us, I said, and we will all feel better.',
  'So now we knew. The storm was not chasing us. It was listening! It was all alone out there in the dark, and it could only hear our story through the wall. What should we do?',
  'We sat on the rug at the top of the hill, and we waited. You opened the book and began to read. Behind you, something small came closer. It was very quiet. Then it sat down in the empty spot.',
  'Nobody ran, and nobody shouted. It was only a little cloud, and it was shaking. I am the storm, it said. It had looked at our book, but the letters would not sit still. It only wanted to know the end, so it blew on the page. It blew much too hard. Then Fig asked one more thing. Why did you put the pictures on my ship?',
  "There was one page still to find. It was the last page, and nobody has ever read it. Where was it? It was inside one of Captain Fig's buns! You brushed off the crumbs. We all leaned in to see how the story ends.",
  'Puff read a little more each day. Then one morning, Puff read a whole page with no help at all. You would think that Puff was happy. But Puff looked at the page and frowned.',
  'Puff had heard that children are read to at bedtime, in the dark. What a lovely idea! So Puff hid the sun, right in the middle of the day. Now nobody could see a thing.',
  'Small words were still hard for Puff. They wiggled, and they hopped. Then one day, Puff looked at a big sign, and the words sat still! That gave Puff an idea. Puff took a deep breath, and blew into my book.',
  'One night, Puff did not ask you to read. Puff wanted to read to us! It took a long time, and some of the words were hard. We did not help, because Puff did not want us to. And at the end, big drops fell from Puff.',
  'We were all reading on the rug when we heard a tiny voice. It was a bug! It wanted to hear the story too. But it was so small that it could not see over the edge of the page.',
  'Now Puff could read, but Puff wanted more. Puff wanted to write! So Fig gave Puff a pen, and I gave Puff some paper. All night long we heard it. Scratch, scratch, scratch!',
  'Puff wrote for a long, long time. Then one evening, Puff came to the rug with a whole new book. On the front, in very big letters, it said, By Puff. Puff read it to us, from the first page to the last. I put it on the shelf, next to yours. And then I took down one more book.',
];
const BOOK = [
  `It is wet! It is a mess! A bug is in it! "My pals are not in it," said Pip. "And look! The end is not in it!" # What is not in the book? = the end|a bug|a wet bit
"Look!" said Fig. "It is a pig in a hat!" But its legs are up! "Um, Fig? The top is not on top," I said. "I know!" said Fig. But Fig got red. # What did I tell Fig? = The top is not on top.|The pig is not big.|The hat is not red.
Fig is wet! Her hat is wet. Her legs are wet. "It was you!" said Mud Blob. "No!" said Fig. "My tub got a gap in it. I had to get in and fix it!" # Why is Fig wet? = She had to fix the tub.|She sat in the mud.|She hid in a bog.
"You hid them!" said Mud Blob. "No!" said Fig. "I do not know how I got them!" Fig had a look at the cat. Fig had a look at the pig. But Fig did not look at me. # *Did Fig do it? You tell me! = Yes, I bet it was Fig.|No, it was not Fig.|I can not tell yet.
"Did you do it?" I said. "No," said Fig. "But I can not tell you all of it. You can get mad at me." "I am not mad," I said. So we sat, and we had a bun. # What did Fig tell me? = She did not do it.|She did it.|Mud Blob did it.
"Can you read to me?" it said. "You got to the fun bit!" I sat up. "Is it you, Fig?" But Fig was in her bed. Hum, hum, hum! So it was not Fig! It ran, and it got my rug wet. # What did it ask me to do? = read to it|hum to it|get in bed
I read, and the sun was out. I had a bun, and it got wet! I read again, and the sun was out again! "Look!" said Fig. "It is not mad at us. It is a fan of the book!" # When was the sun out? = when I read|when I had a bun|when Fig got mad
"Get it in a box!" said Mud Blob. "No!" said Fig. "It can not be fun in a box. Let it sit on the rug!" So we all sat on the rug. "Mud Blob, do not sit on top of me!" said Fig. "It has to fit, too!" # What did Fig want to do? = let it sit on the rug|get it in a box|nap on the rug
I did not get a bit of it. So I read the bit again, and I got it! "Yum!" It had a bun! It was not big. It was not bad. "I am Puff," it said. "You did not get it, and you read it again! Can I do it, too?" # I did not get a bit of it. What did I do? = I read it again.|I had a bun.|I hid the book.
"The top was not on top," said Puff. "So I know you can not read it, Fig. And I can not read it! So I got you the fun bits to look at." Fig got red. "Yes," said Fig. "I can not read it." And Puff got a big hug. # Why did Puff get Fig the fun bits? = to be a pal|to be bad|to get a bun
It had not a dot on it! "Did I get it wet?" said Puff. "No," said Pip. "It is not the end yet! Look at the book. You ran, and you read, and you got my pals. So it is not my book. You did it!" "But how can it end?" said Puff. "Get the rug," I said. # Who did the book? = I did!|Pip did!|Puff did!
"I can tell how it can end," said Puff. "It is not fun if I can tell. Let me mix it up!" So Mud Blob had to hop, and Fig had to hum. "Yes!" said Puff. "I can not tell at all!" # Why did Puff mix it up? = to be fun|to be bad|to fix the tub
Bam! Fig hit a log. "I can not read," I said. "The sun is not up!" But look at Pip! Pip is all lit up! "I did not know I can do it!" said Pip. So we sat and read. # How did we get to read? = Pip lit up.|Fig lit a log.|The sun got up.
It got big! It got as big as a bus! "I can read it!" said Puff. "It is so big, it can not hop." But my pals are in the book. Look! Mud Blob is as big as a hut! # Why can Puff read it? = It is big.|It is red.|It is wet.
"Are you sad?" I said. "No!" said Puff. "I did not get it, and I read it again, and I got to the end. I did it! I am so up, I get wet!" Pit, pat, 💎! # Why did Puff get wet? = Puff did it!|Puff is sad.|Puff sat in the tub.
"I am not big," said the bug. "I can not look in the book." Puff got sad, too. So Puff got us to be as big as a bug! We sat on a nut, and Puff read to us all. # What did Puff do? = Puff got us as big as the bug.|Puff got the bug a hat.|Puff got the bug to be big.
"Look! I did a bit of the book," said Puff. "It has a box in it, and you can not get in. You look and look. You get mad! And you look again, and you get in! Is it fun?" "Yes, Puff," I said. "It is a lot of fun." # What did Puff put in the book? = a box|a bun|a bus
I had a look in it. It had not a dot in it! "Who can get it?" said Puff. "I do not know yet," said Pip. "A pal who is sad, and can not read yet." Puff ran to the rug. "Sit up, Mud Blob!" said Puff. "The rug has to get a gap in it again!" # Who can get the book? = a pal who can not read yet|a pal who is mad at Pip|Mud Blob`,
  `The book was wet, and a frog sat in it! "My friends are not in it," said Pip. "And they will not know who they are! But look at this. The end is gone as well." # What is gone from the book? = the end|the frog|a wet spot
"Look at this!" said Fig. "It is a pig in a hat." But its legs were up! "Um, Fig? The top is not on top," I said. "I know that!" said Fig, and she got red. "It was a test. I will let you on my ship. But you have to read to me." # What does Fig want me to do? = read to her|get her a pig|fix her hat
Fig was as wet as a fish! Drip, drip, drip, went her hat. "It was you!" said Sand Grump. "What? No!" said Fig. "My ship had a crack in it. I had to jump in and plug it with a bun!" # Why was Fig so wet? = She had to fix the ship.|She went to get a fish.|She fell on the sand.
"You hid them!" said Sand Grump. "I did not!" said Fig. "I do not know how they got there." She had a look at the duck. She had a look at the king with ten chins. But she did not look at me. # *Did Fig do it? What do you think? = Yes, I think it was Fig.|No, I do not think it was Fig.|I can not tell yet.
"Did you do it?" I said. "No," said Fig. "But there is one thing I can not tell you yet." My friends were still mad. They went off to camp on the sand. It was as black as ink out there. So Fig left a lamp on for them. # Why did Fig put a lamp on? = to help my friends|to get a fish|to read a book
"What is next?" it said. "You had to stop at the best bit!" "Is that you, Fig?" I said. HONK! That was Fig, and she was still in her bed. So it was not Fig! I lit the lamp, but it was gone. The rug had a big wet spot on it. # How do I know it was not Fig? = She was still in her bed.|She was wet.|She had the lamp.
I read, and the wind fell. I had to stop for a drink, and the wind got up! I read, and it fell again. I shut the book. CRASH! "It is not mad at us," said Fig. "It wants to know what is next!" # When does the wind stop? = when I read|when I have a drink|when I shut the book
"Let us trap it in a box!" said Sand Grump. "Then we have a sad wind in a box," said Pip. "I know what it is to be left out of a book," said Fig. Then she got red. "That is, let us ask it in." So we put a rug on the hill, with a lamp and a bun. We all sat, and we left one spot. # Who is the spot for? = the wind|Sand Grump|Fig
I got stuck. So I went back, and then I got it. Drip, drip. I had a look, and there sat a soft black puff, as big as a cat. CRUNCH! "Yum," it said. "This is the best bun!" No one had said that yet. Fig had to sit. "You got stuck," it said to me, "and you did not stop. Can I do that?" # What did I do when I got stuck? = I went back.|I had a bun.|I shut the book.
"You did not have the top on top," said Puff. "So I think it jumps when you read, as it jumps for me. I left you the bits that are fun to look at. I did not want you to be left out." Fig had her hat in her hands. "It jumps for me, too," she said. "I did not tell one friend until you." # Why did Puff put the bits on the ship? = to be a friend to Fig|to get Fig in a mess|to help the ship sink
It was blank! "Did I get it wet?" said Puff. "No," said Pip. "It was blank when I got it. Then you ran up the sand and met us. You read, and you got stuck, and you did not give up. All of that went in the book! It is not my book. It is your book." "But how will it end?" said Puff. I had to think. "Get the rug and the lamp," I said. # Who did the things in the book? = I did|Pip did|Puff did
"I can read all of this," said Puff. "But I can tell what is next, and that is not much fun. Let me mix it up!" So if a friend naps when you think it will jump, that was Puff. # Why did Puff mix it up? = It is fun when you can not tell what is next.|Puff was mad at Fig.|Puff lost the end.
Bump! Fig hit a rock. "I can not spot the book," I said. Then a soft red glint lit up the rug. It was Pip, lit up from top to end! "I did not know I can do that," said Pip. So we all sat next to Pip and read. # How did we get to read? = Pip lit up.|Fig lit a lamp.|The sun got up.
Puff went huff, and the book got as big as a shed! "When it is big, it does not jump," said Puff. "I stop at one, and then I go to the next." But my friends are in that book! They got so big that Frost Chomp had a duck nest in his hat. # When can Puff read best? = when it is big|when it is wet|when it is in a shed
"Are you sad?" I said. "No!" said Puff. "I got stuck, and I went back, and I got to the end! I am so glad that I drip!" And the drops went clink, clink, clink. # Why did Puff drip? = Puff was glad.|Puff was sad.|Puff fell in the pond.
"I was left out as well," said Puff. "It is no fun." So Puff went huff, and we shrank! The grass was as big as a hill. We sat with the bug on a nut shell, and Puff read to us all. # Why did Puff help the bug? = Puff was left out as well.|The bug had a bun for Puff.|Pip said Puff had to.
"I did some of the book!" said Puff. "I put in locks and traps and a trick with bells. You will get stuck. You will think and think. Then you will jump up and yell, I got it!" "That is the best thing a book can do," said Pip. # What does Puff want you to do? = think until you get it|give up|yell at Pip
It was blank. "Who is it for?" said Puff. "I do not know yet," said Pip. "A friend who gets stuck, and thinks that no one can get how it is." Puff had to think. Then Puff went to the rug, and put the lamp next to the gap. # Who is the last book for? = a friend who gets stuck|a friend who can read it all|Sand Grump`,
  `Pip is older than the hills and wider than a cottage, and Pip keeps the Big Book. Everyone in the valley lives inside its pages. One night a storm came howling in. Pages tore. Monsters tumbled out into the wind, and Frost Chomp sailed past with one foot in a soup pot, shouting that he was fine. By morning, only the cover was left. "The ink got wet, so they won't know who they are," said Pip. "A good laugh will dry them out. It always has." Then Pip stopped. "The last page is gone too. And nobody has ever read the last page." # What is strange about the missing last page? = Nobody has ever read it.|It had soup on it.|It was the only page left.
Captain Fig is a fox, a sailor, and the worst baker on the seven seas. She sells buns from her own boat. Her buns have sunk two boats. "Found this in my net," she said, and held up a soggy page. She studied it for a long time, nodding. "Very interesting." "Captain," I whispered, "it's upside down." "I know that," said Fig, going pink to the tips of her ears. "I was testing you. I'll take you anywhere you like, but you do the reading. Out loud. That's my price." She did not say why. # What might Captain Fig be hiding? = Reading is hard for her.|She stole the page herself.|She cannot really sail.
The page was dripping, yet the grass around it was perfectly dry. Pip tasted a drop. "Salty," said Pip. "Rain isn't salty." "What is?" I asked. Pip went quiet, the way old things do when they would like you to get there on your own. But Sand Grump was already pointing. Behind us stood Captain Fig, soaked from hat to boots. "The sea is salty," said Sand Grump. "What?" said Fig. "There's a leak in the ship. I've been plugging it with buns." # Why does the salty drop look bad for Fig? = The sea is salty, and she was soaked in it.|Rain is salty too.|Pip dislikes salt.
We found them on Fig's own ship, under a blanket: eleven missing pages in a neat stack. The duck. The picnic. The king with too many chins. Every one was a picture. The pages that were only words had been left behind in the mud. "Well," said Sand Grump. "Well, well, well." "I've never seen those before," said Fig. "Then how did they get on your ship?" Fig opened her mouth. She looked at the pages, and she looked at me. Then she shut it again. # *Did Captain Fig do it? What do you think? = Yes, I think she took them.|No, I believe her.|There isn't enough proof yet.
By morning the whole valley had decided. She had the net. She had the ship. She had the pages. "Those are reasons to wonder," said Pip. "They aren't reasons to be sure. Has anybody asked her?" So I asked. "I didn't take them," said Fig. "But there's something I'm not telling you, and I know how that looks." "Then tell us!" shouted Gum Gus, who for once was not joking. Fig only shook her head. That night the monsters slept on the beach instead of the ship. Fig left the lamp on for them anyway. # Why did Fig leave the lamp on? = She still cared about them.|She wanted to scare them.|She had forgotten about it.
I was the only one who stayed on board. Captain Fig snores like a walrus playing the tuba, so I was wide awake when something dripped on my nose. "What happens next?" whispered a voice, so close that it tickled. "In the story. You stopped at the good part." "Captain?" I said. From the far end of the ship came a snore that rattled the spoons. I lay very still and thought about that. By the time I had lit the lamp, there was only a small puddle, and the window was swinging. # Why can't the voice be Captain Fig's? = She was snoring at the other end of the ship.|She was asleep on the beach.|She doesn't know the story.
The apology took some time, because there were six monsters and all of them cried. "Well," said Fig, "you'd better have a bun." They each ate a whole one, which is how she knew that they meant it. Then the storm hit. It chased us for three days, and it turned when we turned. I read to the crew to keep them calm, and the thunder stopped in the middle of a rumble. I closed the book, and it started again. I opened it. Silence. Fig looked up at the sky for a long while. "It isn't chasing us," she said. "It's listening." # How did the monsters show they were truly sorry? = They ate her terrible buns.|They mended the sail.|They wrote her a letter.
"We could trap it," said Sand Grump. "We could," said Pip, "and then we'd have a sad storm in a box." Nobody spoke for a while. "I know what it's like," said Fig slowly, "to stand outside a story and not be able to get in." Everybody looked at her. "Because of the cold, I mean," she said quickly. "And the door." So we carried a rug, a lamp and a plate of buns to the top of the hill. We sat in a ring, and we left one place empty. That was the entire plan. # What did Fig almost tell them? = that she feels shut out of stories|that she is afraid of hills|that she locked a door
I read slowly. When a word beat me, I went back and tried again, and I didn't pretend otherwise. Somewhere behind me it began to drizzle. I kept my eyes on the page. A cloud no bigger than a cat had settled in the empty place, holding very still. Then came a crunching sound. "These are delicious," it said. Captain Fig made a noise like a kettle. In thirty years, nobody had ever said that. But the cloud was staring at me. "You got one wrong," it said, amazed. "And you just kept going. Are you allowed to do that?" # What surprised the little cloud most? = A mistake did not stop the reader.|The buns were soft.|Captain Fig could sing.
"I'm Puff," said the cloud. "I'm the storm. When I look at a page, the letters swim, and everyone else makes it look so easy. I only wanted to know the ending. I blew to turn the page, and I blew too hard. Then I cried on it." Nobody shouted. "But why put the pictures on my ship?" asked Fig. Puff went gray at the edges. "I saw you hold the page upside down," it said. "I thought, there's somebody like me. So I saved you the good ones." Captain Fig lifts off her hat. "They swim for me too," she said. "Thirty years a captain, and I never told a soul." She moved over on the rug to make room. # Why did Puff leave the pictures for Fig? = as a present, because Puff thought they were alike|to get Fig into trouble|because the ship was dry
The last page was baked inside a bun. Nobody was surprised except Fig. I brushed off the crumbs, and everybody leaned in. It was blank. "I cried on it," whispered Puff. "I washed the ending away." "There was never any ink," said Pip. "This whole book was blank. Then somebody came up the beach, slowly, one word at a time, and made friends with everyone they met. Each thing they did became a page. I only keep it. I have been waiting for the right moment to give it back." And Pip held the book out to me. "But how does it end?" asked Puff. I looked around at all of them. "Somebody fetch the rug," I said. # Who has been writing the Big Book all along? = the person who is reading it|Captain Fig, in secret|the storm
Puff can read eleven words now, and uses them constantly. But there was a problem. "I know what everybody does next," Puff complained. "That isn't a story. That's a list." So Puff shuffled the monsters' moods when nobody was looking. "Now you'll have to pay attention," said Puff, extremely pleased. So would I be, if I had just discovered what surprises are for. # What did Puff discover about stories? = Not knowing what comes next is part of the fun.|Lists are better than stories.|Eleven words are enough.
"In books, people are read to at bedtime," Puff announced, and pulled the night over the valley like a blanket. It was a lovely idea. It was also dark, and Captain Fig walked into a tree. Then Pip began to glow, softly at first, from the edges in. "I didn't know you could do that," said Puff. "Neither did I," said Pip. "Nobody ever needed me to." # What did the dark help Pip to find out? = Pip could light the way for others.|Pip was afraid of the night.|Pip could walk.
Puff has made a discovery. When the letters are enormous, they hold still, and when you slide a finger under them, they march in a line. "Why did no one tell me you're allowed to make it easier?" So Puff blew the whole book up to the size of a barn. We had forgotten that the monsters live in it. They have never been so tall, or so smug. # What does Puff learn about making reading easier? = Using a trick that helps is allowed.|Only small letters are real reading.|Monsters should read more.
Tonight Puff read us a whole page. It took eleven minutes, and nobody helped, because nobody was asked to. When it was over, Puff burst into tears. "You're sad!" cried Lava Lump. "I'm not!" sobbed Puff. "It's just that there isn't enough room in me!" The drops hit the deck and rang like bells, and when we looked down, they were jewels. # Why is Puff crying? = Puff is proud and very happy.|The page was too long.|Lava Lump was unkind.
A beetle asked if it could join in, but it could not see over the edge of the page. The monsters said it could listen from down there. Puff went dark gray. "I know all about listening from down there," said Puff, and breathed in instead of out. Down we went, until the clover stood over us like trees. Puff read the story from the top of an acorn, and the beetle had the best seat. # Why did Puff turn dark gray? = Puff remembered being left out.|It was about to rain anyway.|Puff disliked the beetle.
Puff has started writing. There are locks in the book now, and codes, and a riddle that made Moon Munch lie down. "Is it too hard?" asked Puff, peering at my face. "I wanted it to be hard in the way that turns nice at the end." I told Puff that this was the best description of reading I had ever heard. Puff wrote it down. # What does Puff want the puzzles to feel like? = hard at first, and then a pleasure|easy from the start|impossible for monsters
Puff finished Book Two on a Tuesday, and read it to us from the first word to the last. On the cover it said, in rather large letters, BY PUFF. "That makes two," said Pip, and put it on the shelf next to mine. Then Pip brought out a third book. I opened it. Blank. "Who is it for?" asked Puff. "I don't know yet," said Pip. "But somewhere there is somebody who thinks they are the only one whose letters swim." Puff thought about that for a long time. Then it floated over to the rug, and moved the lamp a little closer to the empty place. # Who is the third book for? = somebody who finds reading hard and feels alone|Captain Fig, for her recipes|nobody, because it is blank`,
].map(band => band.split('\n').map(page));
// The night on the rug, after page 11. Each part is [easy, middle, full]. What changes with the player: what they thought of Fig
// (yes, no, not sure, like VOTES), their best friend, and the best thing they built, which is shown as a picture so that the words stay easy.
const FINALE = {
  pip: [
    'We all got on the rug. It is up to you to end the book. But we can all do a bit!',
    'We all sat on the rug, and the lamp was lit. This is the end of your book, so we all get to be in it.',
    'Is everyone on the rug? Good. An ending needs everybody who was in the story. Who wants to go first?',
  ],
  friend: [
    'I was wet and I was sad. But you sat, and you let me be sad. You are my top pal.',
    'I was lost and wet, and I did not know who I was. You sat with me until I did. You are my best friend.',
    "I was soaked and lost, and I had forgotten my own name. You listened until I found it again. You're the best friend I have ever had. Don't tell the others. Oh. They're sitting right there.",
  ],
  built: [
    'We had no hut and no bed. You got us a lot! Look at it! I look at it in bed, and I am not sad.',
    'The wind left us with no huts and no beds. Then you did this for us! I look at it when I am in bed, and I am glad.',
    'The storm took our homes, so you made us a new one. I look at this every night before I fall asleep. I want it in the last chapter, please.',
  ],
  fig: [
    [
      'You said it was me. But you got in my tub. You did not run. So I had a pal.',
      'You said it was me. That stung! But you got back on my ship, and then you said it to all of them. It was not Fig!',
      'You thought it was me, and you told me so. Then you came back on board and kept looking until you found the truth. I would sail anywhere with somebody like that.',
    ],
    [
      'The pals got mad at me. You did not. You said it was not me. You are a top pal!',
      'They were all mad at me, and you were not. You said it was not me. I still think of that a lot.',
      'Everyone was sure that it was me, and you said no. You had no proof at all. You just believed me. I have never forgotten it, and I never will.',
    ],
    [
      'The pals got mad at me. But you said, I can not tell yet. So you had to ask me. Not one pal did!',
      'They were all mad. But you said, I can not tell yet. So you went to look, and you did not stop until you got it.',
      'Everyone else had made up their minds. You said there was not enough proof yet, and you went and found some. That is the fairest thing anyone ever did for me.',
    ],
  ],
  puff: [
    'I got the book wet. And you let me sit on the rug! I can read a bit. I get it bad, and I run at it again. You do it, so I do it!',
    'I split the book, and you still let me in. I get stuck when I read. But I go back, and then I get it. I got that trick from you.',
    'I broke the whole book, and you saved me a place on the rug. I still get words wrong, you know. I just keep going now. I wonder who I learned that from.',
  ],
  write: [
    'So I got a pen, and I did the end. "Fig," I said, "can you read it to us?" Fig got red. "Me?" said Fig. We all sat. Fig got up.',
    'So I got a pen, and I put in the end. Then I held the book up to Fig. "Me?" said Fig. "Out of all of us?" No one said a thing. Puff sat next to her. Fig got up.',
    'So I picked up the pen and wrote the last lines. Then I held the book out to Captain Fig. "Me?" she said. "Out loud? In front of everybody?" Nobody laughed. Puff moved closer. Fig took off her hat, put one finger under the first word, and began.',
  ],
  read: [
    'No one is sad. No one is wet. We all sit on the rug, and we read. The end! I did it! I read it! Me!',
    'No one was lost. No one was left out. They all sat on the rug, and they read until the lamp went out. The end. I did it! I read all of it!',
    'Nobody was lost any more, and nobody was left outside. They moved over on the rug to make room, and they read until the lamp burned low. The end. I read that. Out loud. That was me!',
  ],
  cover: [
    'Look at the top of the book! Pip put in who did it. It was you!',
    'Then Pip put one last thing on the front of the book. Look who did it!',
    "There had always been an empty space on the cover, where the writer's name should be. Pip filled it in.",
  ],
  again: [
    'Again! I got a book, and it has not a dot in it! I can do it! The pals ran and hid in it. Go and get them! But we do not get wet!',
    'Again! I have a blank book, and I have a plan. It is book two, and it is my book! My friends will run off as a trick, and you go and get them. No one gets wet!',
    "Again! I found another blank book, and this one's mine. The monsters all want to be in it, so they'll go and hide on the islands and pretend they've forgotten everything. You come and find them. Nobody gets blown away this time. Everybody lives here now.",
  ],
};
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
// What the little cloud does when it is tapped. The word comes up first, and then it does it: [new readers, everybody else].
const CLOUD_DOES = [
  ['hop', 'bounce'],
  ['big', 'enormous'],
  ['red', 'crimson'],
  ['wet', 'drizzle'],
  ['nap', 'snooze'],
  ['spin', 'twirl'],
  ['run', 'vanish'],
];
// What the chest on each island holds until its page is read: [easy, middle, full].
const CHEST = [
  [
    'A bit of the book! It is wet, wet, wet.',
    'A bit of the book, and it is wet. One drop is still on it.',
    'A scrap of the Big Book, soaking wet. The ink has run, but one drop is still sitting on it.',
  ],
  [
    'A bun! I bit it. It is as bad as a log.',
    'A bun, and a chip of rock. No, the chip is from the bun.',
    "One of Captain Fig's buns. It has a dent in it, and so does the chest.",
  ],
  [
    'The mud is not wet. But look! Pit, pat, pit, pat, up to the tub!',
    'The grass is not wet. But look! Drip, drip, drip, and the drips go to the ship!',
    "Dry grass, dry stones, and one line of wet drips. They lead straight to Captain Fig's ship.",
  ],
  [
    'The bits you read are in the mud. But the bits you look at are not!',
    'The bits you read were left in the mud. But where are all the bits that are fun to look at?',
    'A soggy heap of pages with no pictures, only words. Somebody chose not to keep these.',
  ],
  [
    'Fig has a pad. A cat, an egg, a pan. Not a bit of it is to read!',
    'Fig has a list. It has a fish, an egg and a pan on it. But there is not one thing to read!',
    "Captain Fig's shopping list. It's all little drawings: a fish, an egg, a hat. Why wouldn't she just write it?",
  ],
  [
    'It is wet at my bed. It is wet up on top of the hut. Who can get up to it?',
    'There is one wet spot on my bed and one wet spot on top of the mast. Who can get up there?',
    'One wet spot is on my pillow. The next is at the very top of the mast. Who could climb that?',
  ],
  [
    'Fig has a pad. It has a sun if I read. It has a wet dot if I do not!',
    'Fig has the ship log. It has a sun when I read, and a black blob when I stop.',
    "The ship's log, all in drawings. A sun for every time I read. A black cloud for every time I stopped.",
  ],
  [
    'A rug and a bun! A pig ran up to the bun. The pig ran off it again.',
    'A rug, a lamp and six buns. The pig will not sit next to the buns.',
    'A rug, a lamp and a plate of buns. The seagulls have looked at the buns and left.',
  ],
  [
    'Ten buns sat in the box. Look! It has six.',
    'I left a bun in this chest, and it is gone! Who can munch that?',
    'The plate is empty. Not one crumb. Something out there has very strong teeth, or no teeth at all.',
  ],
  [
    'A wet fox in a hat is on the cat bit. Who did it?',
    'On the back of the duck is a wet blob. Look! It is a fox in a hat! Who did that?',
    'On the back of the duck page is a small, wobbly drawing in water. It is a fox in a hat.',
  ],
  [
    'A bun as big as my hat! Look, a bit of the book is in it!',
    'A big bun with a bit of the book stuck in it. It must be the end!',
    'A bun with the corner of a page sticking out of it. That would explain the smell.',
  ],
];
// What Fig says when you land, or Pip on the first island. On island 5 it depends on what you thought of her: yes, no, or not sure.
const HAIL = [
  [
    'Look in the box! It can tell you a lot.',
    'Look in the chest on this land. It can tell you who did it.',
    "There's a chest on every island. Look inside. Chests notice things.",
  ],
  [
    'I am Fig! Hop in the tub. Do you want a bun? No? Why not?',
    'I am Fig! Get on the ship. Do you want a bun? They are just a bit crisp.',
    "Welcome aboard! Mind the step. Mind the rope. Mind the buns, they're harder than they look.",
  ],
  [
    'The tub had a gap, so I put a bun in it. It is a top bun!',
    'The ship had a crack, so I put a bun in it. It is the best plug I have.',
    "Small leak. Nothing to worry about. I've plugged it with a bun, and now the ship leans a little.",
  ],
  [
    'Do not look in the tub! It is a mess. Yes. A mess.',
    'Do not look in the back of the ship. It is a mess. Yes. A mess.',
    "It's a bit of a mess in the back. There's a blanket I don't remember owning.",
  ],
  [
    [
      'You said it was me. I am sad. But you got in my tub again.',
      'You said it was me. That stung. But you still got on my ship.',
      'So you think it was me. Well. You said it to my face, and you still got on my ship. That counts for something.',
    ],
    [
      'You said it was not me! You get a bun. You get ten!',
      'You said it was not me. Thank you. I must go and yell at the sun for a bit.',
      "You said that you believe me. I'm not crying. I've been chopping onions. We have no onions.",
    ],
    [
      'You can not tell yet. So look, and look again. I get it.',
      'You can not tell yet, so you will look and think. That is the best thing a friend can do.',
      "Not enough proof, you said. Good. I'd rather have a careful friend than a quick one.",
    ],
  ],
  [
    'You get the bed. I can nap on top. I do NOT hum if I nap.',
    'You can have the bed. I will rest on the deck. I do NOT honk when I nap.',
    "You take the good bunk. I'm told that I snore. I've never heard it myself.",
  ],
  [
    'You know it was not me! I am so up, I had to hug a bug.',
    'We all know it was not me! I was so glad that I sang. The fish left.',
    'Not guilty! I sang all morning. Three dolphins asked me to stop.',
  ],
  [
    'It is wet, it is mad, and it is on top of us. Do you want a bun?',
    'That wind is still at the back of us. I held up a bun to get rid of it, and it got big!',
    'That storm is still behind us. I threw it a bun to scare it off. It came closer.',
  ],
  [
    'Read as you do. I can sit and be a log.',
    'Just read as you do. I will sit still and be a rock.',
    "Just read the way you always do. I'll be over here, pretending to be a rock.",
  ],
  [
    'It said yum to my bun! Yum! I had to go and sit.',
    'It said my bun was the best! I had to hug the mast.',
    'Delicious. It said delicious. Somebody write that down. Put the date.',
  ],
  [
    'Puff had ten of my buns! Ten! And Puff can not get up.',
    'Puff had ten buns for lunch. When Puff sat, it went CLANG.',
    "Puff had eleven buns for breakfast. It can't float above my knees now.",
  ],
];
// What Captain Fig does all day: the word over her head [new readers, everybody else], and what she says when she is tapped.
const FIG_JOBS = [
  [
    ['mop', 'scrub'],
    [
      'I mop it, and it is wet again. So I mop it again!',
      'I mop the deck. Then the wind gets it wet. Then I mop the deck!',
      'I have scrubbed this deck four thousand times. The sea keeps putting itself back.',
    ],
  ],
  [
    ['net', 'fish'],
    [
      'I got a hat in my net! Yes! It is my hat.',
      'I got a hat in my net! Then I had to think. It is my hat.',
      'I caught a boot on Monday, and the other one today. Somebody out there is hopping.',
    ],
  ],
  [
    ['look', 'spy'],
    [
      'I can look at a bug on a log! Hi, bug!',
      'I can spot a crab on a rock! It can spot me as well. Hi, crab!',
      'I can see all the way to next week with this. It looks like rain, and buns.',
    ],
  ],
  [
    ['bun', 'munch'],
    [
      'I bit the bun, and the bun bit me!',
      'I bit this bun, and I think it bit me back!',
      'I started this bun on Tuesday. So far, the bun is winning.',
    ],
  ],
  [
    ['nap', 'snooze'],
    [
      'Hum, hum! I did not nap! Did I nap?',
      'HONK! What? I did not nap! Did I nap?',
      'I was not asleep. I was resting my eyes, and the rest of me joined in.',
    ],
  ],
];
// The crocodile in the castle moat.
const CROC_SAYS = [
  [
    'Hi! It is a big tub, and it is fun. Hop in! No? Why not?',
    'This is the best bath on the land. Hop in! No? Why not?',
    'Nobody ever stops to chat. They say "crocodile!" and then they run.',
  ],
  [
    'I am not bad! I am a big pal. Can I get a hug?',
    'I do not snap at friends. I just grin a lot. Look at this grin!',
    'I only eat salad, actually. The grin is just how my face goes.',
  ],
  [
    'I bit a bun. Yum? No! The bun bit me.',
    'Fig fed me a bun. CRUNCH! I think that was my chin.',
    "I once ate one of Captain Fig's buns. I used to have more teeth than this.",
  ],
];
// And after the first read.
const HAIL_AGAIN = [
  [
    'Hop in! The tub is set, and I am set, and the bun is a bun.',
    'We go again! The ship is set, and the buns are still buns.',
    "Round we go again! The ship's ready, and the buns are left over from last time.",
  ],
  [
    'Puff did a bun! It is wet. I had ten.',
    'Puff did a bun. It is soft and wet. I had ten of them.',
    "Puff baked something. It's wet in the middle and somehow also on fire.",
  ],
  [
    'I can read "bun" and I can read "hat"! Ask me!',
    'I can read "ship" and "shop", and I do not mix them up. Much.',
    'I read a whole sign yesterday. It said NO FOXES. I was so proud that I stayed for an hour.',
  ],
  [
    'You know the end, and you got in the tub! You are a top pal.',
    'You know the end, and you still got on. That is what a crew is.',
    "You know how it ends, and you still came. That's what I call a crew.",
  ],
];
const clueId = n => `k-${n}`;
const VOTES = ['v-0', 'v-1', 'v-2'];
// The line for this trip. n: the page we are after.
function hailFor(n, notes, trip) {
  if (!n || n > FIRST_READ) return HAIL_AGAIN[trip % HAIL_AGAIN.length];
  if (n !== 5) return HAIL[n - 1];
  const vote = VOTES.findIndex(v => notes.includes(v));
  return HAIL[4][vote < 0 ? 2 : vote];
}
const pageId = n => `b-${n}`;
// The next page this player has not read, from 1, or 0 if it is not time for one yet. rounds: how many have been won.
const nextPage = (notes, rounds) => {
  const n = PAGE_TITLES.findIndex((_, i) => !notes.includes(pageId(i + 1))) + 1;
  return n <= FIRST_READ + rounds ? n : 0;
};
// A page to read, as a question. told: what Pip says first, if anything.
const storyPage = ({ text, ask, opts }, band, told) => ({
  key: text,
  told,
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
});
function bookQuestion(n, band) {
  const it = BOOK[band][n - 1];
  return {
    ...storyPage(it, band, band < 2 && PIP_TELLS[n - 1]),
    ask: `📖 The Big Book, page ${n}: ${PAGE_TITLES[n - 1]}`,
    page: n,
    vote: it.vote && it.opts,
  };
}
