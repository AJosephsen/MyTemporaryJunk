// Six very basic starter packs. Kids add only a few blocks per idea, and each idea teaches one thing: events
// ("when ... "), loops (repeat, forever), conditions (if, wait until) and looks (costumes, say, effects).
import { Project, Blocks, dsl } from "../lib/sb3.ts";
import { wav, melody } from "../lib/sound.ts";
import { SOUNDS } from "../sprites/effects.ts";
import { iconCostumes } from "../sprites/christmas-icons.ts";
import { art as cardArt } from "./christmas-card/art.ts";
import { TUNE } from "./christmas-card/pack.ts";
import { basicArt } from "./basic-art.ts";
import type { Pack } from "./pack.ts";

const C = 0, A = 9, F = 5;
const tune = () => melody(TUNE, 132, [C - 12, A - 24, F - 24, C - 12]);
type D = ReturnType<typeof dsl>;
// Blocks for a sprite: the given scripts, plus a function per idea that adds its scripts when the idea is in.
function blocks(P: Project, has: (id: string) => boolean, parts: Record<string, (d: D, B: Blocks) => void>) {
  const B = new Blocks(P), d = dsl(B);
  for (const [id, add] of Object.entries(parts)) if (id === "base" || has(id)) add(d, B);
  return B;
}

// ---------------------------------------------------------------- 1 Magic Present
export const magicPresent: Pack = {
  name: "magic-present", title: "Magic Present", age: "6+",
  about: "A present on the table. What's inside? Make it wobble, open, and pop out a surprise.",
  works: ["The green flag closes the present and hides the toy."],
  ideas: [
    { id: "open", title: "Open it", concepts: ["Event", "Looks"], text: "When the present is clicked, it pops open, waits a second, and closes again." },
    { id: "wobble", title: "Wobble first", concepts: ["Loop"], text: "Before it opens, it wobbles: repeat 6 times, turn right a little, then left." },
    { id: "toy", title: "A surprise inside", concepts: ["Event", "Looks"], text: "When it opens, it broadcasts 'surprise'. The Toy sprite (40 costumes!) picks a random costume, rises out of the present, and hides again." },
    { id: "empty", title: "Sometimes empty", concepts: ["Condition"], text: "One time in four the present is empty: if pick random 1 to 4 = 1, say 'Empty! Try again.', else broadcast 'surprise'." },
  ],
  targets: ["Present", "Toy"],
  build(ideas) {
    const P = new Project(), A = basicArt(P), has = (id: string) => ideas.includes(id);
    const open = (d: D) => {
      const { costume, startSound, wait, broadcast, ifElse, eq, random, sayFor } = d;
      const surprise = has("toy") ? (has("empty") ? [ifElse(eq(random(1, 4), 1), [sayFor("Empty! Try again.", 1)], [broadcast("surprise")])] : [broadcast("surprise")]) : [];
      return [costume("open"), startSound("pop"), ...surprise, wait(has("toy") ? 1.5 : 1), costume("closed")];
    };
    const present = blocks(P, has, {
      base: ({ whenFlag, costume, point }, B) => B.script(whenFlag(), [costume("closed"), point(90)], 20, 20),
      open: (d, B) => B.script(d.whenClicked(), [
        ...(has("wobble") ? [d.repeat(6, [d.turn(10), d.wait(0.05), d.turn(-10), d.wait(0.05)])] : []), ...open(d)], 20, 200),
    });
    const toy = blocks(P, has, {
      base: ({ whenFlag, hide }, B) => B.script(whenFlag(), [hide()], 20, 20),
      toy: ({ whenReceive, goto, costumeTo, random, show, repeat, changeY, wait, hide }, B) =>
        B.script(whenReceive("surprise"), [goto(0, -20), costumeTo(random(1, 40)), show(), repeat(10, [changeY(8)]), wait(1), hide()], 20, 200),
    });
    return P.build({
      backdrop: A.livingRoom,
      sprites: [
        P.sprite("Toy", { blocks: toy, costumes: iconCostumes(P), layer: 1, visible: false, x: 0, y: -20,
          note: "I have 40 costumes: Christmas toys and treats.\n\nIdea: when I receive 'surprise', switch costume to (pick random 1 to 40), show, move up in a repeat loop, wait, hide." }),
        P.sprite("Present", { blocks: present, costumes: A.present, sounds: [P.sound("pop", wav(SOUNDS.pop()))], layer: 2, x: 0, y: -28,
          note: "I have 2 costumes: closed and open, and a 'pop' sound.\n\nEvent idea: when this sprite is clicked, switch costume to open, wait 1 second, switch costume to closed.\nLoop idea: wobble first with repeat 6: turn 10 degrees, then turn back." }),
      ],
    });
  },
};

