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
  z: "#b0566f", // cardigan light
  E: "#5e2438", // cardigan shade, slippers
  X: "#ef7d8c", // slipper highlight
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

// 36×19 flying-squirrel glide, facing RIGHT, seen from the side and a little above:
// the skin flaps (patagium) are stretched between four limbs, the far flap above the
// back and the near flap below it, each with a pale fringe on its edge and a paw
// sticking out at every corner. The near hind paw hangs at the bottom middle, where
// the cosmic nut is held; the flat tail trails behind as a rudder. Frame 2 is the
// flaps billowing: edges puffed out and a lit bulge on each. Body centre (19, 9).
const GLIDE_1 = [
  "..........oo.............oo.........",
  ".........ohlo...........ohlo........",
  "..........olroo......oooolro..o.....",
  "..........olrlloooooollllro..oo.....",
  "...........olrrllllllrrlro...odo....",
  "..oooo.....olrrrrrrrrrrlro..ordooo..",
  ".ohhhhooo...olrrrrrrrrlroooorllrrro.",
  "ohllllhhhoooolrdddddddrrhhhlrlrkWrro",
  "ohlllllllhhoolhhhhhhhhhhlllrrrrkkrrk",
  "olrrrrrllllldllllllllllllllrrrrwwwwo",
  "ollllllrrrrrdrrrrrrrrrrrrrrrwwwwwo..",
  "odllllllldddoorrrrrrrrrrrhloooooo...",
  ".oddddddddoo..ohllllllllllhlo.......",
  "..oooooooo....ohllllllllllhlo.......",
  "...............ohllllllllllhlo......",
  "................ohlllllhhhhlhlo.....",
  "................ohllhhhoooohhhlo....",
  "................olhoooo....ooolho...",
  ".................oo............oo...",
];

const GLIDE_2 = [
  "..........oo.............oo.........",
  ".........ohlo...........ohlo........",
  "..........olrooooooooooolro...o.....",
  "..........olrllllllllllllro..oo.....",
  "...........olrrrlllllrrlro...odo....",
  "..oooo.....olrrrrlllrrrlro..ordooo..",
  ".ohhhhooo...olrrrrrrrrlroooorllrrro.",
  "ohllllhhhoooolrdddddddrrhhhlrlrkWrro",
  "ohlllllllhhoolhhhhhhhhhhlllrrrrkkrrk",
  "olrrrrrllllldllllllllllllllrrrrwwwwo",
  "ollllllrrrrrdrrrrrrrrrrrrrrrwwwwwo..",
  "odllllllldddoorrrrrrrrrrrhloooooo...",
  ".oddddddddoo..ohllllllllllhlo.......",
  "..oooooooo....ohllllhhhhllhlo.......",
  "...............ohlllhhhhhllhlo......",
  "................ohllllllllllhlo.....",
  "................ohllhhhhhhhhhhlo....",
  "................olhooooooooooolho...",
  ".................oo............oo...",
];

export const SQUIRREL_GLIDE: string[][] = [GLIDE_1, GLIDE_2];
/** The glide frames' body centre: the glider's world position lands on this pixel. */
export const GLIDE_AT: [number, number] = [19, 9];

