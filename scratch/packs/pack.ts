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

/** A scene pack: mostly artwork. A ready-made scene with lots of sprites and costumes, a script or two so it feels
 *  alive, and a list of things to try (plain words, no blocks). The page shows a sheet of everything in it. */
export type ScenePack = {
  name: string; title: string; age: string; about: string;
  works: string[];
  /** Things to try, as short sentences. */
  tries: string[];
  build: () => { sb3: Buffer; sheet: SheetItem[] };
};
export type SheetItem = { sprite: string; name: string; svg: string };

/** Every costume of a built project's backdrops and sprites, for the sheet on the page. */
export function sheetOf(P: { assets: Record<string, string | Buffer> }, backdrops: any[], sprites: any[]): SheetItem[] {
  const svgOf = (c: any) => String(P.assets[c.md5ext]);
  return [...backdrops.map(c => ({ sprite: "Backdrops", name: c.name, svg: svgOf(c) })),
    ...sprites.flatMap(s => s.costumes.map((c: any) => ({ sprite: s.name, name: c.name, svg: svgOf(c) })))];
}
