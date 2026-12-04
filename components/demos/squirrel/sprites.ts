// Pixel-art sprites for the squirrel demo.
// Each sprite is rows of equal length; one char = one pixel; "." = transparent.
//
// Side views (IDLE, RUN, HAPPY) are 20×16, face RIGHT, feet on row 15 and the
// body balanced on column 10: draw at (x - 10, feetY - 16). Flip for left.
// "A", "B" and "C" are reserved accessory tint chars and never PALETTE keys.

export const PALETTE: Record<string, string> = {
  o: "#3b1d10", // outline
  d: "#8a3412", // fur shadow
  r: "#c75a1e", // fur
  l: "#ea8a3c", // fur light
  h: "#f7b86a", // fur highlight
  w: "#f4e2bf", // belly cream
  k: "#150b07", // eye, nose
  W: "#ffffff", // eye glint
  s: "#5c3115", // nut shell base
  b: "#9b5a26", // nut shell
  n: "#d49a58", // nut shell highlight
  g: "#c3dd84", // husk
  G: "#86a64a", // husk shadow
  q: "#5b7a2e", // husk crease
  y: "#fff3b0", // gold highlight
  Y: "#f5bf33", // gold
  j: "#e39d22", // gold shade
  m: "#c97d16", // amber
  M: "#8c4c0e", // deep amber
  p: "#f2c7a3", // skin
  P: "#d58f6c", // skin shade
  i: "#d6d7de", // grey hair
  I: "#8a8ea2", // glasses wire, grey shade
  v: "#f7f2e6", // headscarf
  V: "#cdc2b0", // headscarf shade
  x: "#d6465c", // flower red
  e: "#8f3b55", // cardigan
  E: "#5e2438", // cardigan shade, slippers
  u: "#37578f", // skirt
  U: "#253d68", // skirt shade
  K: "#1b1d2e", // crow
  R: "#323c63", // crow sheen
  L: "#7787bd", // crow rim light
  Z: "#272b42", // crow feather mid
  Q: "#4f4486", // crow purple gloss
  J: "#3d3f4a", // crow bill
  f: "#e6fbff", // ice
  F: "#9fdcf5", // ice blue
  D: "#4e98d6", // ice facet
  N: "#1f3f7a", // ice edge
};

// Crouched and alert; frame B is a breath: head and chest sink 1px, the tail plume stays.
const IDLE_A = [
  "...oooo.......o.....",
  "..ohhllo.....oo.....",
  ".ohllrrlo....odo....",
  "ohlrrrrrdo..ordooo..",
  "ohlrrdddo..orllrrro.",
  "ohlrdooo...orlrkWrro",
  "ohlrdo....orrrrkkrrk",
  "ohlrrdo.oorrrrwwwwo.",
  ".ohlrrdollrrrrwwwo..",
  ".ohlrrrdrrllrrwwwo..",
  "..ohlrrrlrrrdrwwwo..",
  "...olrrlrrrdwrrwwo..",
  "....odlrrrdowrrwo...",
  ".....odrrdooorro....",
  "....odrrrrlooorllo..",
  "....oooooooooooooo..",
];

const IDLE_B = [
  "...oooo.............",
  "..ohhllo......o.....",
  ".ohllrrlo....oo.....",
  "ohlrrrrrdo...odo....",
  "ohlrrdddo...ordooo..",
  "ohlrdooo...orllrrro.",
  "ohlrdo.....orlrkWrro",
  "ohlrdo....orrrrkkrrk",
  "ohlrrdo.oorrrrwwwwo.",
  ".ohlrrrdrrllrrwwwo..",
  "..ohlrrrlrrrdrwwwo..",
  "...olrrlrrrdwrrwwo..",
  "....odlrrrdowrrwo...",
  ".....odrrdooorro....",
  "....odrrrrlooorllo..",
  "....oooooooooooooo..",
];

export const SQUIRREL_IDLE: string[][] = [IDLE_A, IDLE_B];

// Bounding gallop: reach, front paws land, hind paws land forward, push off.
// Frames 2–3 sit 1px lower and the tail lags above them.
const RUN_1 = [
  "..oooo..............",
  ".ohhlloo......o.....",
  "ohhllrrlo....oo.....",
  "ohlrrrrddo...odo....",
  "ohlrdddddo..ordooo..",
  "ohlrdoooo..orllrrro.",
  "ohlrdo.....orlrkWrro",
  "ohlrroooooorrrrkkrrk",
  "ohlrrrllllrrrrwwwwoo",
  ".ohlrrrrrrrrrrwwwwo.",
  "..odrllrrrrrrrwwwo..",
  "..odlrrddddddrwwo...",
  ".oddroooooooorro....",
  "odroo........orro...",
  "olo...........ollo..",
  ".o.............oo...",
];

const RUN_2 = [
  "..oooo..............",
  ".ohhlloo............",
  "ohhllrrlo.....o.....",
  "ohlrrrrddo...oo.....",
  "ohlrdddddo...odo....",
  "ohlrdoooo...ordooo..",
  "ohlrdo.....orllrrro.",
  "ohlrdo.....orlrkWrro",
  "ohlrroooooorrrrkkrrk",
  "ohlrrrllllrrrrwwwwoo",
  ".ohlrrrrrrrrrrwwwwo.",
  "..odrllrrrrrrrwwwo..",
  "..odlrrddddddrwwo...",
  "...odrrdooooorro....",
  "....oodllo..orllo...",
  "......ooo....ooo....",
];

