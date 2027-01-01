// How you win a monster over: you listen, and you say something that helps. Nobody is ever beaten.
// Each kind of monster has two talks of four turns. In the first, something is wrong and it comes out bit by bit.
// In the second, two sides want different things, and there is a fair way out. Families take turns with them.
// A turn is: what the monster says = the reply that listens|one that is unkind or unfair|one that misses the point.
// Each talk is written three times, like the Big Book: for levels 1 and 2, for 3 to 5, and for 6 and up.
// The small cloud is never named here. That is for the Big Book to tell.
const talk = s =>
  s
    .trim()
    .split('\n')
    .map(l => {
      const [text, opts] = l.split(' = ').map(x => x.trim());
      return { text, opts: opts.split('|') };
    });
const TALKS = [
  // Mud Blob thinks nobody likes mud. Then: the page is somebody's bed.
  [
    [
      `Go! I am mud! Do not get me on you! = I can get mud on me. It is fun!|Yes, you are bad mud.|I had mud on my rug.
I got wet, and I can not tell who I am! = You are Mud Blob!|Do not ask me!|Sit in the sun if you are wet.
A pig sat in me, and it ran! Am I bad mud? = No. We can ask the pig.|Yes. You are so bad.|Was it a big pig?
The pig ran to get its pals! It is a fan of mud! Can we be pals? = Yes! You and me, Mud Blob!|No! I am mad at you!|Did the pig get wet?`,
      `Stop! Do not step on me. I am just mud, and no one is glad to get mud on them. = I am glad to get a bit of mud on me!|Then I will yell at you.|Mud is just wet sand.
The book got wet, and I went with the wind. I can not tell who I am. = You are Mud Blob, and you are in the book!|That is not my job.|The wind was strong.
A pig ran off when I sang to it. It must think I am bad. = Let us ask the pig. You can not tell what it thinks.|Yes, all pigs think that.|Which song was it?
The pig said it ran to get its pals! They all want to sit in me! = I am so glad you did ask!|I bet the pig fibs.|Will ten pigs fit?`,
      `Please don't come any closer. I drip on everything, and people always leave looking annoyed. = A little mud washes off. May I sit beside you?|You're right, you should stay away from people.|I washed my boots this morning.
The ink on my page ran in the rain. I know I had a name once, but I can't remember it. = It's Mud Blob. Let's work out the rest together.|Then make one up, and stop bothering me.|I can remember my name easily.
Yesterday a pig looked at me and ran off. That proves nobody likes mud. = It shows that one pig ran. Shall we ask why?|Yes, one pig is plenty of proof.|Pigs can run quite fast.
We asked, and the pig had only gone to fetch its friends! I had the whole thing wrong. = It's easy to guess wrong when you're worried.|I knew all along, and I didn't tell you.|The pigs owe you an apology.`,
    ],
    [
      `I got a bit of the book, and it is my bed! You can not get it! = You want a bed. I get it.|Let go of it! You are bad!|Is it a big bed?
If you get it, I can not nap. I nap on mud, and mud is wet! = I can get you a rug. A rug is not wet!|Nap in the mud!|Yes, mud is wet.
Is the rug as big as me? = We can set it on the mud and tell.|Do not ask! Get up!|The rug is red.
It fits! I nap on the rug, and you get the bit of the book! = Yes! You win, and I win!|No! I want the rug!|Do not get mud on the rug!`,
      `Back off! I have a bit of the book, and it is my bed. You can not have it! = So you want a soft bed. Is that it?|Get off it, you big lump!|I have a bed on the ship.
Yes! If you get it, I will have to rest on wet mud and bugs. = Then let us think. I can bring you a rug.|Tell it to the bugs.|Bugs have six legs.
But what if the rug is not as soft as this? = Test it. If it is bad, you do not have to swap.|Then that is just bad luck.|The rug is red and tan.
It is so soft that I sank! You can have the bit of the book. = Thank you! You are glad, and I am glad.|I win, and you lost!|Do not get mud on the rug!`,
      `Hands off! This page is the only warm blanket I've got, and you can't have it. = It sounds like you're cold. Is that the real problem?|I'll just take it while you're asleep.|Blankets come in many colors.
Well, yes. The ground is freezing, and I haven't slept since the storm. = What if I brought you a proper quilt, and you gave me the page?|Everyone is tired. Stop complaining.|Storms are made of wind and rain.
How do I know you'd really come back with it? People make promises. = Keep the page until the quilt is in your hands.|You'll just have to trust me. Hand it over.|I promise lots of things to lots of people.
It's thick, it's warm, and it smells of toast. Take the page. This is better for both of us. = That's the best kind of deal. Sleep well!|I would have given you two quilts, you know!|Toast is best with jam.`,
    ],
  ],
  // Sand Grump is sad, and it comes out as mad. Then: a path goes right through somebody's hard work.
  [
    [
      `No! Do not sit! I am mad, mad, mad! = Can you tell me why you are mad?|I am mad at you! Go!|I can sit on a log.
The sun is hot, and I am hot, and you ask and ask! = You are hot! I can fan you.|It is hot, so get up and run!|I can ask and ask and ask!
The fan is not bad. But I do not want a pal. Pals go, and I get sad. = I get it. I can sit and not go.|I can go! You are not fun.|Yes, it is a fun fan!
You did sit! I am not mad. Do not tell Pip! = So we are pals! Can I get a hug?|You are mad, mad, mad!|Pip is not mad.`,
      `This is my sand. Get off! I do not want friends. = I will stand back. Can I ask you one thing?|It is my sand! I will kick it!|The sand is hot on my legs.
You can ask one thing. But I am hot, and I am mad, and I did not have a drink. = Is it the hot sun that got you mad? I have a drink.|Why are you such a grump?|I had a drink on the ship.
Glug, glug. That was not bad. But do not be my friend. My last friend got lost in the wind. = You miss your friend. I think that is sad.|Then I will go and not come back.|The wind is strong on this hill.
I was not mad at you. I was just sad, and it got stuck. You can sit on my sand. = Thank you. You can be sad with me.|So you did fib to me!|I must get the sand off my socks.`,
      `This is MY beach. I don't want visitors, and I certainly don't want friends. = All right. I'll stay over here. May I ask what happened?|Nobody would want to be your friend anyway.|Beaches are good places for kites.
What happened is that it's boiling hot, nobody brought me a drink, and everybody asks questions. = That does sound miserable. Would some cold lemonade help?|You should be grateful for the sunshine.|I have forty more questions for you.
Not bad. But don't get comfortable. My best friend blew away, and I'm not doing that again. = Losing a friend hurts. No wonder you're being careful.|You'll forget all about it by tomorrow.|I'm very comfortable, thank you.
I suppose shouting at people was easier than telling them I was sad. = Thank you for telling me. I'm glad you did.|Well, it was silly, and you should feel bad.|Shouting is bad for your throat.`,
    ],
    [
      `No, no, no! You ran on my hut! It was a big job! = I am sad I did it. Can I fix it?|It was a bad hut.|It was fun to run.
If you fix it, a man can run on it again! = We can set up logs, and he can not get in.|Let him run on it!|Is he a big man?
But I want to get in! And I want pals to get in! = We can cut a gap in the logs.|No, you can not get in.|It has ten logs.
The hut is up, and pals can get in at the gap! = Yes! We did it, you and me!|No, get rid of the gap.|A rat can fit in the gap.`,
      `Stop! You just ran on my sand hut! It had ten shells on top! = I did not want to do that. Can I help you fix it?|It is just sand. So what?|Did you get ten shells in the sand?
If we fix it, the next kid will run on it as well. = We can put up a flag so that they can spot it.|Then do not fix it.|Kids run fast.
But the path is next to it, and they have to get past. = Can we shift the path a bit to the left?|Tell them they can not get past!|The path is long.
The hut is up, the flag is up, and no one has to stop! = That is the best plan. We all win.|But I want the hut for me.|The flag is red.`,
      `You've just walked through my sandcastle! That was four days of work! = I'm so sorry. I wasn't looking. Can I help rebuild it?|You shouldn't have built it there.|Four days is ninety-six hours.
What's the point? Someone else will trample it tomorrow, because the path goes straight through. = So the path is the real problem. Could we move it?|Then guard it day and night.|Perhaps nobody will come tomorrow.
The sailors like that path. If we block it, they'll be as upset as I am. = Let's ask them, and mark a new way around with shells.|Who cares about the sailors?|Sailors know a lot of knots.
They agreed! They even brought shovels and asked to help with the towers. = People can be kind when you explain the problem.|Make them pay before they help.|Towers should always be round.`,
    ],
  ],
  // Frost Chomp bites when it is happy. Then: it needs the cold, and the gardens need the sun.
  [
    [
      `Nip! I bit the log! I bit the van! It is so fun, I nip! = It is fun! But if you nip, it cuts.|You are bad! Get in the pen!|Did you nip the bus?
But can it be fun if I do not nip? = Yes! Hop if it is fun.|No! So sit and be sad.|Nip a pal!
Hop, hop, hop! It is fun! But I want to nip a bit. = Nip a bun! A bun can not get sad.|Go to bed, you bad pet.|You nip a lot.
Yum! And the pals did not run! = We can hop, and we can be pals.|Run! Run! It can nip!|Is the bun hot?`,
      `Chomp! I bit the ship! Chomp! I bit the snack shop! I am so glad that I chomp! = I am glad as well! But a chomp can cut us.|You are a bad, bad pet!|Did the ship crack?
I did not think of that. But what do I do when I am this glad? = Jump up and clap! That will not cut.|Then just stop it and be sad.|You have big fangs.
Clap, jump, clap! But I still want to chomp on a thing. = A big crisp snack is the best thing to chomp!|Do not ask me that.|Chomp on all the tents!
Crunch! And no one ran from me! They clap with me! = You did it! It is fun to be glad with you.|They will all run when you nap.|Did you drop bits of the snack?`,
      `I love this island! I love that ship! I love YOU! Chomp! Sorry. I bite things when I'm happy. = I'm glad you're happy, but biting hurts. Let's find another way.|You're a danger to everyone here.|Which ship did you bite?
Every time I get excited, my teeth just go. How do other people let their happiness out? = Some of them dance, some shout, and some hug gently.|They don't. They keep it all inside.|Teeth should be brushed twice a day.
I tried dancing, and it helps! But my teeth still feel lonely. = How about an enormous frozen carrot to crunch on?|Then you haven't tried hard enough.|Carrots are a kind of root.
Crunch! I danced, I crunched, and nobody ran away screaming. = You're just as happy as before, and now it's safe to be near you.|They'll scream tomorrow, I expect.|You should be quiet from now on.`,
    ],
    [
      `I am so hot! Let us get rid of the sun! = You are hot. But the pals want the sun.|Yes! No sun! No fun!|The sun is so big.
The pals want it? Why? = A cat can nap in it. It is a big bed to a cat!|Do not ask why.|Ask the sun.
But if I sit in the sun, I get so hot! = You can sit in the den, and the cat can sit in the sun.|Get rid of the cat!|Is the cat hot?
The den is not hot! And the cat has the sun! = Yes! You win, and the cat wins!|I want the den. Get out!|Is it a big den?`,
      `It is so hot! I will dump a ton of slush on this land! = You are hot, and that is not fun. But the plants will not last.|Do it! Who wants plants?|A ton is a lot.
The plants? But I think frost is the best thing! = Frost is the best for you. But plants want the sun.|Frost is bad, and so are you.|Frost is wet when you step on it.
Then what can I do? I can not stand the sun, and frost is bad for them. = Let us ask if there is a spot with no sun and no plants.|It is you, not the plants, who must go.|Stand next to a plant.
The back of the hill! It has no plants, and the sun can not get to it! = You get frost, and the plants get sun. That is a win!|Let us tell no one and trick them.|That hill is big.`,
      `This island is an oven! Tonight I'm going to freeze the whole thing, from beach to beach. = You must be melting. But what would happen to the gardens?|Go ahead. Gardens are boring.|Ovens are useful for baking.
Gardens? I hadn't thought about gardens. I only know that I can't live like this. = That matters too. Let's find something that works for everyone.|Then you're selfish, and that's the end of it.|I have never planted a garden.
How can it be hot and cold at once? It has to be one or the other. = Does it? What about the cave on the shady side of the mountain?|Exactly, so one of you has to lose.|Let's flip a coin and never speak of it again.
It's perfect. It's freezing in there! And the gardeners say they'd love ice for their drinks. = So your cold turned out to be a gift. What a good trade!|Charge them a fortune for it.|Ice is frozen water.`,
    ],
  ],
  // Gum Gus jokes so that nobody asks. Then, first told by his sister: letting go is scary.
  [
    [
      `Hi! I am a bun! No, I am a bus! I am so fun! = You are fun! But are you a bit sad?|You are not fun! Go!|A bun can not be a bus.
Sad? Not me! Ask me if I am a mop! = You can be a mop, and you can be sad.|You fib! I can tell!|Are you a mop?
I had a sis. Up, up, up she got. She is not in the hut. = I get it. You want to hug her.|So? Tell me a fun bit!|Is it a big hut?
You did not tell me to be fun. You let me be sad. = You can be sad and be my pal.|Yes, but do not do it again.|Can you be a bun again?`,
      `Quick! What is pink and can not stop? Me! I can not stop! = That is fun! But why can you not stop?|That is bad. You are not fun.|Pink is a bit red.
If I stop, it gets still. And if it gets still, I think of a sad thing. = You can tell me the sad thing, if you want to.|So do not stop, and do not tell me.|Then think of a duck!
My sis went up with the wind. I held on, but my hand slid. = It was a strong wind. You did your best.|You did not hang on well.|Which hand was it?
I did not tell that to one friend until you. = I am glad you did. We will ask on all the islands.|I will tell all of them!|Tell me what is pink again.`,
      `Why did the chewing gum cross the road? It was stuck to the chicken! Here's another! And another! = That's a good one! You seem in a hurry, though. Is everything all right?|Your jokes are awful. Be quiet.|Chickens can't read road signs.
Everything's fine! Never better! If I keep talking, nobody asks about anything. = I won't push. I'll be here if you'd like to tell me.|Tell me right now, or I'm leaving.|Great, then there's nothing to talk about.
It's my sister. The storm took her. I was supposed to be holding her hand. = That's a heavy thing to carry alone. It wasn't your fault.|You should have held on tighter.|Look on the bright side. More gum for you!
I keep joking so nobody sees me worry. It's very tiring. = You can be funny and worried. Friends can handle both.|Then stop worrying. It's easy.|Tell me the chicken one again.`,
    ],
    [
      `I am on the big tub, and I can not let go! = Why can you not let go?|Let go! Let go! Let go!|Is the tub wet?
If I let go, up I go again! = I get it. You can hug my leg.|Yes, up you go! It is fun!|I can not go up.
But you are not so big! = No. But ten pals can hug, and ten is big!|I am so big! Let go!|The tub is as big as me.
I let go! I am on the rug, and I did not go up! = You did it! We got you.|Get on the tub again!|It is a red rug.`,
      `I am stuck on the mast, and I will not let go! Not for you, not for Fig! = You do not have to let go yet. Can you tell me why?|The ship can not go! Get off!|The mast is long.
The last hand I held slid, and the wind got me. = So you held on, and it still went bad. That is a lot.|Then it was a bad hand.|Was it the left hand?
If I let go of the mast, what will I hang on to? = Put one hand in my hand. Then let go when you want to.|Not one thing. Just jump!|Hang on to the flag.
One hand. Two hands. I did it! But do not run off! = I will not run. And we can tell Fig the ship can go!|I must run! So long!|I have two hands as well.`,
      `I'm stuck to this mast on purpose, and nobody can make me let go. Not even the captain. = Nobody will pull you off. What would happen if you let go?|You're holding up the whole ship! Move!|Masts are made from tall trees.
Last time I let go, the storm carried me over the sea. I was alone for a very long time. = That must have been frightening. Holding on makes sense to me.|It's only wind. Don't make a fuss.|Did you see any whales?
But the ship can't sail while I'm here, and then nobody gets home. What should I do? = What if you held my hand first, and let go of the mast second?|You should feel terrible about that.|Stay there, then. We can live on the ship.
One hand. Then the other. Oh! The deck isn't moving at all. = You did that yourself. We'll stay close until you're ready.|See? There was never anything to be scared of.|Now scrub it clean.`,
    ],
  ],
  // Lava Lump hurt a friend by accident. Then: one bun, and two who want it.
  [
    [
      `Do not get up to me! I am so hot! = I can sit on the log and not get hot. Hi!|You are bad! Go!|The sun is hot.
I had a hug. It was bad. The pal got hot, and he ran! = You did not want it to be bad.|You are a bad pal.|Did he run to the hut?
So no hugs. I sit, and I am sad. = A nod can be a hug! Nod at me!|Yes, sit and be sad.|I got six hugs.
I can nod! I can nod at ten pals! Are you hot? = No, I am not hot. It is fun!|Yes! It is so bad!|The pot is hot.`,
      `Stand back! I am as hot as the sun, and you will get a bad rash! = Thank you for the tip! I will stand on this rock. Hi!|You just want to be bad to me!|My bath is hot.
I had a hug from a friend, and it went bad. He had to jump in the pond! = You did not want to do that. Did you tell him?|So you are a bad friend.|I can swim in that pond.
No. I ran and hid. I think he is still mad at me. = You can ask him. I will go with you.|Yes. Do not go back.|He must be wet.
He was not mad! He said, "I miss you. Let us just sit and chat." = You do not have to hug to be friends.|I bet he fibs.|Is he still wet?`,
      `Stop there, please! I'm made of lava, and I'd never forgive myself if you got burned. = Thanks for looking out for me. I'll talk to you from this rock.|I'm not afraid of you! Watch this!|Lava comes out of volcanoes.
I hugged a friend once. He had to sit in the pond for an hour. I haven't spoken to anyone since. = You made a mistake. It doesn't make you dangerous to talk to.|Staying away forever was a smart choice.|An hour is a long time to swim.
I'd like to say sorry, but what if he's still angry? = He might be. You can say it anyway, and then listen.|Then shout at him first.|Pretend that it never happened.
He said he missed me more than he minded the burn! Now we wave, and I toast his bread. = You found your own way to be close. That's wonderful.|Toast is a poor excuse for a hug.|He must like toast more than you.`,
    ],
    [
      `It is my bun! I ran, and I got it! = It is a big bun. Can we get a bit?|Let go! I want it!|Did you run a lot?
But I want it, and you want it! = We can cut it.|I am big, so I get it.|It is a hot bun.
If you cut it, you get the big bit! = I can cut, and you can get the bit you want.|Yes! The big bit is my bit!|The bun is so big!
You cut, and I got the bit I want! Yum! = You are not mad, and I am not mad. Yum!|Let me get the bit you got!|Was it a hot bun?`,
      `This is the last plum bun, and I got it! It is my bun! = I want some as well. Can we think of a plan?|Drop it! Drop it!|Plums have pits.
What plan? There is just one bun, and there are two of us. = We can cut it in two.|The strong one gets it.|One and one is two.
But if you cut it, you will cut a big bit for you! = Then I will cut, and you will pick.|Yes. That is my plan!|I can cut with a stick.
You cut it so well that I can not tell which one is big! = You pick, I get what is left, and no one is mad.|Quick! I will grab the two of them!|Did it have a plum in it?`,
      `Step away from the last cherry pie. I smelled it first, so it's mine. = It does smell amazing. I'd love some too. Can we work it out?|Smelling doesn't count. Give it to me!|Pie is made with flour.
There's nothing to work out. One pie, two of us. Somebody has to go hungry. = Not if we share it. Half each?|Fine, and it's going to be you.|Maybe a third person should eat it.
I've shared before. The person with the knife always keeps the bigger half! = Then one of us cuts, and the other one chooses.|I'll hold the knife. Just trust me.|Halves are always the same size.
You measured it with a ruler! I honestly can't tell which piece is bigger. = That's the trick. Being fair was the best plan for both of us.|The left one is bigger, and I'm taking it.|Rulers are for drawing lines.`,
    ],
  ],
  // Moon Munch is homesick. Then: it sleeps in the day, and the kids are loud.
  [
    [
      `I am up on the hut. I want to go up, up, up! = Why do you want to go up?|Get up and go!|It is a big hut.
I had a bed. It was so big! It is up if the sun is not up! = I get it! You had a bed on the moon!|You fib! I am mad!|You had a bed in a bus!
I did a big hop, and I can not get up to it again. I am sad. = We can sit on the hut and nod at the moon.|Do not be sad! It is bad!|Was it a fun hop?
It is up! It is so big! I am a bit sad, but it is fun if you sit. = You can be a bit sad. We can sit.|So go to bed!|The sun is not up.`,
      `I will not get off the top of this shed! It is the best I can do. = The best you can do? What do you want to do?|Get off! It is not your shed!|Is the top of the shed wet?
I want to get up to the moon. I fell off when I did a big jump. = So the moon is where you live! You must miss it.|No one has a bed on the moon. You fib!|Was it a long jump?
I do. This land is fun, but it smells odd, and no one hums my song. = Can you sing it to me? Then there will be two of us.|Then drop the song.|It smells of fish on the ship.
You sang it with me! I still miss the moon. But it is not so bad. = You can miss it and still have fun with us.|So do not think of it again.|The moon is up at six.`,
      `I'm not coming down from this roof. It's the closest I can get. = The closest to what? I'd like to understand.|You'll break the roof. Get down this minute!|Roofs keep the rain out.
To the moon. That's my home. I leaned over to look at your island, and I fell. = You're a long way from home. That must be lonely.|That was careless of you, wasn't it?|The moon is smaller than the Earth.
Everyone says, "Cheer up, it's nice here!" It is nice. I'm homesick anyway. = Both can be true. Tell me what home was like.|They're right, so cheer up.|Then you must hate it here.
I told you about the silver hills, and now they don't feel quite so far away. = You can visit them whenever you tell the story.|Good, so that's the end of that.|Silver is worth less than gold.`,
    ],
    [
      `Hum, hum, hum! You pals hum, and I can not nap! = You want to nap, and we hum. I get it.|We can hum if we want!|I had a nap in the sun.
The sun is up, so I nap. If the sun is not up, I get up! = So if we are up, you are in bed!|You are bad at naps!|I get up at six.
Yes! So can you not hum? = We can hum at the pit, and you can nap in the hut.|No! We hum in the hut!|It is a fun hum.
I had a big nap! And you had fun at the pit! = Yes! You ask, I ask, and we fix it.|We want the hut! Get up!|It was a big pit.`,
      `Bang, clang, thump! I can not get one wink of rest! = We did not think of that. When do you want to rest?|We want to bang, so we will.|That was just the drum.
I am from the moon. I rest when the sun is up, and I get up when it is not. = So when we have fun, you are in bed.|That is wrong. Get up with the sun!|The moon has rocks on it.
Yes. But kids must have fun. I do not want to stop that. = What if we bang the drums at the pond, and not next to your bed?|Then you lost, and we win.|The drums are red and black.
I slept so well! Come back when the sun has gone, and I will hum you to bed. = You get a rest, and we get a song! Thank you!|No, we want to bang!|I rest when the sun is not up.`,
      `Could you please stop that racket? Some of us are trying to sleep! = Sorry! We didn't know. It's noon, so we thought everyone was up.|It's daytime. We can be as loud as we like.|A racket is also used in tennis.
Where I come from, we sleep by day and watch the stars by night. None of you seem to know that. = Thank you for explaining. What would help you sleep?|Then you should change. There are more of us.|I can name three stars.
Silence all day would help. But I suppose children can't be silent all day. = Not all day! But we could play by the beach until you wake up.|You suppose right, so good luck.|We'll be silent forever, then, and never play.
I slept like a stone. Tonight, may I show you all the stars, to say thank you? = We'd love that! Now your night is good for us, too.|No, thanks. Nights are for sleeping.|Stones don't sleep.`,
    ],
  ],
].map(two => two.map(bands => bands.map(talk)));
const TURNS = 4;
const WHAT_TO_SAY = 'What will you say?';
// Turns are spread along the bar, with reading practice between them. When the bar is nearly done, the turns that are left come
// one after another, and a friend who is slower than the team can still finish the talk, so everyone gets to the good part.
const MOST = 5; // what one answer can take off the bar
function talkDue(turn, hp, max, players = 1, justTalked = false) {
  if (turn >= TURNS) return false;
  if (hp === 0) return turn > 0;
  const left = TURNS - turn;
  return left * MOST * players >= hp || (!justTalked && turn <= TURNS * (1 - hp / max));
}
function talkQuestion(island, turn, band, name) {
  const kinds = TALKS.length,
    two = TALKS[(island - 1) % kinds],
    { text, opts } = two[Math.floor((island - 1) / kinds) % 2][band][turn];
  return {
    key: text,
    ask: `💬 ${name} says:`,
    prompt: text,
    question: WHAT_TO_SAY,
    style: 'story',
    answer: opts[0],
    opts: shuffle(opts.map(word => ({ word }))),
    say: `${text} ${WHAT_TO_SAY}`,
    after: opts[0],
    subject: 'read',
    level: [1, 4, 8][band],
    hard: true,
    story: true,
    tale: true,
    chat: true,
  };
}
