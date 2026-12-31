// Read a little, then answer from what you read: science and world questions that are reading practice too.
// Many ask how or why, because explaining helps people remember. One line each: text # question = right answer|wrong|wrong
const PASSAGES = {
  science: [
    `A duck has wax on its feathers. When it swims, the water runs off. The duck stays dry and warm. # Why does a duck stay dry? = It has wax on its feathers.|It swims too fast to get wet.|It sits in the sun.
    A seed is in the mud. Rain falls on it. The seed gets wet and splits. A root grows down and a stem grows up. # What helps the seed split? = rain|wind|a bug
    A bee lands on a red flower. Dust from the flower sticks to its legs. The bee drops some dust on the next flower. Now that flower can make seeds. # How does the bee help the flower? = It brings dust to it.|It eats it.|It keeps it warm.
    In the fall, a squirrel hides nuts. In winter there is not much food. The squirrel digs up the nuts and eats them. # Why does the squirrel hide nuts? = to eat in winter|to plant a garden|to play a game
    Put ice in a hot pan. It gets wet, then it is a puddle. Then the puddle is gone! It went up as steam. # What made the ice melt? = heat|wind|salt
    A bat hunts at night. It makes high sounds. The sounds hit a bug and bounce back. Then the bat can tell where the bug is. # How does a bat find a bug? = It listens for sounds that bounce back.|It smells the bug.|It uses a little light on its nose to see.`,
    `A snake has no legs. It bends its body from side to side and pushes on the ground. That is how it can slide so fast. # How does a snake move? = It bends and pushes.|It hops on its tail.|It rolls.
    A mother bird sits on her eggs. She keeps them warm so the chicks can grow. When they are big, they peck a hole and come out. # Why does she sit on the eggs? = to keep them warm|to hide them from the sun|to break them
    Ants find food and leave a trail that smells. The other ants follow the smell to the food. # How do the other ants find the food? = They follow a smell.|They hear a little bell.|They see a flag.
    A polar bear has thick fur and a thick layer of fat. They keep heat in. So it can swim in icy water. # What keeps a polar bear warm? = fur and fat|the hot sun|lots of hot food
    A chameleon has a very long, sticky tongue. It sits still and waits. When a bug comes near, zap! The tongue shoots out. # How does it catch a bug? = with its tongue|with its long tail|with a web
    Fish swim in big groups called schools. A shark finds it hard to pick just one fish from so many. # Why do fish swim in a group? = to stay safe|to learn to read|to stay warm`,
    `When you cut your skin, blood comes out. Soon tiny parts in the blood stick together like a plug. That stops the bleeding. The plug dries into a scab. # What stops the bleeding? = Parts of the blood stick together.|The skin turns to bone.|The blood goes back inside the skin.
    You shiver when you are cold. Your muscles squeeze and let go, very fast. Working muscles make heat, so shivering warms you up. # Why do you shiver? = to make heat|to fall asleep|to grow taller
    Baby teeth fall out because bigger teeth are growing under them. Grown-up teeth have to last for the rest of your life. # Why do baby teeth fall out? = Bigger teeth push up.|They get too cold.|You eat too fast.
    Sound makes the air shake. The shaking air hits a thin skin in your ear, called the eardrum. It shakes too, and your brain turns that into sound. # What does the sound hit first in your ear? = the eardrum|the brain|a bone in your leg
    While you sleep, your brain is busy. It sorts what you learned that day and helps you remember it. That is one reason sleep helps you at school. # How does sleep help you learn? = The brain sorts what you learned.|It makes the next school day shorter.|It stops the brain.
    In bright light, the black circle in your eye gets small. In the dark, it gets big to let in more light. The black circle is called the pupil. # Why does the pupil get big in the dark? = to let in more light|to keep out dust|to help you sleep`,
    `Hold a flashlight up to a ball. One side is bright and the other side is dark. Earth is like that ball. The side facing the Sun has day, and the other side has night. # Why do we have night? = Our side faces away from the Sun.|The Sun turns off.|Thick clouds hide the Sun at night.
    The Moon does not make its own light. Sunlight hits the Moon and bounces to our eyes. As the Moon goes around Earth, we see more or less of its bright side. # Why does the Moon shine? = Sunlight bounces off it.|It is on fire deep inside.|It is full of lamps.
    A caterpillar eats and eats. Then it makes a hard shell and hangs still. Inside, its whole body changes. Weeks later, a butterfly climbs out. # What happens inside the shell? = Its body changes.|It lays eggs.|It eats leaves.
    A cactus lives where it hardly ever rains. When rain does come, its roots soak it up fast. The fat stem stores the water for months. # How does a cactus live with little rain? = It stores water in its stem.|It drinks from rivers under the sand.|It grows big leaves.
    Rub your hands together fast. They get warm! When two things rub, some of the moving turns into heat. That is why people can start a fire by rubbing sticks. # What makes your hands warm? = rubbing them|looking at them|washing them
    A whale lives in the sea, but it is not a fish. It has lungs, not gills. It must swim up to the top to breathe air. # Why must a whale swim to the top? = to breathe|to sleep|to get warm`,
    `Long ago, a dinosaur died by a river. Mud covered its bones. More mud piled on top, and over a very long time it turned to rock. Minerals took the place of the bone. We call the result a fossil. # Why was the mud important? = It covered the bones and turned to rock.|It fed the dinosaur.|It washed the bones all the way to the sea.
    When you run, your muscles need more oxygen. Your lungs breathe faster to bring it in, and your heart beats faster to pump it around in your blood. # Why does your heart beat faster when you run? = to carry oxygen to your muscles|to cool your skin|to help you sleep
    A volcano is an opening in Earth's crust. Deep below, rock is so hot that it melts. Gas in the melted rock pushes it up, much like the bubbles in a shaken soda. # What pushes the melted rock up? = gas|wind|gravity
    Seasons happen because Earth is tilted. For part of the year our half leans toward the Sun, so sunlight is stronger and days are longer. That is summer. # What causes the seasons? = the tilt of Earth|the distance to the Moon|the wind
    Wolves were once gone from Yellowstone. Herds of elk grew and ate many young trees. After wolves were brought back, there were fewer elk, and in some places the trees grew tall again. # How might wolves help trees? = They hunt the elk that eat them.|They plant new seeds when they dig.|They dig up weeds.
    A metal spoon in hot soup soon feels hot. A wooden spoon does not. Heat moves easily through metal but slowly through wood. # Why are many pan handles made of wood? = Heat moves slowly through it.|It is much heavier than metal.|It melts easily.`,
    `Lightning heats the air around it so fast that the air bursts outward. That burst is thunder. Light travels much faster than sound, so you see the flash first. # Why do you see lightning before you hear it? = Light is faster than sound.|Thunder happens much later.|Your ears are slow.
    A steel ship floats, but a steel ball sinks. The ship is hollow and full of air, so it pushes aside enough water to hold up its weight. # Why does the ship float? = It pushes aside enough water.|Steel is lighter than air.|The sea is salty.
    Warm air rises because it is lighter than the cool air around it. A hot air balloon uses this. The pilot heats the air inside, and up it goes. # What makes the balloon rise? = The warm air inside is lighter.|The wind pushes it up from below.|The basket has an engine.
    The Sun warms the sea, and some water turns into gas. High up, it cools into drops that make clouds. The drops join, get heavy, and fall as rain. Then it starts again. # What makes the drops fall? = They get heavy.|The Sun pulls them.|The clouds break.
    On a bike, brakes squeeze the wheel or a disc. The rubbing, called friction, slows you down and turns the motion into heat. In rain, brakes grip less, so you need more room to stop. # Why do you need more room in the rain? = Brakes grip less when wet.|The bike is heavier.|The wheels shrink.
    A battery pushes electricity around a loop called a circuit. If there is a gap in the loop, the electricity stops and the lamp goes out. A switch is a gap you can open and close. # How does a switch turn off a lamp? = It opens a gap in the loop.|It empties all the power from the battery.|It cools the wire.`,
    `To test a plant food, a class grew two trays of beans. Both got the same light and water. Only one got plant food. That way, any difference must come from the food. # Why keep the light and water the same? = so only the food could cause a difference|to save water and light for the other classes|to make both trays grow fast
    A leaf is like a kitchen. It takes in carbon dioxide from the air and water from the roots. Using energy from sunlight, it turns them into sugar and lets out oxygen. # What does the leaf use sunlight for? = energy to make sugar|to keep warm at night|to scare off insects
    Rust forms when iron meets water and oxygen. The iron changes into a new, flaky substance. Paint helps because it keeps the air and water away. # How does paint stop rust? = It keeps out air and water.|It makes the iron harder.|It cools the metal.
    In 1928, Alexander Fleming noticed mold on a dish of bacteria. Around the mold, the bacteria had died. The mold was making something that killed them. It led to penicillin. # What clue did Fleming notice? = Bacteria had died near the mold.|The dish was colder than the others.|The mold was green.
    Earth's crust is broken into plates that creep a few centimeters each year. Where two plates stick, strain builds up. When they slip at last, the ground shakes. # What causes the shaking? = Stuck plates suddenly slip.|The core cools down.|Heavy rain falls.
    Some moths in England were pale, and some were dark. When soot blackened the trees, birds spotted the pale ones more easily. Soon most of the moths were dark. # Why did dark moths become common? = Birds ate more of the pale ones.|Soot stuck to the wings of pale moths.|Dark moths flew faster.`,
    `Vaccines show the immune system a harmless piece of a germ, or instructions for making one. The body builds defenses and remembers. If the real germ arrives later, it can respond quickly. # Why is the later response quick? = The body remembers the germ.|The vaccine stays in the blood forever.|The germ has become weaker.
    Light travels more slowly in water than in air. When it crosses from one to the other at an angle, it bends. That is why a straw in a glass of water looks broken. # Why does the straw look broken? = Light bends as it leaves the water.|Water softens the straw.|The glass has a crack along one side.
    Bacteria vary slightly. An antibiotic kills most of them, but a few may survive because of a chance mutation. The survivors multiply, and soon most of the population can resist the drug. # Where does the resistance come from? = survivors with a helpful mutation|bacteria that learn to hide from the drug|the patient's own cells
    A greenhouse gas such as carbon dioxide lets sunlight in but absorbs some of the heat that Earth sends back out. More of the gas means that more heat stays near the surface. # What does the gas absorb? = heat leaving Earth|sunlight arriving|oxygen in the air
    Astronauts in orbit float, yet gravity there is still about ninety percent as strong as on the ground. They float because they and their ship are falling around Earth together. # Why do astronauts float? = They are falling along with their ship.|There is no gravity at all where they are.|Their suits are filled with helium.
    In a careful drug trial, neither the patients nor the doctors know who got the real medicine. Otherwise, people's hopes could change what they feel or report. # Why keep it a secret? = Expectations could affect the results.|The medicine is dangerous if people know its name.|It makes the trial cheaper.`,
  ].map(facts),
  world: [
    `A map is a drawing of a place from up high. Blue is for water. Green is often for land with trees. A key tells you what each mark means. # What does the key do? = It tells what the marks mean.|It opens the door to the map room.|It shows the time.
    A farm grows food. A truck takes the food to a shop in the city. Then you can get it and cook it at home. # How does food get to the shop? = on a truck|in a tub|on a bike
    It is hot and dry in the desert. In the day, a fox naps in its den, deep in the cool sand. It hunts at night. # Why does the fox hunt at night? = The day is too hot.|It likes the moon.|It is lost.
    A river starts small, up on a hill. Little streams run into it. It gets big and wide. In the end it runs into the sea. # Why does the river get big? = Streams run into it.|Lots of big fish swim in it.|It gets hot.
    Long ago there were no cars. People went by foot, by horse, or by ship. A long trip could take months. # Why did trips take so long? = There were no cars.|There were no maps.|There were no shoes.
    In cold lands, homes have thick walls to keep the heat in. In wet lands, some homes stand on tall legs to stay dry when it floods. # Why do some homes stand on legs? = to stay dry|to look big|to keep warm`,
    `Bread takes many people. A farmer grows the wheat. A mill turns it into flour. A baker mixes it and bakes it. A shop sells it. # Who turns wheat into flour? = the mill|the shop|the farmer
    In a city, lots of people need to get around. If they all drive, the roads fill up. A bus can take many people at once. # How does a bus help? = It takes many people at once.|It is loud.|It goes much faster than all the cars.
    A red light means stop. A green light means go. If all the cars went at once, they would crash. # Why do we have traffic lights? = to stop crashes|to look nice|to light the road
    In some places, homes are made of mud bricks. Mud walls stay cool inside when the sun is hot. # Why are mud walls good in a hot place? = They stay cool inside.|They smell nice.|They are soft.
    Kids all over the world go to school. Some walk. Some ride a bus. Some go by boat! # What is the same for all of them? = They go to school.|They ride a boat.|They walk.
    A cup can be used once and thrown away, or washed and used again and again. If we use it again, we make less trash. # Why use a cup again? = to make less trash|to make it bigger|to get a new cup`,
    `The Nile River runs through a desert. Long ago, it flooded each year and left dark, rich mud behind. Farmers in Egypt planted crops in it, and great cities grew nearby. # Why was the flood good for farmers? = It left rich mud.|It brought ships.|It cooled the sand.
    Penguins live in the south, and polar bears live in the north. The whole Earth is between them. So a polar bear never meets a penguin in the wild! # Why don't they meet? = They live at opposite ends of Earth.|Polar bears sleep when penguins are awake.|Penguins fly away.
    A castle was built to keep people safe. It had thick stone walls and often a ditch full of water, called a moat. Guards could see far from the towers. # Why did a castle have a moat? = to keep enemies out|to wash clothes|to grow fish for the king
    The equator is the line around the middle of Earth. The Sun is high in the sky there all year. That is why it is often hot near the equator. # Why is it hot near the equator? = The Sun is high all year.|It is near a lot of volcanoes.|The land is flat.
    Japan is made of thousands of islands. Many people live close to the sea, so fish is a big part of the food there. # Why do people in Japan eat a lot of fish? = The sea is near.|There are no farms at all.|Fish is a new food.
    Long ago, traders took silk from China across deserts and mountains on camels. The paths were called the Silk Road. Ideas and stories traveled on them too. # What else moved along the Silk Road? = ideas and stories|trains|icebergs`,
    `Knights trained for years. At about seven, a boy went to live in a castle as a page. Later he became a squire and helped a knight. If he did well, he became a knight too. # What did a boy do before he was a squire? = He was a page.|He was a king.|He was a smith.
    The Vikings were great sailors. Their ships were long and light, and they could float in shallow rivers as well as the sea. That let them travel far inland. # Why could the ships go up rivers? = They floated in shallow water.|They had wheels for dry land.|They had engines.
    In ancient Egypt, people made paper from papyrus, a tall plant that grew by the Nile. They cut it into strips, pressed them flat, and dried them in the sun. # What was the paper made from? = a plant|animal skin|stone
    The Romans built straight, strong roads across their empire. Soldiers could march quickly, and traders could bring goods. Some of those roads are still in use. # Why did the Romans need good roads? = to move soldiers and goods|to race horses for the emperor|to keep out rain
    In 1903, the Wright brothers flew their plane for just twelve seconds. It was the first flight of its kind. They had tested hundreds of wing shapes first. # What did they do before the flight? = They tested many wing shapes.|They flew to the Moon.|They bought a plane and copied it.
    When a volcano called Vesuvius erupted, ash buried the Roman town of Pompeii. The ash kept homes, paintings, and even bread safe for almost two thousand years. # Why do we know so much about Pompeii? = The ash kept things safe.|People there made videos.|The town was never hit.`,
    `Venice is a city built on small islands in a lagoon. Its builders drove thousands of wooden posts into the mud to hold up the buildings. Canals run where other cities have streets. # What holds up the buildings? = wooden posts in the mud|steel ships|a stone bridge under the sea
    The Inca built a huge empire in the Andes mountains. Steep slopes are hard to farm, so they cut them into flat steps called terraces. The steps held soil and water in place. # Why did they build terraces? = to farm on steep slopes|to hide from enemies|to race llamas
    Before printing presses, most books in Europe were copied by hand, so they were rare and costly. Around 1450, Gutenberg's press made books much faster. More people could own them, and new ideas spread. # How did the press help ideas spread? = Books became easier to get.|Paper became waterproof.|People stopped writing.
    Iceland sits where two giant plates of Earth's crust are pulling apart. Hot rock rises there, making volcanoes and hot springs. People use the hot water to heat their homes. # Why does Iceland have hot springs? = Hot rock is close to the surface.|It is near the equator, where it is hot.|The Sun never sets there.
    Mount Everest is the highest point above the sea, but it was not always there. India slowly pushed into Asia, and the land between them crumpled up. It is still rising a tiny bit each year. # How did Everest form? = Land crumpled as India pushed into Asia.|A volcano built it up, one layer at a time.|A river carved it.
    In a democracy, people vote to choose their leaders. In ancient Athens, only some men could vote. Women and enslaved people could not. Over time, people fought to give more of us a say. # What was unfair about voting in Athens? = Many people were left out.|There were too many leaders.|Voting cost too much.`,
    `Louis Braille lost his sight as a child. At school, he learned about a code of raised dots that soldiers could read in the dark. By age fifteen, he had turned it into a simple system for blind readers. # Where did the idea begin? = a code for soldiers|a painting|a musical game
    Katherine Johnson worked out flight paths for NASA by hand. Before John Glenn orbited Earth in 1962, he asked for her to check the computer's numbers. When she agreed with them, he was ready to go. # Why did Glenn ask for her? = He trusted her math.|She built the rocket.|The computer was missing.
    In 1955, Rosa Parks was arrested for refusing to give up her bus seat to a white passenger. Black people in Montgomery stopped riding the buses for over a year. In the end, the courts said that separating riders by race was against the law. # How did people protest? = They stopped riding the buses.|They bought their own new buses.|They moved away.
    In 1666, a fire that began in a bakery burned most of the old city of London. The houses were wooden and stood close together. Afterward, new ones had to be built of brick or stone. # Why did the fire spread so easily? = Wooden houses stood close together.|There was no river anywhere near the city.|People lit it on purpose.
    Ada Lovelace lived a century before modern computers. She wrote steps that would let a planned machine work out a set of numbers. Many people call it the first computer program. # Why is this surprising? = Modern computers did not exist yet.|She disliked numbers.|The machine was tiny.
    Harriet Tubman escaped from slavery, then went back again and again to lead others to freedom. She often set off on a Saturday, because newspapers could not print notices about runaways until Monday. # Why leave on a Saturday? = It gave them a head start.|The trains were free on Saturdays.|It was always sunny.`,
    `In the 1840s, a disease destroyed potato crops in Ireland. Many poor families ate little else. About a million people died, and at least a million more left for other countries. # Why was the crop failure so terrible? = Many families depended on potatoes.|Potatoes were sold for gold.|Potatoes were sold to pay for ships.
    When a store has few umbrellas on a rainy day, it may charge more. When it has too many on a sunny week, it may cut the price. Prices move with how much there is and how many people want it. # What would likely happen if few people wanted umbrellas? = The price would drop.|The price would rise.|It would rain.
    In the USA, Congress writes laws, the president can veto them, and the courts can strike them down. Each branch can limit the others, so no one gets too much power. # Why split the power? = so no branch controls everything|to make more jobs in the capital city|to pass laws faster
    Many great cities grew beside rivers. Rivers gave people drinking water, water for crops, fish to eat, and an easy way to move heavy goods. # Which reason is about trade? = moving heavy goods|drinking water|fish to eat
    After the Black Death killed about a third or more of Europe's people, workers were scarce. Those who survived could ask for better pay, and many lords had to agree. # Why could workers ask for more pay? = There were fewer of them.|They had better tools.|The lords were kinder.
    A historian compares two letters about a battle. One is from a soldier who was there. The other was written fifty years later by someone who had heard the story. # Which letter is a first-hand source? = the soldier's|the later one|both of them`,
    `Lake Baikal in Siberia holds about a fifth of the world's unfrozen fresh surface water. It is not the widest lake, but it fills a rift where the crust is pulling apart, making it over a mile deep. # Why does it hold so much water? = It is extremely deep.|It is the widest lake.|It is fed by the sea.
    The Aral Sea was once one of the largest lakes on Earth. In the 1960s, the rivers feeding it were turned aside to water cotton fields. Within decades, most of it had dried up, leaving fishing boats stranded in a desert. # What was the main cause? = Its rivers were turned aside.|The boats leaked fuel.|An earthquake cracked the lake bed open.
    Brazil built its capital, Brasília, far from the coast and opened it in 1960. Leaders hoped that a central city would draw people and business inland. # Why was the city built inland? = to develop the middle of the country|to escape the storms that hit the coast|to be near a gold mine
    The Rosetta Stone carries one decree in three scripts, including Greek. Scholars could read Greek, so they used it to unlock Egyptian hieroglyphs, which nobody had understood for over a thousand years. # Why was the Greek text so useful? = It was a version they could already read.|It was much older than the other two versions.|It was carved in gold.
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
    ask: `📖 A true one from ${FANS[subject][level - 1]}. Read it, then answer.`,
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
        `Fig has ${many(x, 'shell')}. She digs up ${y} more. # How many shells does Fig have now?`,
        `${many(x, 'red fish').replace('fishs', 'fish')} and ${y} blue fish swim in a pond. # How many fish are in the pond?`,
        `Fig has ${many(x, 'gem')}. Gus has ${many(y, 'more gem')} than Fig. # How many gems does Gus have?`,
        `Fig gave away ${many(x, 'map')}. She still has ${y}. # How many maps did Fig have at the start?`,
      ],
      '−': [
        `${many(x, 'frog')} sat on a log. Then ${y} hopped off. # How many frogs are left on the log?`,
        `Gus has ${many(x, 'gem')}. Fig has ${y}. # How many more gems does Gus have than Fig?`,
        `Fig's ship needs ${many(x, 'flag')}. It has ${y} so far. # How many more flags does it need?`,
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
