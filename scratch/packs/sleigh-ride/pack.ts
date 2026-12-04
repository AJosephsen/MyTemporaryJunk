// The Sleigh Ride scene pack: a sleigh and two reindeer in the night sky. The reindeer gallop, the sleigh bobs and
// the clouds drift past, so it already looks like flying. Rooftops, gifts, an owl, a moon and stars are ready to use.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, melody } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { TUNE } from "../christmas-card/pack.ts";
import { sleighArt } from "./art.ts";
import { sheetOf, type ScenePack } from "../pack.ts";

export const sleighRide: ScenePack = {
  name: "sleigh-ride", title: "Sleigh Ride", age: "7+",
  about: "A sleigh ride through the night: a sleigh, galloping reindeer (one with a glowing red nose), drifting clouds, a moon, an aurora sky, a rooftop skyline, snowy rooftops with chimneys, an owl, and gifts on parachutes.",
  works: ["The reindeer gallop (three costumes each).", "The sleigh bobs gently up and down.", "The clouds drift past and come round again."],
  tries: [
    "Steer the sleigh: move it up and down with the arrow keys (the reindeer can follow it).",
    "Drop gifts: when space is pressed, a clone of the Gift sprite falls from the sleigh. Use the 'parachute gift' costume!",
    "Score a point when a gift touches a rooftop's chimney.",
    "Make the rooftops slide past underneath, like the clouds do.",
    "Switch the Stage to the rooftops backdrop.",
    "Make the stars twinkle (two costumes) and send a shooting star across the sky now and then.",
    "Let the owl fly past: flap (two costumes) and glide across.",
    "Change the moon to a crescent, or make it rise slowly.",
    "Play the sleigh bells when the sleigh moves (it has a 'bells' sound).",
  ],
  build() {
    const P = new Project(), A = sleighArt(P);
    const drift = (speed: number) => { const B = new Blocks(P), { whenFlag, forever, changeX, ifThen, lt, xPos, setX } = dsl(B);
      B.script(whenFlag(), [forever([changeX(-speed), ifThen(lt(xPos(), -300), [setX(300)])])], 20, 20); return B; };
    const gallop = (delay: number) => { const B = new Blocks(P), { whenFlag, forever, wait, nextCostume } = dsl(B);
      B.script(whenFlag(), [forever([wait(delay), nextCostume()])], 20, 20); return B; };
    const sleigh = new Blocks(P);
    { const { whenFlag, forever, repeat, changeY } = dsl(sleigh); sleigh.script(whenFlag(), [forever([repeat(12, [changeY(0.5)]), repeat(12, [changeY(-0.5)])])], 20, 20); }
    const cloudNote = "I already drift past and come round again. I have 3 costumes.\n\nTry: drift faster or slower (the number in change x).";
    const deerNote = "I already gallop (3 costumes).\n\nTry: follow the sleigh: forever, set y to (y position of Sleigh).";
    const roofNote = "I have 3 costumes: red, blue and yellow roofs, each with a chimney.\n\nTry: slide past like the clouds. Score when a gift touches me.";
    const placed: [string, any][] = [
      ["Moon", { costumes: A.moon, x: 168, y: 104, note: "I have 2 costumes: full moon and crescent." }],
      ["Star", { costumes: A.star, x: -200, y: 140, note: "I have 2 costumes: star and twinkle.\n\nTry: twinkle forever. Make clones all over the sky." }],
      ["Cloud A", { blocks: drift(0.6), costumes: A.clouds, x: 150, y: 20, note: cloudNote }],
      ["Cloud B", { blocks: drift(1), costumes: [A.clouds[1], A.clouds[0], A.clouds[2]], x: -160, y: 96, note: cloudNote }],
      ["Roof A", { costumes: A.roofs, x: -150, y: -178, note: roofNote }],
      ["Roof B", { costumes: [A.roofs[1], A.roofs[0], A.roofs[2]], x: 110, y: -186, note: roofNote }],
      ["Owl", { costumes: A.owl, x: 196, y: -70, sounds: [P.sound("hoot", wav(SOUNDS.whoomp()))], note: "I have 2 costumes: glide and flap.\n\nTry: fly across the sky, flapping." }],
      ["Sleigh", { blocks: sleigh, costumes: A.sleigh, x: -128, y: 18, sounds: [P.sound("bells", wav(melody([[19, 0.5], [19, 0.5], [19, 1], [19, 0.5], [19, 0.5], [19, 1]], 200)))],
        note: "I already bob up and down. I have 2 costumes: sleigh with sack and sleigh, and a 'bells' sound.\n\nTry: move me with the arrow keys." }],
      ["Reindeer", { blocks: gallop(0.12), costumes: A.reindeer, x: -8, y: 34, note: deerNote }],
      ["Lead Reindeer", { blocks: gallop(0.11), costumes: [A.leader[1], A.leader[2], A.leader[0]], x: 104, y: 50, note: deerNote + "\n\nMy nose glows red!" }],
      ["Cloud C", { blocks: drift(1.6), costumes: [A.clouds[2], A.clouds[0], A.clouds[1]], x: 40, y: -84, note: cloudNote }],
      ["Gift", { costumes: A.gifts, visible: false, x: -128, y: 0, note: "I'm hidden for now. I have 5 costumes: four gifts and a parachute gift.\n\nTry: when space is pressed, go to the Sleigh, make a clone that shows and falls (change y by -4) until it touches a Roof." }],
      ["Shooting Star", { costumes: A.shooting, visible: false, x: -200, y: 150, note: "I'm hidden for now.\n\nTry: every few seconds, show, glide across the sky, hide." }],
    ];
    const sprites = placed.map(([name, o], i) => P.sprite(name, { layer: i + 1, ...o }));
    const sb3 = P.build({ backdrop: A.backdrops, sprites, stageSounds: [P.sound("music", wav(melody(TUNE, 132, [-12, -15, -19, -12])))],
      stageNote: "I have 2 backdrops: aurora and rooftops, and a 'music' sound.\n\nTry: switch backdrop when a key is pressed. Play the music forever." });
    return { sb3, sheet: sheetOf(P, A.backdrops, sprites) };
  },
};
