// Rare visitors: now and then somebody new has washed up on an island, and needs help. Each has a story in three parts.
// A part is read on a trip, and the next one waits on a later island, so there is something to go and find out.
// After the last part the visitor moves to your home island. Like the Big Book, Pip tells part of it for levels 1 to 5 (told).
// A part is: what Pip tells, then the page for levels 1 and 2, for 3 to 5, and for 6 and up: text # question = answer|wrong|wrong.
const visitor = (name, icon, title, ...parts) => ({
  name,
  icon,
  title,
  parts: parts.map(x => {
    const [told, ...pages] = x
      .trim()
      .split('\n')
      .map(l => l.trim());
    return { told, pages: pages.map(page) };
  }),
});
const VISITORS = [
  // Nobody who loves you needs you to sound good.
  visitor(
    'Bub',
    '🐳',
    'The Lost Whale',
    `There is something big by the beach. It is as big as a ship, and it is crying! It is a whale. It lost its family in the storm. It swam and swam, and it came here by mistake.
    "I am Bub," it said. "I had a mom, and I can not get to her! She can hum, and I can hum. If I hum, my mom can tell it is me. But I can not hum if I am sad." "Can I sit and hum, too?" I said. # Why can Bub not hum? = Bub is sad.|Bub is big.|Bub is wet.
    "I am Bub," it said. "I am lost! Mom and I sing so that we do not get lost. She sings, and I sing back. But I can not sing when I am sad." "Then I will sit with you," I said. "And you can tell me the song." # Why can Bub not sing? = Bub is sad.|Bub is sick.|Bub is wet.
    The thing in the bay was so large that I took it for an island, until it sniffed. "I'm Bub," said the whale. "I'm lost, and please don't tell anyone that I cried." Whales sing to find each other, Bub explained. One calls, and the other answers, even from far away. "So why don't you sing?" I asked. "It comes out wobbly when I'm sad," said Bub. "What if nobody knows that it's me?" I took off my shoes and put my feet in the water. "Then teach it to me," I said. "We can be wobbly together." # Why is Bub afraid to sing? = A sad song might not sound like Bub.|The song is much too long.|Singing hurts.`,
    `Bub the whale taught you the song. It was low and slow, and it made the water shake. You did it together all day long. Then, far away behind the rocks, something answered!
    "It is not my mom," said Bub. "It is a bad, bad hum!" We had a look. It was Fig in the tub! "I hum if I am sad," said Fig. "And if I hum, I am not as sad." So we had a big hum, all of us. # Who had the bad hum? = Fig|Mom|Pip
    "That is not Mom," said Bub. "Mom can sing!" It was Fig on her ship, and it was as bad as a cat in a bath. "I sing when I am sad," said Fig. "It helps." "It is bad," said Bub, "but it is BIG. Can you sing with us? Then Mom can not miss it!" # Why did Bub want Fig to sing? = Fig can sing so big.|Fig can sing the best.|Fig had a ship.
    By the second day I knew the song by heart, and so did the crabs. We sang it out to sea, and we waited. Then, from somewhere beyond the rocks, something answered. Bub shot up out of the water. "Mom?" It sounded like a door that needed oil. Round the rocks came a ship, with Captain Fig singing at the wheel. "That isn't Mom," said Bub sadly. "Mom is good at it." Then Bub thought again. "But you're awfully loud. Captain, could you do that on purpose?" # Why does Bub want Captain Fig to help? = Her voice is loud enough to travel far.|She sings beautifully.|She knows where the whales are.`,
    `Everyone came down to the beach to help Bub. The monsters came, and Captain Fig, and me. We all took a deep breath, and we sent the song out over the sea. Then we were quiet, and we listened.
    HUM! It was a big, big hum! "MOM!" said Bub. And up got Mom, as big as ten tubs! "It was a bad hum," said Mom. "But I can tell if it is my Bub!" "I got a lot of pals, Mom," said Bub. "Can we be at the hut?" # Who got up? = Mom|Fig|a pig
    HUM! The rocks had to jump! "MOM!" said Bub. Up she swam, as big as ten ships. "That was a bad, bad song," said Mom. "But I can tell my Bub from all the rest!" "I have friends on this land, Mom," said Bub. "Can we stop and rest with them?" # How did Mom know it was Bub? = She can tell Bub from the rest.|Fig sent her a map.|Bub had on a red hat.
    It was, I think, the worst choir in the history of the sea. Mud Blob gurgled. Sand Grump only knew one note, and held it. When we stopped, there was no sound but the waves. Then the beach began to hum under my feet. The answer was so deep that I felt it before I heard it. "That was dreadful," said Bub's mother, rising out of the bay like a hill. "And I would have known you in it anywhere." The two of them live by our island now. On still nights they sing, and Captain Fig joins in, and nobody has the heart to stop her. # What does Bub's mother mean? = She could pick out Bub even in a terrible choir.|She thought it was the best song ever.|She was angry with Bub.`,
  ),
  // What you are bad at may be just what somebody needs.
  visitor(
    'Nod',
    '🐲',
    'The Dragon Who Could Not Sleep',
    `Smoke is coming out of a cave! You look inside, and there is a dragon. It is huge. But it does not roar. It yawns, and it rubs its eyes, and it says that it has not slept for a week.
    "I am Nod," it said. "I can not nap! I nod off, and bam! I get hot, and my bed is lit! I had ten beds. I lit all ten!" "It is not fun to nap in a hot bed," I said. # What did Nod do to the beds? = Nod lit them.|Nod hid them.|Nod got them wet.
    "I am Nod," it said. "I can not rest! I nod off, and I huff, and then my bed is lit! Look, that was my bed." It was a black spot on the rock. "I had ten beds, and I lit them all. So I just sit up until the sun is up." # Why will Nod not go to bed? = The bed will get lit.|The bed is too soft.|The sun is up.
    "I do apologize for the smoke," said the dragon, and it yawned so widely that I could count its teeth. Its name was Nod, and it had not slept since spring. "Every time I drop off, I snore," said Nod. "And every time I snore, well." It pointed one claw at ten neat heaps of ash. "Those were my beds. I have tried sleeping standing up. I fell on a goat. We're still friends, but it was awkward." Nod's eyes were closing even then. It pinched itself awake. "Please don't let me," it whispered. "I like your eyebrows where they are." # Why won't Nod let itself fall asleep? = Its snoring sets things on fire.|It is afraid of goats.|It is guarding the cave.`,
    `Poor Nod! You thought about it all night. A dragon needs a bed that can not burn. So you asked Mud Blob, who knows a lot about wet things.
    "Nap in my mud!" said Mud Blob. So Nod got in the mud. Hum, hum, hum! Nod had a nap! But the mud got hot, and it was as bad as a log. Nod can not get up! "It is not a bed," said Nod. "It is a pot, and I am the jam!" # Why can Nod not get up? = The mud got hot.|The mud got wet.|Nod is mad at Mud Blob.
    "Get in my pond!" said Mud Blob. So Nod got in, and Nod slept! But then, hiss! The pond got hot. It got as hot as a bath. "This is the best pond yet!" said the frogs. But Nod was up again, and wet, and sad. # Why were the frogs glad? = The pond was a hot bath.|Nod had left the pond.|Nod sang to them.
    Mud Blob offered its pond. "Water," it said. "Obviously." Nod lowered itself in, sighed, and was asleep before its tail was wet. For one minute it was perfect. Then came the first snore, and a hiss, and steam rolled over the whole valley. By the time we found Nod again, the pond was as hot as a bath, and forty frogs were sitting in it with their eyes shut. "Nobody is to fix this," said the largest frog. Nod climbed out, dripping and wide awake. "That was lovely," it said, "for everybody else." # Why does Nod say "for everybody else"? = The frogs enjoyed it, but Nod still can't sleep.|Everybody else fell asleep.|Nod does not like frogs.`,
    `Then Captain Fig came up the hill with a huge bag on her back. I made these for lunch, she said, and her face went red. They did not come out very well. But you looked in the bag, and you had the best idea of all.
    It was a big bag of buns! "You can not cut a bun," I said. "It can not get lit. It is as bad as a log!" So we set up a bed of buns, and Nod got in. Hum, hum, hum! And the bed did not get lit! "Yes!" said Fig. "It is a top bun!" # What did Nod nap on? = a lot of buns|a lot of mud|a big log
    It was a bag of buns! CLANG! "You can not cut them," I said. "You can not crack them. I bet they will not get lit!" So we set up a big bed of buns. Nod got in and went huff. The buns just got a bit crisp. And Nod slept, and slept, and slept! "So my buns are the best at one thing," said Fig. # Why is it the best bed for Nod? = It will not get lit.|It is so soft.|It is wet.
    "They came out a little firm," said Captain Fig, and the bag hit the ground like an anchor. Nod breathed on one, just to see. The bun glowed red, then orange, and then went back to being a bun. Nothing on earth could hurt it. I looked at the bag, and I looked at Nod, and Nod began to cry with hope. It took four hundred and twelve. They are not soft, but a dragon is mostly scales. Nod slept for nine days, smiling. "I always said those buns were good for something," said Fig. She had never said it before. She has said it every day since. # Why were the buns perfect for Nod's bed? = Fire could not harm them.|They were soft and warm.|Nod liked the taste.`,
  ),
  // Help that leaves the doing to you.
  visitor(
    'Zip',
    '🐌',
    'The Fastest Snail',
    `Stop! You nearly stepped on somebody. It is a snail, and it is out of breath. It has a tiny hat on its head, and a tiny bag on its back.
    "I am Zip!" it said. "I got a job! My bag has to get to Pip. I ran and I ran! I did not nap. I did not sit!" "I can get you to the hut," I said. "No!" said Zip. "It is my job. I can do it!" # What is the job? = to get a bag to Pip|to get a nap|to dig in the mud
    "I am Zip!" it said. "I have a job! I must get this bag to Pip, and I must be quick. I have not had a rest yet!" "I can lift you," I said. "Then you will be there in a blink." "No!" said Zip. "It is my job. If you lift me, then I did not do it." # Why will Zip not let me help? = Zip wants to do the job.|Zip is mad at me.|Zip wants a rest.
    "Mind the road!" said a voice by my boot. "Urgent delivery!" It was a snail in a postman's cap. Its name was Zip, and there was a letter strapped to its shell, addressed to Pip. "How long have you been on the way?" I asked. "I don't like to say," said Zip, "but the stamp is out of date." I offered it a lift. I have never been refused so politely. "You're very kind," said Zip, "but I said that I would carry this, and being carried isn't carrying." Then it set off again, at great speed, for a snail. # Why does Zip refuse a lift? = It wants to keep its word by itself.|It does not trust the reader.|It wants to look at the view.`,
    `You saw Zip again the next day. Zip had raced all night, and had gone as far as one long log. But now something was in the way. It was a puddle, and to a snail, a puddle is as big as the sea!
    "I can not get my bag wet," said Zip. I had a cup. I set it on top of the wet bit. "Look, it is a tub!" I said. "Hop in!" Zip got in the cup. "I am a fox in a tub!" said Zip. "I can do it!" # What was the tub? = a cup|a hat|a bun
    "I can not swim," said Zip, "and the bag must not get wet." I did not lift Zip. I put a nut shell in the wet spot, and set a twig in it. "It is a ship," I said. "But you will have to get it to land." Zip got in, and went left, and left, and left. Bump! It was land! "I did that!" said Zip. # How did I help Zip? = I got Zip a ship.|I put Zip in my hand.|I got rid of the wet spot.
    I found Zip at the edge of a puddle, looking out to sea. "I've thought about going round," it said. "It would take until Thursday." I remembered what it had told me about being carried. So I did not pick it up. I floated half a walnut shell, stood a twig in it, and hung a leaf on the twig. "It's only a boat," I said. "Somebody would still have to sail it." Zip looked at the boat for some time. Then it straightened its cap and climbed aboard. It sailed in circles, mostly. But when it bumped the far shore, it was a captain who got off. # Why did the reader make a boat instead of lifting Zip over? = So that Zip could still do it alone.|Because Zip was too heavy.|Because Zip asked for one.`,
    `Days and days went by. I was asleep in the sun when I felt a tiny knock on my foot. It was Zip! Everybody came running to see. I opened the little bag, and there was a letter in it. So you read it out loud to me.
    "I am a fan of you, Pip! Can I be in the book? I am not big. But if I get a job, I do it. Tell me yes!" Pip had a look at the end. It said ZIP! "It was you?" said Pip. "And you ran it to me?" Pip got a pen. "Yes!" said Pip. "You are in!" # What did Zip ask? = to be in the book|to get a nap|to be as big as Pip
    "Pip, I am a fan of your book. Can I be in it? I am not big, and I am not fast. But when I have a job, I do not stop. Zip." Pip had to sit. "You sent this?" said Pip. "And then you ran and got it to me?" "Yes," said Zip. "I did not want it to get lost." Pip got a pen. "This book must have a Zip in it," said Pip. # What did Zip want? = to be in the book|to get a fast ship|to have a long rest
    Pip unfolded the letter. It was very small, so I read it out. "Dear Pip, I have heard that you keep a book with everybody in it. I am not large, and I am not quick, and nothing has ever happened to me. But I would like to be in it, if there is room at the bottom of a page. Yours in haste, Zip." Nobody spoke for a moment. "You wrote to me," said Pip, "and then you delivered it yourself?" "I wanted to be sure it arrived," said Zip. Pip looked at the long silver line that ran down the hill, past the log and the puddle, all the way to the sea. "Nothing has ever happened to you," said Pip, and reached for the pen. # Why does Pip look at the silver line? = It shows how much Zip has really done.|It needs to be cleaned up.|It leads to a treasure.`,
  ),
  // You are missed, even if nobody said so.
  visitor(
    'Dim',
    '⭐',
    'The Star Who Let Go',
    `Last night, something fell out of the sky. It made no sound at all. You found it in the long grass. It was a star! But it did not shine. It was as gray as a stone.
    "I am Dim," it said. "I sat up at the top. But I am not big, and I am not lit a lot. Who can look at me? The sun is so big! I got sad, and I let go." "I can look at you," I said. # Why did Dim let go? = Dim was sad.|Dim was hot.|Dim was mad at me.
    "I am Dim," it said. "I hung up at the top with the rest. They are all so big, and I am just a dot. No one can spot me. So I let go." "Can you get back up?" I said. "I do not think they will miss me," said Dim. "Well, I did spot you," I said. And I put Dim in my hat, next to my hand. # Why did Dim let go? = No one can spot Dim.|Dim wants a hat.|It was too hot at the top.
    It was lying in the long grass, about the size of an apple, and I would have taken it for a pebble if it hadn't sighed. "Don't mind me," it said. "I'm a star. Not one of the ones you'd know." Its name was Dim. It had hung in a corner of the sky for nine thousand years, between two very famous stars. "People point," said Dim, "and the finger always goes past me. So last night I thought, I wonder if anyone would notice if I let go." It looked up at the sky, and then at me. "Well," I said, "I noticed." # Why did Dim let go of the sky? = It felt that nobody ever noticed it.|A famous star pushed it.|It wanted to see the grass.`,
    `You took the little star home in your pocket, and everyone was very kind to it. But Dim still did not shine. Then, late that night, somebody was crying. You went to look, and Dim came too.
    It was Mud Blob, in bed. "The sun is not up," said Mud Blob, "and I get sad if I can not look at my bed." Dim sat on the end of the bed. And look! Dim lit up, a bit! "I can nap if you are lit," said Mud Blob. # What did Dim do? = Dim lit up.|Dim ran.|Dim had a nap.
    It was Mud Blob, in bed. "The sun is gone, and it is all black," said Mud Blob. "But the big lamp is too much." Dim sat on the end of the bed. "I am just a dot," said Dim. But look! Dim lit up, and it was soft, and it was not too much. "That is the best lamp yet," said Mud Blob, and slept. # Why is Dim the best lamp for Mud Blob? = Dim is soft, and not too much.|Dim is as big as the sun.|Dim can sing.
    It was Mud Blob, under three blankets. "I'm not afraid of the dark," it said. "I'm only afraid of what is in it." I lit the lamp, and that was worse. Now everything had a shadow. "Might I try?" said a voice from my pocket. "I'm afraid I'm not very much." Dim climbed up on the bedpost. A glow came out of it, pale and small, no brighter than milk. It reached the edge of the bed, and it stopped there, as if it knew how far was far enough. Mud Blob looked at it for a while. "That's exactly enough," it said, and it was asleep before Dim could say thank you. # Why did Dim's light work better than the lamp? = It was gentle, and made no scary shadows.|It was the brightest light of all.|It burned for longer.`,
    `After that, Dim sat by Mud Blob's bed every night, and every night Dim's light was a little stronger. Then one evening we all looked up. There was a dark place in the sky, where one star was missing.
    "Look, a gap!" said Dim. "It is as big as me. I bet I can fit in it. But I do not want to go!" "So sit on top of the hut," said Mud Blob. "I can look up at you, and so can all the pals." And so Dim did! Look up! # Where did Dim sit? = on top of the hut|in the gap|in the mud
    "That gap is as big as me!" said Dim. "So they did miss me." "Do you want to go back up?" I said. Dim had to think. "Up there, I am one dot in a lot of dots," said Dim. "But if I am on top of your hut, a friend who is lost can spot this land." And that is what Dim did. Look up! # Why did Dim want to be on top of the hut? = to help a friend who is lost|to be as big as the sun|to have a long nap
    It was Moon Munch who worked it out. "I've been counting," it said, "and the sky is one short." We all went outside. Between the two famous stars there was a small, plain piece of dark. "That's me," said Dim, in a strange voice. "That's where I'm not." Nobody points at a star like Dim. But sailors had been steering by that corner for nine thousand years, and three of them were already lost. "You'll be wanting to go home," I said, as cheerfully as I could. Dim looked at the sky, and then at Mud Blob's window. "I could hang a little lower," it said. "Just above your roof. The ships could see me, and so could the bed." # What did Dim find out? = It had mattered all along.|It was the brightest star of all.|It could never shine again.`,
  ),
];
const PARTS_EACH = 3;
const visitId = n => `w-${n}`; // n: 0 to 11, one for each part
const VISITS = VISITORS.flatMap((_, v) => [...Array(PARTS_EACH).keys()].map(i => visitId(v * PARTS_EACH + i)));
const partsMet = list => VISITS.filter(id => list.includes(id)).length;
const VISIT_EVERY = 3; // about one island in three
const newsOf = n =>
  n % PARTS_EACH ? `${VISITORS[Math.floor(n / PARTS_EACH)].name} is here! Go and talk.` : 'Somebody new is here! Go and talk.';