const RUN_3 = [
  "..oooo..............",
  ".ohhlloo............",
  "ohhllrrlo.....o.....",
  "ohlrrrrddo...oo.....",
  "ohlrdddddo...odo....",
  "ohlrdoooo...ordooo..",
  "ohlrdo.....orllrrro.",
  "ohlrdooooo.orlrkWrro",
  "ohlrrollllorrrrkkrrk",
  "ohlrrrllllrrrrwwwwoo",
  ".ohlrrrrrrrrrrwwwwo.",
  "..odrllrrrrrrrwwwo..",
  "..odlrrddddddrwwoo..",
  "...oodrdooooorrrllo.",
  ".....odrllo..ooooo..",
  "......oooo..........",
];

const RUN_4 = [
  "..oooo..............",
  ".ohhlloo......o.....",
  "ohhllrrlo....oo.....",
  "ohlrrrrddo...odo....",
  "ohlrdddddo..ordooo..",
  "ohlrdoooo..orllrrro.",
  "ohlrdo.....orlrkWrro",
  "ohlrroooooorrrrkkrrk",
  "ohlrrrllllrrrrwwwwoo",
  ".ohlrrrrrrrrrrwwwwo.",
  "..odrllrrrrrrrwwwo..",
  "..odlrrddddddrwwo...",
  ".oddroooooooorrllo..",
  "odroo........oooo...",
  "olo.................",
  ".o..................",
];

export const SQUIRREL_RUN: string[][] = [RUN_1, RUN_2, RUN_3, RUN_4];

// Sitting up with a hazelnut at its mouth, shown briefly after a catch.
const HAPPY = [
  "...oooo.......o.....",
  "..ohhllo.....oo.....",
  ".ohllrrlo....odo....",
  "ohlrrrrrdo..ordooo..",
  "ohlrrdddo..orllrrro.",
  "ohlrdooo...orlrkWrro",
  "ohlrdo....orrrrkkrrk",
  "ohlrro....orrrwonnbo",
  ".ohlrro...orrwwlnbbo",
  ".ohlrrro.orlrrrlbbso",
  "..ohlrrrorllrwwlooo.",
  "...ohlrrrlrrrwwwo...",
  "....odlrrrdrrwwwo...",
  ".....oddrrdrrwwo....",
  "......odrrrrrlllo...",
  ".......ooooooooo....",
];

export const SQUIRREL_HAPPY: string[] = HAPPY;

// 16×20, head up, back on the left, belly and paws on the right (cols 14–15),
// tail hanging in a curl on the left. Frame 1 reaches (front up, hind down),
// frame 2 gathers (front down, hind up). Flip as needed for the trunk side.
const CLIMB_1 = [
  "........oko.....",
  ".......orroo....",
  "......orrrrwo.o.",
  "...o..orWkrwwolo",
  "...oooorkkrwwrlo",
  "....oddlrrrwwro.",
  ".....orllrrrwwo.",
  "....odrlrrrrwwo.",
  "....odrllrrrwwo.",
  ".oo.odrllrrrwwo.",
  "ohhoodrlrrrrwwo.",
  "ohlroddrllrrrwo.",
  "ohlrroddrlrrrrlo",
  "ohlrroodddrrrllo",
  "ohlrrroddddoooo.",
  "ohllrrrrddo.....",
  ".ohlrrrrddo.....",
  ".ohhlrrrdo......",
  "..oohhhho.......",
  "....oooo........",
];

const CLIMB_2 = [
  ".........o......",
  "........oko.....",
  ".......orroo....",
  "......orrrrwo...",
  "...o..orWkrwwo..",
  "...oooorkkrwwo..",
  "....oddlrrrwwro.",
  ".....orllrrrwrlo",
  "....odrlrrrrwrlo",
  ".oo.odrllrrrwwo.",
  "ohhoodrllrrrwrlo",
  "ohlroddrllrrrro.",
  "ohlrroddrlrrdo..",
  "ohlrrooddddoo...",
  "ohlrrroddddo....",
  "ohllrrrrddo.....",
  ".ohlrrrrddo.....",
  ".ohhlrrrdo......",
  "..oohhhho.......",
  "....oooo........",
];

export const SQUIRREL_CLIMB: string[][] = [CLIMB_1, CLIMB_2];

// 7×9 hazelnut; hang it by its stem at (3, 0).
export const NUT: string[] = [
  "...G...",
  "..oGo..",
  ".ogggo.",
  "oggGggo",
  "oGbgbGo",
  "onnbbbo",
  "onbbbso",
  ".obsso.",
  "..ooo..",
];

export const NUT_GOLD: string[] = [
  "...G...",
  "..oGo..",
  ".ogggo.",
  "oggGggo",
  "oGYgYGo",
  "oyyYYYo",
  "oyYYYmo",
  ".oYmmo.",
  "..ooo..",
];