/** A pose with its own box: `at` is the body-centre pixel; the bottom row holds the lowest pixel (the feet when upright). */
export interface Pose {
  rows: string[];
  at: [number, number];
}
// 34×20 dive, facing RIGHT: the glider pitched nose-down on a 2:1 slope, flaps half
// tucked (paws pulled in toward the body), the tail streaming straight back.
const DIVE = [
  "..oooo........oo..................",
  ".ollhhoo.....ohlo.................",
  ".orllllhoo...oolo.................",
  ".odlrllllhoooorrlo................",
  "..odllrlllhhoorrrloo..............",
  "...oodllrlllhhdrrrlloooooo........",
  ".....ooddlrlllhhdrrrlllohlo.......",
  ".......oodddllllhhdrrrrllro..o....",
  ".........ooorrllllhhdrrrrooooo....",
  "...........orrrrllllhhdroordo.....",
  "............orrrrrllllhhorldo.....",
  "............ollrrrrrlllorrllroo...",
  "...........olllllrrrrrorrlrrrrro..",
  "...........olllllllrrrrrrrrrkWro..",
  "..........ohhhlllllllrrrrwwrkkro..",
  "..........oloooohllllllooowwwwrko.",
  "..........oo....oohllllo..oooooo..",
  "..................ohllo...........",
  "...................ohlo...........",
  "....................oo............",
];
export const SQUIRREL_DIVE: Pose[] = [{ rows: DIVE, at: [19, 10] }];
// The landing flare, facing RIGHT, like a parachutist; the bottom row holds the lowest
// pixel (the feet in [1] and [2]).
// [0] 34×23: the glider pitched nose-up on a 2:1 slope, flaps still spread, tail trailing
//     low, the near hind leg swinging down toward the ground.
// [1] 28×27: nearly upright and leaning back, arms raised so the far flap opens like a
//     canopy above and behind (its underside in shadow, its rim lit), feet reaching down.
// [2] 28×23: touchdown on both hind feet, knees bent over the long foot, the near arm
//     out with the flap folding under it, tail up for balance; leads into SQUIRREL_HAPPY.
const FLARE_0 = [
  "...................oo...o.........",
  "..................ohlo..oo........",
  "..................oohro.odooooooo.",
  "..................oolro.ordrrrrrk.",
  "................oolllo..ollrkWrro.",
  "................olrlro.orrlrkkwwo.",
  "...............oorrllroohlrrrwwo..",
  "......ooooooooollrrlrolllrrrwwwo..",
  ".....ohlrolllllrrrrlrrhhhhwwooo...",
  ".....oollrrdlrrrrrdhhhlllrooo.....",
  "........oolrdrrrddhllllrrlolo.....",
  ".........ohlrdddhhllrrrrhrhloo....",
  ".........ooolrhhllrrrrrlrlrhllo...",
  "......oooooohhllrrrrllllllrrhllhho",
  "..oooohhhhhorllrrrllllllllhollolo.",
  ".ohhhhlllllhhrrrhllllllllho..o....",
  "ohlllllrrllloorohlhhllllho........",
  "ollllrrlllldo..ohhllhhhho.........",
  "olrrrllllldo....oohhlooo..........",
  ".olllllldddo......olro............",
  ".odllddddoo.......olro............",
  "..oddoooo.........ohllo...........",
  "...oo..............oooo...........",
];
const FLARE_1 = [
  "............................",
  "........oooooooooooooo......",
  "......oohhhhhhhhhhhhhho.....",
  "....oohhllllllrrllllllhooo..",
  "...ohhllrrrrrrddrrrrrrrhhlo.",
  "..ohllrrddddddddddddddrrhlo.",
  "..olrrdddddoddddddddddddhho.",
  "oohrrdddddoodddddddddddhlo..",
  "ohlrddddddododddddddddhlo...",
  ".olrrddddordoooddddddhlo....",
  ".olrrdddorllrrroddddhlo.....",
  ".olrrdddorlrkWrroddhlo......",
  ".olrrddorrrrkkrrkdhlo.......",
  ".olrrddorrrrwwwwohlo........",
  ".olrrdddddlrrrrlhlo.........",
  "..olrrdddlrrrrrwlo..........",
  "..olrrdddlrrrrrwo...........",
  "..oolrrddlrrrrrwo...........",
  ".ohhhrdddlrrrrrwo...........",
  "ohlllhhhhlrrrrrwo...........",
  "olllllllllddrddwo...........",
  "oddllllllhddllrro...........",
  ".oodddddddddllrro...........",
  "...oooooohddoolro...........",
  ".........orroolro...........",
  "..........oooolllo..........",
  "..............ooo...........",
];
const FLARE_2 = [
  "................o...........",
  "...............oo...........",
  "...oooo........odo..........",
  "..ohhllo......ordooo........",
  ".ohllrrlo....orllrrro.......",
  "ohlrrrrrdo...orlrkWrro......",
  "ohlrrdddo...orrrrkkrrk......",
  "ohlrdooo....orrrrwwwwo......",
  "ohlrdo.....olrrwwwwoooooo...",
  "ohlrro....olrrrwwwhhhhhhloo.",
  ".ohlrro...olrrrwwlllllllhlo.",
  ".ohlrrro..olrrrwwrrrrrrrroo.",
  "..ohlrrrorlrrrwwrdrllllho...",
  "...ohlrrrllrrrwwrdrllho.....",
  "....odlrrrlrrrwwrdrlho......",
  ".....oddrolrrrwwrdrho.......",
  "......odrollrrrwddho........",
  ".......ooohlrrrdwwoo........",
  "........ohlrrrrrdwwo........",
  "........odlrrrrrdoro........",
  ".......oddrrrrdooolllo......",
  ".......odrrrrrrllllllo......",
  ".......ooooooooooooooo......",
];
export const SQUIRREL_FLARE: Pose[] = [
  { rows: FLARE_0, at: [19, 11] },
  { rows: FLARE_1, at: [12, 17] },
  { rows: FLARE_2, at: [13, 13] },
];
// The granny's thrown slipper (terlik), 9×5, toe to the RIGHT; spun in quarter turns while
// it flies. A backless mule like the red ones on her feet: open heel showing the insole,
// red toe box lit on top, dark sole, outlined all round so it reads at every rotation.
export const SLIPPER: string[] = [
  "....oooo.",
  ".ooooXxxo",
  "oeeeXxxxo",
  "oEEEEEEEo",
  ".ooooooo.",
];

