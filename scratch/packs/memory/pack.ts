// The Memory starter pack: 20 cards (10 pairs of Christmas icons) are dealt face down in a grid. The ideas make it a
// memory game: peek, then real pairs (two open at a time; a match stays open), moves and a win, and sounds.
import { Project, Blocks, dsl } from "../../lib/sb3.ts";
import { wav, tone, mix, env } from "../../lib/sound.ts";
import { SOUNDS } from "../../sprites/effects.ts";
import { iconCostumes, cardBack } from "../../sprites/christmas-icons.ts";
import type { Pack } from "../pack.ts";

export const PAIRS = 10, COLS = 5, GAP = 76, LEFT = -152, TOP = 104;
export const BACK = 41;   // the back is the last costume, after the 40 icons

const backdrop = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><rect width="480" height="360" fill="#a51d2d"/>` +
  Array.from({ length: 13 }, (_, i) => `<path d="M${i * 40} 0 V360" stroke="#b9283a" stroke-width="14"/>`).join("") +
  Array.from({ length: 10 }, (_, i) => `<path d="M0 ${i * 40} H480" stroke="#b9283a" stroke-width="14" opacity="0.7"/>`).join("") +
  `<rect x="6" y="6" width="468" height="348" rx="14" fill="none" stroke="#f4d35e" stroke-width="3" stroke-dasharray="10 6"/></svg>`;

export const memory: Pack = {
  name: "memory", title: "Memory", age: "8+",
  about: "Twenty cards with Christmas icons are already dealt face down: ten pairs, shuffled. Turn it into a memory game!",
  works: ["The Card sprite makes a deck of 10 random icons, each twice, then draws the cards from it at random into a 5 × 4 grid, face down.",
    "Each card clone remembers its icon in its own variable, 'face'."],
  ideas: [
    { id: "peek", title: "Peek", text: "Click a card to see its icon for a second." },
    { id: "pairs", title: "Pairs", text: "The real game: open two cards. Two the same stay open; otherwise both turn back. Only two cards can be open at a time." },
    { id: "moves", title: "Moves and a win", text: "Every two cards is a move. When all ten pairs are found, the last card says how many moves it took." },
    { id: "sounds", title: "Sounds and a bounce", text: "A match chimes and the two cards bounce; a miss buzzes." },
  ],
  targets: ["Stage", "Card"],
  build(ideas: string[]): Buffer {
    const P = new Project(), has = (id: string) => ideas.includes(id);
    const B = new Blocks(P).local("face", "state");
    const { v, eq, lt, and, not, add, sub, mul, set, change, whenFlag, whenCloned, whenClicked, whenReceive, hide, show, goto, repeat, until, random,
      costumeTo, setSize, changeSize, cloneMyself, define, call, ifThen, ifElse, deleteAll, addTo, deleteOf, item, length, contains, mod, floor, div,
      wait, broadcastWait, sayFor, join, startSound } = dsl(B);
    // Deal: a deck of pairs, then each card drawn at random from it ("run without screen refresh": all at once).
    define("deal", [
      deleteAll("deck"),
      repeat(PAIRS, [set("pick", random(1, 40)), until(not(contains("deck", v("pick"))), [set("pick", random(1, 40))]),
        addTo("deck", v("pick")), addTo("deck", v("pick"))]),
      set("slot", 0),
      repeat(PAIRS * 2, [
        set("pick", random(1, length("deck"))), set("face", item("deck", v("pick"))), deleteOf("deck", v("pick")),
        goto(add(LEFT, mul(GAP, mod(v("slot"), COLS))), sub(TOP, mul(GAP, floor(div(v("slot"), COLS))))),
        change("slot", 1), cloneMyself()]),
    ], { warp: true, x: 20, y: 260 });
    B.script(whenFlag(), [hide(), ...(has("pairs") ? [set("open", 0), set("pairs", 0)] : []), ...(has("moves") ? [set("moves", 0)] : []), call("deal")], 20, 20);
    B.script(whenCloned(), [costumeTo(BACK), set("state", "down"), setSize(90), show()], 20, 180);
    if (has("peek") && !has("pairs")) B.script(whenClicked(), [costumeTo(v("face")), wait(1), costumeTo(BACK)], 20, 600);
    if (has("pairs")) {
      B.script(whenClicked(), [ifThen(and(eq(v("state"), "down"), lt(v("open"), 2)), [
        set("state", "up"), costumeTo(v("face")), change("open", 1),
        ifElse(eq(v("open"), 1), [set("first", v("face"))], [
          ...(has("moves") ? [change("moves", 1)] : []),
          ifElse(eq(v("face"), v("first")), [broadcastWait("match"), change("pairs", 1),
            ...(has("moves") ? [ifThen(eq(v("pairs"), PAIRS), [sayFor(join("All pairs in ", join(v("moves"), " moves!")), 3)])] : [])],
            [...(has("sounds") ? [startSound("nope")] : []), wait(0.8), broadcastWait("hide")]),
          set("open", 0)]),
      ])], 20, 600);
      // A match stays open; the others turn back.
      B.script(whenReceive("match"), [ifThen(eq(v("state"), "up"), [set("state", "done"),
        ...(has("sounds") ? [startSound("match"), repeat(4, [changeSize(4)]), repeat(4, [changeSize(-4)])] : [])])], 20, 1000);
      B.script(whenReceive("hide"), [ifThen(eq(v("state"), "up"), [set("state", "down"), costumeTo(BACK)])], 20, 1200);
    }
    return P.build({
      backdrop: P.costume("tablecloth", backdrop, 240, 180),
      sprites: [P.sprite("Card", { blocks: B, costumes: [...iconCostumes(P, true), cardBack(P)], layer: 1, visible: false,
        sounds: [P.sound("match", wav(SOUNDS.chime())), P.sound("nope", wav(mix([[0, tone(0.25, 180, 140, env(0.005, 0.1), "square")]], 0.4)))],
        note: "I have 41 costumes: 40 Christmas icons on cards, and the back (costume 41). Each clone knows its icon: the variable 'face'.\n\nIdea: when a clone is clicked, switch costume to (face), wait 1 second, switch costume to 41 (the back)." })],
      shown: [...(has("pairs") ? ["pairs"] : []), ...(has("moves") ? ["moves"] : [])],
      shownInRow: true,
    });
  },
};