// The cosmic hazelnut at the top of the world. Anchor: bottom-center (14, 31).
export const GOAL: string[] = [
  ".............oo.............",
  "...y......o.ogGo.o......y...",
  "...y.....ogoogGooGo....yWy..",
  ".yyWyy...oggogGoGGo.....y...",
  "...y.....oogggGggoo.........",
  "...y...oogggggggggGoo.......",
  ".....ooggGqgggGGqggGGoo.....",
  "....ogggGGqgggGGqggGGGGo....",
  "...ogqqgGGqqggGGqggGGqqGo...",
  "..oggqqgGGqqggGGqggGGqqGGo..",
  ".ogGGqqgGGqoggGGoggGGqqgGGo.",
  ".ogGGoogGGooggGGoogGGoogGGo.",
  ".ogGo.ooGGoYogGoYogGoo.oGGo.",
  "..oGooYoGoyyogGoYYoGoYooGo..",
  "...ooYYYoyyyyooYYYYoYYYoo...",
  "....oYYyWyyyjYYYjYYYYYYo....",
  "...oYYYyyyyjjYYYjYYYYYYMo...",
  "...oYYyyyYYjYYYYjYYYYYjMo...",
  "..oYYYyyYYYjYYYYjYYYjjjMMo..",
  "..oYYyyjYYYjYYYYjYYjjjjjMo..",
  "..oYYYYjYYYjYYYYjYjjjjjmMo..",
  "..oYYYYjYYYjYYYYjjjjjmmmMo..",
  "..oYYYYjYYYjYYYjjjjjmmmmMo..",
  "...oYYYjYYYjYYjjjjjmmmmMo...",
  "...oYYYjYYYjjjjjjmmmmmmMo...",
  "...oYYYjjYYjjjjjmmmmmmMMo...",
  "....oYYYjYjjjjjmmmmmmMMo.y..",
  "..y..oYYjjjjjjmmmmmmMMo..y..",
  ".yWy..oMjjjjmmmmmmMMMo.yyWyy",
  "..y....oMMjmmmmmmMMMo....y..",
  "........ooMMMMMMMMoo.....y..",
  "..........oooooooo..........",
];

// The garden granny (teyze): 28×36, facing RIGHT, feet on row 35, body centred on
// column 14. Draw at (x - 14, groundY - 36) and flip for left.

// A determined shuffle with the broom carried in front; frames 2 and 4 bob up 1px.
const GRANNY_WALK_1 = [
  "............................",
  "............................",
  "............................",
  "..........oooooooo..........",
  ".........ovvvvvvvvoo........",
  "........ovvvxvvvvvvvo.......",
  ".......ovvvvvvvvxvvvvo......",
  ".......ovvvvxiiiiiiivo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvvopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvvooo..obo...",
  ".........oeoooooooEEo.obo...",
  "........oeeeeeeeoeoEEoono...",
  ".......oeeeeeeeoeeeoEEobo...",
  ".......oeeeeeeeeoeeeoEobo...",
  ".......ooeeeeeeeeoeeeoono...",
  "......oeoeeeeeeeewoeeEooo...",
  ".....oeeoeeeeeeeeweoEoppo...",
  ".....ooeeoeeeeeeeweEoopPo...",
  "....oppoooooooooooooooooo...",
  "....opPo.owuuuuwuuUUooxxxo..",
  ".....oo.ouuxuuuuxuuUUojYjo..",
  "........ouuuuuuuuuuUoYjYjYo.",
  ".......ouwuuUuwuUuuwoYjYjYo.",
  ".......ouuxuUuuxUuuojYjYjYjo",
  "......oouuuuUuuuUuuommmmmmmo",
  ".....ouuwuuUuwuUuuwommmmmmmo",
  ".....ouUuUuUuUuUuUuUooooooo.",
  ".....ooooooooooooooooxo.....",
  "....oxxxxo.......oxxxxo.....",
  ".....oooo.........oooo......",
];

const GRANNY_WALK_2 = [
  "............................",
  "............................",
  "..........oooooooo..........",
  ".........ovvvvvvvvoo........",
  "........ovvvxvvvvvvvo.......",
  ".......ovvvvvvvvxvvvvo......",
  ".......ovvvvxiiiiiiivo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvvopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvvooo..obo...",
  ".........oeoooooooEEo.obo...",
  "........oeeeeeeeoeoEEoono...",
  ".......oeeeeeeeoeeeoEEobo...",
  ".......oeeeeeeeeoeeeoEobo...",
  "........oeeeeeeeeoeeeoono...",
  ".......ooeeeeeeeewoeeEooo...",
  ".......ooeeeeeeeeweoEoppo...",
  ".......oeoeeeeeeeweEoopPo...",
  "......ooooooooooooooooooo...",
  "......oppouuwuuuuwUUooxxxo..",
  "......opouuuuxuuuuxUoojYjo..",
  ".......oouuuuuuuuuuUoYjYjYo.",
  "........ouuwUuuuwuuUoYjYjYo.",
  ".......ouuuuxuuuUxuojYjYjYjo",
  ".......ouuuuUuuuUuuommmmmmmo",
  ".......ouuwuUuuwUuuommmmmmmo",
  "......ouuuuxUuuuxuuuooooooo.",
  "......oUuUuUuUuUuUuUuUo.....",
  ".......ooooooooooooooo......",
  ".........oxxxxoxxxxo........",
  "..........oooo.oooo.........",
];

const GRANNY_WALK_3 = [
  "............................",
  "............................",
  "............................",
  "..........oooooooo..........",
  ".........ovvvvvvvvoo........",
  "........ovvvxvvvvvvvo.......",
  ".......ovvvvvvvvxvvvvo......",
  ".......ovvvvxiiiiiiivo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvvopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvvooo..obo...",
  ".........oeoooooooEEo.obo...",
  "........oeeeeeeeoeoEEoono...",
  ".......oeeeeeeeoeeeoEEobo...",
  ".......oeeeeeeeeoeeeoEobo...",
  "........oeeeeeeeeoeeeoono...",
  "........oeeeeeeeewoeeEooo...",
  "........oeeeeeeeeweoEoppo...",
  "........ooeeeeeeeweEoopPo...",
  "........ooooooooooooooooo...",
  "........oowuuuuwuuUUooxxxo..",
  "........ouuxuuuuxuuUUojYjo..",
  "........ouuuuuuuuuuUoYjYjYo.",
  ".......ouwuuUuwuUuuwoYjYjYo.",
  ".......ouuxuUuuxUuuojYjYjYjo",
  ".......ouuuuUuuuUuuommmmmmmo",
  ".......owuuuuwuuuUwommmmmmmo",
  ".......ouUuUuUuUuUuUooooooo.",
  "......ooooooooooooooooo.....",
  ".....oxxxxo......oxxxxo.....",
  "......oooo........oooo......",
];