// 7×9 hazelnut; hang it by its stem at (3, 0).
export const NUT: string[] = [
  "...G...",
  "..oGo..",
  ".ogggo.",
  "oggGggo",
  "oGbgbGo",
  "onybbbo",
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
  "oyWYYYo",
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
  "...oYYYyyyyjYYYYYjYYYYYMo...",
  "...oYYyyyYjYYYYYYjYYYYjMo...",
  "..oYYYyyYYjYYYYYYYjYjjjMMo..",
  "..oYYyyYYjYYYYYYYYjjjjjjMo..",
  "..oYYjYYYjYYYYYYYYjjjjjmMo..",
  "..oYYjYYYjYYYYYYjjjjjmmmMo..",
  "..oYYjYYYjYYYYYjjjjjmmmmMo..",
  "...oYYjYYYjYYYjjjjjmmmmMo...",
  "...oYYjYYYjjjjjjjmmmmmmMo...",
  "...oYYYjYYYjjjjjmmmmmmMMo...",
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
  "........ovvvxvvvvvvVo.......",
  ".......ovvvvvvvvxvvvVo......",
  ".......ovvvvxiiiiiiiVo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvVopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvVooo..obo...",
  ".........ozoooooooEEo.obo...",
  "........ozezzzzzozoEEoono...",
  ".......ozeeeeeeozezoEEobo...",
  ".......ozeeeeeezozezoEobo...",
  ".......oozeeeeeezozezoono...",
  "......ozozeeeeeeewozeEooo...",
  ".....ozeozeeeeeeewzoEoppo...",
  ".....oozzozeeeeeeweEoopPo...",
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
  ".......ovvvvvvvvxvvvVo......",
  ".......ovvvvxiiiiiiiVo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvVopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvVooo..obo...",
  ".........ozoooooooEEo.obo...",
  "........ozezzzzzozoEEoono...",
  ".......ozeeeeeeozezoEEobo...",
  ".......ozeeeeeezozezoEobo...",
  "........ozeeeeeezozezoono...",
  ".......oozeeeeeeewozeEooo...",
  ".......oozeeeeeeewzoEoppo...",
  ".......ozozeeeeeeweEoopPo...",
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
  "........ovvvxvvvvvvVo.......",
  ".......ovvvvvvvvxvvvVo......",
  ".......ovvvvxiiiiiiiVo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvVopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvVooo..obo...",
  ".........ozoooooooEEo.obo...",
  "........ozezzzzzozoEEoono...",
  ".......ozeeeeeeozezoEEobo...",
  ".......ozeeeeeezozezoEobo...",
  "........ozeeeeeezozezoono...",
  "........ozeeeeeeewozeEooo...",
  "........ozeeeeeeewzoEoppo...",
  "........oozeeeeeeweEoopPo...",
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
  ".......ovvvvvvvvxvvvVo......",
  ".......ovvvvxiiiiiiiVo.o....",
  "......ovvvvgpooppoopo.ono...",
  "......ovxvvxoppooppoo.obo...",
  "......ovvvvVopkoopkopoobo...",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppPPppo.obo...",
  ".........oVVvvpppppo..ono...",
  "..........oVVvvvVooo..obo...",
  ".........ozoooooooEEo.obo...",
  "........ozezzzzzozoEEoono...",
  ".......ozeeeeeeozezoEEobo...",
  ".......ozeeeeeezozezoEobo...",
  "........ozeeeeeezozezoono...",
  ".......oozeeeeeeewozeEooo...",
  ".......oozeeeeeeewzoEoppo...",
  ".......ozozeeeeeeweEoopPo...",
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
  "........ovvvxvvvvvvVoYjYjYo.",
  ".......ovvvvvvvvxvvVoYjYjYo.",
  ".......ovvvvxiooooiiVojYjo..",
  "......ovvvvgpooppoopooxxxo..",
  "......ovxvvxoppooppoo.ooo...",
  "......ovvvvVopkoopkopoobo...",
  ".......oVvvvpooppoopPoobo...",
  ".......oVVvxpPppppppo.ono...",
  "........oVVvppppkkppo.obo...",
  ".........oVVvvpppppo..ooo...",
  "..........oVVvvvVoooooppo...",
  ".........ozoooooozEozopPo...",
  "........ozezzzzzwwozezooo...",
  ".......ozeeeeeeeeozeeeono...",
  ".......ozeeeeeeeozeeeooo....",
  "........ozeeeeeezozooo......",
  "........ozeeeeeeewozEo......",
  "........ozeeeeeeewzEo.......",
  ".........ozeeeeeeweEo.......",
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
  "........ovvvxvvvvvvVo..ojYYj",
  ".......ovvvvvvvvxvvvVo.ojYjY",
  ".......ovvvvxiooooiiVo.ojYjY",
  "......ovvvvgpooppoopo..oxxYo",
  "......ovxvvxoppooppoo..ooxo.",
  "......ovvvvVopkoopkopo.obo..",
  ".......oVvvvpooppoopPoono...",
  ".......oVVvxpPppppppo.obo...",
  "........oVVvppppkkppoobo....",
  ".........oVVvvpppppoppoo....",
  "..........oVVvvvVooopPoo....",
  ".........ozoooooozozooo.....",
  "........ozezzzzzwozezoo.....",
  ".......ozeeeeeeeeozeooo.....",
  ".......ozeeeeeeeozeeoEo.....",
  "........ozeeeeeezozoEo......",
  "........ozeeeeeeewozEo......",
  "........ozeeeeeeewzEo.......",
  ".........ozeeeeeeweEo.......",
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
  "........ovvvxvvvvvvVoopPpo..",
  ".......ovvvvvvvvxvvvVopPPo..",
  ".......ovvvvxiooooiiVooooo..",
  "......ovvvvgpooppoopooEEEo..",
  "......ovxvvxoppooppooozeeo..",
  ".....oovvvvVopkoopkopozeeo..",
  "....onooVvvvpooppoopPozeeo..",
  "....obooVVvxpPppppppoozeeo..",
  "....obo.oVVvppppkkppoozeeo..",
  "....ono..oVVvvpppppoozeeo...",
  "....obo...oVVvvvVooozeeo....",
  "....obo..ozoooooozozeeeo....",
  "....ono.ozezzzzzwwozeeo.....",
  "....oboozeeeeeeeeozeeoo.....",
  "....oboozeeeeeeeozeeoEo.....",
  "....onozozeeeeeezozoEo......",
  "....ooozozeeeeeeewozEo......",
  "....oppoozeeeeeeewzEo.......",
  "....opPooozeeeeeeweEo.......",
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
  "........ovvvxvvvvvvVo.opPPo.",
  ".......ovvvvvvvvxvvvVoooooo.",
  ".......ovvvvxiooooiiVooEEEo.",
  "......ovvvvgpooppoopo.ozeeo.",
  "......ovxvvxoppooppoo.ozeeo.",
  ".....oovvvvVopkoopkopoozeeo.",
  "....onooVvvvpooppoopPoozeeo.",
  "....obooVVvxpPppppppo.ozeeo.",
  "....obo.oVVvppppkkppoozEeo..",
  "....ono..oVVvvpppppoozeeo...",
  "....obo...oVVvvvVooozeeeo...",
  "....obo..ozoooooozozeeeo....",
  "....ono.ozezzzzzwwozeeo.....",
  "....oboozeeeeeeeeozeeoo.....",
  "....oboozeeeeeeeozeeoEo.....",
  "....onozozeeeeeezozoEo......",
  "....ooozozeeeeeeewozEo......",
  "....oppoozeeeeeeewzEo.......",
  "....opPooozeeeeeeweEo.......",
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
  "........ovvvxvvvvvVopPpo....",
  ".......ovvvvvvvvxvVopPPoo...",
  ".......ovvvvxiiiiiioooolro..",
  "......ovvvvgpooppoooohlrrdo.",
  "......ovxvvxoppooppoohlrrrdo",
  ".....oovvvvVopkoopkoohlrrrdo",
  "....onooVvvvpooppooozohlrrdo",
  "....obooVVvxpxpkppkozzohrdo.",
  "....obo.oVVvppppkkpozeolrrlo",
  "....ono..oVVvvpppppozeorwwro",
  "....obo...oVVvvvVoozeolrwwlo",
  "....obo..ozoooooozozeoorwwro",
  "....ono.ozezzzzzwozeeodrrhho",
  "....oboozeeeeeeeeozeoodrkkho",
  "....oboozeeeeeeeozeeoEorWkho",
  "....onozozeeeeeezozoEoodrhko",
  "....ooozozeeeeeeewozEoodooo.",
  "....oppoozeeeeeeewzEo..o....",
  "....opPooozeeeeeeweEo.......",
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
  "...kKRZKRZKLk...........",
  "....kKRZKRZKLk..........",
  ".....kKRZKRRRLk.kkk.....",
  "......kZZRRQQRLkLLLk....",
  ".......kRRQQRRKLRRKLkkk.",
  "........kRQQRRKKLKKKJIIk",
  ".........kRRRKKKKKWLJJJJ",
  "...k.kkkkkLRKKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKKZZk.k",
  ".kLRZZZKKKKKKKKKKKZZkKk.",
  "kLRZKZZKKKKKKKKKKZZk.k..",
  ".kKZZZKKKKKKKKKKKZk.....",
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
  "RZKRZKLkkkk...kLRRKLkkk.",
  "kRZKRZKRRQLkkkLKKKKKJIIk",
  ".kRZKRRQQRRKLLKKKKWLJJJJ",
  "..kRZRRQRRKKKKKKKKKJJkJJ",
  "..kLkLLLLLKKKKKKKKKZZkkk",
  ".kLRZZZKKKKKKKKKKKZZkKk.",
  "kLRZKZZKKKKKKKKKKZZk.k..",
  ".kKZZZKKKKKKKKKKKZk.....",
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
  "..............kLRRKLkkk.",
  ".............kLKKKKKJIIk",
  "..........kkkLKKKKWLJJJJ",
  "...k.kkkkkLLLKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKKZZk.k",
  ".kLRZZZKKKKKKKKKKKZZkKk.",
  "kLRZKZZKRRQQKKKKZZZk.k..",
  ".kKZZZKRQQRKKKKKZZk.....",
  "..kKKkZRRKKZKKKZkk......",
  "...kkZKRZKRJJJIk........",
  "....kKRZKRZKkkk.........",
  "....kLkLkLkLk...........",
  ".....k.k.k.k............",
];
export const CROW_FLY: string[][] = [CROW_1, CROW_2, CROW_3];