// ---------------------------------------------------------------- 2 Dancing Penguin
export const dancingPenguin: Pack = {
  name: "dancing-penguin", title: "Dancing Penguin", age: "6+",
  about: "A penguin with four dance moves, and music that already plays. Teach it to dance!",
  works: ["The music plays (the Stage).", "The green flag puts the penguin in the middle."],
  ideas: [
    { id: "dance", title: "Dance!", concepts: ["Event", "Loop", "Looks"], text: "When space is pressed: repeat 8 times, next costume and wait a little. Then stand still again." },
    { id: "steps", title: "Step left and right", concepts: ["Event"], text: "The arrow keys: lean that way (a costume) and take a step (change x)." },
    { id: "wrap", title: "Round the world", concepts: ["Condition", "Loop"], text: "Off one side, back in on the other: forever, if x position > 200 then set x to -200 (and the other way round)." },
    { id: "talk", title: "Say hello", concepts: ["Looks", "Event"], text: "Click the penguin: it changes colour and says 'Merry Christmas!'." },
  ],
  targets: ["Stage", "Penguin"],
  build(ideas) {
    const P = new Project(), A = basicArt(P), has = (id: string) => ideas.includes(id);
    const stage = blocks(P, has, { base: ({ whenFlag, forever, playSoundUntilDone }, B) => B.script(whenFlag(), [forever([playSoundUntilDone("music")])], 20, 20) });
    const penguin = blocks(P, has, {
      base: ({ whenFlag, goto, costume, clearEffects }, B) => B.script(whenFlag(), [goto(0, -60), costume("stand"), clearEffects()], 20, 20),
      dance: ({ whenKey, repeat, nextCostume, wait, costume }, B) => B.script(whenKey("space"), [repeat(8, [nextCostume(), wait(0.2)]), costume("stand")], 20, 200),
      steps: ({ whenKey, costume, changeX }, B) => {
        B.script(whenKey("left arrow"), [costume("left"), changeX(-15)], 20, 400);
        B.script(whenKey("right arrow"), [costume("right"), changeX(15)], 20, 520);
      },
      wrap: ({ whenFlag, forever, ifThen, gt, lt, xPos, setX }, B) =>
        B.script(whenFlag(), [forever([ifThen(gt(xPos(), 200), [setX(-200)]), ifThen(lt(xPos(), -200), [setX(200)])])], 20, 640),
      talk: ({ whenClicked, changeEffect, sayFor }, B) => B.script(whenClicked(), [changeEffect("COLOR", 25), sayFor("Merry Christmas!", 2)], 20, 860),
    });
    return P.build({
      backdrop: cardArt(P).backdrop, stage, stageSounds: [P.sound("music", wav(tune()))],
      stageNote: "I already play the music, forever.",
      sprites: [P.sprite("Penguin", { blocks: penguin, costumes: A.penguin, layer: 1, x: 0, y: -60,
        note: "I have 4 costumes: stand, left, right and flap.\n\nLoop idea: when space is pressed, repeat 8: next costume, wait 0.2 seconds.\nEvent idea: when the arrow keys are pressed, lean and step." })],
    });
  },
};