const movedIn = v => `${v.name} will live by your home now!`;
function visitQuestion(n, band) {
  const v = VISITORS[Math.floor(n / PARTS_EACH)],
    i = n % PARTS_EACH,
    { told, pages } = v.parts[i];
  return { ...storyPage(pages[band], band, band < 2 && told), ask: `${v.icon} ${v.title}, part ${i + 1} of ${PARTS_EACH}`, visit: n + 1 }; // so that the first is not 0
}

// ---------- in the game ----------
let guest = null, // { n, at }: the part to read, and where the visitor is
  guestDue = false; // it is time to read it
function newGuest() {
  guest = null;
  guestDue = false;
  const n = partsMet(notes);
  // ponytail: a reload on the same island brings the next part at once. That is only more reading.
  if (n >= VISITS.length || world.island < 3 || world.seed % VISIT_EVERY || inRoom() || portalOpen()) return;
  const open = flood(new Map([...map.blocked, ...map.doors.map(d => [d, WALL])]), map.start),
    busy = new Set(world.quest.flatMap(x => x.cells)),
    free = map.free.filter(c => open.has(c) && !busy.has(c) && !map.blocked.has(c + W) && apart(c, map.start) > 2);
  if (free.length) guest = { n, at: free[world.seed % free.length] };
}
// After each step.
function meetGuest() {
  if (!guest || guestDue || q?.visit || apart(me.cell, guest.at) > 1) return;
  guestDue = true;
  if (q && !q.done) ask(); // else it is the next question
}
function readVisit(n) {
  notes = [...new Set([...notes, VISITS[n]])];
  const v = VISITORS[Math.floor(n / PARTS_EACH)],
    last = n % PARTS_EACH === PARTS_EACH - 1;
  addGems((last ? 15 : 5) + 5 * charm('page'));
  $('say').textContent += last ? ' +15 💎' : ` +5 💎 What will ${v.name} do? Find out on a later island!`;
  if (last) {
    tellNews(`${v.icon} ${movedIn(v)}`);
    burst(X(me.cell), Y(me.cell) - 12, 80, PARTY, 120);
  }
  guest = null;
  save();
}
function addGuest(list, t, small) {
  if (!guest) return;
  const { n, at } = guest,
    hop = calm ? 0 : Math.sin(t * 2);
  list.push([
    Y(at),
    () => {
      shadow(X(at), Y(at) - 1, 16);
      mini(guestArt(Math.floor(n / PARTS_EACH)), X(at), Y(at) - 1 - Math.max(0, hop), 0.9);
      label('❗', X(at), Y(at) - 27 + hop, small, '#ffe14d', true);
    },
  ]);
}

