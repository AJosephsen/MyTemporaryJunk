// The Grumble's Gift Heist scene pack: Grumble the gremlin tiptoes through a living room at night. The tree, the
// gifts, the cookies, a sleeping elf guard and a sleeping dog are all there, with costumes for whatever happens next:
// taken gifts, a bare tree, a full sack, a barking dog, the lights coming on, and a change of heart.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, melody, tone, noise, mix, env } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { heistArt } from "./art.ts";
import { monsterSound } from "../../sprites/monster-sounds.ts";
import { sheetOf, type ScenePack } from "../pack.ts";

export const giftHeist: ScenePack = {
  name: "gift-heist", title: "Grumble's Gift Heist", age: "7+",
  about: "Grumble the grumpy gremlin tiptoes through the living room at night. Will he take the presents, strip the tree and eat the cookies? Will the dog wake up? Or will he change his mind? You decide. With silly monster sounds: snickers, munches, burps, farts, snores and more.",
  works: ["Grumble tiptoes back and forth (two sneaking costumes).", "The dog breathes in its sleep."],
  tries: [
    "Steer Grumble yourself with the arrow keys, instead of his own walk.",
    "Take a gift: when Grumble touches a Gift, the gift hides and the Sack gets fuller (next costume). He can 'rub hands' and snicker.",
    "Strip the tree: when Grumble touches it, switch it to 'half bare', then 'bare'.",
    "Eat the cookies: Grumble munches (his 'munch' sound), the Cookies switch to 'crumbs', and then ... a big burp.",
    "Sneaky sounds: a squeaky fart now and then while Grumble tiptoes. Does it wake the dog?",
    "The guard dog: if Grumble comes too close, the dog wakes, barks, and Grumble is 'caught'.",
    "Lights on! Click the lamp: it switches on, the backdrop changes to 'lights on', the elf is 'shocked', and the Alert shows '!'.",
    "The getaway: when the sack is full, switch to 'the lair' backdrop and hide the room's things.",
    "A change of heart: Grumble looks 'sorry', then 'happy', and brings everything back. Show the heart, and let the elf cheer.",
    "Make it a game: take all three gifts before the elf wakes up (a countdown).",
  ],
  build() {
    const P = new Project(), A = heistArt(P);
    const g = new Blocks(P), dog = new Blocks(P);
    { const { whenFlag, goto, point, setRotationStyle, forever, move, wait, ifElse, ifThen, eq, gt, lt, costumeName, costume, xPos } = dsl(g);
      g.script(whenFlag(), [setRotationStyle("left-right"), goto(-60, -126), point(90), costume("sneak 1"), forever([
        move(4), wait(0.15), ifElse(eq(costumeName(), "sneak 1"), [costume("sneak 2")], [costume("sneak 1")]),
        ifThen(gt(xPos(), 190), [point(-90)]), ifThen(lt(xPos(), -190), [point(90)])])], 20, 20); }
    { const { whenFlag, forever, costume, wait } = dsl(dog); dog.script(whenFlag(), [forever([costume("asleep"), wait(1), costume("breathe"), wait(1)])], 20, 20); }
    // Grumble's sounds were made with ElevenLabs sound effects (see sprites/monster-sounds.ts).
    const grumbleSounds = ["snicker", "eek", "whimper", "munch", "big burp", "squeaky fart", "rumbly fart", "sneeze", "growl", "tummy rumble"].map(n => monsterSound(P, n));
    const woof = P.sound("woof", wav(mix([[0, tone(0.16, 260, 140, env(0.005, 0.06), "saw")], [0, noise(0.12, 0.3, 0.1, env(0.005, 0.04), 32)], [0.24, tone(0.16, 280, 150, env(0.005, 0.06), "saw")], [0.24, noise(0.12, 0.3, 0.1, env(0.005, 0.04), 33)]], 0.6)));
    // A sneaky little tune: short low notes, tiptoeing up and down.
    const sneak = melody([[-5, 0.5], [null, 0.5], [-2, 0.5], [null, 0.5], [0, 0.5], [null, 0.5], [-2, 0.5], [null, 0.5], [-5, 0.5], [null, 0.5], [-2, 0.5], [0, 0.5], [3, 1], [2, 1],
      [-5, 0.5], [null, 0.5], [-2, 0.5], [null, 0.5], [0, 0.5], [null, 0.5], [-2, 0.5], [null, 0.5], [2, 0.5], [0, 0.5], [-2, 0.5], [-4, 0.5], [-5, 2]], 150);
    const giftNote = "I have 4 costumes: red, green, blue and purple gifts.\n\nTry: when I'm touching Grumble, hide, and tell the Sack to get fuller (broadcast).";
    const placed: [string, any][] = [
      ["Tree", { costumes: A.tree, x: -166, y: -106, note: "I have 3 costumes: decorated, half bare and bare.\n\nTry: when Grumble touches me, next costume." }],
      ["Cookies", { costumes: A.cookies, x: 0, y: -44, note: "I have 2 costumes: cookies and milk, and crumbs.\n\nTry: when Grumble touches me, switch costume to crumbs." }],
      ["Lamp", { costumes: A.lamp, x: 214, y: -100, note: "I have 2 costumes: off and on.\n\nTry: when I'm clicked, switch on, switch the backdrop to 'lights on', and broadcast 'caught'." }],
      ["Elf Guard", { costumes: A.guard, x: 104, y: -124, sounds: [monsterSound(P, "snore")], note: "I have 4 costumes: asleep, stand, shocked and cheer, and a 'snore' sound.\n\nTry: snore forever while I'm asleep. When I receive 'caught', switch costume to shocked." }],
      ["Gift A", { costumes: A.gifts, x: -108, y: -150, note: giftNote }],
      ["Gift B", { costumes: [A.gifts[2], A.gifts[0], A.gifts[1], A.gifts[3]], x: -206, y: -160, note: giftNote }],
      ["Gift C", { costumes: [A.gifts[1], A.gifts[0], A.gifts[2], A.gifts[3]], x: -150, y: -168, note: giftNote }],
      ["Sack", { costumes: A.sack, x: 44, y: -152, note: "I have 3 costumes: empty sack, half full and full sack.\n\nTry: when I receive 'got one', next costume. Or follow Grumble around." }],
      ["Dog", { blocks: dog, costumes: A.dog, x: 158, y: -162, sounds: [woof, monsterSound(P, "snore")], note: "I already breathe in my sleep. I have 4 costumes: asleep, breathe, awake and bark, and 2 sounds: 'woof' and 'snore'.\n\nTry: if the distance to Grumble is less than 60, wake up and bark!" }],
      ["Grumble", { blocks: g, costumes: A.grumble, x: -60, y: -126, rotationStyle: "left-right", sounds: grumbleSounds,
        note: "I already tiptoe back and forth. I have 7 costumes: sneak 1, sneak 2, grab, rub hands, caught, sorry and happy, " +
          "and 10 sounds: snicker, eek, whimper, munch, big burp, squeaky fart, rumbly fart, sneeze, growl and tummy rumble.\n\n" +
          "Try: move me with the arrow keys. Snicker when I grab a gift. Munch the cookies, then burp! When I'm caught: eek. For a happy ending: whimper, sorry, then happy." }],
      ["Alert", { costumes: A.alert, visible: false, x: 0, y: 60, note: "I'm hidden for now. I have 3 costumes: !, ? and heart.\n\nTry: show above someone's head for a second (go to them, change y by 70)." }],
    ];
    const sprites = placed.map(([name, o], i) => P.sprite(name, { layer: i + 1, ...o }));
    const sb3 = P.build({ backdrop: A.backdrops, sprites, stageSounds: [P.sound("sneaky tune", wav(sneak)), P.sound("alarm", wav(SOUNDS.zing()))],
      stageNote: "I have 3 backdrops: room at night, lights on, and the lair; and 2 sounds: 'sneaky tune' and 'alarm'.\n\nTry: play the sneaky tune forever. Switch to 'lights on' when Grumble is caught." });
    return { sb3, sheet: sheetOf(P, A.backdrops, sprites) };
  },
};