// ---------------------------------------------------------------- 3 Gingerbread Oven
export const gingerbreadOven: Pack = {
  name: "gingerbread-oven", title: "Gingerbread Oven", age: "7+",
  about: "A gingerbread in the oven, still raw. Bake it, but not too long!",
  works: ["The green flag puts raw dough in the oven, with the oven off."],
  ideas: [
    { id: "bake", title: "Bake it", concepts: ["Event", "Loop", "Looks"], text: "Click the gingerbread: repeat 2 times, wait 1 second and next costume. Raw, golden, burnt!" },
    { id: "again", title: "A new one", concepts: ["Event"], text: "Space puts new dough in: switch costume to dough." },
    { id: "check", title: "Yum or oops?", concepts: ["Condition"], text: "Bake a random time (repeat pick random 1 to 2). Then: if the costume name = burnt, say 'Oops! Burnt!', else say 'Yum!'." },
    { id: "light", title: "The oven light", concepts: ["Event", "Looks"], text: "The gingerbread broadcasts 'bake' when it starts and 'done' when it stops. The oven glows in between." },
  ],
  targets: ["Oven", "Gingerbread"],
  build(ideas) {
    const P = new Project(), A = basicArt(P), has = (id: string) => ideas.includes(id);
    const oven = blocks(P, has, {
      base: ({ whenFlag, costume }, B) => B.script(whenFlag(), [costume("off")], 20, 20),
      light: ({ whenReceive, costume }, B) => {
        B.script(whenReceive("bake"), [costume("on")], 20, 200);
        B.script(whenReceive("done"), [costume("off")], 20, 320);
      },
    });
    const ginger = blocks(P, has, {
      base: ({ whenFlag, costume }, B) => B.script(whenFlag(), [costume("dough")], 20, 20),
      bake: ({ whenClicked, repeat, random, wait, nextCostume, ifElse, eq, costumeName, sayFor, broadcast }, B) => B.script(whenClicked(), [
        ...(has("light") ? [broadcast("bake")] : []),
        repeat(has("check") ? random(1, 2) : 2, [wait(1), nextCostume()]),
        ...(has("light") ? [broadcast("done")] : []),
        ...(has("check") ? [ifElse(eq(costumeName(), "burnt"), [sayFor("Oops! Burnt!", 2)], [sayFor("Yum!", 2)])] : [])], 20, 200),
      again: ({ whenKey, costume }, B) => B.script(whenKey("space"), [costume("dough")], 20, 500),
    });
    return P.build({
      backdrop: A.kitchen,
      sprites: [
        P.sprite("Oven", { blocks: oven, costumes: A.oven, layer: 1, x: 0, y: -30,
          note: "I have 2 costumes: off and on (glowing).\n\nIdea: when I receive 'bake', switch costume to on; when I receive 'done', switch costume to off." }),
        P.sprite("Gingerbread", { blocks: ginger, costumes: A.ginger, layer: 2, x: 0, y: -30,
          note: "I have 3 costumes: dough, golden and burnt.\n\nLoop idea: when I'm clicked, repeat 2: wait 1 second, next costume.\nCondition idea: if costume name = burnt then say 'Oops!' else say 'Yum!'." }),
      ],
    });
  },
};

// ---------------------------------------------------------------- 4 Light the Tree
export const TREE_SPOTS: [number, number][] = [[0, 55], [-22, 20], [22, 20], [-40, -20], [0, -20], [40, -20], [-60, -65], [-20, -65], [20, -65], [60, -65]];
export const lightTheTree: Pack = {
  name: "light-the-tree", title: "Light the Tree", age: "6+",
  about: "A Christmas tree with ten baubles, all switched off. Light them up, and the star shines when they're all on!",
  works: ["The Bauble sprite hangs ten baubles (clones) on the tree, all off."],
  ideas: [
    { id: "light", title: "Light a bauble", concepts: ["Event", "Looks"], text: "Click a bauble: switch costume to (pick random 2 to 4): red, gold or blue." },
    { id: "count", title: "Count them", concepts: ["Condition"], text: "Only an 'off' bauble counts: if costume name = off, change lit by 1. (Set lit to 0 at the start.)" },
    { id: "star", title: "The star", concepts: ["Condition", "Looks"], text: "The star hides, then waits until lit = 10, shows, and says 'Ta-da!'." },
    { id: "twinkle", title: "Twinkle", concepts: ["Loop"], text: "Then the star twinkles forever: next costume, wait a little." },
  ],
  targets: ["Bauble", "Star"],
  build(ideas) {
    const P = new Project(), A = basicArt(P), card = cardArt(P), has = (id: string) => ideas.includes(id);
    const bauble = blocks(P, has, {
      base: ({ whenFlag, whenCloned, hide, goto, cloneMyself, costume, show, set }, B) => {
        B.script(whenFlag(), [hide(), ...(has("count") ? [set("lit", 0)] : []), ...TREE_SPOTS.flatMap(([x, y]) => [goto(x, y), cloneMyself()])], 20, 20);
        B.script(whenCloned(), [costume("off"), show()], 20, 300);
      },
      light: ({ whenClicked, costumeTo, random, ifThen, eq, costumeName, change }, B) => B.script(whenClicked(), [
        ...(has("count") ? [ifThen(eq(costumeName(), "off"), [change("lit", 1)])] : []), costumeTo(random(2, 4))], 20, 420),
    });
    const star = blocks(P, has, {
      star: ({ whenFlag, hide, waitUntil, eq, v, show, sayFor, forever, nextCostume, wait, costume }, B) => B.script(whenFlag(), [
        hide(), costume("star"), waitUntil(eq(v("lit"), 10)), show(), sayFor("Ta-da!", 2), ...(has("twinkle") ? [forever([nextCostume(), wait(0.4)])] : [])], 20, 20),
    });
    return P.build({
      backdrop: card.backdrop,
      sprites: [
        P.sprite("Tree", { costumes: A.tree, layer: 1, x: 0, y: -30, note: "I'm the tree. No code needed." }),
        P.sprite("Bauble", { blocks: bauble, costumes: A.bauble, layer: 2, visible: false,
          note: "I have 4 costumes: off, red, gold and blue. My clones are the ten baubles.\n\nIdea: when I'm clicked, switch costume to (pick random 2 to 4)." }),
        P.sprite("Star", { blocks: star, costumes: card.star, layer: 3, x: 0, y: 98,
          note: "I have 2 costumes: star and sparkle.\n\nIdea: hide, wait until lit = 10, then show and say 'Ta-da!'. Then twinkle forever." }),
      ],
      shown: has("count") ? ["lit"] : [],
    });
  },
};

