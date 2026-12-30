// Extra reading for levels 1 to 7: words without pictures, made-up words, riddles, sentences and short stories.
// Each line follows that level's spelling patterns, plus a few very common words.
const MORE = [
  {
    more: 'mat rat sat fat map nap tap lap bag tag rag wag man fan ran pan bad sad mad dad jam ham red wet pet get men ten peg beg fed bit sit fit hit big dig wig fin win pin lid kid hid six mix hot pot dot got hop mop top log fog jog job rob mom rug mug jug run fun gum mud cut hut cub tub',
    fake: 'vop zib mep jat nup wid teg kib fup zan bim zot yub',
    riddles: `It can bark. | dog hen cup
      You sleep in it. | bed bus box
      It is hot and up in the sky. | sun mud rug
      You can sip from it. | cup hat bat
      It has a web. | bug pig fox
      It can get you to a big city. | bus rug pen
      You put it on top of you. | hat leg jam
      It is pink and likes mud. | pig cat jet
      You can jot with it. | pen net egg
      It is red and a bit like a dog. | fox hen ant
      A hen sits on it. | egg van can
      You can run and hop on it. | leg box cup`,
    fill: `I can ___ up the hill. | run rug rub
      Mom has a hot ___ of tea. | cup cut cub
      Ten men dug a big ___. | pit pin pig
      My pet can sit and ___. | beg bag bug
      Get the ___ and mop it up. | mop map mob
      The kid had fun in the ___. | tub tab tag
      The bat is in the ___. | hut hug hum
      Is it a yes or a ___? | no nap net
      The jam is in the ___. | jug jog jab
      Pat the dog and it will ___ its tail. | wag wig web`,
    silly:
      '+A bed can be big.|-A cup can run up a hill.|+You can sit on a rug.|-A pig can fix a van.|+Jam can be red.|-Ten is less than six.|+A kid can hop.|-The sun is in my bag.|+A dog can be a pet.|-A map can get mad.|+An ant is not big.|-A cat has six legs.',
    stories: `Max had a hat. It was red. The hat fell in the mud. Max was sad. # What fell in the mud? = the hat|the bed|the cup # How did Max feel? = sad|big|hot
      A fox ran to a hen. The hen hid in a box. The fox did not get the hen. # Who hid? = the hen|the fox|the dog # Where did it hide? = in a box|in a bus|in a tub
      Kim and Dad got in the van. The van got stuck in mud. A big man dug it out. # What got stuck? = the van|the cat|the pig # Who dug it out? = a man|a hen|Kim
      Gus is a pet pig. Gus can nap on a rug. Gus can not fit in the bed. # What is Gus? = a pig|a dog|a bug # Where can Gus nap? = on a rug|in the bed|on a bus
      Peg has ten figs. Peg fed six figs to a pig. The pig got fat. # What did the pig get? = six figs|a hat|ten eggs # Who fed the pig? = Peg|Max|Dad
      It is wet. Ben can not run in the sun. Ben and the cat sit on the mat. # Is it hot and dry? = no, it is wet|yes, it is hot # Who sits with Ben? = the cat|the fox|Mom`,
  },
  {
    more: 'shop shed shut wish rush cash dash mash hush shin shock chop chat chin chip chill rich much such lunch thin thick thing think moth cloth with path math neck back pack sack rack deck peck kick lick pick stick rock dock lock luck tuck wing sing long hang bang rung fell tell well hill will miss mess fuss toss buzz fizz',
    fake: 'shup chob thig dack thop wesh chuv sheg muth rosh jeck lish bick wuth',
    riddles: `It swims and has fins. | fish chick sock
      You put it on your foot. | sock ship bell
      It says quack. | duck moth fish
      It can sail on the sea. | ship shed dish
      A king has it on his hand. | ring bath lock
      You get in it to wash. | bath chip bell
      It shuts a box so no one can get in. | lock sock luck
      It is a baby hen. | chick ship rash
      You find it on the sand by the sea. | shell sack neck
      It rings. Ding dong! | bell rock wing
      You eat it in the middle of the day. | lunch cloth shed
      A bird flaps it to go up. | wing chin path`,
    fill: `The moth has a thin ___. | wing wish wick
      Pack a snack for ___. | lunch lock much
      Dad will ___ the logs. | chop shop chin
      The hen had six ___. | chicks chill thick
      She fell and hit her ___. | chin chill much
      This path is too ___ to run on. | long lung lick
      ___ hat is red? | Which With Whip
      The cat will ___ its leg. | lick luck sock
      Put the shells in a ___. | sack sick such
      Hush! The baby is in ___. | bed bad bid`,
    silly:
      '+You can kick a ball.|-A fish has long legs.|+A shop can sell socks.|-You eat lunch with a rock.|+A moth has wings.|-A ship can sing and chat.|+You can pick up a shell.|-A duck can shut its shop.|+Rocks are not soft.|-A king lives in a sock.|+You can wish for luck.|-You chop a log with a dish.',
    stories: `Chip is a chick. He fell in the bath. Splash! A duck got him out. Chip and the duck are pals. # Where did Chip fall? = in the bath|in the shed|off a ship # Who got him out? = a duck|a king|a fish
      Beth has a shop. She sells shells and socks. A man got ten shells. He put them in a sack. # What did the man get? = ten shells|ten socks|a sack of chips # What does Beth have? = a shop|a ship|a shed
      The king lost his ring. He looked in the bath. He looked in bed. It was on his hand! # What did the king lose? = his ring|his sock|his lunch # Where was it? = on his hand|in the bath|in bed
      Josh and Liz went up a hill. They had a long rest on a rock. Then a duck ran off with the lunch! # Where did they rest? = on a rock|in a shed|on a ship # What did the duck take? = the lunch|the rock|a sock
      A moth sat on a bell. Dad rang the bell. Bang! The moth went up, up, up. It is on the clock. # Where did the moth sit first? = on a bell|on a sack|on a dish # What did Dad do? = rang the bell|sat on a moth|fed a chick`,
  },
  {
    more: 'stop step stem spin spot spill skip skin snap snack snug smell small sled slip slam flat flip flap float black block blink clap clip club plan plus plum glad glass grab grin grass drop drip dress trip trap trick truck brick bring crash crisp crust jump lamp camp stamp bump sand land wind pond bend send sent went tent best nest rest test just must dust lost cost fast last cast gift left soft milk silk help belt melt felt',
    fake: 'frop drasp clest snupt grond plind trusk spamp stroft grib flist crund brop',
    riddles: `It is green and can jump. | frog drum lamp
      You sleep in it when you camp. | tent truck belt
      You bang it with a stick. | drum dress milk
      It is black and white and it smells! | skunk swan crab
      It tells you when to get up. | clock flag brick
      It is white and you drink it. | milk sand dust
      You slip and slide down a hill on it. | sled stamp nest
      It pinches you at the beach. | crab plum lamp
      A bird rests its eggs in it. | nest gift truck
      It helps you see when it is dark. | lamp drum belt
      You open it when it is your big day. | gift pond brick
      It has a long neck and can swim. | swan skunk frog`,
    fill: `Do not ___ on the wet step! | slip slap clip
      The ant went up the plant ___. | stem stand stamp
      Put the plums in the ___. | basket blast brisk
      The wind blew the ___ down. | tent test text
      She had a big ___ on her face. | grin grip grab
      Can you ___ me lift this? | help held hemp
      A drum is ___ than a truck. | smaller faster longer
      We had to ___ at the red light. | stop stem spot
      I lost my ___ in the sand. | belt bent best
      The glass fell and went ___. | crash crisp crust`,
    silly:
      '+Grass is green.|-A truck can blink and grin.|+Ice will melt in the sun.|-A nest is a kind of drum.|+You can skip and clap.|-Milk is made of bricks.|+A lamp can help you see.|-A frog must dress for camp.|+Glass can crack.|-You can spill a clock.|+Dust can make you sneeze.|-A pond is dry and flat like sand.',
    stories: `Fran went to camp. At last it was dark. She felt a bump on the tent. Was it a skunk? No! It was just a frog. # What bumped the tent? = a frog|a skunk|a truck # Where was Fran? = at camp|at the pond|in a truck
      Brad had a black drum. He hit it so fast that the stick snapped. His pal Glen lent him a spoon. Clang! It was the best band. # What snapped? = the stick|the drum|the spoon # Who lent him a spoon? = Glen|Fran|a swan
      A crab sat on the sand. A swan swam up. "Can I have a snack?" said the swan. The crab went snap! The swan left fast. # What did the swan want? = a snack|a nap|a drum # Why did the swan leave? = the crab went snap|the sand was hot|it was dark
      The truck was stuck in soft sand. Gran got planks. Jim put them flat. The truck went up on the planks and drove off. # What was stuck? = the truck|the sled|Gran # What helped? = planks|a lamp|a belt
      Stan planted a plum stone. He gave it a drink. He slept. He sat. He slept. Then up went a small green stem! # What did Stan plant? = a plum stone|a brick|an egg # What came up? = a green stem|a frog|a red flag`,
  },
  {
    more: 'make take lake wake shake name same game tame came gate late plate skate face race place space page stage cave wave brave grape shape tape like hike spike time dime lime line mine fine shine ride side hide slide wide ice mice rice slice kite bite white size prize fire wire hope rope slope home dome bone cone stone hole mole pole smoke joke broke woke note vote cube tube cute mute flute tune June rule',
    fake: 'vake drobe frune glabe shoke plice slole bripe trafe jope drine smabe kude',
    riddles: `It has two wheels and you ride it. | bike bone plate
      It slides and has no legs. | snake mole whale
      You blow out the candles on it. | cake cave cube
      A dog likes to hide it in a hole. | bone nose kite
      It flies on a string. | kite plane smile
      It smells nice but it can poke you. | rose vase cone
      It is the biggest animal in the sea. | whale mole snake
      You use it to smell. | nose rope face
      It keeps you warm, but do not touch it. | fire ice slide
      It is cold and it can melt. | ice stone wire
      You put your lunch on it. | plate slope tune
      You roll them when you play a game. | dice mice grapes`,
    fill: `The mice ate the ___. | rice race rise
      I ___ my name on the page. | wrote white rope
      Jake can ___ on the ice. | skate state scale
      The bird sat on a ___. | pole pale poke
      It is ___ to go home. | time tame tide
      The sun will ___ all day. | shine shin shone
      She ___ up at five. | woke wake wide
      The cave is dark and ___. | wide wade wipe
      Tie the boat with a ___. | rope ripe role
      The joke made me ___. | smile smell small`,
    silly:
      '+Ice is cold.|-Mice ride bikes to space.|+You can skate on ice.|-A stone can tell a joke.|+A cake can have five candles.|-A snake wears a nice pair of shoes.|+Grapes can grow on a vine.|-You brush a rose with a plate.|+A slide can be fun.|-A whale can hide in a tube.|+Smoke can come from a fire.|-You eat rice with your nose.',
    stories: `Kate made a cake. She left it by the gate to cool. When she came back, it was gone! Five mice sat on the grass. They had cake on their faces. # What did Kate make? = a cake|a kite|a game # Who ate it? = the mice|a snake|Kate
      Mike rode his bike to the lake. The path was wide, then it was not. Splash! Mike and his bike were wet. He smiled and rode home. # Where did Mike ride? = to the lake|to a cave|to a game # How did he feel at the end? = fine, he smiled|mad, he yelled|he did not wake up
      A brave mole went into a dark cave. He saw two white lights. Were they eyes? He came close. They were just shiny stones. # What were the lights? = shiny stones|two eyes|a fire # What was the cave like? = dark|hot|full of cake
      Jane flew her kite. The wind broke the line. The kite rose up and up. At five, it came down in a pine tree by her home. # What broke? = the line|the gate|the bike # Where did the kite land? = in a pine tree|in the lake|on a plane
      Pete the snake was sad. He could not ride a bike or skate. Then the mice fell in a hole. Pete made himself into a rope! The mice climbed up his side. # Why was Pete sad? = he could not ride or skate|he fell in a hole|he lost a bone # How did he help? = he was like a rope|he made a fire|he rode home`,
  },
  {
    more: 'day play stay gray tray paint chain sail mail see feet green sleep street eat read dream clean beach goal coat toast road grow snow yellow night light bright high cook look book wood soon food room zoo cloud loud shout found brown town clown boy toy coin point new chew blue true',
    fake: 'troat sneep draim ploon greel foap clight snoy braud meach',
    riddles: `It buzzes and makes honey. | bee sheep goat
      It is slow and has its house on its back. | snail train queen
      You use it to clean your hands. | soap toast road
      It shines in the sky at night. | moon coat beach
      It runs on tracks. | train tree cloud
      It says moo and gives us milk. | cow bee toad
      You open the door with it. | key pie leaf
      It falls from clouds and makes you wet. | rain soap green`,
    fill: `I had a bad ___ last night. | dream drain dread
      The ___ made us laugh at the show. | clown cloud crown
      Please ___ your teeth. | clean clear cream
      The ___ was too loud. | sound south round
      We saw a seal at the ___. | beach bleach bunch`,
    silly:
      '+Snow is cold.|-A cow can float on a cloud.|+You can read a book.|-Toast likes to play loud games.|+Sheep give us wool.|-A road is a kind of soup.|+You sleep at night.|-A train can eat green peas.',
    stories: `Joan the goat did not like rain. One day she found a yellow coat on the road. It fit! Now Joan sings in the rain. # What did Joan find? = a coat|a boat|some soap # What does she do now? = sings in the rain|sleeps all day|eats the coat
      The queen could not sleep. A loud noise came from the tree. "Who?" it said. "I am the queen!" she shouted. "Who?" it said again. It was an owl. # Why could the queen not sleep? = a loud noise|a bright light|bad food # What was it? = an owl|a mouse|a clown
      Dean and his mom took a train to the beach. They forgot the food at home. A boy shared his peach pie. Dean gave him a toy boat. # How did they get there? = by train|by boat|on foot # What did the boy share? = peach pie|a toy|toast
      A goat found a green coat by the road. He ate one sleeve. Now the coat has one sleeve left, and the goat feels sick. # What did the goat eat? = a sleeve|a leaf|a boat # How does the goat feel? = sick|proud|sleepy
      Jean heard a loud sound at night. She took a light and went down. It was a mouse in the cheese! The mouse ran off with a piece as big as its head. # What made the sound? = a mouse|a train|the rain # What did the mouse take? = cheese|the light|a coat
      The rain did not stop for a week. The road was like a stream. So Dad put the boat on the road and took us to school! # Why was the road like a stream? = It rained a lot.|A pipe broke.|It was the sea. # How did they get to school? = by boat|by train|on foot`,
  },
  {
    more: 'farm hard dark sharp park smart fork storm short north sport her sister winter dinner summer girl first third shirt dirt turn burn hurt purple nurse hair chair stairs happy funny puppy kitten button basket window yellow sunset picnic dentist',
    riddles: `It has eight legs and spins a web. | spider tiger parrot
      It carries its shell and walks slowly. | turtle monkey rocket
      It can fly to the moon. | rocket carrot hammer
      It is orange and grows under the dirt. | carrot lemon cactus
      You write with it and it has an eraser on top. | pencil ladder camel
      It has stripes and looks like a horse. | zebra panda lobster
      You climb it to reach high places. | ladder button basket
      It has six strings and makes music. | guitar hammer dragon`,
    fill: `The nurse was kind to the ___ girl. | hurt hunt hut
      We ate our ___ on the grass. | picnic picture pocket
      In ___ it can snow. | winter dinner sister
      The puppy hid under the ___. | chair cheer char
      The storm made the park very ___. | dark dart barn`,
    silly:
      '+A puppy is a baby dog.|-A shark lives in a birdcage.|+Winter can be cold.|-A chair eats dinner with a fork.|+Dirt can get on your shirt.|-A turtle can run faster than a car.|+You may see a dentist about your teeth.|-Kittens are born in rockets.',
    stories: `Carmen heard a sound in the dark barn. It was not a bird. It was not a horse. She turned on the light. Three kittens were asleep in her hat! # What did Carmen find? = three kittens|a horse|a bird # Where were they? = in her hat|under the car|in a basket
      Robot Bert wanted to be a dentist. He practiced on a shark. "Open wide!" he said. The shark had ninety teeth. It took Bert until dinner to finish. # What did Bert want to be? = a dentist|a shark|a nurse # Why did it take so long? = the shark had many teeth|Bert was asleep|it was dinner time
      The spider made a purple web for the art show. The judge walked right into it. "This work really sticks with me!" he said. She won first prize. # What did the spider make? = a purple web|a shirt|a pie # What did she win? = first prize|a rocket|a new home
      The farmer lost her silver whistle. She looked under the tractor and behind the barn. Then the turkey opened its mouth. Tweet! # What was lost? = a whistle|a tractor|a turkey # Where was the whistle? = in the turkey|under the tractor|behind the barn
      Oscar is a tiger who is scared of thunder. When a storm starts, he hides under a blanket. His sister sings to him until the storm is over. # What scares Oscar? = thunder|his sister|the dark # What does his sister do? = She sings.|She hides.|She sleeps.
      Carla planted a garden of peppers. Each morning one was missing. On Sunday she got up early and saw a rabbit with a basket. It had left her a carrot for each pepper. # What was missing? = peppers|carrots|baskets # What did the rabbit leave? = carrots|peppers|a letter`,
  },
  {
    more: 'animal hospital together tomorrow remember beautiful different important interesting favorite chocolate adventure dangerous vegetable furniture celebrate electric invisible discover imagine',
    riddles: `It has eight arms and lives in the sea. | octopus elephant kangaroo
      You open it when it rains. | umbrella telescope calendar
      It hops and carries a baby in its pouch. | kangaroo crocodile flamingo
      It makes tiny things look bigger. | microscope saxophone helicopter
      It rushes sick people to the hospital. | ambulance motorcycle volcano
      It shows the days and months. | calendar avocado basketball
      It is pink and often stands on one leg. | flamingo butterfly dinosaur
      It can erupt with hot lava. | volcano watermelon umbrella`,
    fill: `We will ___ your birthday tomorrow. | celebrate calculate decorate
      No one could see the ___ hero. | invisible invincible interesting
      I can't ___ where I left my umbrella. | remember remind remove
      The map led them to a ___ island. | different difference diffident
      A carrot is a ___. | vegetable comfortable valuable`,
    silly:
      '+Tomorrow comes after today.|-A vegetable can celebrate its birthday.|+A hospital is where doctors work.|-Elephants are usually invisible.|+Some snakes are dangerous.|-A calendar is a delicious kind of furniture.|+You can use a telescope to look at the moon.|-A kangaroo delivers electricity.',
    stories: `Amelia built a helicopter out of old furniture. Everyone said it was impossible. On Saturday it rose slowly above the garden, wobbled, and landed in the vegetables. "Tomorrow I will add another chair," she said. # What did Amelia use? = old furniture|vegetables|a real helicopter # What will she do tomorrow? = try again|give up|sell the garden
      The museum guard heard music at midnight. He followed it past the dinosaur bones. An octopus from the aquarium was playing four saxophones at the same time. The guard sat down and enjoyed the concert. # What was making the music? = an octopus|a dinosaur|the guard # What did the guard do? = listened|ran away|called the hospital
      Explorers discovered a volcano that smelled of chocolate. They were excited, until they noticed enormous footprints around it. Something else liked chocolate too. They tiptoed back to the boat. # Why did they leave? = something big was near|the chocolate was gone|the boat was sinking # What did the volcano smell of? = chocolate|smoke|strawberries
      Penelope the elephant loved hide and seek. She hid behind a tiny sunflower. Everybody saw her, but they pretended to search for twenty minutes. Penelope was delighted. # Why was she easy to find? = The flower was tiny.|She was singing.|It was sunny. # What did her friends pretend? = that they could not see her|that they were asleep|that they were lost
      An inventor built a robot to make breakfast. The first morning, it buttered the newspaper and toasted a slipper. The inventor ate cereal and wrote new instructions. # What did the robot toast? = a slipper|a newspaper|some cereal # Why did the inventor write new instructions? = The robot made mistakes.|The robot was tired.|The cereal was cold.
      The museum was completely silent. Then a dinosaur skeleton sneezed! The guard dropped his sandwich. A small voice inside the bones whispered that it was dusty in there. # What did the guard drop? = his sandwich|a bone|his umbrella # Who was inside the bones? = someone hiding|the guard|nobody`,
  },
];

