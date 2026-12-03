// The Snowball Fight starter pack: snowmen pop up behind three snow forts, and you move along the bottom. The ideas
// add throwing, hits and a score, a countdown, and snowmen that throw back.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, melody, noise, tone, mix, env } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { art, FORT_X } from "./art.ts";
import type { Pack } from "../pack.ts";

export const PLAYER_Y = -145, FORTS_Y = -30, DOWN_Y = -30, UP_Y = 40;

export const snowballFight: Pack = {
  name: "snowball-fight", title: "Snowball Fight", age: "8+",
  about: "Snowmen pop up behind three snow forts. You can already run along the bottom with the arrow keys: now make it a snowball fight!",
  works: ["The arrow keys move the player left and right.", "Three snowmen pop up behind the forts and duck down again, at random times."],
  ideas: [
    { id: "throw", title: "Throw snowballs", text: "Space throws a snowball: the player makes a clone of the Snowball sprite, and the clone flies up from the player." },
    { id: "hit", title: "Hits and a score", text: "A snowball that touches a snowman splats. If the snowman is up (above its fort) it's a hit: a point, and a surprised snowman." },
    { id: "timer", title: "A countdown", text: "You have 30 seconds. When the time is up, the player says the score and the game stops." },
    { id: "throwback", title: "Snowmen throw back", text: "A snowman that is up sometimes throws an ice ball down. If it hits you, you lose a point." },
  ],
  targets: ["Stage", "Player", "Snowball", "Snowman", "Iceball"],
  build(ideas: string[]): Buffer {
    const P = new Project(), A = art(P), has = (id: string) => ideas.includes(id);
    const sound = (name: string, samples: Float32Array) => P.sound(name, wav(samples));

    // Player: moving already works.
    const player = new Blocks(P);
    {
      const { whenFlag, whenKey, goto, forever, ifThen, key, changeX, costume, cloneOf, wait, set, change, repeat, sayFor, join, v, stopAll } = dsl(player);
      player.script(whenFlag(), [goto(0, PLAYER_Y), costume("ready"), ...(has("hit") ? [set("score", 0)] : []), forever([
        ifThen(key("right arrow"), [changeX(6)]), ifThen(key("left arrow"), [changeX(-6)])])], 20, 20);
      if (has("throw")) player.script(whenKey("space"), [costume("throw"), cloneOf("Snowball"), wait(0.2), costume("ready")], 20, 300);
      if (has("timer")) player.script(whenFlag(), [set("time", 30), repeat(30, [wait(1), change("time", -1)]),
        sayFor(join("Time's up! Score: ", v("score")), 2), stopAll()], 20, 500);
    }
    // Snowman: popping up already works.
    const snowman = new Blocks(P);
    {
      const { whenFlag, whenCloned, hide, show, goto, forever, wait, random, glide, xPos, cloneMyself, ifThen, touching, costume, change, startSound, gt, yPos, set, cloneOf, and } = dsl(snowman);
      snowman.script(whenFlag(), [hide(), ...FORT_X.flatMap(x => [goto(x, DOWN_Y), cloneMyself()])], 20, 20);
      snowman.script(whenCloned(), [costume("snowman"), show(), forever([
        wait(random(1, 3)), startSound("pop up"), glide(0.3, xPos(), UP_Y), wait(random(1, 2)), glide(0.3, xPos(), DOWN_Y)])], 20, 300);
      // Hit only counts when the snowman is up (when it's down, the fort is in the way).
      if (has("hit")) snowman.script(whenCloned(), [forever([ifThen(and(touching("Snowball"), gt(yPos(), 0)), [
        costume("hit"), startSound("ouch"), change("score", 1), wait(0.5), costume("snowman")])])], 20, 600);
      if (has("throwback")) snowman.script(whenCloned(), [forever([wait(random(2, 5)), ifThen(gt(yPos(), 0), [
        set("throw x", xPos()), cloneOf("Iceball")])])], 20, 800);
    }
    // Snowball: no code yet.
    const snowball = new Blocks(P);
    if (has("throw")) {
      const { whenFlag, whenCloned, hide, show, goTo, startSound, until, gt, yPos, changeY, deleteClone, ifThen, touching, costume, wait } = dsl(snowball);
      snowball.script(whenFlag(), [hide()], 20, 20);
      snowball.script(whenCloned(), [goTo("Player"), costume("ball"), show(), startSound("throw"),
        until(gt(yPos(), 170), [changeY(9),
          ...(has("hit") ? [ifThen(touching("Snowman"), [costume("splat"), startSound("splat"), wait(0.15), deleteClone()])] : [])]),
        deleteClone()], 20, 140);
    }
    // Iceball: no code yet.
    const iceball = new Blocks(P);
    if (has("throwback")) {
      const { whenFlag, whenCloned, hide, show, goto, v, until, lt, yPos, changeY, ifThen, touching, change, deleteClone, startSound } = dsl(iceball);
      iceball.script(whenFlag(), [hide()], 20, 20);
      iceball.script(whenCloned(), [goto(v("throw x"), 20), show(), until(lt(yPos(), -170), [changeY(-6),
        ifThen(touching("Player"), [startSound("brr"), change("score", -1), deleteClone()])]), deleteClone()], 20, 140);
    }

    const tune = melody([[7, 0.5], [9, 0.5], [12, 1], [9, 0.5], [7, 0.5], [4, 1], [5, 0.5], [7, 0.5], [9, 0.5], [7, 0.5], [4, 2]], 160);
    return P.build({
      backdrop: A.backdrop,
      stageSounds: [sound("win", tune)],
      stageNote: "The Stage has a 'win' sound. Idea: play it when the time is up, or when you reach 10 points.",
      sprites: [
        P.sprite("Snowman", { blocks: snowman, costumes: A.snowman, sounds: [sound("pop up", SOUNDS.blip()), sound("ouch", mix([[0, tone(0.25, 900, 500, env(0.005, 0.08))]], 0.6))],
          layer: 1, visible: false, x: 0, y: DOWN_Y,
          note: "I already pop up and down (my clones do).\n\nI have a 'hit' costume and an 'ouch' sound.\nIdea: when a clone touches the Snowball and is up (y position > 0), switch to 'hit', play 'ouch', change score by 1, wait, and switch back." }),
        P.sprite("Forts", { costumes: A.forts, layer: 2, x: 0, y: FORTS_Y,
          note: "I'm the three snow forts. I stand in front of the snowmen, so they can hide behind me. No code needed." }),
        P.sprite("Iceball", { blocks: iceball, costumes: A.iceball, layer: 3, visible: false,
          note: "I'm for the snowmen to throw.\n\nIdea: a snowman that is up sets 'throw x' to its x position and makes a clone of me. My clone goes to x: (throw x) y: 20 and falls; if it touches the Player, the score goes down." }),
        P.sprite("Snowball", { blocks: snowball, costumes: A.snowball, sounds: [sound("throw", noise(0.25, 0.2, 0.8, env(0.02, 0.08), 21)), sound("splat", SOUNDS.thump())],
          layer: 4, visible: false,
          note: "I have a 'ball' and a 'splat' costume, and 'throw' and 'splat' sounds.\n\nIdea: when I start as a clone, go to the Player, show, and move up (change y) until I'm at the top; then delete this clone." }),
        P.sprite("Player", { blocks: player, costumes: A.player, sounds: [sound("brr", mix([[0, tone(0.4, 300, 220, (t: number) => env(0.01, 0.15)(t) * (1 + 0.6 * Math.sin(t * 160)), "square")]], 0.5))],
          layer: 5, x: 0, y: PLAYER_Y, rotationStyle: "don't rotate",
          note: "The arrow keys already move me.\n\nI have a 'throw' costume.\nIdea: when space is pressed, switch to 'throw', create a clone of Snowball, wait a moment, switch back to 'ready'." }),
      ],
      shown: [...(has("hit") ? ["score"] : []), ...(has("timer") ? ["time"] : [])],
    });
  },
};
