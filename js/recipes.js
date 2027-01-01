// Fig's recipes. Each needs two of one crop, and is cooked by reading: a step says what goes in next, and the pictures never say their names.
// Three ways to read each one, like the letters: for levels 1 and 2, for 3 to 5, and for 6 and up.
// A line is one way: step = picture, and after the | two pictures that do not belong.
const DISHES = [
  // crop (the same order as PLANTS), name, icon
  ['🌻', 'Sun Buns', '🥯'],
  ['🍉', 'Melon Pops', '🍧'],
  ['🥕', 'Pirate Stew', '🥘'],
  ['🍓', 'Red Jam Cake', '🍰'],
  ['🌽', 'Pop Corn', '🍿'],
  ['🍎', 'Apple Pie', '🥧'],
].map(([crop, name, icon], i) => ({
  crop,
  name,
  icon,
  ways: [
    `Get a big pot. = 🍲 / An egg can go in it. A bug can not! = 🥚 / Let the sun get it hot. = ☀️ | 🐛 🎩
Put in an egg, but not the shell. = 🥚 / Drop in ten nuts. It must go crunch. = 🥜 / Add a glass of milk, and mix it fast. = 🥛 / Ring the bell when you smell it. = 🔔 | 🐟 🧦
Begin with the thing that a hen works so hard to make. = 🥚 / Before you add the nuts, pour in something white from a cow. = 🥛 / Now the nuts, as promised. Squirrels may complain. = 🥜 / Leave the dough under the biggest light in the sky. = ☀️ / Make a loud ring, so that everyone knows it is ready. = 🔔 | 🌙 🐟`,
    `Get a cup. = 🥤 / Hit a nut. Bam! Put it in. = 🥜 / Let the cat sip it. = 🐱 | 🐷 🛏️
Mash it up in a cup. = 🥤 / Drop in the block that melts in the sun. = 🧊 / Splash a drop of milk on top. = 🥛 / Do not let the fish sip it. Let the duck! = 🦆 | 🐟 ☀️
Fill a tall cup, but only halfway. = 🥤 / Add something so cold that it sticks to your tongue. = 🧊 / Squeeze in a yellow fruit that makes your face fold up. = 🍋 / The bees worked all summer for the next part. Thank them. = 🍯 / Stir it with anything except your hat. = 🥄 | 🎩 🐝`,
    `Get a pan. It has to be hot. = 🍳 / Not the bug! Get the nut. = 🥜 / Mix it up in the big pot. = 🍲 | 🐛 🚌
Get the big pot with a lid. = 🍲 / Toss in a fish. Do not ask it to sing. = 🐟 / Add a pinch of salt. = 🧂 / Hit the drum. Lunch is up! = 🥁 | 🧦 🔔
A stew needs something deep to bubble in. = 🍲 / Chop the vegetable that makes cooks cry. = 🧅 / Add the white grains that the sea leaves behind when it dries. = 🧂 / Taste it with care, using something that is not your finger. = 🥄 / Not hot enough? Add the small red thing that bites back. = 🌶️ | 🍋 🧦`,
    `Mix it up in a pot. = 🍲 / Get an egg and let it in. = 🥚 / Is it hot? Yes! Get a bit to the pig. = 🐷 | 🐱 🎩
Mash the red stuff in a cup. = 🥤 / Crack an egg on the rim. = 🥚 / Add a bit of salt, but not a lot. = 🧂 / Let the cat sniff it. Just one sniff! = 🐱 | 🐷 🥁
Rub the flour with something yellow that melts on toast. = 🧈 / Crack what the hen left, and keep the shell out of it. = 🥚 / It should be sweet, so ask the bees for some. = 🍯 / Bake it over something that crackles and glows. = 🔥 / Let it cool by the window until the night light comes up. = 🌙 | ☀️ 🧀`,
    `Get a hot pan. = 🍳 / Pop, pop, pop! Get the cup. = 🥤 / The cat ran to get a bit. = 🐱 | 🐛 🛏️
Get the pan hot. = 🍳 / Add salt when it pops. = 🧂 / Pop! Pop! One bit hit the drum. = 🥁 / Fill up a box for the crew. = 📦 | 🔔 🐟
Light something hot, and keep your hat away from it. = 🔥 / Grease the pan with the yellow stuff, not the yellow fruit. = 🧈 / Wait for the popping to stop. Then shake on something salty. = 🧂 / Captain Fig likes hers with a slice of what mice dream about. = 🧀 / Pack the rest in something with a lid for the trip. = 📦 | 🍋 🎩`,
    `Cut it up. Get it in the pot. = 🍲 / A nut can go in it. = 🥜 / Set it on the bed to nap. = 🛏️ | 🎩 🐛
Rub a bit of fat on the pan. = 🍳 / Toss on a lot of nuts. = 🥜 / Do not ring the bell yet. Add milk. = 🥛 / You can smell it! So ring it! = 🔔 | 🦆 🧦
Peel them, and squeeze on the sour yellow fruit so they stay bright. = 🍋 / Fold the yellow stuff that goes on toast into the flour. = 🧈 / Brush the top with what came out of a shell, and it will shine. = 🥚 / Bake it until the flames burn low. = 🔥 / Before anybody eats, ring for the monsters. Fair is fair. = 🔔 | 🧀 🐝`,
  ][i]
    .split('\n')
    .map(way => {
      const [steps, not] = way.split(' | ');
      return {
        not: not.trim().split(' '),
        steps: steps.split(' / ').map(s => {
          const [say, tap] = s.split(' = ').map(x => x.trim());
          return { say, tap };
        }),
      };
    }),
}));
// How it came out: one star, two or three. Fig likes all of them.
const TASTES = ['Bam! It is as bad as a log. Fig said yum!', 'Yum! But a bit of it is bad.', 'Yum, yum, yum! It is so fun, I had ten!'];
const FEAST = 'We all sat and had a bit. Yum!';
const MAX_CROPS = 9,
  NEEDS = 2, // crops for one dish
  MAX_SNACK = 20,
  PER_STAR = 3; // steps that a snack gives for each star
const starsFor = misses => (misses ? (misses < 3 ? 2 : 1) : 3);
// crops: how many of each. picked: from which trip on each plant has one again. dishes: the best stars for each. snack: steps for the next island.
const eachCrop = (list, max) => DISHES.map((_, i) => int(list?.[i], max));
const cleanKitchen = d => ({
  crops: eachCrop(d?.crops, MAX_CROPS),
  picked: eachCrop(d?.picked, 1e6),
  dishes: eachCrop(d?.dishes, 3),
  snack: int(d?.snack, MAX_SNACK),
});
// One crop for each trip, and it waits for as long as you like.
const isRipe = (grown, picked, trip) => grown === 2 && trip >= picked;