const GRANNY_WALK_4 = [
  "............................",
  "............................",
  "..........oooooooo..........",
  ".........ovvvvvvvvoo........",
  "........ovvvxvvvvvvvo.......",
  ".......ovvvvvvvvxvvvvo......",
  ".......ovvvvxiiiiiiivo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvvopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvvooo..obo...",
  ".........oeoooooooEEo.obo...",
  "........oeeeeeeeoeoEEoono...",
  ".......oeeeeeeeoeeeoEEobo...",
  ".......oeeeeeeeeoeeeoEobo...",
  "........oeeeeeeeeoeeeoono...",
  ".......ooeeeeeeeewoeeEooo...",
  ".......ooeeeeeeeeweoEoppo...",
  ".......oeoeeeeeeeweEoopPo...",
  "......ooooooooooooooooooo...",
  "......oppouuwuuuuwUUooxxxo..",
  "......opouuuuxuuuuxUoojYjo..",
  ".......oouuuuuuuuuuUoYjYjYo.",
  "........ouuwUuuuwuuUoYjYjYo.",
  ".......ouuuuxuuuUxuojYjYjYjo",
  ".......ouuuuUuuuUuuommmmmmmo",
  ".......ouuwuUuuwUuuommmmmmmo",
  "......ouuuuxUuuuxuuuooooooo.",
  "......oUuUuUuUuUuUuUuUo.....",
  ".......ooooooooooooooo......",
  ".........oxxxxoxxxxo........",
  "..........oooo.oooo.........",
];
export const GRANNY_WALK: string[][] = [GRANNY_WALK_1, GRANNY_WALK_2, GRANNY_WALK_3, GRANNY_WALK_4];

// Broom raised over her head, then chopped forward to the upper right.
const GRANNY_SWAT_1 = [
  "............................",
  "....................ooooooo.",
  "...................ommmmmmmo",
  "..........oooooooo.ommmmmmmo",
  ".........ovvvvvvvvoojYjYjYjo",
  "........ovvvxvvvvvvvoYjYjYo.",
  ".......ovvvvvvvvxvvvoYjYjYo.",
  ".......ovvvvxiooooiivojYjo..",
  "......ovvvvgpooppoopooxxxo..",
  "......ovxvvxoppooppoo.ooo...",
  "......ovvvvvopkoopkopoobo...",
  ".......oVvvvpooppoopPoobo...",
  ".......oVVvxpPppppppo.ono...",
  "........oVVvppppkkppo.obo...",
  ".........oVVvvpppppo..ooo...",
  "..........oVVvvvvoooooppo...",
  ".........oeooooooeEoeopPo...",
  "........oeeeeeeewwoeeeooo...",
  ".......oeeeeeeeeeoeeeeono...",
  ".......oeeeeeeeeoeeeeooo....",
  "........oeeeeeeeeoeooo......",
  "........oeeeeeeeewoeEo......",
  "........oeeeeeeeeweEo.......",
  ".........oeeeeeeeweEo.......",
  ".........oooooooooooo.......",
  ".........owuuuuwuuUUo.......",
  "........ouuxuuuuxuuUUo......",
  "........ouuuuuuuuuuUUo......",
  ".......ouwuuUuwuUuuwUo......",
  ".......ouuxuUuuxUuuUxo......",
  ".......ouuuuUuuuUuuUUo......",
  "......ouwuuuUwuuUuwuUUo.....",
  "......oUuUuUuUuUuUuUuUo.....",
  ".......ooooooooooooooo......",
  ".......oxxxxo..oxxxxo.......",
  "........oooo....oooo........",
];

const GRANNY_SWAT_2 = [
  "............................",
  ".......................ooo..",
  "......................ommmoo",
  "..........oooooooo....ojYmmm",
  ".........ovvvvvvvvoo..ojYjYm",
  "........ovvvxvvvvvvvo..ojYYj",
  ".......ovvvvvvvvxvvvvo.ojYjY",
  ".......ovvvvxiooooiivo.ojYjY",
  "......ovvvvgpooppoopo..oxxYo",
  "......ovxvvxoppooppoo..ooxo.",
  "......ovvvvvopkoopkopo.obo..",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppkkppoobo....",
  ".........oVVvvpppppoppoo....",
  "..........oVVvvvvooopPoo....",
  ".........oeooooooeoeooo.....",
  "........oeeeeeeewoeeeoo.....",
  ".......oeeeeeeeeeoeeooo.....",
  ".......oeeeeeeeeoeeeoEo.....",
  "........oeeeeeeeeoeoEo......",
  "........oeeeeeeeewoeEo......",
  "........oeeeeeeeeweEo.......",
  ".........oeeeeeeeweEo.......",
  ".........oooooooooooo.......",
  ".........owuuuuwuuUUo.......",
  "........ouuxuuuuxuuUUo......",
  "........ouuuuuuuuuuUUo......",
  ".......ouwuuUuwuUuuwUo......",
  ".......ouuxuUuuxUuuUxo......",
  ".......ouuuuUuuuUuuUUo......",
  "......ouwuuuUwuuUuwuUUo.....",
  "......oUuUuUuUuUuUuUuUo.....",
  ".......ooooooooooooooo......",
  ".......oxxxxo..oxxxxo.......",
  "........oooo....oooo........",
];
export const GRANNY_SWAT: string[][] = [GRANNY_SWAT_1, GRANNY_SWAT_2];