// ---------- at home ----------
// Bub swims off the beach, Nod naps on its buns, Zip is on its way somewhere, and Dim hangs over the island.
const GUEST_AT = [
  [70, 30, 0.85],
  [286, 92, 0.8],
  [160, 216, 0.8],
  [262, 24, 0.9],
];
const guestSpot = (v, t) => {
  const [x, y, size] = GUEST_AT[v],
    go = calm ? 0 : t;
  return [x + [Math.sin(go * 0.3) * 14, 0, Math.sin(go * 0.04) * 40, 0][v], y + [Math.sin(go) * 2, 0, 0, Math.sin(go * 0.8) * 2][v], size];
};
const livingHere = p => Math.floor((p.met || 0) / PARTS_EACH);
function addGuestsAtHome(list, p, t) {
  for (let v = 0; v < livingHere(p); v++) {
    const [x, y, size] = guestSpot(v, t);
    list.push([v === 3 ? 997 : y, () => mini(guestArt(v), x, y, size)]);
  }
}
// In the Big Book at home: the stories of the visitors so far, to read again.
function visitorRows() {
  const met = partsMet(notes);
  if (!met) return [];
  const rows = VISITORS.slice(0, Math.ceil(met / PARTS_EACH)).map((v, i) => {
    const all = document.createElement('details'),
      here = Math.min(PARTS_EACH, met - i * PARTS_EACH);
    all.append(
      Object.assign(document.createElement('summary'), { textContent: `${v.icon} ${v.title} (${here} of ${PARTS_EACH})` }),
      ...v.parts.slice(0, here).flatMap((_, k) => {
        const { told, prompt } = visitQuestion(i * PARTS_EACH + k, letterBand()),
          words = [told, prompt].filter(Boolean);
        return [...words.map(paper), button('🔊 Read it to me', () => speak(words.join(' ')))];
      }),
      ...(here < PARTS_EACH ? [para(`What will ${v.name} do? Take a trip and find out!`)] : []),
    );
    all.className = 'how';
    return all;
  });
  return [wide('🧳 Visitors'), ...rows];
}

