// How you win a monster over: you listen to what it says, and then you say something that helps. Nobody is ever beaten.
// Each kind of monster has two talks. In the first, something is wrong and it comes out bit by bit.
// In the second, two sides want different things, and there is a fair way out. Families take turns with them.
// A turn is: what the monster says = a question? the answer|wrong|wrong = the kind thing you say back.
// The answer is always in what it just said. What to say is never a test, as more than one thing can be right to say.
// The last turn is how it ends. It is only read.
// Each talk is written three times, like the Big Book: for levels 1 and 2, for 3 to 5, and for 6 and up.
// The small cloud is never named here. That is for the Big Book to tell.
const talk = s =>
  s
    .trim()
    .split('\n')
    .map(l => {
      const [text, test, reply] = l.split(' = ').map(x => x.trim());
      if (!test) return { text };
      const at = test.indexOf('?') + 1;
      return { text, ask: test.slice(0, at), opts: test.slice(at + 1).split('|'), reply };
    });
const TALKS = [
  // Mud Blob thinks nobody likes mud. Then: the page is somebody's bed.
  [
    [
      `Go! I am mud! Do not get me on you! = What is it? mud|a pig|a rug = I can get mud on me. It is fun!
I got wet, and I can not tell who I am! = What can it not tell? who it is|if it is hot|if it is big = You are Mud Blob!
A pig sat in me, and it ran! Am I bad mud? = What did the pig do? It sat and it ran.|It had a nap.|It got the book. = No. We can ask the pig.
The pig ran to get its pals! It is a fan of mud! Can we be pals?`,
      `Stop! Do not step on me. I am just mud, and no one is glad to get mud on them. = What must you not do? step on the mud|sing to the mud|dig in the mud = I am glad to get a bit of mud on me!
The book got wet, and I went with the wind. I can not tell who I am. = What got wet? the book|the bed|the drum = You are Mud Blob, and you are in the book!
A pig ran off when I sang to it. It must think I am bad. = When did the pig run off? when Mud Blob sang|when the sun was hot|when a bell rang = Let us ask the pig. You can not tell what it thinks.
The pig said it ran to get its pals! They all want to sit in me!`,
      `Please don't come any closer. I drip on everything, and people always leave looking annoyed. = Why does Mud Blob think people leave? It drips on everything.|It sings too loudly.|It tells bad jokes. = A little mud washes off. May I sit beside you?
The ink on my page ran in the rain. I know I had a name once, but I can't remember it. = What happened to its page? Rain made the ink run.|The wind tore it in half.|A pig sat on it. = It's Mud Blob. Let's work out the rest together.
Yesterday a pig looked at me and ran off. That proves nobody likes mud. = What does Mud Blob think this proves? that nobody likes mud|that pigs are fast|that it will rain = It shows that one pig ran. Shall we ask why?
We asked, and the pig had only gone to fetch its friends! I had the whole thing wrong.`,
    ],
    [
      `I got a bit of the book, and it is my bed! You can not get it! = What is the bed? a bit of the book|a big rug|a red hat = You want a bed. I get it.
If you get it, I can not nap. I nap on mud, and mud is wet! = Why is mud a bad bed? It is wet.|It is hot.|It is too big. = I can get you a rug. A rug is not wet!
Is the rug as big as me? = What has to be big? the rug|the hut|the pig = We can set it on the mud and tell.
It fits! I nap on the rug, and you get the bit of the book!`,
      `Back off! I have a bit of the book, and it is my bed. You can not have it! = What is the bed? a bit of the book|a soft rug|a stack of hats = So you want a soft bed. Is that it?
Yes! If you get it, I will have to rest on wet mud and bugs. = With no bed, what will it rest on? wet mud and bugs|hot sand|a big rock = Then let us think. I can bring you a rug.
But what if the rug is not as soft as this? = What must the rug be? soft|red|thin = Test it. If it is bad, you do not have to swap.
It is so soft that I sank! You can have the bit of the book.`,
      `Hands off! This page is the only warm blanket I've got, and you can't have it. = What is it using as a blanket? a page|a rug|a sail = It sounds like you're cold. Is that the real problem?
Well, yes. The ground is freezing, and I haven't slept since the storm. = How long has it been awake? ever since the storm|for one hour|since lunch = What if I brought you a proper quilt, and you gave me the page?
How do I know you'd really come back with it? People make promises. = What is it worried about? that you won't come back|that the quilt is too big|that it will rain again = Keep the page until the quilt is in your hands.
It's thick, it's warm, and it smells of toast. Take the page. This is better for both of us.`,
    ],
  ],
  // Sand Grump is sad, and it comes out as mad. Then: a path goes right through somebody's hard work.
  [
    [
      `No! Do not sit! I am mad, mad, mad! = What can you not do? sit|run|nap = Can you tell me why you are mad?
The sun is hot, and I am hot, and you ask and ask! = What is hot? the sun|the bun|the van = You are hot! I can fan you.
The fan is not bad. But I do not want a pal. Pals go, and I get sad. = What do the pals do? go|nap|hum = I get it. I can sit and not go.
You did sit! I am not mad. Do not tell Pip!`,
      `This is my sand. Get off! I do not want friends. = What did it not want? friends|sand|rocks = I will stand back. Can I ask you one thing?
You can ask one thing. But I am hot, and I am mad, and I did not have a drink. = What did it not have? a drink|a bed|a hat = Is it the hot sun that got you mad? I have a drink.
Glug, glug. That was not bad. But do not be my friend. My last friend got lost in the wind. = What got its friend lost? the wind|the pond|the fog = You miss your friend. I think that is sad.
I was not mad at you. I was just sad, and it got stuck. You can sit on my sand.`,
      `This is MY beach. I don't want visitors, and I certainly don't want friends. = What does it say it doesn't want? visitors or friends|sand or shells|food or drinks = All right. I'll stay over here. May I ask what happened?
What happened is that it's boiling hot, nobody brought me a drink, and everybody asks questions. = What did nobody bring? a drink|a hat|a kite = That does sound miserable. Would some cold lemonade help?
Not bad. But don't get comfortable. My best friend blew away, and I'm not doing that again. = Why doesn't it want to get comfortable with you? Its best friend blew away.|It is too busy.|It would rather swim. = Losing a friend hurts. No wonder you're being careful.
I suppose shouting at people was easier than telling them I was sad.`,
    ],
    [
      `No, no, no! You ran on my hut! It was a big job! = What did you run on? the hut|the bed|the log = I am sad I did it. Can I fix it?
If you fix it, a man can run on it again! = Who can run on it? a man|a cat|a hen = We can set up logs, and he can not get in.
But I want to get in! And I want pals to get in! = Who can get in? its pals|the pigs|the bugs = We can cut a gap in the logs.
The hut is up, and pals can get in at the gap!`,
      `Stop! You just ran on my sand hut! It had ten shells on top! = What was on top of the hut? ten shells|a red flag|six rocks = I did not want to do that. Can I help you fix it?
If we fix it, the next kid will run on it as well. = Who will run on it next? the next kid|a big dog|a crab = We can put up a flag so that they can spot it.
But the path is next to it, and they have to get past. = What is next to the hut? the path|the pond|the ship = Can we shift the path a bit to the left?
The hut is up, the flag is up, and no one has to stop!`,
      `You've just walked through my sandcastle! That was four days of work! = How long did the sandcastle take? four days|one day|four weeks = I'm so sorry. I wasn't looking. Can I help rebuild it?
What's the point? Someone else will trample it tomorrow, because the path goes straight through. = Why will it get trampled again? The path goes straight through it.|The sea is too close.|It is too small to see. = So the path is the real problem. Could we move it?
The sailors like that path. If we block it, they'll be as upset as I am. = Who would be upset if the path were blocked? the sailors|the cooks|the pigs = Let's ask them, and mark a new way around with shells.
They agreed! They even brought shovels and asked to help with the towers.`,
    ],
  ],
  // Frost Chomp bites when it is happy. Then: it needs the cold, and the gardens need the sun.
  [
    [
      `Nip! I bit the log! I bit the van! It is so fun, I nip! = What did it nip? the log and the van|the bed and the rug|the hat and the bag = It is fun! But if you nip, it cuts.
But can it be fun if I do not nip? = What is fun to it? to nip|to nap|to hug = Yes! Hop if it is fun.
Hop, hop, hop! It is fun! But I want to nip a bit. = What did it do? It did a hop.|It did a hum.|It had a nap. = Nip a bun! A bun can not get sad.
Yum! And the pals did not run!`,
      `Chomp! I bit the ship! Chomp! I bit the snack shop! I am so glad that I chomp! = When will it chomp? when it is glad|when it is sad|when it is sick = I am glad as well! But a chomp can cut us.
I did not think of that. But what do I do when I am this glad? = Is it sad? No, it is glad.|Yes, it is sad.|No, it is mad. = Jump up and clap! That will not cut.
Clap, jump, clap! But I still want to chomp on a thing. = What did it do? clap and jump|run and hop|sing and hum = A big crisp snack is the best thing to chomp!
Crunch! And no one ran from me! They clap with me!`,
      `I love this island! I love that ship! I love YOU! Chomp! Sorry. I bite things when I'm happy. = When does it bite things? when it is happy|when it is angry|when it is hungry = I'm glad you're happy, but biting hurts. Let's find another way.
Every time I get excited, my teeth just go. How do other people let their happiness out? = What happens when it gets excited? Its teeth just go.|Its ears turn red.|It falls asleep. = Some of them dance, some shout, and some hug gently.
I tried dancing, and it helps! But my teeth still feel lonely. = What did it try? dancing|shouting|sleeping = How about an enormous frozen carrot to crunch on?
Crunch! I danced, I crunched, and nobody ran away screaming.`,
    ],
    [
      `I am so hot! Let us get rid of the sun! = What is it mad at? the sun|the mud|the cat = You are hot. But the pals want the sun.
The pals want it? Why? = Who is a fan of the sun? the pals|the bugs|no one = A cat can nap in it. It is a big bed to a cat!
But if I sit in the sun, I get so hot! = When is it so hot? when it sits in the sun|when it is in bed|when it is wet = You can sit in the den, and the cat can sit in the sun.
The den is not hot! And the cat has the sun!`,
      `It is so hot! I will dump a ton of slush on this land! = What will it dump on the land? slush|sand|rocks = You are hot, and that is not fun. But the plants will not last.
The plants? But I think frost is the best thing! = What is the best thing to it? frost|plants|the sun = Frost is the best for you. But plants want the sun.
Then what can I do? I can not stand the sun, and frost is bad for them. = What is frost bad for? the plants|the ship|the rocks = Let us ask if there is a spot with no sun and no plants.
The back of the hill! It has no plants, and the sun can not get to it!`,
      `This island is an oven! Tonight I'm going to freeze the whole thing, from beach to beach. = What does it plan to freeze? the whole island|just one beach|only the cave = You must be melting. But what would happen to the gardens?
Gardens? I hadn't thought about gardens. I only know that I can't live like this. = What hadn't it thought about? the gardens|the heat|the ship = That matters too. Let's find something that works for everyone.
How can it be hot and cold at once? It has to be one or the other. = What does it think can't be done? being hot and cold at once|freezing the sea|growing food in a cave = Does it? What about the cave on the shady side of the mountain?
It's perfect. It's freezing in there! And the gardeners say they'd love ice for their drinks.`,
    ],
  ],
  // Gum Gus jokes so that nobody asks. Then, first told by his sister: letting go is scary.
  [
    [
      `Hi! I am a bun! No, I am a bus! I am so fun! = What did it tell you it is? a bun and a bus|a pig and a hen|a hat and a wig = You are fun! But are you a bit sad?
Sad? Not me! Ask me if I am a mop! = What can you ask it? if it is a mop|if it is a cat|if it is hot = You can be a mop, and you can be sad.
I had a sis. Up, up, up she got. She is not in the hut. = Who is not in the hut? his sis|his dad|his cat = I get it. You want to hug her.
You did not tell me to be fun. You let me be sad.`,
      `Quick! What is pink and can not stop? Me! I can not stop! = What can he not do? stop|sing|jump = That is fun! But why can you not stop?
If I stop, it gets still. And if it gets still, I think of a sad thing. = When will he think of a sad thing? when it gets still|when he gets wet|when he sings = You can tell me the sad thing, if you want to.
My sis went up with the wind. I held on, but my hand slid. = What went wrong? His hand slid.|His hat fell.|His leg bent. = It was a strong wind. You did your best.
I did not tell that to one friend until you.`,
      `Why did the chewing gum cross the road? It was stuck to the chicken! Here's another! And another! = In the joke, why did the gum cross the road? It was stuck to the chicken.|It was late for school.|It wanted a snack. = That's a good one! You seem in a hurry, though. Is everything all right?
Everything's fine! Never better! If I keep talking, nobody asks about anything. = Why does he keep talking? so that nobody asks|so that he stays awake|so that he wins = I won't push. I'll be here if you'd like to tell me.
It's my sister. The storm took her. I was supposed to be holding her hand. = What took his sister? the storm|a ship|a chicken = That's a heavy thing to carry alone. It wasn't your fault.
I keep joking so nobody sees me worry. It's very tiring.`,
    ],
    [
      `I am on the big tub, and I can not let go! = What can Gum not do? let go|sit up|run = Why can you not let go?
If I let go, up I go again! = What is bad if Gum lets go? Gum can go up.|Gum can get wet.|Gum can get hot. = I get it. You can hug my leg.
But you are not so big! = Who is not so big? you|the sun|the tub = No. But ten pals can hug, and ten is big!
I let go! I am on the rug, and I did not go up!`,
      `I am stuck on the mast, and I will not let go! Not for you, not for Fig! = What is Gum stuck on? the mast|the bed|a rock = You do not have to let go yet. Can you tell me why?
The last hand I held slid, and the wind got me. = What got Gum? the wind|a fish|a net = So you held on, and it still went bad. That is a lot.
If I let go of the mast, what will I hang on to? = What will Gum let go of? the mast|a duck|a drum = Put one hand in my hand. Then let go when you want to.
One hand. Two hands. I did it! But do not run off!`,
      `I'm stuck to this mast on purpose, and nobody can make me let go. Not even the captain. = Who could make Gum let go? nobody at all|only the captain|a strong sailor = Nobody will pull you off. What would happen if you let go?
Last time I let go, the storm carried me over the sea. I was alone for a very long time. = What happened last time Gum let go? The storm carried Gum away.|Gum's hand got hurt.|The ship sank. = That must have been frightening. Holding on makes sense to me.
But the ship can't sail while I'm here, and then nobody gets home. What should I do? = Why can't anybody get home? The ship can't sail.|The map is lost.|It is too dark. = What if you held my hand first, and let go of the mast second?
One hand. Then the other. Oh! The deck isn't moving at all.`,
    ],
  ],
  // Lava Lump hurt a friend by accident. Then: one bun, and two who want it.
  [
    [
      `Do not get up to me! I am so hot! = Why can you not get up to it? It is so hot.|It is so wet.|It is so big. = I can sit on the log and not get hot. Hi!
I had a hug. It was bad. The pal got hot, and he ran! = Why did the pal run? He got hot.|He got wet.|He got mud on him. = You did not want it to be bad.
So no hugs. I sit, and I am sad. = What can it not get? hugs|jam|a pet = A nod can be a hug! Nod at me!
I can nod! I can nod at ten pals! Are you hot?`,
      `Stand back! I am as hot as the sun, and you will get a bad rash! = How hot is it? as hot as the sun|as hot as a bath|not hot at all = Thank you for the tip! I will stand on this rock. Hi!
I had a hug from a friend, and it went bad. He had to jump in the pond! = What did the friend jump in? the pond|the mud|the sand = You did not want to do that. Did you tell him?
No. I ran and hid. I think he is still mad at me. = What did it do? It ran and hid.|It went for a swim.|It sang a song. = You can ask him. I will go with you.
He was not mad! He said, "I miss you. Let us just sit and chat."`,
      `Stop there, please! I'm made of lava, and I'd never forgive myself if you got burned. = Why should you stop? You could get burned.|You could get lost.|You could get wet. = Thanks for looking out for me. I'll talk to you from this rock.
I hugged a friend once. He had to sit in the pond for an hour. I haven't spoken to anyone since. = How long was the friend in the pond? an hour|a minute|all night = You made a mistake. It doesn't make you dangerous to talk to.
I'd like to say sorry, but what if he's still angry? = What does it want to say? sorry|goodbye|nothing at all = He might be. You can say it anyway, and then listen.
He said he missed me more than he minded the burn! Now we wave, and I toast his bread.`,
    ],
    [
      `It is my bun! I ran, and I got it! = What did it get? a bun|a bus|a bug = It is a big bun. Can we get a bit?
But I want it, and you want it! = What do you and it want? the bun|the bed|the bug = We can cut it.
If you cut it, you get the big bit! = If you cut it, what do you get? the big bit|a hot bit|no bun = I can cut, and you can get the bit you want.
You cut, and I got the bit I want! Yum!`,
      `This is the last plum bun, and I got it! It is my bun! = What did it get? the last plum bun|a hot ham bun|a big red plum = I want some as well. Can we think of a plan?
What plan? There is just one bun, and there are two of us. = What is wrong? There is just one bun.|The bun is bad.|The bun got wet. = We can cut it in two.
But if you cut it, you will cut a big bit for you! = What does it think you will do? cut a big bit for you|drop the bun|run off with the bun = Then I will cut, and you will pick.
You cut it so well that I can not tell which one is big!`,
      `Step away from the last cherry pie. I smelled it first, so it's mine. = Why does it say the pie is its own? It smelled the pie first.|It baked the pie.|It paid for the pie. = It does smell amazing. I'd love some too. Can we work it out?
There's nothing to work out. One pie, two of us. Somebody has to go hungry. = What is the problem? There is one pie for two.|The pie is burned.|Nobody has a knife. = Not if we share it. Half each?
I've shared before. The person with the knife always keeps the bigger half! = Who keeps the bigger half? the person with the knife|the person who is hungry|the person who baked = Then one of us cuts, and the other one chooses.
You measured it with a ruler! I honestly can't tell which piece is bigger.`,
    ],
  ],
  // Moon Munch is homesick. Then: it sleeps in the day, and the kids are loud.
  [
    [
      `I am up on the hut. I want to go up, up, up! = What is it up on? the hut|the bed|the bus = Why do you want to go up?
I had a bed. It was so big! It is up if the sun is not up! = What was so big? its bed|its hut|its hat = I get it! You had a bed on the moon!
I did a big hop, and I can not get up to it again. I am sad. = Why is it sad? It can not get up to its bed.|It can not run.|It has no hat. = We can sit on the hut and nod at the moon.
It is up! It is so big! I am a bit sad, but it is fun if you sit.`,
      `I will not get off the top of this shed! It is the best I can do. = What is it on top of? a shed|a ship|a shell = The best you can do? What do you want to do?
I want to get up to the moon. I fell off when I did a big jump. = How did it fall off the moon? It did a big jump.|The wind hit it.|It slid on a rock. = So the moon is where you live! You must miss it.
I do. This land is fun, but it smells odd, and no one hums my song. = What will no one do? hum its song|jump with it|go to bed = Can you sing it to me? Then there will be two of us.
You sang it with me! I still miss the moon. But it is not so bad.`,
      `I'm not coming down from this roof. It's the closest I can get. = Why is it on the roof? It wants to get close to something.|It wants to fix a hole.|It wants to fly a kite. = The closest to what? I'd like to understand.
To the moon. That's my home. I leaned over to look at your island, and I fell. = How did it fall? It leaned over to look.|Somebody pushed it.|It slipped on ice. = You're a long way from home. That must be lonely.
Everyone says, "Cheer up, it's nice here!" It is nice. I'm homesick anyway. = How does it feel? homesick|angry|hungry = Both can be true. Tell me what home was like.
I told you about the silver hills, and now they don't feel quite so far away.`,
    ],
    [
      `Hum, hum, hum! You pals hum, and I can not nap! = Why can it not nap? The pals hum.|The sun is hot.|The bed is wet. = You want to nap, and we hum. I get it.
The sun is up, so I nap. If the sun is not up, I get up! = When can it nap? when the sun is up|when it is wet|when you hum = So if we are up, you are in bed!
Yes! So can you not hum? = What can you not do? hum|hop|hug = We can hum at the pit, and you can nap in the hut.
I had a big nap! And you had fun at the pit!`,
      `Bang, clang, thump! I can not get one wink of rest! = What can it not do? rest|sing|swim = We did not think of that. When do you want to rest?
I am from the moon. I rest when the sun is up, and I get up when it is not. = When will it rest? when the sun is up|when the moon is up|when it gets wet = So when we have fun, you are in bed.
Yes. But kids must have fun. I do not want to stop that. = What must kids have? fun|drums|a bath = What if we bang the drums at the pond, and not next to your bed?
I slept so well! Come back when the sun has gone, and I will hum you to bed.`,
      `Could you please stop that racket? Some of us are trying to sleep! = What is it trying to do? sleep|read|cook = Sorry! We didn't know. It's noon, so we thought everyone was up.
Where I come from, we sleep by day and watch the stars by night. None of you seem to know that. = When does it sleep? by day|by night|never = Thank you for explaining. What would help you sleep?
Silence all day would help. But I suppose children can't be silent all day. = What can't children be? silent all day|awake all night|good at games = Not all day! But we could play by the beach until you wake up.
I slept like a stone. Tonight, may I show you all the stars, to say thank you?`,
    ],
  ],
].map(two => two.map(bands => bands.map(talk)));
const TURNS = 3; // questions in a talk, and then the end of it
// Turns are spread along the bar, with reading practice between them. When the bar is nearly done, the turns that are left come
// one after another, and a friend who is slower than the team can still finish the talk, so everyone gets to the good part.
const MOST = 5; // what one answer can take off the bar
function talkDue(turn, hp, max, players = 1, justTalked = false) {
  if (turn >= TURNS) return false;
  if (hp === 0) return turn > 0;
  const left = TURNS - turn;
  return left * MOST * players >= hp || (!justTalked && turn <= TURNS * (1 - hp / max));
}
function talkOn(island, band) {
  const two = TALKS[(island - 1) % TALKS.length];
  return two[Math.floor((island - 1) / TALKS.length) % 2][band];
}
// The end of the talk, once the monster is a friend and this reader has answered everything. Nothing is asked.
function endTalk() {
  if (turns !== TURNS || !world?.max || world.hp) return;
  turns++;
  speakUp(bossName(), talkOn(world.island, letterBand())[TURNS].text, boss(THEMES.indexOf(theme()), 'happy'));
}
function talkQuestion(island, turn, band, name) {
  const { text, ask, opts, reply } = talkOn(island, band)[turn];
  return {
    key: text,
    ask: `💬 ${name} says:`,
    prompt: text,
    question: ask,
    style: 'story',
    answer: opts[0],
    opts: shuffle(opts.map(word => ({ word }))),
    say: `${text} ${ask}`,
    after: reply,
    reply,
    subject: 'read',
    level: [1, 4, 8][band],
    hard: true,
    story: true,
    tale: true,
    chat: true,
  };
}
