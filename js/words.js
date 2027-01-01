// Mixed-up stories for an island puzzle: four parts in the right order. One band each for levels 1, 2 and 3, then 4 to 5, 6 to 7, 8, 9 to 10, and 11 up.
const ORDERS = [
  `Fig has a wet map. / She sets it in the sun. / The map is not wet. / Fig can go!
Fig is in bed. / Fig gets up. / Fig runs to the tub. / The tub gets Fig to Pip.
Fig has ten nuts. / She puts the nuts in a bag. / The bag has a rip. / The nuts are on the rug!
Gus has mud on him. / He gets in the tub. / He rubs and rubs. / Gus is not a mess!
Pip has a cup. / Pip sips and sips. / The cup tips. / The rug is wet!
The cat is in the mud. / Fig gets the cat. / The cat gets in the tub. / The cat is not a mess!
Fig has a big bag. / She sets it on the rug. / A cat gets in it. / The cat naps in the bag.
The hen is in a pen. / The pen has a gap. / The hen gets in the gap. / The hen runs to Pip!
Fig has a net. / She gets a big bug in it. / She lets the bug go. / The bug is up on Pip.
Gus can not nap. / Fig gets up. / Fig hums and hums. / Gus can nap!
The hut is hot. / Fig gets a fan. / The fan hums. / The hut is not hot!
Pip has a jug. / A bug is in the jug! / Pip tips the jug. / The bug is in the mud.`,
  `A duck sat on the ship. / The deck was hot. / The duck ran to the bath. / The duck got wet.
The bell rang. / Fig ran up on deck. / She got a bag in her net. / In the bag was a wet map!
A hen sat on an egg. / Tap, tap! The egg had a cut in it. / A wet chick got out. / The chick ran to its mom.
Gus had a cut on his leg. / Fig got a cloth. / Fig put it on the cut. / Then Gus ran to the shop.
Fig had a sack. / She put six rocks in it. / The sack got a rip. / The rocks fell with a thud!
The chick was lost. / It sat in a thick bush. / Fig met the chick. / Fig led it back to its mom.
Gus got on a path. / The path led to a shack. / In the shack was a bell! / Gus rang it and ran back to Pip.
Fig ran in her socks. / Her sock got a rip. / Pip had a patch. / Fig put it on the sock.
Fig got a fish at the shop. / She put it in a hot pan. / She put it on a dish. / Pip had it with chips.
The pot got hot. / The lid went bang! / Fig ran to the pot. / Fig shut it off.
Fig got a chess set. / She set up the chess men. / Fig and Pip had a match. / Pip had a big win!
Gus is hot. / He runs to the tap. / He fills a cup. / He sips it all up.`,
  `Fig got a big stick. / She dug in the sand with it. / The stick hit a chest. / The chest had a red ring in it.
The ship hit a rock. / The rock left a crack in it. / Fig got on a raft. / The raft got to land.
Gus fell off a step. / He cut his leg. / Fig put a cloth on the cut. / Then Gus ran back to the swing.
A hen sat on an egg. / Tap, tap! The egg had a crack. / A wet chick got out. / The chick ran to its mom.
Sand Grump lost his drum stick. / He spotted it under the bed. / He got it with a long stick. / Then he drummed and drummed.
A frog sat on a log. / The wind hit with a crash. / The frog jumped in the pond. / It swam to a wet plant.
Frost Chomp got a box of blocks. / He stacked them up and up. / Gus ran past and hit them. / The blocks fell with a crash.
Fig set up a tent. / Wind hit the tent. / The tent fell flat. / Fig slept on the ship.
Fig cracked six eggs. / She mixed them in a cup. / She tipped them in a hot pan. / Pip had them on a crisp bun.
A crab was stuck in a net. / Fig cut the net. / The crab dropped on the sand. / It ran to its den.
Frost Chomp was up at bat. / He hit it with a crack! / He ran and ran. / The pals jumped up and clapped for him.
Gus had a gift for Pip. / He put it in a box. / He sent the box. / Pip got it and felt glad.`,
  `Fig dug a hole. / She dropped a seed in it. / A small stem came up. / Now it has a red rose on top.
Snow fell all night. / Frost Chomp woke up and saw it. / He put on his hat and ran out. / He made a man with a stick nose.
Gus got a flat tire. / He took the wheel off. / He put a patch on the hole. / Then he rode his bike home.
Fig lit a lamp. / She crept into the cave. / She spotted a wet page. / She ran home with the page.
Fig baked a cake. / She left it by the window to cool. / A goat stuck its nose in. / All that was left was the plate.
Pip wrote a note. / Fig put it in a bottle. / The waves took it far away. / A girl on the next shore read it.
The bees left the hive. / They flew to the roses. / They came home with sweet drops. / They made the drops into honey.
Lava Lump saw a ship at night. / It was much too close to the rocks. / He lit up as bright as the sun. / The ship turned and came in safely.
The whale swam too close to shore. / It got stuck on the beach. / The whole valley came to help. / At high tide it swam away.
Gus broke the blue vase. / He hid the bits in a box. / Pip asked where the vase was. / Gus told the truth and felt better.
Mud Blob drew a plan of a tree house. / He and Fig cut the planks. / They nailed the planks in place. / That night Mud Blob slept up in the tree.
The mole dug a long tunnel. / It came up in a strange place. / It was under Fig's bed! / Fig jumped up and screamed.`,
  `Captain Fig mixed flour and water. / She left the dough to rise. / She baked it in a hot oven. / The bread was so hard that it broke the shelf.
Dark clouds rolled in. / Rain began to pour. / The river rose over the road. / Fig sailed down the road to rescue the farmers.
Gum Gus found a torn map. / He taped it back together. / It led him to an old oak tree. / Under its roots was a silver box.
The egg cracked open. / A tiny turtle crawled out. / It raced across the sand. / At last it reached the waves.
Lava Lump found a lost kitten in the garden. / He made posters with its picture. / A farmer saw one and ran up the hill. / The kitten jumped into the farmer's arms.
The monsters set off for the harbor. / The cart lost a wheel on the way. / They sang while Mud Blob fixed it. / They got there just before sunset.
Frost Chomp entered the baking contest. / He mixed up the salt and the sugar. / The judge made a terrible face. / Frost Chomp laughed and put labels on his jars.
A spider spun a web across the gate. / Morning dew covered it in drops. / Sand Grump stopped to look at it. / He used the other gate all summer.
Frost Chomp wanted a skateboard. / He washed boats every Saturday. / By summer his money jar was full. / He rode home from the store.
A storm knocked over the old oak. / The squirrels lost their home. / Mud Blob hung a wooden box in a pine. / By winter, the squirrels had moved in.
The robot's battery was low. / It rolled slowly toward the charger. / It stopped one inch too short. / Gum Gus pushed it the last inch.
The river froze in January. / Frost Chomp skated on it for weeks. / In March the ice began to crack. / A sign went up: no more skating.`,
  `Moon Munch sketched a flying machine. / He built it from wood and cloth. / On its first test, it crashed. / He fixed the wings, and it soared.
A letter arrived with no name on it. / Gum Gus held it up to the light. / Hidden writing slowly appeared. / It invited him to his own surprise party.
Captain Fig's crew packed the ship. / A storm snapped the mast at sea. / They drifted until they saw land. / They repaired the ship and sailed home.
The museum alarm rang at midnight. / Guards found an empty case. / A trail of glitter led to the kitchen. / There sat Frost Chomp, wearing the crown.
Moon Munch noticed a strange glow in the sea. / He scooped some water into a jar. / Under the microscope, tiny creatures flashed. / He named them after his grandmother.
Gum Gus asked for a volunteer. / Sand Grump climbed onto the stage. / With a flash and a bang, he disappeared. / He was discovered eating popcorn behind the curtain.
The valley's well ran dry. / Mud Blob searched for water underground. / He dug for eleven days. / On the twelfth, cool water burst upward.
An elephant refused to leave the ship. / The crew tried bananas and music. / Mud Blob scratched behind its ear. / It followed him home like a kitten.
Moon Munch waited three freezing nights. / At dawn, a snow leopard appeared. / His camera battery died instantly. / He drew the leopard from memory instead.
The monster band was ready to begin. / Lava Lump opened an empty case. / He remembered leaving his baton on the ship. / He led the concert with a carrot.
A volcano erupted beneath the ocean. / Lava cooled and piled up for years. / One day the pile rose above the waves. / Birds arrived, and the new island had life.
Frost Chomp practiced his speech for weeks. / On stage, his mind went blank. / Mud Blob held up a funny drawing. / Frost Chomp laughed, and the words came back.`,
  `Though the sky was clear, Captain Fig distrusted it. / She ordered the sails taken down early. / An hour later, the wind tore through the harbor. / Hers was the only ship left undamaged.
Gum Gus noticed that a loaf vanished every night. / He dusted the floor with flour before going to bed. / By morning, tiny tracks crossed the kitchen. / They ended at a family of drowsy, well-fed mice.
Sand Grump bought a gloomy painting of a harbor. / While cleaning it, he noticed a second signature. / He carefully removed the top layer of paint. / Underneath was his own grandmother, laughing.
Moon Munch's grandmother handed him a rusty key. / It fitted none of the doors in the house. / Years later, he moved the heavy clock. / Behind it was a small cupboard with a keyhole.
The valley planned to cut down its ancient oak. / Mud Blob measured it and wrote to everybody. / They came to see the tree for themselves. / The new road now curves politely around it.
The monsters had not won a single match. / Sand Grump had them practice only passing. / At first, they lost by even more. / By spring, nobody could take the ball from them.
Captain Fig's crew followed the river upstream. / Their food ran out on the ninth day. / They turned back, marking the trees as they went. / The next explorers followed those marks.
Lava Lump refused to go near water. / Each day, Mud Blob sat beside the lake with him. / One day he dipped in a single toe. / By autumn, it was the warmest lake in the valley.`,
  `Frost Chomp studied one chess opening for a year. / His opponents soon learned to expect it. / He began the final with something else entirely. / Pip was rattled and never recovered.
Sand Grump believed the letter was a forgery. / He tested the ink, expecting to prove it. / The ink was four hundred years old. / He rewrote the chapter he had just published.
A mill poured its waste into the stream. / Downstream, the fish began to disappear. / Captain Fig collected samples for a year. / Her evidence persuaded the mill to stop.
Gum Gus's new glue barely stuck to anything. / For years, no one found a use for it. / Moon Munch grew tired of losing his bookmarks. / Weak glue, he realized, was precisely what he needed.
The wolves were removed from the valley. / Without them, the deer multiplied. / The deer ate the young trees to the ground. / With no roots to hold the soil, the riverbanks collapsed.
A rival captain sent Fig an insulting gift. / She thanked him with elaborate courtesy. / The next day she returned it, beautifully wrapped. / Both crews laughed, and the talks finally began.
Astronomers saw a planet drift off its expected path. / Something unseen, they reasoned, must be pulling it. / They calculated where that something should be. / A telescope aimed at the spot revealed Neptune.
A machine was going to replace Lava Lump at the lighthouse. / He patiently trained the engineer who built it. / On the first foggy night, the machine failed. / Lava Lump, still packing, climbed the stairs once more.`,
].map(b => b.split('\n').map(s => s.split(' / ')));
// Extra reading for levels 1 to 8: words without pictures, made-up words, riddles, sentences and short stories.
// Each line follows that level's spelling patterns, plus a few very common words.
const MORE = [
  {
    more: 'mat rat sat fat map nap tap lap bag tag rag wag man fan ran pan bad sad mad dad jam ham red wet pet get men ten peg beg fed bit sit fit hit big dig wig fin win pin lid kid hid six mix hot pot dot got hop mop top log fog jog job rob mom rug mug jug run fun gum mud cut hut cub tub',
    fake: 'vop zib mep jat nup wid teg kib fup zan bim zot yub',
    riddles: `It is a pet. It can dig and beg. | dog hen cup
      You nap in it. | bed cup hat
      It is hot. It is up, up, up! | sun mud rug
      You can sip from it. | cup hat bat
      It has a web. | bug pig fox
      You can sit in it and go. | bus rug pen
      You put it on top of you. | hat leg jam
      It is fat. It can sit in mud. | pig cat net
      You can jot with it. | pen net egg
      It is red and a bit like a dog. | fox hen ant
      A hen sits on it. | egg fan gum
      You can hop on it. A dog has four. | leg cup jam`,
    fill: `I can ___ up the hill. | run rug rub
      Pip has a hot ___. | cup cut cub
      Ten men dug a big ___. | pit pin pig
      My pet can sit and ___. | beg bag bug
      Get the ___ and mop it up. | mop map mob
      Fig had fun in the ___. | tub tab tag
      The bat is in the ___. | hut hug hum
      Is it a yes or a ___? | no nap net
      Fig has jam in the ___. | jug jog jab
      The dog can ___ and beg. | wag wig web`,
    silly:
      '+A bed can be big.|-A cup can run up a hill.|+You can sit on a rug.|-A pig can fix a van.|+Jam can be red.|-Ten is less than six.|+A kid can hop.|-The sun is in my bag.|+A dog can be a pet.|-A map can get mad.|+An ant is not big.|-A cat has six legs.',
    stories: `Fig had a map. It was wet. The map fell in the mud. Fig was sad. # What fell in the mud? = the map|the bed|the cup # Was Fig sad? = yes, she was sad|no, she had fun
      Fig ran to a hen. The hen hid in a box. "I am not a bad fox," said Fig. # Who hid? = the hen|the pig|the dog # Is Fig a bad fox? = no, she is not|yes, she is
      Fig and Gus got in the van. The van sat in the mud. A big pig dug it out. # What sat in the mud? = the van|the cat|the bus # Who dug it out? = a pig|a hen|Fig
      Gus is a pal of Pip. Gus can nap on a rug. Gus can not fit in the bed. # Who is Gus? = a pal of Pip|a red hen|a bug # Where can Gus nap? = on a rug|in the bed|on a bus
      Fig has ten nuts. Fig fed six nuts to a pig. The pig dug up a map! # What did the pig get? = six nuts|a hat|ten eggs # What did the pig dig up? = a map|a bed|a van
      The sun is up. But the rug got wet! And the bed got wet! "Who did it?" said Pip. # Is the sun up? = yes, it is up|no, it is not # What got wet? = the rug and the bed|the cat and the dog|the hat`,
  },
  {
    more: 'shop shed shut wish rush cash dash mash hush shin shock chop chat chin chip chill rich much such lunch thin thick thing think moth cloth with path math neck back pack sack rack deck peck kick lick pick stick rock dock lock luck tuck wing sing long hang bang rung fell tell well hill will miss mess fuss toss buzz fizz',
    fake: 'shup chob thig dack thop wesh chuv sheg muth rosh jeck lish bick wuth',
    riddles: `It has fins and it is wet. | fish chick sock
      You tug it on your leg. | sock ship bell
      It can quack. | duck moth fish
      You can get on it and go fishing. | ship shed dish
      A king had ten of them on. He had to tug to get them off! | ring bath lock
      You get in it to wash. | bath chip bell
      It shuts a box so no one can get in. | lock sock luck
      It is a baby hen. | chick ship rash
      An egg has it. A nut has it. | shell sack neck
      It rings. Ding dong! | bell rock wing
      Pack it in a bag. Then, yum, yum! | lunch cloth shed
      A duck has it to get up, up, up. | wing chin path`,
    fill: `The moth has a thin ___. | wing wish wick
      Pack a bag for Fig and her ___. | lunch lock much
      Fig will ___ the logs. | chop shop chin
      The hen had six ___. | chicks chill thick
      Fig fell and hit her ___. | chin chill much
      This path is too ___ to run on. | long lung lick
      ___ hat is red? | Which With Whip
      The cat will ___ its leg. | lick luck sock
      Put the shells in a ___. | sack sick such
      Hush! The kid is in ___. | bed bad bid`,
    silly:
      '+You can kick a ball.|-A fish has long legs.|+A shop can sell socks.|-You chop a ship with a sock.|+A moth has wings.|-A ship can sing and chat.|+You can pick up a shell.|-A duck can shut its shop.|+You can sit on a rock.|-A king lives in a sock.|+You can wish for luck.|-You chop a log with a dish.',
    stories: `A chick fell in the bath. He got wet! Fig the fox got him out. Fig and the chick are pals. # Where did the chick fall? = in the bath|in the shed|off a ship # Who got him out? = Fig|a king|a fish
      Fig has a shop on the ship. She sells shells and socks. A duck got ten shells. He put them in a sack. # What did the duck get? = ten shells|ten socks|a sack of chips # What does Fig have? = a shop|a shed|a bath
      Fig had a ring. Is it in the bath? No. Is it in the bed? No. It is on her neck! # What did Fig wish to get? = her ring|her sock|her lunch # Where was it? = on her neck|in the bath|in bed
      Gus and Fig ran up a hill. They sat on a rock. Then a duck ran off with the map! # Where did they sit? = on a rock|in a shed|on a ship # What did the duck get? = the map|the rock|a sock
      A moth sat on the ship bell. Fig rang the bell. Bang! The moth got up, up, up! # What did the moth sit on? = a bell|a sack|a dish # What did Fig do? = rang the bell|sat on a moth|fed a chick
      Hush! Pip is in bed. Then Pip has a chill. A thing ran off! It was not Fig. But the path is wet. # What is wet? = the path|the shed|the bell # Was it Fig? = no, it was not|yes, it was`,
  },
  {
    more: 'stop step stem spin spot spill skip skin snap snack snug smell smash sled slip slam flat flip flap flop black block blink clap clip club plan plus plum glad glass grab grin grass drop drip dress trip trap trick truck brick bring crash crisp crust jump lamp camp stamp bump sand land wind pond bend send sent went tent best nest rest test just must dust lost cost fast last cast gift left soft milk silk help belt melt felt',
    fake: 'frop drasp clest snupt grond plind trusk spamp stroft grib flist crund brop',
    riddles: `It can jump, and it is wet. | frog drum lamp
      You rest in it when you camp. | tent truck belt
      You bang it with a stick. | drum dress milk
      It is black and white and it smells! | skunk frog crab
      It tells you when to get up. | clock flag brick
      You can drink it from a cup. | milk sand dust
      You sit on it and go fast on a hill. | sled stamp nest
      It is in the sand and can pinch you. | crab plum lamp
      Eggs rest in it. | nest gift truck
      It helps you see when the sun is not up. | lamp drum belt
      It is in a box, and it is just for you! | gift pond brick
      It has ten legs and can snap. | crab skunk frog`,
    fill: `Do not ___ on the wet step! | slip slap clip
      A bug went up the plant ___. | stem step stamp
      Put the plums in the ___. | basket blast brisk
      The wind hit the ___. | tent went sent
      Fig has a big ___. | grin grand glad
      Can you ___ me lift this? | help held hemp
      The ship went ___. | fast fist felt
      We had to ___ at the red flag. | stop stem spot
      Fig lost her ___ in the sand. | belt bent best
      The glass fell and went ___. | crash crisp crust`,
    silly:
      '+Grass can get wet.|-A truck can blink and grin.|+A gift can be in a box.|-A nest is a kind of drum.|+You can skip and clap.|-You get milk from a brick.|+A lamp can help you see.|-A frog must dress for camp.|+Glass can crack.|-You can spill a clock.|+Dust can get on a lamp.|-You can swim in a lamp.',
    stories: `Fig went to camp. She was in bed. She felt a bump on the tent. Was it a skunk? No! It was just a frog. # What bumped the tent? = a frog|a skunk|a truck # Where was Fig? = at camp|at the pond|in a truck
      Sand Grump had a black drum. He hit it so fast that the stick snapped. His pal Gus lent him a plank. Bang! It was the best band. # What snapped? = the stick|the drum|the plank # Who lent him a plank? = Gus|Fig|a crab
      Fig had a map. The wind hit it, and it fell in the sand. A crab sat on it. "Can I have it back?" said Fig. The crab got up. "Yes. I am glad you asked!" # What sat on the map? = a crab|a frog|a skunk # How did Fig get it back? = She asked the crab.|She hit the crab.|She ran off with it.
      The ship was stuck in soft sand. Gus got planks. Fig put them flat. The ship slid on the planks. It was not stuck! # What was stuck? = the ship|the sled|Gus # What helped? = planks|a lamp|a belt
      Mud Blob planted a plum pit. He let it drink. He slept. He sat. He slept. Then up went a small stem! # What did Mud Blob plant? = a plum pit|a brick|an egg # What went up? = a stem|a frog|a red flag
      Drip! Fig felt a drop on her hand. But the sun was up! Then a soft black thing slid off in the wind. # What did Fig feel? = a drop|a bug|a belt # Where did the thing go? = off in the wind|in the tent|on the raft`,
  },
  {
    more: 'make take lake wake shake name same game tame came gate late plate skate face race place space page stage cave wave brave grape shape tape like hike spike time dime lime line mine fine shine ride side hide slide wide ice mice rice slice kite bite white size prize fire wire hope rope slope home dome bone cone stone hole mole pole smoke joke broke woke note vote cube tube cute mute flute tune June rule',
    fake: 'vake drobe frune glabe shoke plice slole bripe trafe jope drine smabe kude',
    riddles: `It has a bell and you ride it. | bike bone plate
      It slides and has no legs. | snake mole whale
      You bake it, then you slice it. | cake cave cube
      A dog likes to hide it in a hole. | bone nose kite
      It can rise in the wind on a string. | kite plane smile
      It smells nice but it can poke you. | rose vase cone
      It is huge and swims in the waves. | whale mole snake
      You use it to smell. | nose rope face
      It is hot and can make smoke. | fire ice slide
      It is cold and it can melt. | ice stone wire
      You put your lunch on it. | plate slope tune
      You roll them in a game. | dice mice grapes`,
    fill: `The mice ate the ___. | rice race rise
      I ___ my name on the page. | wrote white rope
      Frost Chomp can ___ on the ice. | skate state scale
      The cat sat on a ___. | pole pale poke
      It is ___ to go home. | time tame tide
      The sun will ___ on the lake. | shine shin shone
      Fig ___ up at five. | woke wake wide
      The ___ is full of bats. | cave cane came
      Fig can hang on to the ___. | rope ripe rob
      The joke made me ___. | smile smell small`,
    silly:
      '+Ice is cold.|-Mice ride bikes to space.|+You can skate on ice.|-A stone can tell a joke.|+A cake can have five candles.|-A snake can ride a bike.|+Grapes hang on a vine.|-You brush a rose with a plate.|+A slide can be fun.|-A whale can hide in a tube.|+Smoke can come from a fire.|-You take a bite of rice with your nose.',
    stories: `Fig made a cake. She left it by the gate. When she came back, it was gone! Five mice sat on the grass. They had cake on their faces. # What did Fig make? = a cake|a kite|a game # Who ate it? = the mice|a snake|Fig
      Gus rode his bike to the lake. The path was wide, then it was not. Splash! Gus and his bike were wet. He smiled and rode home. # Where did Gus ride? = to the lake|to a cave|to a game # Was Gus mad? = no, he smiled|yes, he yelled|yes, he broke his bike
      Moon Munch went in a cave. He came close to two white shapes. Will they bite? No! They were just stones. And a page was stuck to one! # What were the white shapes? = stones|mice|snakes # What did he find? = a page|a kite|a rope
      Fig had a kite. The wind broke the line. The kite rose up and up. At five, it came to rest in a pine by her home. # What broke? = the line|the gate|the bike # Where did the kite land? = in a pine|in the lake|on a plane
      Pete the snake was sad. He could not ride a bike or skate. Then the mice fell in a hole. Pete made himself into a rope! The mice climbed up his side. # Why was Pete sad? = he could not ride or skate|he fell in a big black hole|he lost a bone # How did he help? = he was like a rope|he made a fire|he rode home`,
  },
  {
    more: 'day play stay gray tray paint chain sail mail see feet green sleep street eat read dream clean beach goal coat toast road grow snow yellow night light bright high cook look book wood soon food room zoo cloud loud shout found brown town clown boy toy coin point new chew blue true',
    fake: 'troat sneep draim ploon greel foap clight snoy braup meach',
    riddles: `It buzzes and makes honey. | bee sheep goat
      It is slow and has its house on its back. | snail train queen
      You use it to clean your hands. | soap toast road
      It shines in the sky at night. | moon coat beach
      It runs on tracks. | train tree cloud
      It says moo and gives us milk. | cow bee toad
      You open the door with it. | key pie leaf
      It falls from clouds and makes you wet. | rain soap green
      It gives milk and has a beard. | goat bee snail
      You see it in your head when you sleep. | dream cream team
      It floats and has a sail. | boat leaf seed
      It hoots at night. | owl toad sheep
      It is white and cold, and you can roll it in a ball. | snow tea beak
      A bird has it in place of lips. | beak tail road
      It is on the end of a dog, and it can wag. | tail beak queen
      You wear it when it is cold. | coat tree boat`,
    fill: `Lava Lump had a bad ___ last night. | dream drain dread
      The ___ made Gum Gus laugh. | clown cloud crown
      Please ___ your teeth. | clean clear cream
      The ___ was too loud. | sound south round
      Fig saw a seal at the ___. | beach bleach bunch`,
    silly:
      '+Snow is cold.|-A cow can float on a cloud.|+You can read a book.|-Toast likes to play loud games.|+Sheep give us wool.|-A road is a kind of soup.|+You sleep at night.|-A train can eat green peas.',
    stories: `Joan the goat did not like rain. One day she found a yellow coat on the road. It fit! Now Joan sings in the rain. # What did Joan find? = a coat|a boat|some soap # What does she do now? = sings in the rain|sleeps all day|eats the coat
      Moon Munch could not sleep. A loud noise came from the tree. "Who?" it said. "I am Moon Munch!" he shouted. "Who?" it said again. It was an owl. # Why could Moon Munch not sleep? = a loud noise|a bright light|bad food # What was it? = an owl|a mouse|a clown
      Fig and Gus took a boat to the beach. They forgot the food at home. A crab shared his peach pie. Gus gave him a toy train. # How did they get there? = by boat|by train|on foot # What did the crab share? = peach pie|a toy|toast
      A goat found a green coat by the road. He ate one sleeve. Now the coat has one sleeve left, and the goat feels sick. # What did the goat eat? = a sleeve|a leaf|a boat # How does the goat feel? = sick|proud|sleepy
      Fig heard a loud sound at night. She took a light and went below the deck. It was a mouse in the cheese! The mouse ran off with a piece as big as its head. # What made the sound? = a mouse|a train|the rain # What did the mouse take? = cheese|the light|a coat
      The rain did not stop for a week. The road was like a stream. So Fig sailed her ship down the road and took us to school! # Why was the road like a stream? = It rained a lot.|A pipe broke.|It was the sea. # How did we get to school? = by ship|by train|on foot`,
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
      It has six strings and makes music. | guitar hammer dragon
      It lives in the sea and has sharp teeth. | shark horse robin
      It says neigh and you can ride it. | horse corn river
      It grows in rows and you can pop it. | corn fork star
      You eat with it, and it has sharp points. | fork barn button
      It shines in the sky at night. | star fork shark
      It is a baby cat. | kitten mitten puppet
      You wear it to keep your hand warm. | mitten kitten button
      It helps to close your shirt. | button basket lemon`,
    fill: `The nurse was kind to the ___ girl. | hurt hunt hut
      We ate our ___ on the grass. | picnic picture pocket
      In ___ it can snow. | winter dinner sister
      The puppy hid under the ___. | chair cheer char
      The storm made the park very ___. | dark dart barn`,
    silly:
      '+A puppy is a baby dog.|-A shark lives in a birdcage.|+Winter can be cold.|-A chair eats dinner with a fork.|+Dirt can get on your shirt.|-A turtle can run faster than a car.|+You may see a dentist about your teeth.|-Kittens are born in rockets.',
    stories: `Captain Fig heard a sound in the dark barn. It was not a bird. It was not a horse. She turned on the light. Three kittens were asleep in her best hat! # What did Fig find? = three kittens|a horse|a bird # Where were they? = in her hat|under the car|in a basket
      Frost Chomp wanted to be a dentist. He practiced on a shark. "Open wide!" he said. The shark had ninety teeth. It took Frost Chomp until dinner to finish. # What did Frost Chomp want to be? = a dentist|a shark|a nurse # Why did it take so long? = The shark had many teeth.|He fell asleep in a chair.|It was dinner time.
      A spider made a purple web for the art show. Sand Grump was the judge. He walked right into it. "This work really sticks with me," he said. She won first prize. # What did the spider make? = a purple web|a shirt|a pie # What did she win? = first prize|a rocket|a new home
      Captain Fig lost her silver whistle. She looked under the sails and behind the barrels. Then the turkey opened its mouth. Tweet! # What was lost? = a whistle|a barrel|a turkey # Where was the whistle? = in the turkey|under the sails|behind the barrels
      Lava Lump is big and hot, and he is scared of thunder. When a storm starts, he hides under a blanket. Moon Munch sings to him until the storm is over. # What scares Lava Lump? = thunder|singing|the dark # What does Moon Munch do? = He sings.|He hides.|He sleeps.
      Mud Blob planted a garden of peppers. Each morning one was missing. On Sunday he got up early and saw a rabbit with a basket. It had left him a carrot for each pepper. # What was missing? = peppers|carrots|baskets # What did the rabbit leave? = carrots|peppers|a letter`,
  },
  {
    more: 'unhappy unlock untie unpack unfair unkind replay rewrite refill reuse rebuild helpful careful playful thankful hopeful harmless useless fearless careless endless sadness kindness darkness quickly slowly loudly sadly kindly neatly helper painter player builder jumping running sleeping played jumped wanted faster tallest dislike disagree',
    fake: 'unspoon rehappy chairly fishful milkness',
    riddles: `You put it on your back and fill it with books. | backpack bathtub pancake
      It falls in winter, and no two are the same. | snowflake popcorn notebook
      It is red with black spots. | ladybug rainbow keyboard
      You may see it in the sky after rain. | rainbow suitcase cupcake
      It has a handle, and you pack it for a trip. | suitcase mailbox snowman
      It pops when it gets hot. | popcorn bathtub football
      It has a carrot nose and melts in spring. | snowman keyboard ladybug
      It needs wind to go. | sailboat pancake handshake
      You kick it and try to score. | football doorbell airplane
      It flies people over the sea. | airplane snowball raincoat
      You press it when you visit a friend. | doorbell bathtub starfish
      You wear it when the clouds are gray and wet. | raincoat sandbox popcorn
      It has five arms and lives in the sea. | starfish ladybug sunflower
      It is tall and yellow and turns to the sun. | sunflower backpack airplane
      You use it on your teeth. | toothbrush football starfish
      Children dig and build in it. | sandbox doorbell toothbrush`,
    fill: `If you are not happy, you are ___. | unhappy happily happen
      Please ___ the door with this key. | unlock unpack untie
      I spelled it wrong, so I will ___ it. | rewrite refill replay
      My cup is empty. Can you ___ it? | refill rewrite rebuild
      That was fun! Let's ___ the game. | replay refill rebuild
      Thank you! You are so ___. | helpful helpless helper
      She was ___ and spilled the paint. | careless careful carefully
      Walk ___ on the ice. | carefully careful careless
      The snail moves ___. | slowly slow slowness
      A person who sings is a ___. | singer singing sings
      He was the ___ kid in the class. | tallest taller tallness
      The dog is ___ down the hill. | running runner ran
      It is ___ to push in line. | unfair fairly fairness
      Thank you for your ___. | kindness unkind kindly
      Do not fear that spider. It is ___. | harmless harmful harming`,
    silly:
      '+A snowman can melt.|-A pancake can play football.|+You can unlock a door.|-A useless tool is very helpful.|+A teacher works in a school.|-A fearless cat is afraid of everything.|+You can refill an empty cup.|-You can untie a rainbow.|+A player can be careful.|-A snail is the fastest animal.|+A careless cook can burn dinner.|-The darkness is bright and sunny.|+Popcorn is made from corn.|-You brush your teeth with a keyboard.',
    stories: `Gum Gus is a forgetful baker. He made a cake with no sugar. He remade it with no eggs. At last he reread the recipe slowly, and the cake was wonderful. # What did he forget first? = sugar|eggs|the pan # What helped him? = reading it again|a new oven|a helper
      Moon Munch dropped his star notebook in the bathtub. He hung each page up to dry, like tiny shirts. The next day it was bumpy, but he could reread it all. # What happened to the notebook? = It got wet.|It got lost.|It was too small. # Could he still read it? = Yes, he could.|No, it was useless.
      Sand Grump was unlucky. The goats untied his tent, the wind unpacked his suitcase, and a duck sat in his mailbox. Then a rainbow came out. He said it was nothing special, but he smiled until it was gone. # What did the goats do? = untied his tent|unlocked the gate|ate his lunch # How did he really feel at the end? = cheerful|hopeless|sleepy
      A fearless ladybug wanted to cross the playground. Frost Chomp kicked a football that nearly squashed her. She hopped on the next one and rode it all the way! # How did she cross? = on a football|in a backpack|on a sailboat # Which word fits her? = brave|careless|unkind
      Frost Chomp made a snowman with a carrot nose. By sunset it was only a puddle. A rabbit hopped off happily with the carrot. The next day, Frost Chomp built a taller one and gave it two noses. # What happened to the first snowman? = It melted.|It ran away.|It was unlocked. # Why might he use two noses? = One is for the rabbit.|He had lost count.|Snowmen are cold.
      Captain Fig mislaid her telescope. She looked under the bedspread, inside the teapot, and behind the bookcase. Then Gum Gus pointed at her armpit. # Where was the telescope? = under her arm|in the teapot|under the bed # What does mislaid mean? = lost for a while|broken in half|cleaned well`,
  },
  {
    more: 'animal hospital together tomorrow remember beautiful different important interesting favorite chocolate adventure dangerous vegetable furniture celebrate electric invisible discover imagine',
    riddles: `It has eight arms and lives in the sea. | octopus elephant kangaroo
      You open it when it rains. | umbrella telescope calendar
      It hops and carries a baby in its pouch. | kangaroo crocodile flamingo
      It makes tiny things look bigger. | microscope saxophone helicopter
      It has a siren and drives sick people to the hospital. | ambulance motorcycle volcano
      It shows the days and months. | calendar avocado basketball
      It is pink and often stands on one leg. | flamingo butterfly dinosaur
      It can erupt with hot lava. | volcano watermelon umbrella
      It has a trunk but never packs it. | elephant helicopter broccoli
      It flies with spinning blades on top. | helicopter elephant envelope
      It was a caterpillar once. | butterfly crocodile hamburger
      It lived long before there were people. | dinosaur astronaut butterfly
      You put a letter in it and seal it. | envelope broccoli thermometer
      It tells you if you have a fever. | thermometer envelope spaghetti
      This person works far above the Earth. | astronaut dinosaur alligator
      It is long and thin, and slides off your fork. | spaghetti thermometer kangaroo`,
    fill: `We will ___ your birthday tomorrow. | celebrate calculate decorate
      No one could see the ___ hero. | invisible invincible interesting
      I can't ___ where I left my umbrella. | remember remind remove
      The map led them to a ___ island. | different difference diffident
      A carrot is a ___. | vegetable comfortable valuable`,
    silly:
      '+Tomorrow comes after today.|-A vegetable can celebrate its birthday.|+A hospital is where doctors work.|-Elephants are usually invisible.|+Some snakes are dangerous.|-A calendar is a delicious kind of furniture.|+You can use a telescope to look at the moon.|-A kangaroo delivers electricity.',
    stories: `Moon Munch wanted to visit the moon, so he built a helicopter out of old furniture. On Saturday it rose above the garden. It wobbled, and then it landed in the vegetables. "Tomorrow I will add another chair," he said. # What did Moon Munch use? = old furniture|vegetables|a real helicopter # What will he do tomorrow? = try again|give up|sell the garden
      Captain Fig heard music at midnight. She tiptoed past the sleeping monsters to find it. An octopus sat on the deck. It was playing four saxophones at once! Fig sat down and enjoyed the concert. # What was making the music? = an octopus|a monster|the wind # What did Fig do? = listened|ran away|called the hospital
      Fig and Lava Lump discovered a volcano that smelled of chocolate. They were so excited! Then they saw enormous footprints around it. Something else liked chocolate too. They tiptoed back to the ship. # Why did they leave? = something big was near|the chocolate was gone|the ship was sinking # What did the volcano smell of? = chocolate|smoke|strawberries
      Frost Chomp loved hide and seek. He hid behind a tiny sunflower. All his friends saw him, but they pretended to look for twenty minutes. Frost Chomp was delighted. # Why was he easy to find? = The flower was tiny.|He was singing.|It was sunny. # What did his friends pretend? = that they could not see him|that they were asleep|that they were lost
      Gum Gus built a robot to make breakfast. The first morning, it buttered the newspaper and toasted a slipper. Gus ate cereal and wrote new instructions. # What did the robot toast? = a slipper|a newspaper|some cereal # Why did Gus write new instructions? = The robot made mistakes.|The robot was tired.|The cereal was cold.
      The museum was completely silent. Then a dinosaur skeleton sneezed! Captain Fig dropped her sandwich. "It is dusty in here," whispered a voice inside the bones. It sounded a lot like Gum Gus. # What did Fig drop? = her sandwich|a bone|her umbrella # Who was probably in the skeleton? = Gum Gus|a real dinosaur|the museum guard`,
  },
];

