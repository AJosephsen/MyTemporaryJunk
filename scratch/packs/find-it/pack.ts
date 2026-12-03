// The Find It! starter pack: one sprite with 40 Christmas icons scatters a jumble of them over the stage. The ideas
// turn it into a search game: one icon is wanted (shown in the box), click it to score, against the clock, with
// more icons every round.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, tone, mix, env } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { iconCostumes } from "../../sprites/christmas-icons.ts";
import type { Pack } from "../pack.ts";

export const BOX: [number, number] = [197, 126], COUNT = 36;

const svg = (body: string) => `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">${body}</svg>`;
const flakes = Array.from({ length: 60 }, (_, i) => {
  const x = (i * 83 + 17) % 480, y = (i * 47 + 29) % 360;
  return `<g stroke="#ffffff" stroke-width="1.6" opacity="0.8">${[0, 60, 120].map(a => `<path d="M${x} ${y - 4} V${y + 4}" transform="rotate(${a} ${x} ${y})"/>`).join("")}</g>`;
}).join("");
// Pale winter blue with snowflakes, and the box (top right) where the wanted icon is shown.
const backdrop = svg(`<rect width="480" height="360" fill="#d9ecfb"/>${flakes}` +
  `<rect x="398" y="4" width="78" height="76" rx="10" fill="#fffdf6" stroke="#b42335" stroke-width="4"/>` +
  `<rect x="398" y="4" width="78" height="20" rx="10" fill="#b42335"/><rect x="398" y="14" width="78" height="10" fill="#b42335"/>` +
  `<text x="437" y="19" font-family="Sans Serif" font-size="14" font-weight="bold" fill="#fff" text-anchor="middle">FIND</text>`);

export const findIt: Pack = {
  name: "find-it", title: "Find It!", age: "8+",
  about: "One sprite with 40 Christmas icons. The green flag already scatters a jumble of them over the stage: turn it into a search game!",
  works: ["The Icon sprite makes 36 clones, each with a random icon, place, tilt and size: a Christmas jumble."],
  ideas: [
    { id: "wanted", title: "The wanted icon", text: "Pick one icon at random as the target. The jumble has it exactly once (at a random moment while dealing), and the Icon sprite itself shows it in the FIND box." },
    { id: "click", title: "Click to find it", text: "Click the right icon: a point, a chime, and a new jumble. A wrong one just wiggles." },
    { id: "timer", title: "Against the clock", text: "60 seconds to find as many as you can; then the score, and the game stops." },
    { id: "harder", title: "More and more", text: "Each new jumble has 4 more icons, up to 80." },
  ],
  targets: ["Stage", "Icon"],
  build(ideas: string[]): Buffer {
    const P = new Project(), has = (id: string) => ideas.includes(id);
    const B = new Blocks(P).local("role", "i", "spot");
    const { v, eq, gt, add, set, change, whenFlag, whenCloned, whenClicked, whenReceive, hide, show, goto, repeat, random, costumeTo, costumeNumber,
      nextCostume, point, setSize, cloneMyself, define, call, ifThen, ifElse, startSound, broadcast, deleteClone, turn, wait, sayFor, join, stopAll, min } = dsl(B);
    // The jumble: "run without screen refresh", so it appears all at once.
    const count = has("harder") ? v("count") : COUNT;
    define("deal", [
      ...(has("wanted") ? [hide(), set("target", random(1, 40)), set("spot", random(1, count)), set("i", 0)] : []),
      set("role", "icon"),
      repeat(count, [
        goto(random(-220, 220), random(-160, 100)),
        ...(has("wanted") ? [change("i", 1), ifElse(eq(v("i"), v("spot")), [costumeTo(v("target"))], [
          costumeTo(random(1, 40)),
          // Not the target by accident: then the next costume instead.
          ifThen(eq(costumeNumber(), v("target")), [nextCostume()])])] : [costumeTo(random(1, 40))]),
        point(random(60, 120)), setSize(random(70, 110)), cloneMyself()]),
      // The sprite itself shows the target in the box.
      ...(has("wanted") ? [set("role", "box"), costumeTo(v("target")), point(90), setSize(80), goto(...BOX), show()] : []),
    ], { warp: true, x: 20, y: 300 });
    B.script(whenFlag(), [hide(), ...(has("click") ? [set("score", 0)] : []), ...(has("harder") ? [set("count", 24)] : []), call("deal")], 20, 20);
    B.script(whenCloned(), [show()], 20, 200);
    if (has("click")) {
      B.script(whenClicked(), [ifThen(eq(v("role"), "icon"), [ifElse(eq(costumeNumber(), v("target")), [
        startSound("found"), change("score", 1), broadcast("next round")], [
        startSound("nope"), repeat(2, [turn(15), wait(0.05), turn(-15), wait(0.05)])])])], 20, 600);
      // A new round: the old jumble goes, and the sprite in the box deals a new one.
      B.script(whenReceive("next round"), [ifElse(eq(v("role"), "icon"), [deleteClone()], [
        ...(has("harder") ? [set("count", min(80, add(v("count"), 4)))] : []), call("deal")])], 20, 800);
    }
    if (has("timer")) B.script(whenFlag(), [set("time", 60), repeat(60, [wait(1), change("time", -1)]),
      sayFor(join("Time's up! You found ", v("score")), 3), stopAll()], 20, 1000);
    void gt;
    return P.build({
      backdrop: P.costume("snowflakes", backdrop, 240, 180),
      sprites: [P.sprite("Icon", { blocks: B, costumes: iconCostumes(P), layer: 1, visible: false,
        sounds: [P.sound("found", wav(SOUNDS.chime())), P.sound("nope", wav(mix([[0, tone(0.25, 180, 140, env(0.005, 0.1), "square")]], 0.4)))],
        note: "I have 40 costumes: Christmas icons, numbered 1 to 40. I already scatter a jumble of my clones.\n\nIdeas: pick a 'target' (pick random 1 to 40) and show it in the FIND box; when a clone is clicked, check its costume number against the target." })],
      stageNote: "The FIND box is part of the backdrop (top right). The Icon sprite can show the wanted icon there: go to x: 197 y: 126, size 80%.",
      shown: [...(has("click") ? ["score"] : []), ...(has("timer") ? ["time"] : [])],
      shownInRow: true,
    });
  },
};