// ---------------------------------------------------------------- 5 Snowflake Catcher
export const snowflakeCatcher: Pack = {
  name: "snowflake-catcher", title: "Snowflake Catcher", age: "7+",
  about: "Snowflakes fall, and a mitten follows your mouse. Catch them!",
  works: ["Snowflakes fall (clones).", "The mitten follows the mouse."],
  ideas: [
    { id: "catch", title: "Catch!", concepts: ["Condition"], text: "A snowflake touching the mitten is caught: if touching Mitten, change score by 1 and delete this clone." },
    { id: "squish", title: "A happy mitten", concepts: ["Event", "Looks"], text: "A caught snowflake broadcasts 'caught'; the mitten grows a little for a moment." },
    { id: "win", title: "Twenty to win", concepts: ["Condition"], text: "Wait until score = 20, then say 'You win!' and stop." },
    { id: "gold", title: "Gold snowflakes", concepts: ["Condition", "Looks"], text: "One snowflake in eight is gold and worth 5: if pick random 1 to 8 = 1, switch to the gold costume." },
  ],
  targets: ["Mitten", "Snowflake"],
  build(ideas) {
    const P = new Project(), A = basicArt(P), has = (id: string) => ideas.includes(id);
    const mitten = blocks(P, has, {
      base: ({ whenFlag, forever, goTo, set }, B) => B.script(whenFlag(), [...(has("catch") ? [set("score", 0)] : []), forever([goTo("_mouse_")])], 20, 20),
      squish: ({ whenReceive, setSize, wait }, B) => B.script(whenReceive("caught"), [setSize(125), wait(0.1), setSize(100)], 20, 200),
      win: ({ whenFlag, waitUntil, eq, v, sayFor, stopAll }, B) => B.script(whenFlag(), [waitUntil(eq(v("score"), 20)), sayFor("You win!", 2), stopAll()], 20, 340),
    });
    const flake = blocks(P, has, {
      base: (d, B) => {
        const { whenFlag, whenCloned, hide, show, forever, goto, random, cloneMyself, wait, until, lt, yPos, changeY, deleteClone, ifThen, ifElse, touching, change,
          costume, eq, costumeName, startSound, broadcast } = d;
        B.script(whenFlag(), [hide(), forever([goto(random(-220, 220), 180), cloneMyself(), wait(0.6)])], 20, 20);
        B.script(whenCloned(), [
          ...(has("gold") ? [ifElse(eq(random(1, 8), 1), [costume("gold")], [costume("snowflake")])] : []), show(),
          until(lt(yPos(), -170), [changeY(-3), ...(has("catch") ? [ifThen(touching("Mitten"), [
            ...(has("gold") ? [ifElse(eq(costumeName(), "gold"), [change("score", 5)], [change("score", 1)])] : [change("score", 1)]),
            startSound("ting"), ...(has("squish") ? [broadcast("caught")] : []), deleteClone()])] : [])]),
          deleteClone()], 20, 200);
      },
    });
    return P.build({
      backdrop: cardArt(P).backdrop,
      sprites: [
        P.sprite("Snowflake", { blocks: flake, costumes: A.flake, sounds: [P.sound("ting", wav(SOUNDS.chime()))], layer: 1, visible: false,
          note: "I make the falling snowflakes (my clones). I have 2 costumes: snowflake and gold, and a 'ting' sound.\n\nCondition idea: inside the loop, if touching Mitten then change score by 1 and delete this clone." }),
        P.sprite("Mitten", { blocks: mitten, costumes: A.mitten, layer: 2,
          note: "I already follow the mouse.\n\nIdea: wait until score = 20, then say 'You win!'." }),
      ],
      shown: has("catch") ? ["score"] : [],
    });
  },
};