// Levels 9 to 13: sentences where the meaning decides, and stories where you work out what is not said.
const HARD = {
  9: {
    stories: `The sign beside the frozen pond warned everybody that the ice was thin. Moon Munch read it carefully, twice. Frost Chomp only read it once, from the middle of the pond, soaking wet. # What happened to Frost Chomp? = He fell through the ice.|He was washing the sign.|He was painting. # Who was more careful? = Moon Munch|Frost Chomp|neither one
      Sand Grump was certain the strange noise came from the hut next door, although nobody had lived there for a year. Suddenly, a light went on upstairs. A cat stared out of the window with the light string between its teeth. # What turned on the light? = a cat|Sand Grump|a ghost # Why was Sand Grump surprised? = The hut was empty.|He was asleep.|It was daytime.
      Captain Fig promised us that the recipe was easy. Two hours later there was flour on the ceiling, smoke in the hallway, and nothing on the table except toast. Fig explained that toast had been the plan all along. # What really happened? = The cooking went wrong.|Fig made a cake.|We went out to eat. # Was toast really the plan? = No, she was covering up.|Yes, from the start.|Yes, it was in the recipe.
      Sand Grump told Mud Blob that he was too slow for the football team. Mud Blob never argued. Instead, he practiced every morning before breakfast, even in the winter. By spring, Sand Grump was asking him to teach the other players. # What changed Sand Grump's mind? = how well Mud Blob played|how tall Mud Blob grew|a letter from Pip # How did Mud Blob answer him? = by working hard|by shouting|by leaving the team
      There was only one cookie left, and both Gum Gus and Frost Chomp wanted it. Gus broke it in half, compared the two pieces carefully, and handed over the bigger one. "Now you owe me," he said. # Why did Gus share? = He wanted a favor later.|He was already full.|He did not like cookies. # Which piece did he keep? = the smaller one|the bigger one|both of them
      Lava Lump thought he was ill, though nobody could see anything wrong with him. Pip poured some tea and waited quietly. "Everybody went to the beach," Lava Lump said at last, "and nobody thought to ask me." # What was really wrong? = He felt left out.|He had a bad cough.|He disliked the tea. # How did Pip find out? = by giving him time to talk|by calling a doctor|by going to the beach`,
  },
  10: {
    fill: `The ___ castle was a thousand years old. | ancient fragile swift
      Be careful! The glass is ___. | fragile sturdy stubborn
      After the long race, I was ___. | exhausted vacant ordinary
      He would not change his mind. He was ___. | stubborn swift gloomy
      The magician made the coin ___. | vanish harvest predict
      The clouds are dark, so I ___ rain. | predict abandon nibble
      The house was ___. No one lived there. | vacant furious generous
      She gave away half her lunch. She is ___. | generous furious fragile
      The crew had to ___ the sinking ship. | abandon nibble harvest
      The firefighter ran in to ___ the cat. | rescue scatter predict
      A big metal bridge is ___. | sturdy drowsy clumsy
      A mouse likes to ___ on cheese. | nibble soar tremble
      Eagles ___ high above the hills. | soar nibble harvest
      She opened the box to ___ the prize. | reveal tremble require
      Plants ___ water to live. | require reveal abandon`,
    stories: `The sign on the ancient bridge allowed only one person at a time, but Gum Gus and Frost Chomp decided to cross together. Halfway over, the ropes began to tremble beneath them. They finished the journey very slowly, holding their breath. # What did they ignore? = the sign|the river|the time # Why did they slow down? = They were nervous.|They were bored.|They were hungry.
      Every night, food mysteriously vanished from the kitchen, and Frost Chomp always blamed the parrot. Moon Munch wanted evidence, so he scattered flour across the floor before bed. In the morning, the footprints were exactly the size of Frost Chomp's slippers. # Why did Moon Munch use flour? = to show footprints|to bake bread|to feed the parrot # Who took the food? = Frost Chomp|the parrot|Moon Munch
      Pip's clock was shabby, noisy, and always wrong. When a trader offered a great deal of money for it, Pip smiled and said no. It told something better than the time, Pip explained. # What did Pip do with the clock? = kept it|sold it|broke it # What does it probably give Pip? = happy memories|the right time|money
      The stubborn donkey refused to move. Sand Grump pulled from the front and pushed from behind, but nothing worked. Exhausted, he finally gave up and sat down beside the road with an apple. The donkey immediately walked over. # What made the donkey move? = the apple|the pushing|the pulling # What should Sand Grump try next time? = an apple first|pushing harder|a longer rope
      Captain Fig warned us that the echo in the cave was mischievous, but nobody believed her. I shouted hello into the darkness. After a long pause, a voice politely replied, "We are closed." # Why was this odd? = An echo repeats what you say.|The cave was too small.|Fig was asleep. # Who might have answered? = someone in the cave|the echo itself|a bat
      Gum Gus had promised Pip a report about seashells by Monday. On Friday he organized his desk, and on Saturday he sharpened every pencil in the valley. Late on Sunday night, he finally looked at a seashell. # What was Gus doing all weekend? = putting off the work|writing the report|collecting shells # How did he probably feel on Sunday night? = rushed|relaxed|proud`,
  },
  11: {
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
    stories: `The sign on Gum Gus's joke shop promised that he would return in five minutes. However, a spider had built an enormous web across the entrance, and three weeks of newspapers were piled on the step. # What can you work out? = Gus has been gone for weeks.|Gus is having a very long lunch.|The shop just opened. # What shows it best? = the pile of newspapers|the door|the five minutes
      Moon Munch praised Captain Fig's soup warmly, then quietly emptied the rest into a flowerpot when nobody was looking. By the next morning, the unfortunate plant had lost all of its leaves. # What did Moon Munch really think? = The soup was awful.|The soup was much too good to share.|The soup was cold. # What is the joke? = Even the plant could not stand it.|The plant could cook a much better soup.|Moon Munch disliked plants.
      Everyone in the valley agreed that the new bridge would stand for a century. Only Mud Blob, who had designed it, was reluctant to celebrate. The river, he noted, had not been asked for its opinion. # What did Mud Blob mean? = The river could prove them wrong.|The river could talk to him.|The bridge was finished. # How did he feel? = doubtful|elated|bored
      Frost Chomp was a novice, and he had already lost nine chess games in a row to Pip, but he kept returning. In the tenth game, he confidently offered a draw. Pip studied the board for an hour before accepting. # What does the ending suggest? = Frost Chomp had improved.|Pip was asleep at the board.|Frost Chomp gave up. # Which word fits Frost Chomp? = tenacious|verbose|opulent
      Sand Grump announced that the enormous new statue of Sand Grump had been welcomed by everyone in the valley. Outside the window, a crowd was chanting so loudly that he was forced to repeat himself twice. # What was the crowd probably doing? = protesting|celebrating|listening quietly # What can we say about his claim? = It was not true.|It was carefully proved.|It was too modest.
      Lava Lump found a trader's missing purse and returned it with every coin still inside. Before he even said thank you, the trader counted the money twice, slowly and deliberately, while Lava Lump stood there waiting. # What did the counting suggest? = He did not trust Lava Lump.|He was teaching Lava Lump.|He had given him a reward. # How might Lava Lump have felt? = insulted|triumphant|curious`,
  },
  12: {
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
    stories: `Dear Neighbor, how generous of your goat to eat my entire rose garden. Now I will never need to water it again. Please give him my sincere thanks, and perhaps consider building a fence. Yours, Sand Grump. # What is the tone? = sarcastic|grateful|frightened # What does Sand Grump want? = a fence|more roses|a goat
      A study discovered that towns with more storks also had more babies. However, larger towns have more chimneys for storks to build their nests on, and they naturally have more families as well. # What explains the link? = the size of the town|storks bring babies|babies attract storks # What is the lesson? = A link is not always a cause.|Storks are dangerous.|Small towns are best.
      Captain Fig deliberately kept the ship's clock ten minutes fast so that she would never be late. Unfortunately, she always remembered that it was fast, and so she always was. # Was Fig on time? = No, she was late.|Yes, always.|She had no clock. # Why did the trick fail? = She allowed for the extra minutes.|The clock was broken.|She was asleep at sea.
      According to the agreement, either side could cancel the weekly bun delivery by giving thirty days of notice in writing. On May 1, Gum Gus shouted across the harbor that he wanted no more buns. On May 2, he stopped paying Captain Fig. # What did Gus do wrong? = He did not write or wait.|He paid too much.|He wrote too early. # If he had written on May 1, when could he stop? = at the end of May|on May 2|in July
      The colorful label on Sand Grump's juice announces that it is made with real fruit. In much smaller print, it admits that fruit makes up only two percent of the bottle. The other ninety-eight percent is not discussed. # What is the label trying to do? = make the juice sound healthier|warn people about the fruit|list everything in the bottle # Is the label false? = No, but it is misleading.|Yes, there is no fruit.|No, it tells the whole story.
      Every June, Frost Chomp sells more ice cream, and more of his customers have painful sunburns. Nobody seriously believes that his ice cream is responsible for burning anybody's skin. # What explains both? = sunny weather|cheap ice cream|a lack of sunscreen in shops # What would you expect in a cold, cloudy June? = fewer of both|more sunburns|more ice cream`,
  },
  13: {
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
    stories: `Every guard at the maritime museum is a retired pirate, and no retired pirate is afraid of heights. Gum Gus is employed by the museum, and he is absolutely terrified of heights. # What must be true? = Gus is not a guard.|Gus is a guard.|Gus was once a pirate. # What could still be true? = Gus sells tickets there.|Gus is a retired pirate.|Gus guards the door.
      Sand Grump, the valley's only literary critic, described Gum Gus's joke book as absolutely impossible to put down. He had, he later explained, accidentally spilled an entire bottle of glue across the cover. # What did readers think he meant at first? = The book was gripping.|The book was too heavy.|The book was short. # What did he really mean? = He was stuck to it.|He loved the jokes.|He never opened it.
      For generations, the valley blamed its terrible flood on a careless giant. A recently discovered letter insists that the giant was away at sea during that entire month. The letter was written by the giant's brother. # Why might we doubt the letter? = The writer may be protecting him.|It was much too short to be believed.|Giants cannot sail. # What does the letter claim? = The giant was away.|The giant was careless.|The brother did it.
      The first prize at the valley fair was awarded to a photograph that nobody had officially entered. It showed Sand Grump and all the other judges sleeping peacefully at their table, directly beneath a banner reminding visitors to observe closely. # What is ironic? = The judges were not watching.|The photo was too blurry to see.|The banner was missing. # Who could not have taken it? = one of the judges|a guest|a waiter
      After a long and complicated debate, the valley voted to ban every public sign. To make certain that everybody understood the new regulation, Sand Grump immediately put up a sign. # What is the contradiction? = The notice broke the new rule.|Nobody had voted on it.|The sign was too small to read. # How could he have avoided it? = by telling people in person|by using a larger sign|by voting a second time
      Either Moon Munch or Lava Lump locked the garden gate yesterday evening. If Moon Munch had been responsible, the goat would certainly still be in the yard. However, the goat is currently in the kitchen, enjoying the wedding cake. # Who locked the gate? = Lava Lump|Moon Munch|the goat # What fact settles it? = The goat is not in the yard.|The cake was in the kitchen.|The gate can be locked.`,
  },
};