// Broom planted, fist shaken at the treetops.
const GRANNY_SHAKE_1 = [
  "............................",
  "............................",
  "............................",
  "..........oooooooo....ooo...",
  ".........ovvvvvvvvoo.opppo..",
  "........ovvvxvvvvvvvoopPpo..",
  ".......ovvvvvvvvxvvvvopPPo..",
  ".......ovvvvxiooooiivooooo..",
  "......ovvvvgpooppoopooEEEo..",
  "......ovxvvxoppooppoooeeeo..",
  ".....oovvvvvopkoopkopoeeeo..",
  "....onooVvvvpooppoopPoeeeo..",
  "....obooVVvxpPppppppooeeeo..",
  "....obo.oVVvppppkkppooeeeo..",
  "....ono..oVVvvpppppooeeeo...",
  "....obo...oVVvvvvoooeeeo....",
  "....obo..oeooooooeoeeeeo....",
  "....ono.oeeeeeeewwoeeeo.....",
  "....obooeeeeeeeeeoeeeoo.....",
  "....obooeeeeeeeeoeeeoEo.....",
  "....onoeoeeeeeeeeoeoEo......",
  "....oooeoeeeeeeeewoeEo......",
  "....oppooeeeeeeeeweEo.......",
  "....opPoooeeeeeeeweEo.......",
  "....oooo.oooooooooooo.......",
  "....obo..owuuuuwuuUUo.......",
  "....ono.ouuxuuuuxuuUUo......",
  "....ooo.ouuuuuuuuuuUUo......",
  "...oxxxouwuuUuwuUuuwUo......",
  "...ojYjouuxuUuuxUuuUxo......",
  "..oYjYjouuuuUuuuUuuUUo......",
  "..oYjYouwuuuUwuuUuwuUUo.....",
  ".ojYjYoUuUuUuUuUuUuUuUo.....",
  ".ommmmmooooooooooooooo......",
  ".ommmmmmoxxxxooxxxxo........",
  "..ooooooooooo..oooo.........",
];

const GRANNY_SHAKE_2 = [
  "............................",
  "............................",
  ".......................ooo..",
  "..........oooooooo....opppo.",
  ".........ovvvvvvvvoo..opPpo.",
  "........ovvvxvvvvvvvo.opPPo.",
  ".......ovvvvvvvvxvvvvoooooo.",
  ".......ovvvvxiooooiivooEEEo.",
  "......ovvvvgpooppoopo.oeeeo.",
  "......ovxvvxoppooppoo.oeeeo.",
  ".....oovvvvvopkoopkopooeeeo.",
  "....onooVvvvpooppoopPooeeeo.",
  "....obooVVvxpPppppppo.oeeeo.",
  "....obo.oVVvppppkkppooeEeo..",
  "....ono..oVVvvpppppooeeeo...",
  "....obo...oVVvvvvoooeeeeo...",
  "....obo..oeooooooeoeeeeo....",
  "....ono.oeeeeeeewwoeeeo.....",
  "....obooeeeeeeeeeoeeeoo.....",
  "....obooeeeeeeeeoeeeoEo.....",
  "....onoeoeeeeeeeeoeoEo......",
  "....oooeoeeeeeeeewoeEo......",
  "....oppooeeeeeeeeweEo.......",
  "....opPoooeeeeeeeweEo.......",
  "....oooo.oooooooooooo.......",
  "....obo..owuuuuwuuUUo.......",
  "....ono.ouuxuuuuxuuUUo......",
  "....ooo.ouuuuuuuuuuUUo......",
  "...oxxxouwuuUuwuUuuwUo......",
  "...ojYjouuxuUuuxUuuUxo......",
  "..oYjYjouuuuUuuuUuuUUo......",
  "..oYjYouwuuuUwuuUuwuUUo.....",
  ".ojYjYoUuUuUuUuUuUuUuUo.....",
  ".ommmmmooooooooooooooo......",
  ".ommmmmmoxxxxooxxxxo........",
  "..ooooooooooo..oooo.........",
];
export const GRANNY_SHAKE: string[][] = [GRANNY_SHAKE_1, GRANNY_SHAKE_2];

// Holding the caught squirrel up by its tail.
export const GRANNY_GOTCHA_FRAME: string[] = [
  "............................",
  "............................",
  "............................",
  "..........oooooooo..ooo.....",
  ".........ovvvvvvvvoopppo....",
  "........ovvvxvvvvvvopPpo....",
  ".......ovvvvvvvvxvvopPPoo...",
  ".......ovvvvxiiiiiioooolro..",
  "......ovvvvgpooppoooohlrrdo.",
  "......ovxvvxoppooppoohlrrrdo",
  ".....oovvvvvopkoopkoohlrrrdo",
  "....onooVvvvpooppoooeohlrrdo",
  "....obooVVvxpxpkppkoeeohrdo.",
  "....obo.oVVvppppkkpoeeolrrlo",
  "....ono..oVVvvpppppoeeorwwro",
  "....obo...oVVvvvvooeeolrwwrl",
  "....obo..oeooooooeoeeoorwwro",
  "....ono.oeeeeeeewoeeeorrrrro",
  "....obooeeeeeeeeeoeeoorrkWro",
  "....obooeeeeeeeeoeeeoEorrrko",
  "....onoeoeeeeeeeeoeoEo.oooo.",
  "....oooeoeeeeeeeewoeEo......",
  "....oppooeeeeeeeeweEo.......",
  "....opPoooeeeeeeeweEo.......",
  "....oooo.oooooooooooo.......",
  "....obo..owuuuuwuuUUo.......",
  "....ono.ouuxuuuuxuuUUo......",
  "....ooo.ouuuuuuuuuuUUo......",
  "...oxxxouwuuUuwuUuuwUo......",
  "...ojYjouuxuUuuxUuuUxo......",
  "..oYjYjouuuuUuuuUuuUUo......",
  "..oYjYouwuuuUwuuUuwuUUo.....",
  ".ojYjYoUuUuUuUuUuUuUuUo.....",
  ".ommmmmooooooooooooooo......",
  ".ommmmmmoxxxxooxxxxo........",
  "..ooooooooooo..oooo.........",
];

