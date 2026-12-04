// The Elf Workshop scene pack: a warm workshop with two elves (four poses each), a workbench, toys, gifts, a sack, a
// fireplace, a cuckoo clock and a sleeping cat. The fire flickers and the cat breathes; the rest is yours.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, melody, tone, mix, env } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { TUNE } from "../christmas-card/pack.ts";
import { workshopArt } from "./art.ts";
import { sheetOf, type ScenePack } from "../pack.ts";

export const elfWorkshop: ScenePack = {
  name: "elf-workshop", title: "Elf Workshop", age: "7+",
  about: "A cosy workshop the night before Christmas: two elves with four poses each, a workbench, eight toys, gifts, a sack, a crackling fire, a cuckoo clock and a sleeping cat.",
  works: ["The fire flickers (three costumes).", "The cat breathes in its sleep."],
  tries: [
    "Make an elf hammer: switch between the 'stand' and 'hammer' costumes in a loop, with the 'tap' sound.",
    "Change the toy on the bench when it's clicked: each Toy sprite has 8 costumes.",
    "Let an elf walk to the sack with a gift (glide), and fill the sack (switch to 'full sack').",
    "Make the cuckoo pop out every few seconds, with its 'cuckoo' sound.",
    "Wake the cat: when it's clicked, it says 'Meow!' and the elves cheer.",
    "Paint a toy: change its colour effect when the paintbrush touches it.",
    "Add sparkles: clones of the Sparkle sprite that pop up around a finished toy.",
    "Switch to the green workshop backdrop for a second room.",
    "Make a toy factory game: drag toys into gifts, count them, beat the clock.",
  ],
  build() {
    const P = new Project(), A = workshopArt(P);
    const fire = new Blocks(P), cat = new Blocks(P);
    { const { whenFlag, forever, wait, nextCostume } = dsl(fire); fire.script(whenFlag(), [forever([wait(0.15), nextCostume()])], 20, 20); }
    { const { whenFlag, forever, wait, nextCostume } = dsl(cat); cat.script(whenFlag(), [forever([wait(1.2), nextCostume()])], 20, 20); }
    const tap = P.sound("tap", wav(SOUNDS.pop())), cuckoo = P.sound("cuckoo", wav(mix([[0, tone(0.22, 880, 880, env(0.01, 0.08))], [0.28, tone(0.3, 698, 698, env(0.01, 0.1))]], 0.6)));
    const elfNote = "I have 4 costumes: stand, wave, hammer and cheer, and a 'tap' sound.\n\nTry: hammer in a loop: switch costume to hammer, start sound (tap), wait, switch costume to stand, wait.";
    const toyNote = "I have 8 costumes: robot, train, teddy, rocket, duck, car, drum and blocks.\n\nTry: when I'm clicked, next costume.";
    const giftNote = "I have 4 costumes: red, green, blue and purple gifts.";
    const placed: [string, any][] = [
      ["Clock", { costumes: A.clock, x: 208, y: 104, sounds: [cuckoo], note: "I have 2 costumes: clock and cuckoo, and a 'cuckoo' sound.\n\nTry: forever: wait 5 seconds, switch costume to cuckoo, start sound, wait 1, switch back." }],
      ["Fireplace", { blocks: fire, costumes: A.fireplace, x: -150, y: -96, note: "My fire already flickers (3 costumes)." }],
      ["Workbench", { costumes: A.bench, x: 112, y: -104 }],
      ["Toy A", { costumes: A.toys, x: 62, y: -30, note: toyNote }],
      ["Toy B", { costumes: [A.toys[1], ...A.toys.filter((_, i) => i !== 1)], x: 130, y: -30, note: toyNote }],
      ["Tool", { costumes: A.tools, x: 96, y: -16, note: "I have 2 costumes: hammer and paintbrush.\n\nTry: follow the mouse-pointer, and paint a toy you touch (change color effect)." }],
      ["Elf A", { costumes: [A.elfGreen[2], A.elfGreen[0], A.elfGreen[1], A.elfGreen[3]], x: -18, y: -122, sounds: [tap], note: elfNote }],
      ["Elf B", { costumes: [A.elfRed[1], A.elfRed[0], A.elfRed[2], A.elfRed[3]], x: 212, y: -132, sounds: [tap], note: elfNote }],
      ["Sack", { costumes: [A.sack[1], A.sack[0]], x: -78, y: -140, note: "I have 2 costumes: full sack and empty sack." }],
      ["Cat", { blocks: cat, costumes: A.cat, x: -168, y: -152, sounds: [P.sound("meow", wav(mix([[0, tone(0.45, 520, 780, env(0.05, 0.18))]], 0.5)))], note: "I already breathe in my sleep, and I have a 'meow' sound.\n\nTry: when I'm clicked, say 'Meow!' and play it." }],
      ["Gift A", { costumes: A.gifts, x: 48, y: -152, note: giftNote }],
      ["Gift B", { costumes: [A.gifts[2], A.gifts[0], A.gifts[1], A.gifts[3]], x: 104, y: -158, note: giftNote }],
      ["Sparkle", { costumes: A.sparkle, visible: false, note: "I'm a sparkle, hidden for now (2 costumes: small and big).\n\nTry: go to a toy, show, grow and shrink, hide. Or make clones all around it." }],
    ];
    const sprites = placed.map(([name, o], i) => P.sprite(name, { layer: i + 1, ...o }));
    const sb3 = P.build({ backdrop: A.backdrops, sprites, stageSounds: [P.sound("music", wav(melody(TUNE, 132, [-12, -15, -19, -12])))],
      stageNote: "I have 2 backdrops: workshop and green workshop, and a 'music' sound.\n\nTry: play the music forever. Switch backdrop when the space key is pressed." });
    return { sb3, sheet: sheetOf(P, A.backdrops, sprites) };
  },
};