// What the hard words mean, for levels 9 to 13. Never use the word itself here: it would give the spelling away.
const MEANINGS = `though=even so; but|through=in one side and out the other|thorough=done with great care, missing nothing|thought=an idea in your mind|tough=strong, or hard to do|quiet=making little noise|quite=fairly, or completely|angel=a heavenly being with wings|angle=the space where two lines meet|conscience=the inner voice that tells you right from wrong|conscious=awake and aware|personal=private, or belonging to one person|personnel=the people who work somewhere|moral=the lesson of a story; good and right|morale=how confident and cheerful a group feels|choir=a group of singers|chair=a seat with a back|casual=relaxed, not formal|causal=being the reason something happens|diary=a daily book of your own notes|dairy=milk, cheese and butter, or a farm that makes them|trial=a test, or a case in court|trail=a path to walk
breath=the air you take in|breathe=to take air in and out|lose=to not win, or to no longer have|loose=not tight|dessert=a sweet course after dinner|desert=dry land with little rain|adopt=to take in as your own|adapt=to change to fit|device=a tool or gadget|devise=to think up a plan|accept=to say yes to|except=not including|effect=a result|affect=to change something|than=used to compare two things|they're=short for 'they are'|its=belonging to it|it's=short for 'it is'|your=belonging to you|you're=short for 'you are'|principal=the head of a school; most important|stationery=paper and envelopes for writing|stationary=not moving|piece=a part of something|reign=the time a king or queen rules|past=the time before now; beyond|passed=went by, or did well in a test|advice=words that help someone decide|advise=to tell someone what you think they should do
rhythm=a steady beat|necessary=needed; must be done|separate=apart; not joined|definitely=for sure|embarrass=to make someone feel awkward or ashamed|mischievous=playful in a naughty way|privilege=a special right that only some people have|occurrence=something that happens|bureaucracy=an office system with many rules and forms|maintenance=work that keeps things in good shape|pronunciation=the way a word is said aloud|millennium=a thousand years|harass=to bother someone again and again|vacuum=a space with no air; a machine that sucks up dirt|queue=a line of people waiting|lieutenant=an officer in the army, navy or police|restaurant=a place where you pay to eat a meal|guarantee=a firm promise|parallel=side by side and never meeting|accommodate=to make room for; to fit in with|acquaintance=someone you know, but not well|conscientious=careful to do a job well|disappear=to go out of sight|exaggerate=to make something sound bigger than it is|fascinate=to hold someone's interest completely|government=the people who run a country|hierarchy=a system that ranks people from top to bottom|immediately=right now|independent=not needing help or control from others|knowledgeable=knowing a lot|leisure=free time|miniature=very small|noticeable=easy to see|perseverance=keeping on when things are hard|questionnaire=a list of things to ask people|recommend=to say something is a good choice|schedule=a plan of times|twelfth=next after eleventh|weird=very strange
fewer=a smaller number of|laid=put down flat|elicit=to draw out an answer or feeling|illicit=against the law|allusion=a hint that points to something else|illusion=something that is not what it seems|imminent=about to happen|complement=to go well with; to complete|reassure=to calm someone's worries|whose=belonging to which person
chrysanthemum=a garden flower with many thin petals|onomatopoeia=a word that sounds like its meaning, such as buzz|idiosyncrasy=an odd habit of one person|paraphernalia=all the bits and pieces needed for something|entrepreneur=someone who starts a business|connoisseur=an expert judge of fine things|surveillance=close watching of someone or somewhere|hemorrhage=heavy bleeding|kaleidoscope=a tube with mirrors that shows changing patterns|reconnaissance=scouting to learn about an area|mediterranean=the sea between Europe and Africa|fluorescent=glowing brightly in the light|acquiesce=to agree without arguing|phlegm=thick slime in your throat|ptarmigan=a bird whose feathers turn white in winter|camaraderie=friendship in a team|rendezvous=a planned meeting|sacrilegious=showing no respect for holy things|silhouette=a dark outline against the light|pneumonia=a serious illness of the lungs|fahrenheit=a temperature scale where water freezes at 32|choreographer=someone who makes up dances|soliloquy=a speech an actor makes alone on stage|rheumatism=pain and stiffness in the joints|archaeology=the study of the past by digging things up|hypocrisy=saying one thing but doing another|labyrinth=a maze|pharaoh=a king of ancient Egypt|psychiatrist=a doctor for the mind|ventriloquist=a performer who makes a puppet seem to talk|mnemonic=a trick that helps you remember|liaison=someone who links two groups|tyrannosaurus=a huge meat-eating dinosaur|ricochet=to bounce off a surface|medieval=from the Middle Ages, the time of knights and castles|bourgeois=middle-class and conventional`;