// ---------- pictures ----------
const GUEST_ART = [
  [
    46,
    30,
    (r, d) => {
      const c = '#4f86c6';
      r(38, 9, 4, 9, c); // tail
      d(37, 8, 3, c);
      d(43, 8, 3, c);
      ball(d, 19, 18, 11, c);
      r(19, 12, 18, 12, c);
      d(33, 17, 6, c);
      r(9, 22, 24, 4, '#e8f1fa');
      r(11, 26, 18, 1, '#c7d9ea');
      for (let x = 13; x < 31; x += 4) r(x, 22, 1, 4, '#c7d9ea');
      r(13, 15, 2, 3, INK);
      r(13, 15, 1, 1, '#fff');
      r(10, 20, 5, 1, INK);
      d(16, 20, 1.4, '#f5a3b5');
      r(20, 3, 1, 4, '#bfe6fb'); // spout
      r(17, 1, 3, 2, '#bfe6fb');
      r(21, 1, 3, 2, '#bfe6fb');
    },
  ],
  [
    44,
    34,
    (r, d) => {
      const c = '#5fae6b';
      for (const x of [6, 13, 20, 27, 34]) d(x, 31, 3, '#c98d4a'); // its bed of buns
      for (const x of [6, 13, 20, 27, 34]) r(x - 2, 28, 3, 1, '#e9b878');
      ball(d, 25, 20, 9, c);
      d(36, 24, 4, c);
      r(38, 24, 5, 3, c);
      for (const [x, y] of [
        [19, 9],
        [24, 8],
        [29, 9],
        [34, 15],
      ])
        r(x, y, 3, 3, '#f0b64a');
      r(24, 12, 8, 2, shade(c, -0.25)); // wing
      r(26, 14, 7, 3, shade(c, -0.25));
      r(29, 17, 4, 2, shade(c, -0.25));
      d(11, 21, 7, c);
      r(3, 21, 7, 6, c);
      r(8, 11, 2, 4, '#fff0cf');
      r(13, 11, 2, 4, '#fff0cf');
      r(8, 20, 4, 1, INK); // eyes shut
      r(4, 23, 1, 1, INK);
      r(4, 26, 7, 1, shade(c, -0.4));
      d(20, 24, 4, '#cdeac0');
    },
  ],
  [
    28,
    22,
    (r, d) => {
      const c = '#e7c08a';
      r(3, 17, 22, 4, c);
      r(2, 19, 25, 2, shade(c, -0.15));
      r(3, 9, 5, 10, c);
      r(3, 6, 1, 4, c);
      r(7, 6, 1, 4, c);
      ball(d, 17, 12, 7, '#c4625a');
      d(17, 12, 4, '#e08d7c');
      d(17, 12, 1.6, '#c4625a');
      r(4, 12, 1, 2, INK);
      r(7, 12, 1, 2, INK);
      r(4, 16, 3, 1, INK);
      r(2, 4, 7, 2, '#2f5aa8'); // the cap
      r(3, 2, 5, 2, '#2f5aa8');
      r(12, 2, 8, 5, '#fff6e0'); // the letter
      r(15, 4, 2, 1, '#d8483f');
    },
  ],
  [
    22,
    22,
    (r, d) => {
      const c = '#ffe98a';
      r(9, 2, 4, 5, c);
      r(2, 8, 18, 4, c);
      r(5, 7, 12, 8, c);
      r(4, 14, 5, 4, c);
      r(13, 14, 5, 4, c);
      r(8, 10, 1, 3, INK);
      r(13, 10, 1, 3, INK);
      r(10, 13, 2, 1, INK);
      r(6, 12, 2, 1, '#ffb98a');
      r(14, 12, 2, 1, '#ffb98a');
    },
  ],
];
const guestArt = v => sprite('guest' + v, ...GUEST_ART[v]);
