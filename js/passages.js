// Read a little, then answer from what you read: science and world questions that are reading practice too.
// Many ask how or why, because explaining helps people remember. One line each: text # question = right answer|wrong|wrong
const PASSAGES = {
  science: [
    `A duck has wax on its feathers. When it swims, the water runs off. The duck stays dry and warm. # Why does a duck stay dry? = It has wax on its feathers.|It swims fast.|It sits in the sun.
    A seed is in the mud. Rain falls on it. The seed gets wet and splits. A root grows down and a stem grows up. # What helps the seed split? = rain|wind|a bug
    A bee lands on a red flower. Dust from the flower sticks to its legs. The bee drops some dust on the next flower. Now that flower can make seeds. # How does the bee help the flower? = It brings dust to it.|It eats it.|It keeps it warm.
    In the fall, a squirrel hides nuts. In winter there is not much food. The squirrel digs up the nuts and eats them. # Why does the squirrel hide nuts? = to eat in winter|to plant a garden|to play a game
    Put ice in a hot pan. It gets wet, then it is a puddle. Then the puddle is gone! It went up as steam. # What made the ice melt? = heat|wind|salt
    A bat hunts at night. It makes high sounds. The sounds hit a bug and bounce back. Then the bat can tell where the bug is. # How does a bat find a bug? = It listens for sounds that bounce back.|It smells the bug.|It uses a light.`,
    `Hold a flashlight up to a ball. One side is bright and the other side is dark. Earth is like that ball. The side facing the Sun has day, and the other side has night. # Why do we have night? = Our side faces away from the Sun.|The Sun turns off.|Clouds hide the Sun.
    The Moon does not make its own light. Sunlight hits the Moon and bounces to our eyes. As the Moon goes around Earth, we see more or less of its bright side. # Why does the Moon shine? = Sunlight bounces off it.|It is on fire.|It is full of lamps.
    A caterpillar eats and eats. Then it makes a hard shell and hangs still. Inside, its whole body changes. Weeks later, a butterfly climbs out. # What happens inside the shell? = Its body changes.|It lays eggs.|It eats leaves.
    A cactus lives where it hardly ever rains. When rain does come, its roots soak it up fast. The fat stem stores the water for months. # How does a cactus live with little rain? = It stores water in its stem.|It drinks from rivers.|It grows big leaves.
    Rub your hands together fast. They get warm! When two things rub, some of the moving turns into heat. That is why people can start a fire by rubbing sticks. # What makes your hands warm? = rubbing them|looking at them|washing them
    A whale lives in the sea, but it is not a fish. It has lungs, not gills. It must swim up to the top to breathe air. # Why must a whale swim to the top? = to breathe|to sleep|to get warm`,
    `Long ago, a dinosaur died by a river. Mud covered its bones. More mud piled on top, and over a very long time it turned to rock. Minerals took the place of the bone. We call the result a fossil. # Why was the mud important? = It covered the bones and turned to rock.|It fed the dinosaur.|It washed the bones away.
    When you run, your muscles need more oxygen. Your lungs breathe faster to bring it in, and your heart beats faster to pump it around in your blood. # Why does your heart beat faster when you run? = to carry oxygen to your muscles|to cool your skin|to help you sleep
    A volcano is an opening in Earth's crust. Deep below, rock is so hot that it melts. Gas in the melted rock pushes it up, much like the bubbles in a shaken soda. # What pushes the melted rock up? = gas|wind|gravity
    Seasons happen because Earth is tilted. For part of the year our half leans toward the Sun, so sunlight is stronger and days are longer. That is summer. # What causes the seasons? = the tilt of Earth|the distance to the Moon|the wind
    Wolves were once gone from Yellowstone. Herds of elk grew and ate many young trees. After wolves were brought back, there were fewer elk, and in some places the trees grew tall again. # How might wolves help trees? = They hunt the elk that eat them.|They plant seeds.|They dig up weeds.
    A metal spoon in hot soup soon feels hot. A wooden spoon does not. Heat moves easily through metal but slowly through wood. # Why are many pan handles made of wood? = Heat moves slowly through it.|It is heavier.|It melts easily.`,
    `Vaccines show the immune system a harmless piece of a germ, or instructions for making one. The body builds defenses and remembers. If the real germ arrives later, it can respond quickly. # Why is the later response quick? = The body remembers the germ.|The vaccine stays in the blood forever.|The germ has become weaker.
    Light travels more slowly in water than in air. When it crosses from one to the other at an angle, it bends. That is why a straw in a glass of water looks broken. # Why does the straw look broken? = Light bends as it leaves the water.|Water softens the straw.|The glass is cracked.
    Bacteria vary slightly. An antibiotic kills most of them, but a few may survive because of a chance mutation. The survivors multiply, and soon most of the population can resist the drug. # Where does the resistance come from? = survivors with a helpful mutation|bacteria that learn to hide|the patient's own cells
    A greenhouse gas such as carbon dioxide lets sunlight in but absorbs some of the heat that Earth sends back out. More of the gas means that more heat stays near the surface. # What does the gas absorb? = heat leaving Earth|sunlight arriving|oxygen in the air
    Astronauts in orbit float, yet gravity there is still about ninety percent as strong as on the ground. They float because they and their ship are falling around Earth together. # Why do astronauts float? = They are falling along with their ship.|There is no gravity in space.|Their suits are filled with helium.
    In a careful drug trial, neither the patients nor the doctors know who got the real medicine. Otherwise, people's hopes could change what they feel or report. # Why keep it a secret? = Expectations could affect the results.|The medicine is dangerous.|It makes the trial cheaper.`,
  ].map(facts),
  world: [
    `A map is a drawing of a place from up high. Blue is for water. Green is often for land with trees. A key tells you what each mark means. # What does the key do? = It tells what the marks mean.|It opens a door.|It shows the time.
    A farm grows food. A truck takes the food to a shop in the city. Then you can get it and cook it at home. # How does food get to the shop? = on a truck|in a tub|on a bike
    It is hot and dry in the desert. In the day, a fox naps in its den, deep in the cool sand. It hunts at night. # Why does the fox hunt at night? = The day is too hot.|It likes the moon.|It is lost.
    A river starts small, up on a hill. Little streams run into it. It gets big and wide. In the end it runs into the sea. # Why does the river get big? = Streams run into it.|Fish swim in it.|It gets hot.
    Long ago there were no cars. People went by foot, by horse, or by ship. A long trip could take months. # Why did trips take so long? = There were no cars.|There were no maps.|There were no shoes.
    In cold lands, homes have thick walls to keep the heat in. In wet lands, some homes stand on tall legs to stay dry when it floods. # Why do some homes stand on legs? = to stay dry|to look big|to keep warm`,
    `The Nile River floods land in a desert. Long ago, each flood left dark, rich mud behind. Farmers in Egypt planted crops in it, and great cities grew nearby. # Why was the flood good for farmers? = It left rich mud.|It brought ships.|It cooled the sand.
    Penguins live in the south, and polar bears live in the north. The whole Earth is between them. So a polar bear never meets a penguin in the wild! # Why don't they meet? = They live at opposite ends of Earth.|Bears sleep all day.|Penguins fly away.
    A castle was built to keep people safe. It had thick stone walls and often a ditch full of water, called a moat. Guards could see far from the towers. # Why did a castle have a moat? = to keep enemies out|to wash clothes|to grow fish
    The equator is the line around the middle of Earth. The Sun is high in the sky there all year. That is why it is often hot near the equator. # Why is it hot near the equator? = The Sun is high all year.|It is near a volcano.|The land is flat.
    Japan is made of thousands of islands. Many people live close to the sea, so fish is a big part of the food there. # Why do people in Japan eat a lot of fish? = The sea is near.|There are no farms at all.|Fish is a new food.
    Long ago, traders took silk from China across deserts and mountains on camels. The paths were called the Silk Road. Ideas and stories traveled on them too. # What else moved along the Silk Road? = ideas and stories|trains|icebergs`,
    `Venice is a city built on small islands in a lagoon. Its builders drove thousands of wooden posts into the mud to hold up the buildings. Canals run where other cities have streets. # What holds up the buildings? = wooden posts in the mud|steel ships|a stone bridge
    The Inca built a huge empire in the Andes mountains. Steep slopes are hard to farm, so they cut them into flat steps called terraces. The steps held soil and water in place. # Why did they build terraces? = to farm on steep slopes|to hide from enemies|to race llamas
    Before printing presses, most books in Europe were copied by hand, so they were rare and costly. Around 1450, Gutenberg's press made books much faster. More people could own them, and new ideas spread. # How did the press help ideas spread? = Books became easier to get.|Paper became waterproof.|People stopped writing.
    Iceland sits where two giant plates of Earth's crust are pulling apart. Hot rock rises there, making volcanoes and hot springs. People use the hot water to heat their homes. # Why does Iceland have hot springs? = Hot rock is close to the surface.|It is near the equator.|The Sun never sets there.
    Mount Everest is the highest point above the sea, but it was not always there. India slowly pushed into Asia, and the land between them crumpled up. It is still rising a tiny bit each year. # How did Everest form? = Land crumpled as India pushed into Asia.|A volcano built it.|A river carved it.
    In a democracy, people vote to choose their leaders. In ancient Athens, only some men could vote. Women and enslaved people could not. Over time, people fought to give more of us a say. # What was unfair about voting in Athens? = Many people were left out.|There were too many leaders.|Voting cost too much.`,
    `Lake Baikal in Siberia holds about a fifth of the world's unfrozen fresh surface water. It is not the widest lake, but it fills a rift where the crust is pulling apart, making it over a mile deep. # Why does it hold so much water? = It is extremely deep.|It is the widest lake.|It is fed by the sea.
    The Aral Sea was once one of the largest lakes on Earth. In the 1960s, the rivers feeding it were turned aside to water cotton fields. Within decades, most of it had dried up, leaving fishing boats stranded in a desert. # What was the main cause? = Its rivers were turned aside.|The boats leaked fuel.|An earthquake drained it.
    Brazil built its capital, Brasília, far from the coast and opened it in 1960. Leaders hoped that a central city would draw people and business inland. # Why was the city built inland? = to develop the middle of the country|to escape sea storms|to be near a gold mine
    The Rosetta Stone carries one decree in three scripts, including Greek. Scholars could read Greek, so they used it to unlock Egyptian hieroglyphs, which nobody had understood for over a thousand years. # Why was the Greek text so useful? = It was a version they could already read.|It was older than the others.|It was carved in gold.
    The Atacama Desert lies between mountains that block damp air and a cold ocean current that brings little rain. Its clear, dry skies make it one of the best places on Earth for telescopes. # Why do astronomers like the Atacama? = The air is clear and dry.|It is close to a city.|It is always warm at night.
    Mercator's map keeps compass directions true, which suited sailors. The price is that areas far from the equator are stretched. Greenland looks about as big as Africa, though Africa is roughly fourteen times larger. # What does the map get wrong? = the size of places far from the equator|the direction of north|the shape of the coastline of Africa`,
  ].map(facts),
};
function passageQuestion(subject, level, last) {
  const list = PASSAGES[subject][level - 1],
    p = rested(
      list.filter(x => x.text !== last?.key),
      x => x.text,
    ),
    [text, question] = p.text.split(' # ');
  return {
    key: p.text,
    ask: '📖 Read it, then answer.',
    prompt: text,
    question,
    style: 'story',
    answer: p.word,
    opts: p.opts.map(word => ({ word })),
    say: `${text} ${question}`,
    after: p.word,
    hard: true,
    story: true,
  };
}
// Number stories for a plain sum such as 7 + 5. The same sum gets told in different ways, so nobody can just hunt for a key word.
const many = (n, thing) => `${n} ${thing}${n === 1 ? '' : 's'}`;
function sumStory(sum) {
  const [, a, op, b] = sum.match(/^(\d+) ([+−×÷]) (\d+)$/) || [];
  if (!a) return null;
  const x = Number(a),
    y = Number(b);
  return pick(
    {
      '+': [
        `Max has ${many(x, 'shell')}. He digs up ${y} more. # How many shells does Max have now?`,
        `${many(x, 'red fish').replace('fishs', 'fish')} and ${y} blue fish swim in a pond. # How many fish are in the pond?`,
        `Meg has ${many(x, 'gem')}. Ben has ${y} more gems than Meg. # How many gems does Ben have?`,
        `Kim gave away ${many(x, 'card')}. She still has ${y}. # How many cards did Kim have at the start?`,
      ],
      '−': [
        `${many(x, 'frog')} sat on a log. Then ${y} hopped off. # How many frogs are left on the log?`,
        `Ben has ${many(x, 'gem')}. Meg has ${y}. # How many more gems does Ben have than Meg?`,
        `A ship needs ${many(x, 'flag')}. It has ${y} so far. # How many more flags does it need?`,
      ],
      '×': [
        `There are ${many(x, 'bag')}. Each bag has ${many(y, 'gem')} in it. # How many gems are there?`,
        `A monster eats ${many(y, 'plum')} each day. # How many plums does it eat in ${many(x, 'day')}?`,
      ],
      '÷': [
        `${many(x, 'gem')} are shared by ${many(y, 'pal')}. Each pal gets the same. # How many gems does each pal get?`,
        `${many(x, 'egg')} go into nests. Each nest holds ${y}. # How many nests are full?`,
      ],
    }[op],
  );
}
// The jumps on a number line that show how a sum works, without giving the answer: [where to start, the jumps].
function hops(sum) {
  const [, a, op, b] = sum.match(/^(\d+) ([+−×÷]) (\d+)$/) || sum.match(/^(___) (×) (\d+) =/) || [];
  if (!a) return null;
  const y = Number(b),
    x = Number(a);
  if (op === '+' || op === '−') {
    const s = op === '+' ? 1 : -1;
    return [x, y <= 10 ? Array(y).fill(s) : [...Array(Math.floor(y / 10)).fill(10 * s), ...(y % 10 ? [(y % 10) * s] : [])]];
  }
  if (op === '×' && x) return x * y > 100 ? null : [0, Array(Math.min(x, y)).fill(Math.max(x, y))];
  const size = y,
    total = a === '___' ? Number(sum.split('= ')[1]) : x;
  return [0, Array(total / size).fill(size)];
}
function numberLine(sum) {
  const plan = hops(sum);
  if (!plan) return null;
  const [start, jumps] = plan,
    counting = /÷|___/.test(sum), // here the answer is how many jumps there are
    back = jumps[0] < 0,
    gap = 280 / jumps.length,
    at = i => (back ? 300 - i * gap : 20 + i * gap);
  let n = start,
    svg = `<path d="M8 40H312"/><text x="${at(0)}" y="58">${start}</text>`;
  jumps.forEach((j, i) => {
    n += j;
    const end = i === jumps.length - 1;
    svg += `<path d="M${at(i)} 40Q${(at(i) + at(i + 1)) / 2} ${jumps.length > 7 ? 14 : 4} ${at(i + 1)} 40"/><text x="${at(i + 1)}" y="58">${end && !counting ? '?' : n}</text>`;
  });
  const box = document.createElement('div');
  box.className = 'line';
  box.innerHTML = `<svg viewBox="0 0 320 64" role="img" aria-label="${counting ? 'Count the jumps' : 'Jump along the number line'}">${svg}</svg>`; // numbers only
  box.prepend(counting ? 'How many jumps?' : 'Jump along the line:');
  return box;
}