// The thief crow: 24×18, facing RIGHT, wings up / level / down. Near-black outline plus a
// lighter rim so it reads on the garden sky and the black space sky.
const CROW_1 = [
  "...kLkLkLkLk............",
  "...kKLKLKLKLk...........",
  "....kKZKZKZKLk..........",
  ".....kZKZKZRRLk.kkk.....",
  "......kZZRRQQRLkLLLk....",
  ".......kRRQQRRKLKKKLkkk.",
  "........kRQQRRKKLKKKJIIk",
  ".........kRRRKKKKKWLJJJJ",
  "...k.kkkkkLRKKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKZKZk.k",
  ".kLZKZKKKKKKKKKKKZKZkKk.",
  "kLZKZKZKKKKKKKKKZKZk.k..",
  ".kKZKZKKKKKKKKKKKZk.....",
  "..kKKkkZKKKKKKKZkk......",
  "...kk..kkkkJJIkk........",
  "...........kkk..........",
  "........................",
  "........................",
];

const CROW_2 = [
  "........................",
  "........................",
  "........................",
  "k.k.k...........kkk.....",
  "LkLkLkk........kLLLk....",
  "KLKLKLLkkkk...kLKKKLkkk.",
  "kKZKZKZRRQLkkkLKKKKKJIIk",
  ".kZKZRRQQRRKLLKKKKWLJJJJ",
  "..kZZRRQRRKKKKKKKKKJJkJJ",
  "..kLkLLLLLKKKKKKKKZKZkkk",
  ".kLZKZKKKKKKKKKKKZKZkKk.",
  "kLZKZKZKKKKKKKKKZKZk.k..",
  ".kKZKZKKKKKKKKKKKZk.....",
  "..kKKkkZKKKKKKKZkk......",
  "...kk..kkkkJJIkk........",
  "...........kkk..........",
  "........................",
  "........................",
];

const CROW_3 = [
  "........................",
  "........................",
  "........................",
  "................kkk.....",
  "...............kLLLk....",
  "..............kLKKKLkkk.",
  ".............kLKKKKKJIIk",
  "..........kkkLKKKKWLJJJJ",
  "...k.kkkkkLLLKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKZKZk.k",
  ".kLZKZKKKKKKKKKKKZKZkKk.",
  "kLZKZKZKRRQQKKKZKZZk.k..",
  ".kKZKZKRQQRKKKKKZZk.....",
  "..kKKkZRRKKZKKKZkk......",
  "...kkKZKZKZJJJIk........",
  "....kKLKLKLKkkk.........",
  "....kLkLkLkLk...........",
  ".....k.k.k.k............",
];
export const CROW_FLY: string[][] = [CROW_1, CROW_2, CROW_3];

// Same flap with a stolen hazelnut in its beak.
const CROW_CARRY_1 = [
  "...kLkLkLkLk............",
  "...kKLKLKLKLk...........",
  "....kKZKZKZKLk..........",
  ".....kZKZKZRRLk.kkk.....",
  "......kZZRRQQRLkLLLk....",
  ".......kRRQQRRKLKKKLkkk.",
  "........kRQQRRKKLKKKJIIk",
  ".........kRRRKKKKKWLJJJJ",
  "...k.kkkkkLRKKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKZKoook",
  ".kLZKZKKKKKKKKKKKZKonbbo",
  "kLZKZKZKKKKKKKKKZKZobbso",
  ".kKZKZKKKKKKKKKKKZk.osso",
  "..kKKkkZKKKKKKKZkk...oo.",
  "...kk..kkkkJJIkk........",
  "...........kkk..........",
  "........................",
  "........................",
];

const CROW_CARRY_2 = [
  "........................",
  "........................",
  "........................",
  "k.k.k...........kkk.....",
  "LkLkLkk........kLLLk....",
  "KLKLKLLkkkk...kLKKKLkkk.",
  "kKZKZKZRRQLkkkLKKKKKJIIk",
  ".kZKZRRQQRRKLLKKKKWLJJJJ",
  "..kZZRRQRRKKKKKKKKKJJkJJ",
  "..kLkLLLLLKKKKKKKKZKoook",
  ".kLZKZKKKKKKKKKKKZKonbbo",
  "kLZKZKZKKKKKKKKKZKZobbso",
  ".kKZKZKKKKKKKKKKKZk.osso",
  "..kKKkkZKKKKKKKZkk...oo.",
  "...kk..kkkkJJIkk........",
  "...........kkk..........",
  "........................",
  "........................",
];

const CROW_CARRY_3 = [
  "........................",
  "........................",
  "........................",
  "................kkk.....",
  "...............kLLLk....",
  "..............kLKKKLkkk.",
  ".............kLKKKKKJIIk",
  "..........kkkLKKKKWLJJJJ",
  "...k.kkkkkLLLKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKZKoook",
  ".kLZKZKKKKKKKKKKKZKonbbo",
  "kLZKZKZKRRQQKKKZKZZobbso",
  ".kKZKZKRQQRKKKKKZZk.osso",
  "..kKKkZRRKKZKKKZkk...oo.",
  "...kkKZKZKZJJJIk........",
  "....kKLKLKLKkkk.........",
  "....kLkLkLkLk...........",
  ".....k.k.k.k............",
];
export const CROW_CARRY: string[][] = [CROW_CARRY_1, CROW_CARRY_2, CROW_CARRY_3];

