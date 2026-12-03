// The Christmas Card starter pack: a snowy night with a tree, a star, a snowman, a present and a greeting. Snow
// already falls; the ideas bring the card to life one small script at a time.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, melody } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { art as giftArt } from "../../games/gift-factory/art.ts";
import { art } from "./art.ts";
import type { Pack } from "../pack.ts";

// An original little bell tune (four bars), and a quick jingle.
const C = 0, D = 2, E = 4, F = 5, G = 7, A = 9, C2 = 12, D2 = 14, E2 = 16;
export const TUNE: [number | null, number][] = [[G, 1], [E2, 1], [D2, 1], [C2, 1], [A, 1.5], [C2, 0.5], [G, 2], [F, 1], [A, 1], [G, 1], [E, 1], [D, 1], [E, 1], [C, 2]];

export const christmasCard: Pack = {
  name: "christmas-card", title: "Christmas Card", age: "7+",
  about: "A snowy night with a Christmas tree, a star, a snowman, a present and a greeting. The snow already falls: bring the rest of the card to life!",
  works: ["Snow falls: the Snowflake sprite makes clones that drift down."],
  ideas: [
    { id: "blink", title: "Blinking lights", text: "The tree has three costumes with different lights on. Switch costumes forever and the lights blink." },
    { id: "wave", title: "A waving snowman", text: "Click the snowman: he waves and jingles, then puts his arm down again." },
    { id: "star", title: "A twinkling star", text: "The star grows and shrinks forever, and sparkles when you click it." },
    { id: "present", title: "A jumping present", text: "Click the present: it jumps up and comes down in a new colour." },
    { id: "greeting", title: "A growing greeting", text: "The greeting grows in from tiny, then changes to the other greeting every few seconds." },
    { id: "music", title: "Music", text: "The Stage plays the bell tune forever." },
  ],
  targets: ["Stage", "Tree", "Star", "Snowman", "Present", "Greeting", "Snowflake"],
  build(ideas: string[]): Buffer {
    const P = new Project(), A = art(P), has = (id: string) => ideas.includes(id);
    const sound = (name: string, samples: Float32Array) => P.sound(name, wav(samples));

    // Snowflake: already works.
    const snow = new Blocks(P);
    {
      const { whenFlag, whenCloned, hide, show, goto, forever, wait, cloneMyself, deleteClone, random, until, lt, yPos, changeY, changeX, setSize, sin, mul, timer, add } = dsl(snow);
      snow.script(whenFlag(), [hide(), forever([goto(random(-240, 240), 180), cloneMyself(), wait(0.15)])], 20, 20);
      snow.script(whenCloned(), [setSize(random(50, 130)), show(),
        until(lt(yPos(), -175), [changeY(-1.5), changeX(mul(0.6, sin(add(mul(timer(), 150), mul(yPos(), 3)))))]), deleteClone()], 20, 200);
    }
    const tree = new Blocks(P), star = new Blocks(P), snowman = new Blocks(P), present = new Blocks(P), greet = new Blocks(P), stage = new Blocks(P);
    if (has("blink")) { const { whenFlag, forever, wait, nextCostume } = dsl(tree); tree.script(whenFlag(), [forever([wait(0.4), nextCostume()])], 20, 20); }
    if (has("wave")) { const { whenClicked, costume, startSound, wait } = dsl(snowman);
      snowman.script(whenClicked(), [costume("wave"), startSound("jingle"), wait(0.8), costume("snowman")], 20, 20); }
    if (has("star")) { const { whenFlag, whenClicked, forever, repeat, changeSize, costume, startSound, wait } = dsl(star);
      star.script(whenFlag(), [forever([repeat(10, [changeSize(2)]), repeat(10, [changeSize(-2)])])], 20, 20);
      star.script(whenClicked(), [costume("sparkle"), startSound("chime"), wait(0.5), costume("star")], 20, 200); }
    if (has("present")) { const { whenClicked, startSound, repeat, changeY, nextCostume } = dsl(present);
      present.script(whenClicked(), [startSound("pop"), repeat(8, [changeY(6)]), nextCostume(), repeat(8, [changeY(-6)])], 20, 20); }
    if (has("greeting")) { const { whenFlag, setSize, repeat, changeSize, forever, wait, nextCostume } = dsl(greet);
      greet.script(whenFlag(), [setSize(10), repeat(18, [changeSize(5)]), forever([wait(3), nextCostume()])], 20, 20); }
    if (has("music")) { const { whenFlag, forever, playSoundUntilDone } = dsl(stage); stage.script(whenFlag(), [forever([playSoundUntilDone("music")])], 20, 20); }

    const gifts = giftArt(P).gift;
    return P.build({
      backdrop: A.backdrop,
      stage, stageSounds: [sound("music", melody(TUNE, 132, [C - 12, A - 24, F - 24, C - 12]))],
      stageNote: "Idea: play the music forever.\n\nforever\n  play sound (music) until done",
      sprites: [
        P.sprite("Tree", { blocks: tree, costumes: A.tree, layer: 1, x: -130, y: -40,
          note: "I have 3 costumes, each with other lights on.\n\nIdea: make my lights blink: forever, wait a little, then next costume." }),
        P.sprite("Star", { blocks: star, costumes: A.star, sounds: [sound("chime", SOUNDS.chime())], layer: 2, x: -130, y: 72,
          note: "I have a 'sparkle' costume and a 'chime' sound.\n\nIdeas: grow and shrink forever (change size in two repeats), and sparkle when clicked." }),
        P.sprite("Snowman", { blocks: snowman, costumes: A.snowman, sounds: [sound("jingle", melody([[12, 0.5], [16, 0.5], [19, 0.5], [24, 1.5]], 240))], layer: 3, x: 130, y: -70,
          note: "I have a 'wave' costume and a 'jingle' sound.\n\nIdea: when I'm clicked, wave, jingle, wait, and put my arm down again." }),
        P.sprite("Present", { blocks: present, costumes: gifts, sounds: [sound("pop", SOUNDS.pop())], layer: 4, x: -70, y: -138,
          note: "I have 4 costumes: red, green, blue and gold.\n\nIdea: when I'm clicked, jump up, change colour (next costume), and come down." }),
        P.sprite("Greeting", { blocks: greet, costumes: A.greeting, layer: 5, x: 30, y: 128,
          note: "I have 2 costumes: two greetings.\n\nIdea: grow in from tiny at the start, then switch greetings every few seconds." }),
        P.sprite("Snowflake", { blocks: snow, costumes: A.snowflake, layer: 6, visible: false,
          note: "I already work: I make the snow!\n\nTry more snow (a shorter wait) or bigger flakes (a bigger size)." }),
      ],
    });
  },
};