// ---------------------------------------------------------------- 6 Dress the Snowman
export const dressSnowman: Pack = {
  name: "dress-the-snowman", title: "Dress the Snowman", age: "6+",
  about: "A snowman with hats, scarves and noses to choose from. Dress him up with the keyboard!",
  works: ["The snowman says 'Dress me up!' when the green flag is clicked."],
  ideas: [
    { id: "keys", title: "Change clothes", concepts: ["Event", "Looks"], text: "Each piece listens for its own key: H for the hat, S for the scarf, N for the nose. Each one: next costume." },
    { id: "fancy", title: "Like a king", concepts: ["Condition"], text: "After changing the hat: if costume name = crown, say 'Like a king!'." },
    { id: "compliment", title: "Compliments", concepts: ["Condition", "Event"], text: "Click the snowman: if pick random 1 to 2 = 1 say 'Looking good!', else say 'So cool!'." },
    { id: "shuffle", title: "Shuffle", concepts: ["Loop", "Event"], text: "Space broadcasts 'shuffle': every piece repeats 10 times: switch to a random costume and wait a little." },
  ],
  targets: ["Snowman", "Hat", "Scarf", "Nose"],
  build(ideas) {
    const P = new Project(), A = basicArt(P), has = (id: string) => ideas.includes(id);
    const snowman = blocks(P, has, {
      base: ({ whenFlag, sayFor }, B) => B.script(whenFlag(), [sayFor("Dress me up!", 2)], 20, 20),
      compliment: ({ whenClicked, ifElse, eq, random, sayFor }, B) => B.script(whenClicked(), [ifElse(eq(random(1, 2), 1), [sayFor("Looking good!", 2)], [sayFor("So cool!", 2)])], 20, 200),
      shuffle: ({ whenKey, broadcast }, B) => B.script(whenKey("space"), [broadcast("shuffle")], 20, 400),
    });
    const piece = (key: string, n: number, fancy = false) => blocks(P, has, {
      keys: ({ whenKey, nextCostume, ifThen, eq, costumeName, sayFor }, B) => B.script(whenKey(key), [nextCostume(),
        ...(fancy && has("fancy") ? [ifThen(eq(costumeName(), "crown"), [sayFor("Like a king!", 1)])] : [])], 20, 20),
      shuffle: ({ whenReceive, repeat, costumeTo, random, wait }, B) => B.script(whenReceive("shuffle"), [repeat(10, [costumeTo(random(1, n)), wait(0.1)])], 20, 200),
    });
    return P.build({
      backdrop: cardArt(P).backdrop,
      sprites: [
        P.sprite("Snowman", { blocks: snowman, costumes: A.snowBody, layer: 1, x: 0, y: -50,
          note: "Idea: when I'm clicked, if pick random 1 to 2 = 1 then say 'Looking good!' else say 'So cool!'." }),
        P.sprite("Scarf", { blocks: piece("s", 3), costumes: A.scarves, layer: 2, x: 0, y: -46,
          note: "I have 3 costumes: red, green and blue scarves.\n\nIdea: when the S key is pressed, next costume." }),
        P.sprite("Nose", { blocks: piece("n", 3), costumes: A.noses, layer: 3, x: 0, y: -8,
          note: "I have 3 costumes: carrot, button and cherry.\n\nIdea: when the N key is pressed, next costume." }),
        P.sprite("Hat", { blocks: piece("h", 5, true), costumes: A.hats, layer: 4, x: 0, y: 34,
          note: "I have 5 costumes: top hat, bobble hat, crown, party hat and no hat.\n\nIdea: when the H key is pressed, next costume. If costume name = crown, say 'Like a king!'." }),
      ],
    });
  },
};

export const BASIC_PACKS = [magicPresent, dancingPenguin, gingerbreadOven, lightTheTree, snowflakeCatcher, dressSnowman];