// The ultra-rare diamond nut: NUT's silhouette and stem anchor, cut from ice.
export const NUT_DIAMOND: string[] = [
  "...f...",
  "..NfN..",
  ".NfWfN.",
  "NWfffFN",
  "NfDfDfN",
  "NFWFFDN",
  "NFFWDDN",
  ".NFDDN.",
  "..NNN..",
];

// ---------------------------------------------------------------------------
// Accessories. Worn sprites are drawn for an upright, right-facing head and use
// the tint chars "A" (main), "B" (shade) and "C" (accent), which each variant
// maps to colours; every other char comes from PALETTE.

export type WearKind = "tophat" | "beanie" | "tie" | "scarf" | "foulard";
export interface Wear { kind: WearKind; variant: number }
export interface Outfit { head?: Wear; neck?: Wear }
type Tint = { A: string; B: string; C: string };

/** slot + colour variants. Each variant maps the tint chars "A" (main), "B" (shade) and "C" (accent) to colours. */
export const WEARABLES: Record<WearKind, { slot: "head" | "neck"; variants: Tint[] }> = {
  tophat: {
    slot: "head",
    variants: [
      { A: "#4b4658", B: "#2f2b3a", C: "#c8323c" }, // black, red band
      { A: "#3150b8", B: "#22397f", C: "#f2c94c" }, // royal blue, gold band
      { A: "#1f8a5b", B: "#146140", C: "#f4e2bf" }, // emerald, cream band
      { A: "#6c41a3", B: "#4a2b73", C: "#f2c94c" }, // purple, gold band
      { A: "#efe3c4", B: "#c9b78c", C: "#7a2233" }, // cream, maroon band
    ],
  },
  beanie: {
    slot: "head",
    variants: [
      { A: "#d63c3c", B: "#a02a2a", C: "#fbf6ea" }, // red, white pompom
      { A: "#2a9d8f", B: "#1c6f66", C: "#f6e7c1" }, // teal, cream
      { A: "#e0a826", B: "#a9790f", C: "#7a2233" }, // mustard, maroon
      { A: "#3a5fd0", B: "#26418f", C: "#f2c94c" }, // royal blue, gold
      { A: "#8150b8", B: "#5b3485", C: "#8fe3cf" }, // purple, mint
    ],
  },
  tie: {
    slot: "neck",
    variants: [
      { A: "#c8323c", B: "#8e2028", C: "#f2c94c" }, // red, gold stripes
      { A: "#3150b8", B: "#22397f", C: "#e9eef8" }, // royal blue, white
      { A: "#1f8a5b", B: "#146140", C: "#f6e7c1" }, // emerald, cream
      { A: "#4b4658", B: "#2f2b3a", C: "#d6d2de" }, // black, silver
      { A: "#6c41a3", B: "#4a2b73", C: "#f2c94c" }, // purple, gold
    ],
  },
  scarf: {
    slot: "neck",
    variants: [
      { A: "#cc3a3a", B: "#962626", C: "#f6ecd6" }, // red, cream stripes
      { A: "#2a9d8f", B: "#1c6f66", C: "#f2c94c" }, // teal, mustard
      { A: "#3a5fd0", B: "#26418f", C: "#f1f4fb" }, // royal blue, white
      { A: "#2c9a62", B: "#1c6d45", C: "#f6e7c1" }, // emerald, cream
      { A: "#7d4bb3", B: "#56317f", C: "#6fd3c0" }, // purple, teal
    ],
  },
  foulard: {
    slot: "neck",
    variants: [
      { A: "#c8323c", B: "#8e2028", C: "#fbf6ea" }, // red, white dots
      { A: "#3150b8", B: "#22397f", C: "#fbf6ea" }, // royal blue, white dots
      { A: "#2a9d8f", B: "#1c6f66", C: "#f6e7c1" }, // teal, cream dots
      { A: "#e0a826", B: "#a9790f", C: "#7a2233" }, // mustard, maroon dots
      { A: "#4b4658", B: "#2f2b3a", C: "#f4f0e6" }, // black, white dots
    ],
  },
};

// `at` is the sprite pixel that lands on the frame's slot point: for hats the
// bottom-centre of the brim, for neck items the front of the collar's top row.
const WORN: Record<WearKind, { rows: string[]; at: [number, number] }> = {
  tophat: {
    at: [4, 7],
    rows: [
      ".oooooo.",
      ".oAAABo.",
      ".oAAABo.",
      ".oAAABo.",
      ".oAAABo.",
      ".oCCCCo.",
      "oAAAAABo",
      "oooooooo",
    ],
  },
  beanie: {
    at: [4, 7],
    rows: [
      "...ooo...",
      "..oCCCo..",
      "..oCCCo..",
      "..ooooo..",
      ".oAAAABo.",
      "oAAAAAABo",
      "oBABABABo",
      "ooooooooo",
    ],
  },
  tie: {
    at: [4, 0],
    rows: [
      "ooooo",
      "oAAAo",
      ".oBo.",
      "oAACo",
      "oACAo",
      ".oAo.",
      "..o..",
    ],
  },
  scarf: {
    at: [6, 0],
    rows: [
      "ooooooo",
      "oACACAo",
      "oBBBAAo",
      ".oooCCo",
      "...oAAo",
      "...oCCo",
      "...oooo",
    ],
  },
  foulard: {
    at: [6, 0],
    rows: [
      "ooooooo",
      "oAAAAAo",
      ".oACAo.",
      "..oAo..",
      "...o...",
    ],
  },
};