// Same flap with a stolen hazelnut in its beak.
const CROW_CARRY_1 = [
  "...kLkLkLkLk............",
  "...kKRZKRZKLk...........",
  "....kKRZKRZKLk..........",
  ".....kKRZKRRRLk.kkk.....",
  "......kZZRRQQRLkLLLk....",
  ".......kRRQQRRKLRRKLkkk.",
  "........kRQQRRKKLKKKJIIk",
  ".........kRRRKKKKKWLJJJJ",
  "...k.kkkkkLRKKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKKZoook",
  ".kLRZZZKKKKKKKKKKKZoynbo",
  "kLRZKZZKKKKKKKKKKZZonbso",
  ".kKZZZKKKKKKKKKKKZk.osso",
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
  "RZKRZKLkkkk...kLRRKLkkk.",
  "kRZKRZKRRQLkkkLKKKKKJIIk",
  ".kRZKRRQQRRKLLKKKKWLJJJJ",
  "..kRZRRQRRKKKKKKKKKJJkJJ",
  "..kLkLLLLLKKKKKKKKKZoook",
  ".kLRZZZKKKKKKKKKKKZoynbo",
  "kLRZKZZKKKKKKKKKKZZonbso",
  ".kKZZZKKKKKKKKKKKZk.osso",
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
  "..............kLRRKLkkk.",
  ".............kLKKKKKJIIk",
  "..........kkkLKKKKWLJJJJ",
  "...k.kkkkkLLLKKKKKKKJJkJ",
  "..kLkLLLLLKKKKKKKKKZoook",
  ".kLRZZZKKKKKKKKKKKZoynbo",
  "kLRZKZZKRRQQKKKKZZZonbso",
  ".kKZZZKRQQRKKKKKZZk.osso",
  "..kKKkZRRKKZKKKZkk...oo.",
  "...kkZKRZKRJJJIk........",
  "....kKRZKRZKkkk.........",
  "....kLkLkLkLk...........",
  ".....k.k.k.k............",
];
export const CROW_CARRY: string[][] = [CROW_CARRY_1, CROW_CARRY_2, CROW_CARRY_3];

