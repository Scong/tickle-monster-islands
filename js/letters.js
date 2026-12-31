// What the monsters write once they live with you. Each one has five letters, and together they tell its story.
// Every letter comes three ways: for levels 1 and 2, for levels 3 to 5, and for level 6 up. The easy ones only use patterns
// taught by then. What a monster wants is told in the letter and never next to it, so reading it is how you find out.
// kind: find something on a trip, build something at home, grow something, or show the monster a plan of steps.
const mail = s =>
  s
    .trim()
    .split('\n')
    .map(l => l.split(' = ').map(x => x.trim())); // the letter, and the thank-you
const LETTERS = [
  // Mud Blob is shy, and thinks nobody could like mud.
  [
    {
      kind: 'find',
      want: '🎩',
      not: ['🥤', '🛏️'],
      text: mail(`I am mud, mud, mud! The sun is so hot on my top. Can you get me a hat? = I got a hat! It is so big. Am I a top pal? Yes!
        Hi. It is me, the one who drips. The sun is hot and my top is soft. I must not melt! I want a thing to put on top of me. It is black and it has a flat brim. = It fits! I am still a blob, but I am a blob with a hat. Thank you!
        Dear friend, I have never written a letter before. Sorry about the muddy paw prints. The sunshine here is lovely, but it is drying out the top of my head. Could you find something tall and black for me to wear? I would feel quite important. = I wore it to breakfast. I wore it to bed. A frog bowed to me! Nobody has ever bowed to mud before.`),
    },
    {
      kind: 'build',
      want: 'pond',
      not: ['tent', 'campfire'],
      text: mail(`I sit in the sun and I am not wet. Can you dig a big pit and let it get wet? I can hop in it! = Hop! I am in it. I am wet and I am not sad. Get in! It is fun.
        When the big wind hit, I lost my best spot. It was wet and still, and frogs sang to me in it. Can you dig one for me? = Splash! I swam with ten frogs. They said my legs are the best. I do not have legs!
        Dear friend, before the storm I had a quiet place where the frogs sang me to sleep. It was round and wet, and the stars used to float on top of it at night. I miss it. Do you think you could dig a new one? = The frogs have moved in, and they are terrible singers. I love them. Last night I counted eleven stars floating beside me.`),
    },
    {
      kind: 'grow',
      want: '🌻',
      not: ['🥕', '🍓'],
      text: mail(`I am mud, and mud is not so fun. Can you dig a pit in me? It can get as big as Dad. It has a big top, and it nods at the sun. = It is up! It is so big. It nods at the sun, and it nods at me!
        I have a lot of mud, and not one thing is in it. I want a plant. It gets as big as Dad. It has a big black disk, and it nods at the sun. = It is up! It is the best plant. When I nod, it nods back. It is such a fun pal.
        Dear friend, I have a secret. They say good things come from mud, but nothing has ever grown in mine. Would you plant something for me? I would like the tall yellow kind that turns its face to follow the sun. = It grew! It really grew, and it grew in MY mud. I said good morning to it, and I am almost certain it smiled.`),
    },
    {
      kind: 'show',
      steps: ['jump nap', 'spin nap', 'spin laugh nap'],
      text: mail(`I can not do a jig. I sit and sit. Can you get me to hop? And can you get me to nap? = I did it! Hop, nap, hop, nap. I am not a sad bit of mud!
        I want to be in a band, but I just sit. Can you set up a plan for me? I must spin, and then I must rest with a nap. = I spun! Mud went on the tent, the frogs and you. That was the best!
        Dear friend, there is a dance tonight, and I have only ever practiced sitting. Please make me a plan. I would like to begin with a spin. After that I should laugh, as if I do this every day. Then, because dancing is hard work, a nap. = I danced! Mud went everywhere. Everybody laughed, and for once I laughed first.`),
    },
    {
      kind: 'find',
      want: '🐞',
      not: ['🐟', '🐣'],
      text: mail(`I had a pet bug. He is red and he has dots. I was his bed! Can you get my pet? = It is him! It is my bug! He sat on my lip. I am not sad. You did it!
        I did not tell you this yet. When the big wind hit, I lost my pet. He is red and he has black dots. He slept on top of me. I miss him. = He is back! He sat on my hat and had a nap. I have a pet, a pond and a pal. I am one glad blob.
        Dear friend, I have been too sad to tell you this. When the storm came, I was holding somebody very small. She is red, with black spots, and she used to sleep behind my ear. The wind took her out of my hand. I have looked every single day. If you see her on your trips, please tell her I never stopped looking. = She is asleep behind my ear right now, so I am writing this quietly. I used to think I was only mud. You dug me a pond, and you grew me a flower, and you found my smallest friend. I think maybe I am a home.`),
    },
  ],
  // Sand Grump says it wants to be left alone. It does not.
  [
    {
      kind: 'find',
      want: '🥤',
      not: ['🎩', '📦'],
      text: mail(`No, I am not mad! I am hot. It is hot, hot, hot. Get me a cup! = It is a cup. It is not bad. I can sip and sip and sip.
        I do not want a friend. I do not want a hug. I want a drink, and I want to sip it. Get me one and then go! = It has a lid. It is not bad. Do not tell them I said so.
        To whoever lives here: I am not lonely, and I did not ask for neighbors. However, I am made of sand, and sand gets thirsty. Kindly bring me something to sip from, the kind with a straw. Then please leave me alone. You may wave. = The drink was acceptable. I noticed that you waved. I did not wave back, because I was holding the cup. That is the only reason.`),
    },
    {
      kind: 'build',
      want: 'tent',
      not: ['pond', 'campfire'],
      text: mail(`The sun is on me and I am red. Get me a hut! It has a top, and I can nap in it. = I am in my hut. Do not get in! Yes, you can get in. Sit on my rug.
        The sun is on me and I am fed up. I want to be in a snug thing with a flap. I can shut the flap if I am cross. = I shut the flap. Then I had no one to be cross with. So the flap is up. You can come in.
        Neighbor, I need privacy. Something made of cloth will do, with a flap I can close when I am in a bad mood. I am in a bad mood quite often, so please make it a strong flap. = I closed the flap for a whole hour. It was extremely private. Then I kept peeking out to see what everyone was doing. I have tied the flap open. It was stuffy, that is all.`),
    },
    {
      kind: 'grow',
      want: '🍉',
      not: ['🥕', '🌻'],
      text: mail(`It is big and fat. Cut it, and it is red and wet. Yum! Can you dig a pit and get it to go up? = Yum, yum, yum! It is on my lip and it is on my leg. I cut you a bit.
        I am not glad, I am just hot. I want to munch on a thing that is big, red and wet. It has black pips in it. Plant it, and do not chat. = I cut it up. I set some on ten rocks. It was not a gift. Stop with the hugs!
        Neighbor, I have been thinking about the desert where I grew up. On the hottest day of the year, my grandmother cracked open an enormous green fruit, red and dripping inside, and we spat the seeds at each other. I would never admit that I miss this. Plant one. = I shared it. Do not make a face. I spat a seed at Mud Blob, and Mud Blob spat one at me, and for a moment it was the hottest day of the year again.`),
    },
    {
      kind: 'show',
      steps: ['nap jump nap', 'spin jump nap', 'roar cheer spin'],
      text: mail(`Do I do a jig? No! I nap. I hop. I nap. Can you get me to do it? = I did a jig. It was bad. It was so bad, it was fun!
        I will not be in the band. But if I was, this is my plan. I spin, I jump, and then I rest with a nap. = They did clap. They did yell! I went red. It is just the sun.
        Neighbor, I have been asked to perform. I said no. Then I said no again, but slower. If I did it, I would finish with a spin. I would start with a roar, so they know who is in charge. In between, I suppose somebody ought to cheer, and it may as well be me. = They clapped for nine whole minutes. I told them to stop. I told them very quietly, so they would not hear.`),
    },
    {
      kind: 'find',
      want: '🖊️',
      not: ['🥚', '🗺️'],
      text: mail(`I was bad to you, and I am sad. I can fix it. Can you get me a pen? = I got the pen! I did a big sun. You and I sit in it. You can pin it up.
        I said bad things to you. I said I did not want a friend. That was a fib. I want to jot it in red. Can you get me a thing to jot with? = This is what I said in red. You are my friend. I am still a grump, but I am your grump.
        Dear neighbor. Dear friend. I have started this letter four times. I said that I never asked for neighbors, which is true. I also said that I was not lonely, which was a lie. There is something I would like to write down properly, and I cannot do it with a stick in the sand, because the tide keeps washing it away. Would you find me something to write with? = This is what I wrote: The storm was the worst day of my life, until it landed me next to you. Please do not read this out loud. Please do keep it forever.`),
    },
  ],
  // Frost Chomp is so happy that it bites things.
  [
    {
      kind: 'find',
      want: '🧢',
      not: ['🥤', '🖊️'],
      text: mail(`I am so up! I bit the van. I bit the log. I am not hot. Can you get me a cap? = It fits! I bit it a bit. It is my cap, and I am its big pal.
        I am Chomp! I chomp when I am glad. I am glad a lot, so a lot of things are in bits. I want a thing to put on top of me. It must have a brim. = Thank you! It had a brim. Then I got so glad. It has no brim.
        Hello hello hello! I am Frost Chomp, and I am so happy to meet you that I have already eaten the corner of this letter. When I get excited, I chomp. It is not personal. My head gets chilly here, which is odd, as I am mostly ice. Could you bring me something red with a brim? = I LOVE it. I was very, very careful with it for almost a minute. It used to have a brim. It is still my favorite thing!`),
    },
    {
      kind: 'build',
      want: 'campfire',
      not: ['tent', 'swing'],
      text: mail(`I can not get hot. Get a log. Get ten! If it is lit, I can sit at it and get hot. = It is lit! I am hot. I am so hot, I am wet!
        I am ten bits of frost, and it is not fun. Can you stack up logs and get them lit? We can sit and sing at it. = We sang ten songs! I went drip, drip, drip, but I did not stop. It was the best.
        Friend! On my island nobody ever came to visit, because it was too cold to sit still. I had an idea. If we had somewhere warm to sit in a circle, with crackling logs, people might stay for longer than a minute. I would sit a little way back, so that I would not drip. = Everybody came. We told stories until the moon was high, and nobody said they had to go. I did melt slightly. It was worth it.`),
    },
    {
      kind: 'grow',
      want: '🥕',
      not: ['🍉', '🌻'],
      text: mail(`It is in the mud. You can tug at its top. Pop! It is up. My pal had it and I bit it. I am bad! = It is so big! It is on my pal. It is not in bits. Yes, I can do it!
        My pal Stan has sticks for hands, and he has a hat. I bit off the rest! It is long and it is in the mud. You tug it up. Rabbits munch on it. = Stan has it on! He can smell the wind. He said I must not chomp on it. I will just lick it.
        Friend, I did something awful. My best friend Stan is a snowman, and yesterday I got excited and ate his nose. He was very polite about it. Could you grow him a new one? Long, orange and crunchy. No, not crunchy. Forget I said crunchy. = Stan can smell again! First he smelled the sea, then the campfire, and then me. He says I smell like peppermint. I have promised to keep my teeth to myself.`),
    },
    {
      kind: 'show',
      steps: ['jump jump nap', 'jump spin jump', 'cheer jump nap'],
      text: mail(`I hop. I hop. I nap. Can you get me to do it? = Hop! Hop! Nap! I bit a rug. I did hug a pal.
        I am so glad that I must jump. Then I must spin. Then I must jump! Can you set it up? = Jump, spin, jump! I fell on the drum. It is a flat drum. Flat drums are still drums.
        Friend, my chomping comes from having too much happiness and nowhere to put it. The doctor says I should let it out in order. The nap comes at the very end. Cheering comes before the jumping, because I cannot jump until I have cheered. Can you teach me? = It works! I was so happy this morning that I cheered, I jumped, and I was asleep before I could eat anybody's chair.`),
    },
    {
      kind: 'find',
      want: '🍲',
      not: ['📦', '🎩'],
      text: mail(`I bit the log. I bit the bed. I am a bad pal! Get me a big pot. I can get it hot, and you can sip it. = Sip, sip, sip! It is hot and it is yum. I fed ten pals, and not a cup is in bits.
        I have bit hats. I have bit a drum and a bench. No one was mad. I want to fix it. I want a big thing to get hot broth in. Then I can fill them up. = I fed ten of them! I had the last sip, and I did not chomp the dish. Not one bit of it!
        Friend, I counted. Since the storm I have chomped four hats, two chairs, a drum and part of the mailbox, and nobody has ever shouted at me. On my old island I was always told to go and stand outside. I would like to give something back. If I had something big to cook in, I could make soup for everyone. = There were nine bowls and nine spoons, and I did not bite a single one. Mud Blob said it was the best soup in the world. I went outside for a moment, but only because I was crying, and it was freezing on my cheeks. Then they all came out to stand with me.`),
    },
  ],
  // Gum Gus jokes all the time, so that nobody asks about his sister. She comes back on a later island.
  [
    {
      kind: 'find',
      want: '📦',
      not: ['🎩', '🥚'],
      text: mail(`I am Gus! I am gum. I get on the cat. I get on the rug. Get me in a box! = I am in the box. I can not get up! It is so fun. Tug me!
        I am Gus and I am gum. I stick to what I sit on. I sat on a duck. The duck is not glad. Put me in a thing with a flat lid! = I am in it! I shut the lid, and then I went POP. The duck is still not glad.
        Knock knock! Who's there? Gus. Gus who? Gus who is stuck to your front door! I am made of gum, so I stick to everything. Please find me something square with a lid. I want to jump out of it and shout SURPRISE. = SURPRISE! Did I get you? I have jumped out of it forty times. Sand Grump pretended to be scared, every single time. I saw a smile on number twelve.`),
    },
    {
      kind: 'build',
      want: 'swing',
      not: ['pond', 'tent'],
      text: mail(`I sit in it. You tug it. I go up, up, up, and I do not hop! Can I get it? = Up I go! I am up at the sun! I can not get up. I am gum!
        I want to go up and back, up and back! I will sit, and you will give me a big bump. My legs will stick up. = Up and back, up and back! I am stuck to it. I do not want to get off!
        What goes up and down but never gets anywhere? Me, if you build me one! It needs two ropes and a seat. I used to have one on Candy Island. My little sister pushed me so high that I could see the whole sea. = I went so high! I looked for my sister from the top. I did not see her yet. But I can see a very long way, so I will keep looking.`),
    },
    {
      kind: 'grow',
      want: '🍓',
      not: ['🥕', '🌽'],
      text: mail(`It is red. It has dots. It is not a bug! I can get jam on my lip. Can you dig a pit? = Jam! It is on me, and it is on the cat. I am red gum!
        It is red. The pips are not in it, they are on it! I want to mash it and get jam. Can you plant it? = I had jam. Then I was jam! Ten ants ran at me, and I ran fast. It was a fun lunch.
        What do you call a sad red fruit? A blueberry! Do you get it? I am hungry for the red kind, with all of its seeds on the outside. My sister and I picked them every summer, and she ate them all before we got home. = They are so sweet! I kept the three biggest ones in a cup for my sister. I know she is not here. I just like to have them ready.`),
    },
    {
      kind: 'show',
      steps: ['jump nap jump', 'spin nap jump', 'nap roar laugh'],
      text: mail(`It is a gum jig! I hop. I nap. I hop. Can you get me to do it? = Hop, nap, hop! The cat did it. The dog did it. It is a hit!
        This is the trick. I spin. Then I act as if I nap. Then I jump up, and they yell! = They fell for it! Sand Grump fell in the pond. I did not do that. I did it a bit.
        I have invented the greatest trick in the world. I need to laugh at the very end, because I always do. First I pretend to take a nap, so everyone tiptoes past. Then, just when it is quiet, ROAR! Will you help me learn it? = It worked so well that Frost Chomp ate a flowerpot. We all laughed until we had to sit down. My sister would have loved it.`),
    },
    {
      kind: 'find',
      want: '🗺️',
      not: ['🖊️', '📦'],
      text: mail(`I am sad. My sis is not in my box. Is Sis in the sun? Is Sis in the fog? Get me a map! = I got the map! I set a red dot on it. You and I can get to Sis!
        No tricks from me. When the big wind hit, I had a grip on my sis. Then I did not. I am gum, and I did not stick. I must plan a trip and spot the lands I went past. What do I want? = I stuck pins in it. We will check this one, and then that one. I am glad you are with me. I will stick with you.
        This one does not have a joke in it. When the storm came, I was holding my little sister's hand. I am made of gum. Sticking is the one thing I am good at, and I let go. I tell jokes so that nobody asks me about it. I want to go and look for her, but I do not know where all the islands are. Can you find something that shows me? = I have marked every island we have not visited yet. There are so many! But you found me, so I know that you are good at it. You did not laugh, and you did not tell me to cheer up. You just helped. I will stick with you. That is a promise, and also a joke.`),
    },
  ],
  // Lava Lump is afraid of hurting its friends.
  [
    {
      kind: 'find',
      want: '☕',
      not: ['🧢', '📦'],
      text: mail(`I am so hot! I had a cup, and it did pop. Can you get me a mug? = It did not pop! I can sip and sip. I am hot, and my mug is hot, and it is fun.
        Do not stand next to me. I am so hot that I melt things. I had a glass, and it went drip. I want a thick one, so that I can have a hot drink. = It did not melt! I held it and held it. It is the one thing I did not melt.
        Dear friend, please read this from a safe distance. I am extremely hot. I do not mean to be. I have melted two spoons today, just by worrying near them. I would love to have a warm drink like everybody else. Could you find something thick, with a handle, that might not mind me? = It did not crack. I have held it all afternoon. I do not even have anything in it. I just like holding something.`),
    },
    {
      kind: 'build',
      want: 'slide',
      not: ['tent', 'pond'],
      text: mail(`I go up. I sit. Zip! I am at the mud. It is fun, and not a pal gets hot. Can I get it? = Zip! Zip! Zip! It got hot, but it did not pop. You can zip!
        The rest of them run and jump and skip. I just stand still, so I do not melt things. I want to go up the steps and zip back to the sand. = Zip! I went so fast that I did not think of bad things. I want to zip, and zip, and zip!
        Dear friend, the others play tag, but I am not allowed. That is, nobody said I was not allowed. I decided it myself. I would like something I can do without touching anyone. I climb up the steps, I let go at the top, and whoosh. Would that be all right? = I was so busy saying whoosh that I forgot to worry. When I got to the bottom, Mud Blob was waiting for a turn, standing right beside me. Mud does not melt. It only gets warm. Did you know that?`),
    },
    {
      kind: 'grow',
      want: '🌽',
      not: ['🍉', '🍓'],
      text: mail(`Can you dig a pit? It is not red and it is not wet. If I sit at it, it gets hot, and it can go pop, pop, pop! = Pop! Pop! It got on the bus. It got on the cat. Yum!
        I think there is one thing I can do! Get me the plant that will pop when it is hot. Then stand next to me with a dish. = Pop, pop, pop! Gus had ten cups of it. No one ran from me. They ran TO me.
        Dear friend, I have had an idea, and I have been worrying about it for three days. There is a tall plant with golden ears. When its seeds get very hot, something wonderful happens to them. I am very hot. Do you see what I mean? Would you grow some for me? = POP! It went everywhere! Everybody held out a bowl, and nobody stood at a safe distance. All this time I thought being hot was the worst thing about me.`),
    },
    {
      kind: 'show',
      steps: ['nap nap jump', 'jump nap spin', 'wait spin cheer'],
      text: mail(`I nap. I nap. I hop. Can you get me to do it? = I did it! I had fun, and not a pal got hot.
        I have a plan, so no one gets hot. I jump. Then I must rest with a nap. Then I spin. = I spun and spun! The sand is glass, and the sun is in it.
        Dear friend, I would like to dance, but I must be careful. First I should wait, so that everyone has time to step back. Once they have, I will spin. And if nothing has caught fire, I would like to cheer. = Nothing caught fire! I spun so fast that the sand turned to glass beneath me. It is a perfect circle, and when you look into it you can see the sky.`),
    },
    {
      kind: 'find',
      want: '🧤',
      not: ['🎩', '📦'],
      text: mail(`I can not hug you. I am so hot! I can fix it. It is not a hat. It is not a cap. I can fit it on, and it is red. If I get it, I can hug you! = Hug! You did not get hot, and you did not run. I can hug you, and hug you, and hug you!
        Gus was sad, and I did not hug him. I just sat back. I want thick things to put on my hands. Then I can do it. = I put them on. I went up to Gus, and I got him in a big hug. He is stuck to me, and I am so glad.
        Dear friend, yesterday Gum Gus was sitting alone, looking out at the sea. I wanted to hug him. I stood there with my arms half open, and then I went home. I have never hugged anybody. What if I hurt them? I thought that if I had something thick and padded for my hands, I might be brave enough. = I hugged Gus. Then I hugged Frost Chomp, who only dripped a little. Then Sand Grump said, "I suppose it is my turn." I have spent my whole life standing at a safe distance. It turns out the safe distance was much closer than I thought.`),
    },
  ],
  // Moon Munch fell from the moon, and misses it.
  [
    {
      kind: 'find',
      want: '🛏️',
      not: ['🥤', '📦'],
      text: mail(`The sun is up and I am up. The sun is not up, and I am up! I can not nap. Can you get me a bed? = It is big, and I fit in it. I am up, but I am up in bed!
        When you nap, I am up. I munch and I think. I want a soft thing to rest on. It must have a quilt. = It is so soft! I got in. I did not nap, but I had a long think. It was a fun think.
        Good evening. It is the middle of the night, and I am the only one awake. Down here everything is so heavy. At home I used to sleep floating, with one foot tied to a rock. Could you bring me something soft to lie on, so that I can practice sleeping the way you do? = I tied one foot to it, just in case. I slept for almost an hour. I dreamed that I was at home, and in the dream I was homesick for here. Is that strange?`),
    },
    {
      kind: 'build',
      want: 'rocket',
      not: ['tent', 'swing'],
      text: mail(`I get in it. I sit. Ten, six, GO! It gets hot, and I go up, up, up to my mom. = Ten, six, go! I got to hug Mom. But I had to hop in it and get to you.
        My mom is up, up, up, and I am not. I sit in the sand and wish. I want a big thing that can lift off with a blast! = Ten, six, BLAST! I had lunch with Mom. She said, "Will you stop with me?" I said, "No, I must get back. I have a band!"
        Good evening. Tonight the moon is so clear that I can almost see our kitchen window. My mother will be wondering whether I have eaten. The storm carried me down here, and it is much too far to jump. It would need to be tall and loud, with fire at the bottom. Is that a great deal to ask? = I have been home! My mother cried, and then she made me eat two dinners. She asked me to stay. I looked down, and your island had one small light on. I said that somebody had left a light on for me, and that it would be rude not to go back.`),
    },
    {
      kind: 'grow',
      want: '🍎',
      not: ['🥕', '🍉'],
      text: mail(`It is red. It is not in the mud. It is up on top, and I can hop at it. Can you dig a pit and get it to go up? = I bit it! It is red, and it is wet, and it is yum. I got ten to my mom.
        I munch on rocks. They crunch, but they are dull. I want to munch on a thing that is red and hangs on a branch. = Crunch! It is wet! Rocks are not wet. I sent ten to my mom.
        Good evening. Do you know what we eat on the moon? Rocks. They are crunchy, but they all taste of rock. I have heard that here the food grows on branches, and that one kind is red, and round, and keeps the doctor away. I should like to meet it. = It was juicy! It was sweet! Nobody warned me! I kept the seeds to show my mother. She says a tree cannot grow on the moon. I told her that people said monsters and humans could not be friends, too.`),
    },
    {
      kind: 'show',
      steps: ['jump nap nap', 'spin jump nap', 'spin kiss nap'],
      text: mail(`It is my mom's jig. I hop. I nap. I nap. Can you get me to do it? = I did it! Mom did it up on top. It was as if I got a hug.
        My mom and I had a thing that we did. We spin. We jump. Then we rest with a nap. Can you set it up for me? = I did it on the sand, and I think Mom did it with me. I am still glad.
        Good evening. When the moon is full, my mother and I do a dance at the same moment, she up there and I down here. It ends with a nap, because it is always past my bedtime. Just before the nap, we blow a kiss. And it always begins with a slow spin. I have nobody here to practice with. Would you teach me my steps? = The moon was enormous tonight. I did the spin, and I blew the kiss, and I looked up. I know it is too far to see anyone. But a star moved. I am sure that it moved.`),
    },
    {
      kind: 'find',
      want: '🧸',
      not: ['🐞', '🎈'],
      text: mail(`I had a pal in bed. He is not a pet. He is Ted! I hug him, and I nap. Can you get him in my bed? = It is Ted! He is in my bed. I hug him, and I can nap.
        I will tell you a thing. I can not nap, as I lost Ted. He is soft, and I hug him in bed. My mom got him for me. = Ted is back! He is wet, but he is still Ted. Hush. I am in bed, and Ted is in bed. I can nap.
        Good evening. I have not been quite honest with you. I said that I cannot sleep because everything here is so heavy. The truth is that I have had the same small friend beside me every night since I was born, and the storm took him. He is brown, and one of his ears has been sewn back on twice. I know that I am too old for him. I would still like him back. = He smells of seaweed. My mother will need to sew the other ear. I am writing this in bed, and my eyes keep closing. Do you remember when I was the only one awake? Good night, friend. I left a light on for you.`),
    },
  ],
];
// After its story, a friend still writes now and then. * is the thing it wants.
const SMALL_WISHES = {
  find: mail(`I am up to a bit of fun. Can you get me a *? = Yes! It is a top *. You did it!
    I have a plan, and I must have a *. Can you get one for me? = That is just the * I want! Thank you. You are the best.
    Dear friend, I am working on a surprise, and the only thing missing is a *. Could you keep an eye out on your next trip? = Perfect! The surprise was for you. I only wanted to see you smile. Now I have a *, and a very good friend.`),
  show: [
    'I did it! It was so fun.',
    'That was the best plan! I want to do it and do it!',
    'That was wonderful. Shall we do it again tomorrow?',
  ],
};
const SMALL_THINGS = { hat: '🎩', cup: '🥤', box: '📦', pen: '🖊️', map: '🗺️', pot: '🍲', cap: '🧢', mug: '☕', bed: '🛏️', bus: '🚌' };
// How it goes with each monster. bonds: for each monster, n letters answered, and for the one that is open: read, got (found on a trip), day and trip (planted).
const cleanBonds = list =>
  LETTERS.map((_, i) => {
    const b = Array.isArray(list) ? list[i] : null;
    return { n: int(b?.n, 9999), read: b?.read === true, got: b?.got === true, day: int(b?.day, 1e6), trip: int(b?.trip, 1e6) };
  });
// Once all six stories are told.
const ENDING = [
  'We had no hut and we had no bed. You got us a hat, a map and a hug. We can be sad, and we can be mad, and you let us be. You did it!',
  'The big wind split us up. Then you sent for us, and we are one big band. The best thing in this land is not the pond, and it is not the tent. It is you. From the six of us.',
  'Dear friend, we wrote this one together, which is why the handwriting keeps changing. The storm took everything we had. We used to call it the worst night of our lives. Now we call it the night before we met you. You read every word we sent, even the hard ones, even the sad ones. That is how a house becomes a home. Love from all of us. Frost Chomp ate the last line. Sorry!',
];