// Pickups lying on a branch; hats just sit on their brim.
const ICONS: Record<WearKind, string[]> = {
  tophat: WORN.tophat.rows,
  beanie: WORN.beanie.rows,
  tie: [
    ".oo.......",
    "oAAooooo..",
    "oAAoAACAo.",
    "oAAoACAAAo",
    ".oo.ooooo.",
  ],
  scarf: [
    ".oooooooooo.",
    "oAACCAACCAAo",
    "oBBCCBBCCBAo",
    ".ooooooooAAo",
    "oAACCAACCAAo",
    "oBBCCBBCCBBo",
    "oooooooooooo",
  ],
  foulard: [
    "....o....",
    "...oAo...",
    "..oACAo..",
    ".oCAAACo.",
    "oAAACAABo",
    "ooooooooo",
  ],
};

/** Side margin added around a dressed squirrel frame on every side. */
export const DRESS_PAD = 6;

// Per frame: where a hat's brim centre sits (head) and the front of the throat (neck).
// `front` is a frame rect [x, y, w, h] redrawn over the neck item (arms holding the nut).
type Slots = { head: [number, number]; neck: [number, number]; front?: [number, number, number, number] };
const SLOTS = new Map<string[], Slots>([
  [IDLE_A, { head: [16, 3], neck: [17, 8] }],
  [IDLE_B, { head: [16, 4], neck: [17, 9] }],
  [RUN_1, { head: [16, 4], neck: [18, 9] }],
  [RUN_2, { head: [16, 5], neck: [18, 10] }],
  [RUN_3, { head: [16, 5], neck: [18, 10] }],
  [RUN_4, { head: [16, 4], neck: [18, 9] }],
  [HAPPY, { head: [16, 3], neck: [14, 7], front: [12, 9, 8, 2] }],
  [CLIMB_1, { head: [5, 2], neck: [13, 6] }],
  [CLIMB_2, { head: [5, 3], neck: [13, 7] }],
]);

function paint(rows: string[], color: (ch: string) => string | undefined): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = rows[0]?.length ?? 0;
  c.height = rows.length;
  const g = c.getContext("2d")!;
  rows.forEach((row, y) => {
    for (let x = 0; x < row.length; x++) {
      const ch = row[x];
      if (ch === ".") continue;
      const fill = color(ch);
      if (!fill) throw new Error(`bake: unknown palette char "${ch}" at (${x}, ${y})`);
      g.fillStyle = fill;
      g.fillRect(x, y, 1, 1);
    }
  });
  return c;
}

const cache = new WeakMap<string[], HTMLCanvasElement>();

/** Paints a sprite into a new canvas once (cached per rows array). Browser-only. */
export function bake(rows: string[]): HTMLCanvasElement {
  let c = cache.get(rows);
  if (!c) cache.set(rows, (c = paint(rows, (ch) => PALETTE[ch])));
  return c;
}

const tinted = new Map<string, HTMLCanvasElement>();
function tint(wear: Wear, rows: string[], key: string): HTMLCanvasElement {
  let c = tinted.get(key);
  if (!c) {
    const v = WEARABLES[wear.kind].variants[wear.variant];
    tinted.set(key, (c = paint(rows, (ch) => (ch === "A" || ch === "B" || ch === "C" ? v?.[ch] : PALETTE[ch]))));
  }
  return c;
}

/** The accessory as a pickup lying on a branch (≤ 12×10), tinted. Cached. Its bottom row rests on the branch top. */
export function bakeIcon(wear: Wear): HTMLCanvasElement {
  return tint(wear, ICONS[wear.kind], `icon:${wear.kind}:${wear.variant}`);
}

const dressCache = new WeakMap<string[], Map<string, HTMLCanvasElement>>();

/** Squirrel frame + worn accessories in one canvas of size (w + 2*DRESS_PAD) × (h + 2*DRESS_PAD), the frame drawn at (DRESS_PAD, DRESS_PAD). Cached per frame×outfit. */
export function dressed(frame: string[], outfit: Outfit): HTMLCanvasElement {
  const key = [outfit.head, outfit.neck].map((w) => (w ? `${w.kind}:${w.variant}` : "")).join("|");
  let byOutfit = dressCache.get(frame);
  if (!byOutfit) dressCache.set(frame, (byOutfit = new Map()));
  let c = byOutfit.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = (frame[0]?.length ?? 0) + 2 * DRESS_PAD;
  c.height = frame.length + 2 * DRESS_PAD;
  const g = c.getContext("2d")!;
  g.drawImage(bake(frame), DRESS_PAD, DRESS_PAD);
  const slots = SLOTS.get(frame); // unknown frames come back undressed
  for (const wear of slots ? [outfit.neck, outfit.head] : []) {
    if (!wear) continue;
    const { rows, at } = WORN[wear.kind];
    const slot = WEARABLES[wear.kind].slot;
    const [x, y] = slots![slot];
    g.drawImage(tint(wear, rows, `${wear.kind}:${wear.variant}`), DRESS_PAD + x - at[0], DRESS_PAD + y - at[1]);
    const f = slot === "neck" && slots!.front;
    if (f) g.drawImage(bake(frame), f[0], f[1], f[2], f[3], DRESS_PAD + f[0], DRESS_PAD + f[1], f[2], f[3]);
  }
  byOutfit.set(key, c);
  return c;
}