// The ultra-rare diamond nut: NUT's silhouette and stem anchor, cut from ice.
export const NUT_DIAMOND: string[] = [
  "...f...",
  "..NfN..",
  ".NfWfN.",
  "NffFfFN",
  "NfDfFDN",
  "NFfFFDN",
  "NFFfDDN",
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
// `turn`: the head points up (climbing), so the hat is turned a quarter left to lie
// back along the skull; its brim then runs down column head[0].
type Slots = { head: [number, number]; neck: [number, number]; front?: [number, number, number, number]; turn?: true };
const SLOTS = new Map<string[], Slots>([
  [IDLE_A, { head: [16, 3], neck: [17, 8] }],
  [IDLE_B, { head: [16, 4], neck: [17, 9] }],
  [RUN_1, { head: [16, 4], neck: [18, 9] }],
  [RUN_2, { head: [16, 5], neck: [18, 10] }],
  [RUN_3, { head: [16, 5], neck: [18, 10] }],
  [RUN_4, { head: [16, 4], neck: [18, 9] }],
  [HAPPY, { head: [16, 3], neck: [14, 7], front: [12, 9, 8, 2] }],
  [CLIMB_1, { head: [7, 3], neck: [13, 6], turn: true }],
  [CLIMB_2, { head: [7, 4], neck: [13, 7], turn: true }],
  [GLIDE_1, { head: [32, 5], neck: [33, 10] }],
  [GLIDE_2, { head: [32, 5], neck: [33, 10] }],
  [DIVE, { head: [29, 10], neck: [26, 14] }],
  [FLARE_0, { head: [28, 3], neck: [30, 7] }],
  [FLARE_1, { head: [13, 9], neck: [15, 14] }],
  [FLARE_2, { head: [18, 3], neck: [19, 8], front: [18, 8, 9, 4] }],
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

// ---------------------------------------------------------------------------
// Coats. Every squirrel frame is drawn in the red coat's fur chars; a coat
// swaps those six colours when the frame is baked. One is rolled per run.

const FUR = "odrlhw";
type FurChar = "o" | "d" | "r" | "l" | "h" | "w";
export type CoatKey = "red" | "white" | "black" | "grey" | "brown" | "tan" | "chocolate" | "gold";
export type Coat = { key: CoatKey } & Record<FurChar, string>;

export const COATS: Coat[] = [
  { key: "red", o: PALETTE.o, d: PALETTE.d, r: PALETTE.r, l: PALETTE.l, h: PALETTE.h, w: PALETTE.w },
  { key: "white", o: "#4a4048", d: "#a8a2ac", r: "#d9d5da", l: "#eeebee", h: "#ffffff", w: "#fff9ee" },
  { key: "black", o: "#08070a", d: "#1a191f", r: "#2b2a32", l: "#45434e", h: "#6c6878", w: "#55525d" },
  { key: "grey", o: "#25252e", d: "#5a5c69", r: "#878a98", l: "#adb0bc", h: "#d3d5dd", w: "#efebe3" },
  { key: "brown", o: "#2b190e", d: "#5c381c", r: "#84542b", l: "#a8733e", h: "#c99a62", w: "#ecd9b8" },
  { key: "tan", o: "#3a2614", d: "#92673a", r: "#ba8d56", l: "#d5ac72", h: "#ecd09c", w: "#f8eed9" },
  { key: "chocolate", o: "#140a05", d: "#341c0e", r: "#502e18", l: "#714528", h: "#93623d", w: "#c4a37f" },
  { key: "gold", o: "#5a3606", d: "#c3830f", r: "#eeb227", l: "#ffd447", h: "#fff2a3", w: "#fff8d6" },
];
export const GOLD_COAT_CHANCE = 0.02;

/** One coat per run: the golden one is rare, the rest equally likely. */
export function pickCoat(rand: () => number): Coat {
  if (rand() < GOLD_COAT_CHANCE) return COATS.at(-1)!;
  return COATS[Math.floor(rand() * (COATS.length - 1))];
}

const coatCache = new Map<string, WeakMap<string[], HTMLCanvasElement>>();

/** `bake` with the coat's colours for the fur chars in `chars` (all six by default). */
export function bakeCoat(rows: string[], coat: Coat, chars = FUR): HTMLCanvasElement {
  if (coat.key === "red") return bake(rows);
  const key = coat.key + chars;
  let byRows = coatCache.get(key);
  if (!byRows) coatCache.set(key, (byRows = new WeakMap()));
  let c = byRows.get(rows);
  if (!c) byRows.set(rows, (c = paint(rows, (ch) => (chars.includes(ch) ? coat[ch as FurChar] : PALETTE[ch]))));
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

/** Squirrel frame + worn accessories in one canvas of size (w + 2*DRESS_PAD) × (h + 2*DRESS_PAD), the frame drawn at (DRESS_PAD, DRESS_PAD). Cached per frame×outfit×coat. */
export function dressed(frame: string[], outfit: Outfit, coat: Coat): HTMLCanvasElement {
  const key = coat.key + "|" + [outfit.head, outfit.neck].map((w) => (w ? `${w.kind}:${w.variant}` : "")).join("|");
  let byOutfit = dressCache.get(frame);
  if (!byOutfit) dressCache.set(frame, (byOutfit = new Map()));
  let c = byOutfit.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = (frame[0]?.length ?? 0) + 2 * DRESS_PAD;
  c.height = frame.length + 2 * DRESS_PAD;
  const g = c.getContext("2d")!;
  g.imageSmoothingEnabled = false;
  const body = bakeCoat(frame, coat);
  g.drawImage(body, DRESS_PAD, DRESS_PAD);
  const slots = SLOTS.get(frame); // unknown frames come back undressed
  for (const wear of slots ? [outfit.neck, outfit.head] : []) {
    if (!wear) continue;
    const { rows, at } = WORN[wear.kind];
    const slot = WEARABLES[wear.kind].slot;
    const [x, y] = slots![slot];
    const img = tint(wear, rows, `${wear.kind}:${wear.variant}`);
    if (slot === "head" && slots!.turn) {
      g.save();
      g.translate(DRESS_PAD + x, DRESS_PAD + y);
      g.rotate(-Math.PI / 2);
      g.drawImage(img, -at[0], -at[1]);
      g.restore();
    } else g.drawImage(img, DRESS_PAD + x - at[0], DRESS_PAD + y - at[1]);
    const f = slot === "neck" && slots!.front;
    if (f) g.drawImage(body, f[0], f[1], f[2], f[3], DRESS_PAD + f[0], DRESS_PAD + f[1], f[2], f[3]);
  }
  byOutfit.set(key, c);
  return c;
}

// ---------------------------------------------------------------------------
// The HUD portrait: a 48×48 front-facing bust, traced from a drawing Osman
// supplied and mirrored left to right. Coat, outfit and a blink are composed
// into one cached canvas.

export const PORTRAIT_SIZE = 48;
const PORTRAIT_EARS = 11; // rows 0..10 are only ears, redrawn over hats so they poke out

const PORTRAIT: string[] = [
  "................................................",
  ".........dd.....................................",
  ".........ddd..................d.................",
  "........ddddo.................dd................",
  "........ddolo................ddoo...............",
  "........ddodod..............dodlo...............",
  "........doddloo.............dodlod..............",
  "........dodorlo.............dodrlo..............",
  "........ddddorlo...........dodrrlo..............",
  ".........dldorlod..........dodrrlod.............",
  ".........dlldorlo.........doddrrrlo.............",
  "........ollldorrlo..oooooooodddrrlo.............",
  "........ollddorrloooddrrrrllooodrro.............",
  "........ollddorrrrdrrrrrrrrrrlloddo.............",
  "........olddoodrrrrrrrrrrrrlrrrlood.............",
  ".......dorldororrrrrrrlrlrlllrlrllod............",
  ".........orooorrrrrrrrrrrlllrllrrrlo............",
  ".........orroorrrrddddrrrrrrlrlrrddo............",
  ".........odrorrrrhwwwhdrrrrrrlrrdhwho...........",
  ".........dodrrrrhwwwwwhdrrrrrrrrrwwwo...........",
  "..........odrrrhwhkkkhwhrrrrrrrrhwkkh...........",
  ".........dodrrrhlkkWWkwhrrrrrrrrhkWkkk..........",
  ".........odddrrhkkkyWkkwrrrrrrrrhkyWkk..........",
  ".........oddrrrhkkkkkkkwhrrrrrrrhkkkkk..........",
  ".........odddrrhkkkkkkkwhrrrrddrrkkkkk..........",
  ".........oddrdrhkrrkkkkhhrrdddddrkkrkh..........",
  "........oddrdrrrhooooohrrrdrrrrrrroohro.........",
  ".......oddrrrrhrrhhhhhrrrrhhrrrhhhrhrrroddddd...",
  ".......oddrrlhhhrrrrrrrrhwwwdrrrrwhrrdddd..d....",
  ".......dodllhhhddddddddddwwwooddowwddhhhod......",
  "......doddlhhhhhhhhhhhhwwwwwwdoowwhhhdddddddd...",
  "......ododllhhhhhhhhhdodwwwwwwdwwwwddhhhoddddd..",
  ".......doddllhhhhhdddwhohwwwwhdhwwdwwdddddddd...",
  "........odddllhhddwwwwwhooooowwoodwwwwlodddd....",
  ".........odddllwwwwwwwwwooooWWWohwwwwhod..ddd...",
  "..........oddrhhhwwwwwwwwoddoooowwwhhod....d....",
  "...........oorrrhhhwwwwwwworrrowwhhrod..........",
  "...........dooorrrhhhhwwwwwooowwhrood...........",
  "...........oddoooodrhhhhdwwwwwdhoodd............",
  ".........doddddddddddhhhhdddddhdddod............",
  ".........oddrdrddddhhhhhhhhhhhhhddlo............",
  ".........odrdrrrrdhhhwhwhhhhhhwwhhro............",
  "........odddrrrrrrrhwwwhwhhwhwwwwrrlo...........",
  ".......doddrrrrrrhhwwwwwwwwwwhwwwwrrod..........",
  "......doddrrrrrrrrwhwwwwwwwhwwhwwhwrlo..........",
  "......dodddrrrrrrrhwwwwwwwwwhwwwwdrrrod.........",
  "......odddrrrrrrdrhhwwwwwwwwwwwwwhdrrdo.........",
  "......odddrdrrrrddrrhwwwwwwwwwwwwhdrrdo.........",
];

// Closed eyes: fur with a lid line, over the open ones (" " keeps the portrait).
const PORTRAIT_BLINK = {
  at: [16, 20],
  rows: [
    "  rrr             rr  ",
    " rrrrr           rrrrr",
    "ddddddd          ddddd",
    "kkkkkkk          kkkkk",
    "rrrrrrr          rrrrr",
    "r  rrrr          rr r ",
  ],
};

// Brim bottom-centre for hats, collar top-centre for neck items.
const PORTRAIT_SLOTS = { head: [23, 12], neck: [23, 38] } as const;

const PORTRAIT_WORN: Record<WearKind, { rows: string[]; at: [number, number] }> = {
  tophat: {
    at: [7, 12],
    rows: [
      "...oooooooo...",
      "...oAAAAAABo..",
      "...oAAAAAABo..",
      "...oAAAAAABo..",
      "...oAAAAAABo..",
      "...oAAAAAABo..",
      "...oAAAAAABo..",
      "...oCCCCCCCo..",
      "...oCCCCCCCo..",
      "...oAAAAAABo..",
      ".oooAAAAAABooo",
      "oAAAAAAAAAAABo",
      "oooooooooooooo",
    ],
  },
  beanie: {
    at: [9, 10],
    rows: [
      "......ooooooo......",
      ".....oCCCCCCCo.....",
      ".....oCCCCCCCo.....",
      "......ooooooo......",
      "....ooAAAAAAAoo....",
      "..ooAAAAAAAAAAABoo.",
      ".oAAAAAAAAAAAAAABo.",
      "oAAAAAAAAAAAAAAAABo",
      "oAAAAAAAAAAAAAAAABo",
      "oCBCBCBCBCBCBCBCBCo",
      "ooooooooooooooooooo",
    ],
  },
  tie: {
    at: [3, 0],
    rows: [
      "ooooooo",
      "oAAAABo",
      ".oAABo.",
      "..oBo..",
      ".oAACo.",
      ".oACAo.",
      "oACAABo",
      "oCAACBo",
      "oAACABo",
      "oACAABo",
      ".oCABo.",
      "..oBo..",
      "...o...",
    ],
  },
  scarf: {
    at: [12, 0],
    rows: [
      "ooooooooooooooooooooooooo",
      "oAACCAACCAACCAACCAACCAABo",
      "oAACCAACCAACCAACCAACCAABo",
      "oBBBBBBBBBBBBBBBBBBBBBBBo",
      ".oooooooooooooooAACCBo...",
      "...............oCCAABo...",
      "...............oAACCBo...",
      "...............oCCAABo...",
      "...............ooooooo...",
      "...............oCoCoCo...",
    ],
  },
  foulard: {
    at: [9, 0],
    rows: [
      "ooooooooooooooooooo",
      "oAAAAAAAAAAAAAAAABo",
      ".oAACAAAAACAAAACBo.",
      "..oAAAACAAAACAABo..",
      "...oACAAAACAAABo...",
      "....oAAACAAACBo....",
      ".....oACAAACBo.....",
      "......oAACABo......",
      ".......oACBo.......",
      "........oBo........",
      ".........o.........",
    ],
  },
};

/** The portrait as a grid of colours ("" = clear), PORTRAIT_SIZE square. Pure, so it can be previewed off-DOM. */
export function portraitPixels(coat: Coat, outfit: Outfit, blink: boolean): string[][] {
  const px = Array.from({ length: PORTRAIT_SIZE }, () => Array<string>(PORTRAIT_SIZE).fill(""));
  const fur = (ch: string) => (FUR.includes(ch) ? coat[ch as FurChar] : PALETTE[ch]);
  const stamp = (rows: readonly string[], x0: number, y0: number, color: (ch: string) => string | undefined, skip = ".") =>
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x];
        const X = x0 + x;
        const Y = y0 + y;
        if (ch === skip || ch === "." || X < 0 || Y < 0 || X >= PORTRAIT_SIZE || Y >= PORTRAIT_SIZE) continue;
        const c = color(ch);
        if (!c) throw new Error(`portrait: unknown palette char "${ch}"`);
        px[Y][X] = c;
      }
    });
  stamp(PORTRAIT, 0, 0, fur);
  if (blink) stamp(PORTRAIT_BLINK.rows, PORTRAIT_BLINK.at[0], PORTRAIT_BLINK.at[1], fur, " ");
  for (const wear of [outfit.neck, outfit.head]) {
    if (!wear) continue;
    const { rows, at } = PORTRAIT_WORN[wear.kind];
    const [x, y] = PORTRAIT_SLOTS[WEARABLES[wear.kind].slot];
    const v = WEARABLES[wear.kind].variants[wear.variant];
    stamp(rows, x - at[0], y - at[1], (ch) => (ch === "A" || ch === "B" || ch === "C" ? v?.[ch] : PALETTE[ch]));
    if (WEARABLES[wear.kind].slot === "head") stamp(PORTRAIT.slice(0, PORTRAIT_EARS), 0, 0, fur);
  }
  return px;
}

const portraitCache = new Map<string, HTMLCanvasElement>();

/** The composed portrait canvas (PORTRAIT_SIZE square). Cached per coat×outfit×blink. */
export function portrait(coat: Coat, outfit: Outfit, blink: boolean): HTMLCanvasElement {
  const key = [coat.key, blink, ...[outfit.head, outfit.neck].map((w) => (w ? `${w.kind}:${w.variant}` : ""))].join("|");
  let c = portraitCache.get(key);
  if (c) return c;
  c = document.createElement("canvas");
  c.width = c.height = PORTRAIT_SIZE;
  const g = c.getContext("2d")!;
  portraitPixels(coat, outfit, blink).forEach((row, y) =>
    row.forEach((fill, x) => {
      if (!fill) return;
      g.fillStyle = fill;
      g.fillRect(x, y, 1, 1);
    }),
  );
  portraitCache.set(key, c);
  return c;
}
