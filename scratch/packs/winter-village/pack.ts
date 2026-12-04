// The Winter Village scene pack: a snowy village to play with. Two backdrops, three houses (each can be any of four),
// a clock tower, pines, the town tree, a lamp, a snowman, a deer, a robin, a bench and a signpost. Snow falls and the
// town tree blinks; everything else is yours to bring to life.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, melody } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { TUNE } from "../christmas-card/pack.ts";
import { villageArt } from "./art.ts";
import { sheetOf, type ScenePack } from "../pack.ts";

export const winterVillage: ScenePack = {
  name: "winter-village", title: "Winter Village", age: "7+",
  about: "A snowy village at night, ready to play with: houses with glowing windows, a clock tower, pines, a town tree, a deer, a robin and more. Move things around, switch costumes, and bring it to life.",
  works: ["Snow falls (the Snow sprite).", "The town tree's lights blink."],
  tries: [
    "Switch the Stage to the dusk backdrop, or change it when a key is pressed.",
    "Give each house another costume: every House sprite can be a red cottage, a blue cottage, a tall house or a bakery.",
    "Make the robin fly: flap (two costumes) and glide from the bench to a rooftop.",
    "Let the deer walk across the village and stop to graze.",
    "Make chimney smoke: clones of the Smoke sprite that rise, grow and fade.",
    "Switch the lamp on when it's clicked, and off again.",
    "Make the snowman wave and say hello when the mouse touches him.",
    "Ring the clock tower's bell every few seconds (it has a 'bell' sound).",
    "Tell a story: who lives in the bakery, and where is the deer going?",
  ],
  build() {
    const P = new Project(), A = villageArt(P);
    const snow = new Blocks(P);
    {
      const { whenFlag, whenCloned, hide, show, goto, forever, wait, cloneMyself, deleteClone, random, until, lt, yPos, changeY, changeX, costumeTo, sin, mul, add, timer, front, setSize } = dsl(snow);
      snow.script(whenFlag(), [hide(), forever([goto(random(-240, 240), 180), costumeTo(random(1, 2)), setSize(random(40, 80)), cloneMyself(), wait(0.2)])], 20, 20);
      snow.script(whenCloned(), [front(), show(), until(lt(yPos(), -175), [changeY(-1.6), changeX(mul(0.6, sin(add(mul(timer(), 140), mul(yPos(), 3)))))]), deleteClone()], 20, 200);
    }
    const tree = new Blocks(P);
    { const { whenFlag, forever, wait, nextCostume } = dsl(tree); tree.script(whenFlag(), [forever([wait(0.6), nextCostume()])], 20, 20); }
    const bell = P.sound("bell", wav(melody([[7, 2], [7, 2], [7, 3]], 70)));
    const houseNote = "I can be any of 4 houses: red cottage, blue cottage, tall house or bakery (my costumes).\n\nTry: switch costume when I'm clicked. Make smoke come out of my chimney with the Smoke sprite.";
    // Placed from back to front (further back = higher up and behind).
    const placed: [string, any][] = [
      ["Clock Tower", { costumes: A.tower, x: -168, y: -22, sounds: [bell], note: "I have a 'bell' sound.\n\nTry: ring every few seconds: forever, wait, start sound (bell)." }],
      ["Pine A", { costumes: [A.pines[1], A.pines[0], A.pines[2]], x: 218, y: -12, note: "I have 3 costumes: tall pine, small pine, pine with lights." }],
      ["House A", { costumes: [A.houses[2], A.houses[0], A.houses[1], A.houses[3]], x: 28, y: -30, note: houseNote }],
      ["House B", { costumes: [A.houses[0], A.houses[1], A.houses[2], A.houses[3]], x: -78, y: -52, note: houseNote }],
      ["House C", { costumes: [A.houses[3], A.houses[0], A.houses[1], A.houses[2]], x: 138, y: -58, note: houseNote }],
      ["Pine B", { costumes: [A.pines[0], A.pines[1], A.pines[2]], x: -222, y: -70, note: "I have 3 costumes: small pine, tall pine, pine with lights." }],
      ["Lamp", { costumes: A.lamp, x: 104, y: -100, note: "I have 2 costumes: lit and dark.\n\nTry: when I'm clicked, next costume." }],
      ["Town Tree", { blocks: tree, costumes: A.townTree, x: -8, y: -104, note: "My lights already blink (2 costumes).\n\nTry: blink faster, or only when it's dark." }],
      ["Bench", { costumes: A.bench, x: 150, y: -128 }],
      ["Robin", { costumes: A.robin, x: 138, y: -96, sounds: [P.sound("tweet", wav(SOUNDS.blip()))], note: "I have 2 costumes: sit and flap, and a 'tweet' sound.\n\nTry: flap (next costume in a loop) and glide to a rooftop." }],
      ["Snowman", { costumes: A.snowman, x: -128, y: -128, note: "I have 2 costumes: snowman and wave.\n\nTry: wave when the mouse-pointer touches me." }],
      ["Deer", { costumes: A.deer, x: 60, y: -150, note: "I have 2 costumes: stand and graze.\n\nTry: walk across the village (change x in a loop), then graze." }],
      ["Signpost", { costumes: A.sign, x: -208, y: -140 }],
      ["Pine C", { costumes: [A.pines[0], A.pines[1], A.pines[2]], x: 214, y: -150, note: "I have 3 costumes: small pine, tall pine, pine with lights." }],
      ["Smoke", { costumes: A.smoke, x: 0, y: 0, visible: false, note: "I'm a puff of smoke, hidden for now.\n\nTry: go to a chimney, make clones that rise (change y), grow (change size) and fade (change ghost effect), then delete." }],
      ["Snow", { blocks: snow, costumes: A.flake, visible: false, note: "I already make the snow fall.\n\nTry: more snow (a shorter wait), or a snowstorm: change x by more." }],
    ];
    const sprites = placed.map(([name, o], i) => P.sprite(name, { layer: i + 1, ...o }));
    const sb3 = P.build({ backdrop: A.backdrops, sprites, stageSounds: [P.sound("music", wav(melody(TUNE, 132, [-12, -15, -19, -12])))],
      stageNote: "I have 2 backdrops: village at night and village at dusk, and a 'music' sound.\n\nTry: switch backdrop when the space key is pressed. Play the music forever." });
    return { sb3, sheet: sheetOf(P, A.backdrops, sprites) };
  },
};
