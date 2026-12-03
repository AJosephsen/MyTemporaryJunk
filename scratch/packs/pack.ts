// Starter packs: a project with artwork, sounds and a few scripts that already work, plus ideas to add. No tutorial:
// each idea is a small set of blocks, shown on the packs page. A pack is built from code like the games, as a function
// of the ideas it includes: build([]) is the pack itself, build(all ideas) is a finished example. The page shows, for
// each idea, the scripts that build([idea]) adds to build([]), so the blocks on the page always match working code.
export type Idea = { id: string; title: string; text: string; /** What it teaches, e.g. ["Event", "Loop"]. */ concepts?: string[] };
export type Pack = {
  name: string; title: string; age: string; about: string;
  /** What already works in the pack, as short lines. */
  works: string[];
  ideas: Idea[];
  /** The sprites in the order their scripts are shown. */
  targets: string[];
  build: (ideas: string[]) => Buffer;
};