// Levels 8 to 11: sentences where the meaning decides, and stories where you work out what is not said.
const HARD = {
  8: {
    stories: `The sign by the pond said the ice was thin. Ravi read it twice. His brother read it once, from the middle of the pond, very wet. # What happened to the brother? = He fell through the ice.|He was washing the sign.|He was painting. # Who was more careful? = Ravi|his brother|neither one
      Nora was sure the noise came from the house next door, but it was empty. Then a light went on. A cat looked out, with the light string in its teeth. # What turned on the light? = a cat|Nora|a thief # Why was Nora surprised? = The house was empty.|She was asleep.|It was daytime.
      Dad said the recipe was easy. Two hours later there was flour on the ceiling, and we were eating toast. Dad said toast was the plan all along. # What really happened? = The cooking went wrong.|Dad made a cake.|We went out to eat. # Was toast really the plan? = No, Dad was joking.|Yes, from the start.|Yes, it was in the recipe.`,
  },
  9: {
    fill: `His fame was ___. By spring, nobody knew his name. | ephemeral ubiquitous tenacious
      Phones are ___ now. You see them everywhere. | ubiquitous obsolete placid
      Fax machines are mostly ___ today. | obsolete ubiquitous lucid
      Her ___ reply was a single word. | laconic verbose gregarious
      The speech was so ___ that the crowd fell asleep. | verbose laconic candid
      The climb was ___, but the view was worth it. | arduous trivial placid
      His note was ___, so we argued about what it meant. | ambiguous lucid candid
      She is ___ and never wastes a cent. | frugal opulent zealous
      The lake was ___, without a single wave. | placid volatile zealous
      The dark clouds looked ___. | ominous trivial elated
      I was ___ to jump, so I stayed on the edge. | reluctant elated zealous
      It was ___ to argue. Her mind was made up. | futile scarce lucid
      Water is ___ in the desert. | scarce opulent ubiquitous
      A judge must be ___. | impartial reluctant futile`,
    stories: `The shop sign said it would open again in five minutes. A spider had built a web across the door, and three weeks of newspapers lay on the step. # What can you work out? = The owner has been gone for weeks.|The owner is at lunch.|The shop just opened. # What shows it best? = the pile of newspapers|the door|the five minutes
      Marta praised the soup warmly, then quietly fed the rest to the plant. The next morning, the plant had lost its leaves. # What did Marta really think? = The soup was awful.|The soup was perfect.|The soup was cold. # What is the joke? = Even the plant could not stand it.|The plant could cook.|Marta owned a farm.
      Every expert agreed the bridge would stand for a century. Only the engineer was reluctant to sign. The river, she noted, had not been asked. # What did the engineer mean? = The river could prove them wrong.|The river could talk.|The bridge was finished. # How did she feel? = doubtful|elated|bored
      The novice lost nine chess games in a row to the champion. In the tenth, he offered a draw. The champion stared at the board for an hour, then accepted. # What does the ending suggest? = The novice had improved.|The champion was asleep.|The novice gave up. # Which word fits the novice? = tenacious|verbose|opulent`,
  },
  10: {
    fill: `Neither of the boys ___ ready. | is are were
      She sings very ___. | well good nice
      There were ___ people here than last year. | fewer less lesser
      I should ___ called first. | have of off
      Yesterday we ___ the book on the table. | laid lay lain
      He gave the books to Sam and ___. | me I my
      He tried to ___ an answer from her. | elicit illicit explicit
      The police found ___ goods in the van. | illicit elicit solicit
      Her speech made an ___ to a famous poem. | allusion illusion delusion
      The lake in the desert was only an ___. | illusion allusion infusion
      Black clouds rolled in. The storm was ___. | imminent eminent immanent
      The two colors ___ each other well. | complement compliment supplement
      The coach tried to ___ us before the game. | reassure ensure insure
      She is the person ___ dog ran away. | whose who's whom`,
    stories: `Dear Neighbor, how generous of your dog to dig up my roses. Now I never need to water them. Please thank him, and think about a fence. # What is the tone? = sarcastic|grateful|frightened # What does the writer want? = a fence|more roses|a dog
      A study found that towns with more storks had more babies. Big towns have more chimneys for storks to nest on. They have more families too. # What explains the link? = the size of the town|storks bring babies|babies attract storks # What is the lesson? = A link is not always a cause.|Storks are dangerous.|Small towns are best.
      My grandfather kept his watch ten minutes fast so he would never be late. He always remembered it was fast, so he always was. # Was he on time? = No, he was late.|Yes, always.|He had no watch. # Why did the trick fail? = He allowed for the extra minutes.|The watch was broken.|He could not tell time.
      Either side could cancel the deal with thirty days of notice, in writing. On May 1, Lena phoned to cancel. On May 2, she stopped paying. # What did Lena do wrong? = She did not write or wait.|She paid too much.|She wrote too early. # If she had written on May 1, when could she stop? = at the end of May|on May 2|in July`,
  },
  11: {
    fill: `He was a ___ of fine cheese. | connoisseur chauffeur saboteur
      The friends had a secret ___ at the old bridge. | rendezvous renaissance resonance
      Buzz and hiss are examples of ___. | onomatopoeia paraphernalia hypochondria
      Always sleeping in his hat was a harmless ___. | idiosyncrasy hypocrisy aristocracy
      Alone on the stage, the actor gave a long ___. | soliloquy colloquialism colonnade
      Wasting water while telling others to save it is ___. | hypocrisy hierarchy hydraulics
      She would never ___ to their demands. | acquiesce acquit convalesce
      The scouts went ahead on ___. | reconnaissance renaissance resonance
      A ___ is a trick that helps you remember things. | mnemonic pneumatic demographic
      The ___ made the puppet talk. | ventriloquist philanthropist optometrist
      After months at sea, there was great ___ among the crew. | camaraderie menagerie cavalry
      The ball will ___ off the wall. | ricochet crochet reciprocate`,
    stories: `Every guard at the museum is a retired sailor. No retired sailor is afraid of heights. Otto works at the museum, and he is afraid of heights. # What must be true? = Otto is not a guard.|Otto is a guard.|Otto was a sailor. # What could still be true? = Otto sells tickets there.|Otto is a retired sailor.|Otto guards the door.
      The critic called the novel impossible to put down. She had, she explained, spilled glue on the cover. # What did readers think she meant at first? = The book was gripping.|The book was heavy.|The book was short. # What did she really mean? = She was stuck to it.|She loved the plot.|She never opened it.
      Historians long blamed the fire on a careless baker. A letter found years later says the baker was at sea that month. The letter was written by the baker's brother. # Why might we doubt the letter? = The writer may be protecting him.|It was too short.|Bakers cannot sail. # What does the letter claim? = The baker was away.|The baker was careless.|The brother did it.
      The prize went to a photograph nobody had entered. It showed all the judges asleep at their table, under a banner that said to watch closely. # What is ironic? = The judges were not watching.|The photo was blurry.|The banner was missing. # Who could not have taken it? = one of the judges|a guest|a waiter`,
  },
};