// Sight words for levels 1 to 5. Most of each word can be sounded out. The part in ( ) has to be learned by heart.
const HEART = [
  {
    words: 'th(e) i(s) hi(s) a(s) ha(s) w(as) t(o) d(o) (of) h(e) sh(e) w(e) m(e) g(o) n(o) s(ai)d y(ou)',
    fill: `"I am mad," ___ Dad. | said sad sand
      Is this ___ hat? | his him hit
      Sam ___ a pet dog. | has ham hug
      Can ___ run? | you yes yet`,
  },
  {
    words: 'th(ey) wh(a)t (who) w(ere) m(y) (are) wh(ere) th(ere) y(our) w(a)nt s(o)me c(o)me p(u)t',
    fill: `___ has my hat? | Who Why How
      I ___ a snack. | want went wing
      Can you ___ with me? | come comb cap
      Is this ___ sock? | your you yet`,
  },
  {
    words: 'hav(e) giv(e) liv(e) d(oe)s g(o)ne (o)ne t(wo) fr(ie)nd (a)ny m(a)ny fr(o)m l(o)ve',
    fill: `You are my best ___. | friend fried find
      I got a gift ___ Gran. | from form frog
      She ___ not like it. | does dots dust
      Fish ___ in the pond. | live love leaf`,
  },
  {
    words: 'c(oul)d w(oul)d sh(oul)d ag(ai)n s(ay)s w(a)ter w(or)k w(or)d w(or)ld m(o)ther (o)ther p(eo)ple',
    fill: `___ you help me? | Could Cloud Cold
      Whales swim in ___. | water waiter wetter
      That was fun! Do it ___! | again gain against
      Six ___ got on the bus. | people purple pebble`,
  },
  {
    words: 'bec(au)se th(ough)t b(ough)t en(ough) l(augh) (eye) h(ear)t b(eau)tiful (h)our (k)now ans(w)er',
    fill: `I was late ___ I missed the bus. | because become below
      That joke made me ___. | laugh large lunch
      Do you ___ the way? | know knew knot
      I ___ a new hat at the shop. | bought boat both`,
  },
];
