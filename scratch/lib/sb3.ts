// Shared builder for Scratch 3 projects (.sb3): blocks, variables, costumes, monitors and zip packaging.
// No packages needed; run scripts with: node --experimental-strip-types --no-warnings <script>.ts
import { createHash } from "node:crypto";
import { layoutScripts } from "./layout.ts";

export type Ref = { id: string };
export type VarRef = { v: string };
export type In = number | string | Ref | VarRef;
export type Call = { proccode: string; args: In[] };

export class Project {
  private uid = 0;
  vars: Record<string, string> = {};
  lists: Record<string, string> = {};
  bcasts: Record<string, string> = {};
  assets: Record<string, string | Buffer> = {};
  /** Scratch extensions used by the project, e.g. "pen". */
  extensions: string[] = [];

  nid(prefix: string) { return `${prefix}${(++this.uid).toString(36)}`; }
  varId(n: string) { return (this.vars[n] ??= this.nid("var")); }
  listId(n: string) { return (this.lists[n] ??= this.nid("list")); }
  bcastId(n: string) { return (this.bcasts[n] ??= this.nid("msg")); }

  costume(name: string, svg: string, cx: number, cy: number) {
    const md5 = createHash("md5").update(svg).digest("hex");
    this.assets[`${md5}.svg`] = svg;
    return { name, dataFormat: "svg", assetId: md5, md5ext: `${md5}.svg`, rotationCenterX: cx, rotationCenterY: cy };
  }

  /** A PNG costume drawn at double resolution (bitmapResolution 2): (cx, cy) is the centre in Stage pixels. */
  bitmap(name: string, png: Buffer, cx: number, cy: number) {
    const md5 = createHash("md5").update(png).digest("hex");
    this.assets[`${md5}.png`] = png;
    return { name, dataFormat: "png", bitmapResolution: 2, assetId: md5, md5ext: `${md5}.png`,
      rotationCenterX: cx * 2, rotationCenterY: cy * 2 };
  }

  /** A sound from a mono 16-bit WAV file (see lib/sound.ts). */
  sound(name: string, wav: Buffer) {
    const md5 = createHash("md5").update(wav).digest("hex");
    this.assets[`${md5}.wav`] = wav;
    const rate = wav.readUInt32LE(24), sampleCount = wav.readUInt32LE(40) / 2;
    return { name, assetId: md5, dataFormat: "wav", format: "", rate, sampleCount, md5ext: `${md5}.wav` };
  }

  sprite(name: string, opts: { blocks?: Blocks; costumes: any[]; sounds?: any[]; layer: number; x?: number; y?: number; visible?: boolean;
    rotationStyle?: "all around" | "left-right" | "don't rotate"; note?: string }) {
    // A block with no parent that does not start a script was created but never placed.
    const strays = Object.values(opts.blocks?.map ?? {}).filter((b: any) => b.parent === null && !b.topLevel);
    if (strays.length) throw new Error(`${name}: ${strays.length} stray blocks (${strays.map((b: any) => b.opcode).join(", ")})`);
    // Place the scripts so they don't overlap in the editor (see lib/layout.ts).
    const right = opts.blocks ? layoutScripts(opts.blocks.map) : 0;
    // A note in the code area (a workspace comment), to the right of the scripts.
    const comments = opts.note ? { [this.nid("note")]: { blockId: null, x: right + 60, y: 40, width: 300,
      height: Math.max(120, 24 + 19 * Math.ceil(opts.note.length / 34) + 19 * (opts.note.match(/\n/g) ?? []).length), minimized: false, text: opts.note } } : {};
    return {
      isStage: false, name, broadcasts: {}, blocks: opts.blocks?.map ?? {}, comments, lists: {},
      // Variables "for this sprite only": every clone gets its own copy.
      variables: Object.fromEntries(Object.entries(opts.blocks?.locals ?? {}).map(([n, id]) => [id, [n, 0]])),
      currentCostume: 0, costumes: opts.costumes, sounds: opts.sounds ?? [], volume: 100, layerOrder: opts.layer, visible: opts.visible ?? true,
      x: opts.x ?? 0, y: opts.y ?? 0, size: 100, direction: 90, draggable: false, rotationStyle: opts.rotationStyle ?? "all around",
    };
  }

  // Assembles project.json and packs it with the costume files.
  build(opts: { backdrop: any | any[]; sprites: any[]; stage?: Blocks; stageSounds?: any[]; stageNote?: string; listValues?: Record<string, (number | string)[]>; shown?: string[]; shownLeft?: number; shownInRow?: boolean }): Buffer {
    const shown = opts.shown ?? [];
    const left = opts.shownLeft ?? 3; // displays in the top left corner; the rest go top right
    shown.forEach(n => this.varId(n));
    const project = {
      targets: [
        {
          isStage: true, name: "Stage",
          variables: Object.fromEntries(Object.entries(this.vars).map(([n, id]) => [id, [n, 0]])),
          lists: Object.fromEntries(Object.entries(this.lists).map(([n, id]) => [id, [n, opts.listValues?.[n] ?? []]])),
          broadcasts: Object.fromEntries(Object.entries(this.bcasts).map(([n, id]) => [id, n])),
          ...(({ blocks, comments }) => ({ blocks, comments }))(this.sprite("Stage", { blocks: opts.stage, costumes: [], layer: 0, note: opts.stageNote })),
          currentCostume: 0, costumes: Array.isArray(opts.backdrop) ? opts.backdrop : [opts.backdrop], sounds: opts.stageSounds ?? [], volume: 100,
          layerOrder: 0, tempo: 60, videoTransparency: 50, videoState: "on", textToSpeechLanguage: null,
        },
        ...opts.sprites,
      ],
      monitors: shown.map((n, i) => ({
        id: this.vars[n], mode: "default", opcode: "data_variable", params: { VARIABLE: n }, spriteName: null,
        // shownInRow: side by side along the top (an estimate of each one's width); otherwise stacked in the top left
        // corner, the rest top right (placed by an estimate of their width, so they stay inside the Stage).
        value: 0, width: 0, height: 0, y: opts.shownInRow ? 5 : 5 + (i < left ? i : i - left) * 27, visible: true,
        x: opts.shownInRow ? 5 + shown.slice(0, i).reduce((w, m) => w + m.length * 7.5 + 70, 0)
          : i < left ? 5 : Math.round(475 - (n.length * 7.5 + 60)),
        sliderMin: 0, sliderMax: 100, isDiscrete: true,
      })),
      extensions: this.extensions,
      meta: { semver: "3.0.0", vm: "0.2.0", agent: "scratch/lib/sb3.ts" },
    };
    const files: Record<string, Buffer> = { "project.json": Buffer.from(JSON.stringify(project)) };
    for (const [name, content] of Object.entries(this.assets)) files[name] = Buffer.from(content);
    return zip(files);
  }
}

/** A sprite on its own (.sprite3): sprite.json and the costume and sound files it uses. Import it in Scratch with
 *  "Upload Sprite". Variables for all sprites that its scripts use are listed under "globals"; see sprites/README.md. */
export function sprite3(P: Project, sprite: any): Buffer {
  const files: Record<string, Buffer> = { "sprite.json": Buffer.from(JSON.stringify(sprite)) };
  for (const a of [...sprite.costumes, ...sprite.sounds]) files[a.md5ext] = Buffer.from(P.assets[a.md5ext]);
  return zip(files);
}

export class Blocks {
  map: Record<string, any> = {};
  /** Variables that belong to this sprite only (name -> id). */
  locals: Record<string, string> = {};
  local(...names: string[]) { for (const n of names) this.locals[n] ??= this.project.nid("lvar"); return this; }
  readonly project: Project;
  constructor(project: Project) { this.project = project; }

  add(opcode: string, inputs: Record<string, any[]> = {}, fields: Record<string, any> = {}, extra: Record<string, any> = {}): Ref {
    const id = this.project.nid("b");
    for (const k of Object.keys(inputs)) if (inputs[k] === undefined) delete inputs[k];
    this.map[id] = { opcode, next: null, parent: null, inputs, fields, shadow: false, topLevel: false, ...extra };
    for (const [name, slot] of Object.entries(inputs))
      for (let i = 1; i < slot.length; i++) {
        const x = slot[i];
        if (typeof x !== "string" || !this.map[x]) continue;
        // A block can only be in one place (TurboWarp's compiler copes with a block used twice; Scratch does not),
        // so a block that is already in use is copied. A stack (SUBSTACK) is copied with the blocks under it.
        const y = this.map[x].parent !== null && this.map[x].parent !== id ? this.copy(x, name.startsWith("SUBSTACK")) : x;
        if (y !== x) inputs[name] = slot.map((v, j) => j === i ? y : v);
        this.map[y].parent = id;
      }
    return { id };
  }

  /** A fresh copy of block `id` with copies of its inputs (and, with `withNext`, of the blocks below it). */
  copy(id: string, withNext = false): string {
    const b = this.map[id], nid = this.project.nid("b");
    const inputs: Record<string, any[]> = {};
    for (const [name, slot] of Object.entries(b.inputs as Record<string, any[]>))
      inputs[name] = slot.map((v, j) => {
        if (j === 0 || typeof v !== "string" || !this.map[v]) return v;
        const c = this.copy(v, name.startsWith("SUBSTACK"));
        this.map[c].parent = nid;
        return c;
      });
    this.map[nid] = { ...structuredClone({ ...b, inputs: {} }), inputs, parent: null, next: null, topLevel: false };
    delete this.map[nid].x; delete this.map[nid].y;
    if (withNext && b.next) { const n = this.copy(b.next, true); this.map[nid].next = n; this.map[n].parent = nid; }
    return nid;
  }

  shadow(opcode: string, fields: Record<string, any>): string {
    return this.add(opcode, {}, fields, { shadow: true }).id;
  }

  chain(stmts: Ref[]): string {
    // A statement that already sits in another script, or earlier in this one, is copied (see add).
    stmts = (stmts as any[]).flat(Infinity);   // a nested list of statements (e.g. ret(...) not spread) is fine
    if (stmts.length === 0) throw new Error("an empty list of blocks");
    const seen = new Set<string>(), out: Ref[] = [];
    stmts.forEach((s, i) => {
      const parent = this.map[s.id].parent;
      // (The first one too: if it already starts or sits in another stack, chaining it here would rewire that one.)
      const copy = seen.has(s.id) || (parent !== null && (i === 0 || parent !== out[i - 1].id));
      out.push(copy ? { id: this.copy(s.id) } : s);
      seen.add(out[i].id);
    });
    stmts = out;
    stmts.forEach((s, i) => {
      const b = this.map[s.id];
      if (i > 0) b.parent = stmts[i - 1].id;
      if (i < stmts.length - 1) b.next = stmts[i + 1].id;
    });
    return stmts[0].id;
  }

  script(hat: Ref, stmts: Ref[], x = 0, y = 0) {
    Object.assign(this.map[hat.id], { topLevel: true, x, y });
    this.chain([hat, ...stmts]);
  }
}

// Block-building helpers bound to one sprite's block map.
export function dsl(B: Blocks) {
  const P = B.project;
  const vid = (name: string) => B.locals[name] ?? P.varId(name);
  const num = (x: In): any[] => {
    if (typeof x === "number") return [1, [4, String(x)]];
    if (typeof x === "string") return [1, [10, x]];
    if ("v" in x) return [3, [12, x.v, vid(x.v)], [4, "0"]];
    return [3, x.id, [4, "0"]];
  };
  const txt = (x: In): any[] => {
    if (typeof x === "number" || typeof x === "string") return [1, [10, String(x)]];
    if ("v" in x) return [3, [12, x.v, vid(x.v)], [10, ""]];
    return [3, x.id, [10, ""]];
  };
  const bool = (r: Ref) => [2, r.id];
  const arith = (op: string) => (a: In, b: In) => B.add(op, { NUM1: num(a), NUM2: num(b) });
  const cmp = (op: string) => (a: In, b: In) => B.add(op, { OPERAND1: txt(a), OPERAND2: txt(b) });
  const logic = (op: string) => (a: Ref, b: Ref) => B.add(op, { OPERAND1: bool(a), OPERAND2: bool(b) });
  const mathop = (fn: string) => (x: In) => B.add("operator_mathop", { NUM: num(x) }, { OPERATOR: [fn, null] });
  // An empty branch (an empty C block) leaves its input out, as Scratch saves it.
  const sub = (stmts: Ref[]): any => { const flat = (stmts as any[]).flat(Infinity); return flat.length ? [2, B.chain(flat)] : undefined; };
  const api = {
    v: (name: string): VarRef => ({ v: name }),
    add: arith("operator_add"), sub: arith("operator_subtract"),
    mul: arith("operator_multiply"), div: arith("operator_divide"),
    lt: cmp("operator_lt"), gt: cmp("operator_gt"), eq: cmp("operator_equals"),
    and: logic("operator_and"), or: logic("operator_or"),
    not: (a: Ref) => B.add("operator_not", { OPERAND: bool(a) }),
    sin: mathop("sin"), cos: mathop("cos"), abs: mathop("abs"),
    floor: mathop("floor"), sqrt: mathop("sqrt"), atan: mathop("atan"), ceiling: mathop("ceiling"),
    mod: (a: In, b: In) => B.add("operator_mod", { NUM1: num(a), NUM2: num(b) }),
    round: (x: In) => B.add("operator_round", { NUM: num(x) }),
    join: (a: In, b: In) => B.add("operator_join", { STRING1: txt(a), STRING2: txt(b) }),
    letterOf: (i: In, s: In) => B.add("operator_letter_of", { LETTER: num(i), STRING: txt(s) }),
    textLength: (s: In) => B.add("operator_length", { STRING: txt(s) }),
    item: (list: string, idx: In) => B.add("data_itemoflist", { INDEX: num(idx) }, { LIST: [list, P.listId(list)] }),
    length: (list: string) => B.add("data_lengthoflist", {}, { LIST: [list, P.listId(list)] }),
    set: (name: string, x: In) => B.add("data_setvariableto", { VALUE: txt(x) }, { VARIABLE: [name, vid(name)] }),
    change: (name: string, x: In) => B.add("data_changevariableby", { VALUE: num(x) }, { VARIABLE: [name, vid(name)] }),
    random: (from: In, to: In) => B.add("operator_random", { FROM: num(from), TO: num(to) }),
    key: (k: string) => B.add("sensing_keypressed", { KEY_OPTION: [1, B.shadow("sensing_keyoptions", { KEY_OPTION: [k, null] })] }),
    touching: (sprite: string) => B.add("sensing_touchingobject", {
      TOUCHINGOBJECTMENU: [1, B.shadow("sensing_touchingobjectmenu", { TOUCHINGOBJECTMENU: [sprite, null] })] }),
    direction: () => B.add("motion_direction"),
    glide: (secs: In, x: In, y: In) => B.add("motion_glidesecstoxy", { SECS: num(secs), X: num(x), Y: num(y) }),
    goto: (x: In, y: In) => B.add("motion_gotoxy", { X: num(x), Y: num(y) }),
    point: (d: In) => B.add("motion_pointindirection",
      { DIRECTION: typeof d === "number" ? [1, [8, String(d)]] : [3, ...num(d).slice(1, 2), [8, "90"]] }),
    // go to [sprite v]
    goTo: (sprite: string) => B.add("motion_goto", { TO: [1, B.shadow("motion_goto_menu", { TO: [sprite, null] })] }),
    turn: (d: In) => B.add("motion_turnright", { DEGREES: num(d) }),
    turnLeft: (d: In) => B.add("motion_turnleft", { DEGREES: num(d) }),
    deleteAll: (list: string) => B.add("data_deletealloflist", {}, { LIST: [list, P.listId(list)] }),
    addTo: (list: string, x: In) => B.add("data_addtolist", { ITEM: txt(x) }, { LIST: [list, P.listId(list)] }),
    replace: (list: string, idx: In, x: In) => B.add("data_replaceitemoflist", { INDEX: num(idx), ITEM: txt(x) }, { LIST: [list, P.listId(list)] }),
    insertAt: (list: string, idx: In, x: In) => B.add("data_insertatlist", { INDEX: num(idx), ITEM: txt(x) }, { LIST: [list, P.listId(list)] }),
    deleteOf: (list: string, idx: In) => B.add("data_deleteoflist", { INDEX: num(idx) }, { LIST: [list, P.listId(list)] }),
    // item # of (x) in [list v]: its position in the list, 0 when it isn't there
    itemNum: (list: string, x: In) => B.add("data_itemnumoflist", { ITEM: txt(x) }, { LIST: [list, P.listId(list)] }),
    contains: (list: string, x: In) => B.add("data_listcontainsitem", { ITEM: txt(x) }, { LIST: [list, P.listId(list)] }),
    // touching color: a fixed colour "#rrggbb", or a reporter that gives a colour number
    touchingColor: (c: Ref | string) => B.add("sensing_touchingcolor",
      { COLOR: typeof c === "string" ? [1, [9, c]] : [3, c.id, [9, "#ff00ff"]] }),
    // color A is touching color B: only the pixels of my own colour A count (for example a sprite's feet).
    colorTouchingColor: (mine: string, other: string) => B.add("sensing_coloristouchingcolor",
      { COLOR: [1, [9, mine]], COLOR2: [1, [9, other]] }),
    // touching a sprite whose name is worked out while the project runs, e.g. touchingNamed(join("Bubble", color))
    touchingNamed: (name: Ref | VarRef) => B.add("sensing_touchingobject", {
      TOUCHINGOBJECTMENU: [3, num(name)[1], B.shadow("sensing_touchingobjectmenu", { TOUCHINGOBJECTMENU: ["_mouse_", null] })] }),
    // Pen (the project must list "pen" in Project.extensions)
    penClear: () => { if (!P.extensions.includes("pen")) P.extensions.push("pen"); return B.add("pen_clear"); },
    stamp: () => { if (!P.extensions.includes("pen")) P.extensions.push("pen"); return B.add("pen_stamp"); },
    penDown: () => { if (!P.extensions.includes("pen")) P.extensions.push("pen"); return B.add("pen_penDown"); },
    penUp: () => { if (!P.extensions.includes("pen")) P.extensions.push("pen"); return B.add("pen_penUp"); },
    penSize: (n: In) => { if (!P.extensions.includes("pen")) P.extensions.push("pen"); return B.add("pen_setPenSizeTo", { SIZE: num(n) }); },
    penColor: (hex: string) => { if (!P.extensions.includes("pen")) P.extensions.push("pen");
      return B.add("pen_setPenColorToColor", { COLOR: [1, [9, hex]] }); },
    mouseDown: () => B.add("sensing_mousedown"),
    // point towards [sprite v] (or "_mouse_")
    pointTowards: (sprite: string) => B.add("motion_pointtowards", { TOWARDS: [1, B.shadow("motion_pointtowards_menu", { TOWARDS: [sprite, null] })] }),
    // distance to [sprite v] (or "_mouse_")
    distanceTo: (sprite: string) => B.add("sensing_distanceto", { DISTANCETOMENU: [1, B.shadow("sensing_distancetomenu", { DISTANCETOMENU: [sprite, null] })] }),
    timer: () => B.add("sensing_timer"),
    resetTimer: () => B.add("sensing_resettimer"),
    pointToMouse: () => B.add("motion_pointtowards", { TOWARDS: [1, B.shadow("motion_pointtowards_menu", { TOWARDS: ["_mouse_", null] })] }),
    cloneOf: (sprite: string) => B.add("control_create_clone_of", {
      CLONE_OPTION: [1, B.shadow("control_create_clone_of_menu", { CLONE_OPTION: [sprite, null] })] }),
    // create clone of (a reporter or variable holding a sprite name): the menu stays underneath as a shadow.
    cloneOfValue: (x: Ref | VarRef) => B.add("control_create_clone_of", {
      CLONE_OPTION: [3, num(x)[1], B.shadow("control_create_clone_of_menu", { CLONE_OPTION: ["_myself_", null] })] }),
    costumeNumber: () => B.add("looks_costumenumbername", {}, { NUMBER_NAME: ["number", null] }),
    costumeName: () => B.add("looks_costumenumbername", {}, { NUMBER_NAME: ["name", null] }),
    setDragMode: (draggable: boolean) => B.add("sensing_setdragmode", {}, { DRAG_MODE: [draggable ? "draggable" : "not draggable", null] }),
    // Switch costume by a calculated value (a reporter or variable): the menu stays underneath as a shadow.
    costumeTo: (x: Ref | VarRef) => B.add("looks_switchcostumeto",
      { COSTUME: [3, num(x)[1], B.shadow("looks_costume", { COSTUME: ["", null] })] }),
    costume: (name: string) => B.add("looks_switchcostumeto", { COSTUME: [1, B.shadow("looks_costume", { COSTUME: [name, null] })] }),
    show: () => B.add("looks_show"),
    changeX: (n: In) => B.add("motion_changexby", { DX: num(n) }),
    move: (n: In) => B.add("motion_movesteps", { STEPS: num(n) }),
    bounceOnEdge: () => B.add("motion_ifonedgebounce"),
    setX: (n: In) => B.add("motion_setx", { X: num(n) }),
    setY: (n: In) => B.add("motion_sety", { Y: num(n) }),
    xPos: () => B.add("motion_xposition"),
    yPos: () => B.add("motion_yposition"),
    mouseX: () => B.add("sensing_mousex"),
    mouseY: () => B.add("sensing_mousey"),
    // A property of another sprite, e.g. of("y position", "Ball")
    of: (property: string, sprite: string) => B.add("sensing_of",
      { OBJECT: [1, B.shadow("sensing_of_object_menu", { OBJECT: [sprite, null] })] }, { PROPERTY: [property, null] }),
    wait: (secs: In) => B.add("control_wait", { DURATION: num(secs) }),
    stopAll: () => B.add("control_stop", {}, { STOP_OPTION: ["all", null] },
      { mutation: { tagName: "mutation", children: [], hasnext: "false" } }),
    changeY: (n: In) => B.add("motion_changeyby", { DY: num(n) }),
    // Graphic effects: COLOR, FISHEYE, WHIRL, PIXELATE, MOSAIC, BRIGHTNESS, GHOST
    setEffect: (effect: string, n: In) => B.add("looks_seteffectto", { VALUE: num(n) }, { EFFECT: [effect, null] }),
    changeEffect: (effect: string, n: In) => B.add("looks_changeeffectby", { CHANGE: num(n) }, { EFFECT: [effect, null] }),
    clearEffects: () => B.add("looks_cleargraphiceffects"),
    setSize: (n: In) => B.add("looks_setsizeto", { SIZE: num(n) }),
    size: () => B.add("looks_size"),
    nextCostume: () => B.add("looks_nextcostume"),
    changeSize: (n: In) => B.add("looks_changesizeby", { CHANGE: num(n) }),
    back: (layers: number) => B.add("looks_goforwardbackwardlayers", { NUM: num(layers) }, { FORWARD_BACKWARD: ["backward", null] }),
    // Clones
    cloneMyself: () => B.add("control_create_clone_of", {
      CLONE_OPTION: [1, B.shadow("control_create_clone_of_menu", { CLONE_OPTION: ["_myself_", null] })] }),
    whenCloned: () => B.add("control_start_as_clone"),
    deleteClone: () => B.add("control_delete_this_clone"),
    hide: () => B.add("looks_hide"),
    front: () => B.add("looks_gotofrontback", {}, { FRONT_BACK: ["front", null] }),
    say: (m: In) => B.add("looks_say", { MESSAGE: txt(m) }),
    sayFor: (m: In, s: number) => B.add("looks_sayforsecs", { MESSAGE: txt(m), SECS: num(s) }),
    // Sound
    startSound: (name: string) => B.add("sound_play", { SOUND_MENU: [1, B.shadow("sound_sounds_menu", { SOUND_MENU: [name, null] })] }),
    playSoundUntilDone: (name: string) => B.add("sound_playuntildone", { SOUND_MENU: [1, B.shadow("sound_sounds_menu", { SOUND_MENU: [name, null] })] }),
    broadcast: (name: string) => B.add("event_broadcast", { BROADCAST_INPUT: [1, [11, name, P.bcastId(name)]] }),
    broadcastWait: (name: string) => B.add("event_broadcastandwait", { BROADCAST_INPUT: [1, [11, name, P.bcastId(name)]] }),
    forever: (a: Ref[]) => B.add("control_forever", { SUBSTACK: sub(a) }),
    // Custom blocks. warp = "Run without screen refresh": loops inside do not pause between passes.
    // Inputs: write %s in the proccode for each one and name them in args, e.g. define("visit %s %s", ..., { args: ["x", "y"] });
    // read them with arg("x"). Input ids are a0, a1, ... in order, so calls can be built before the definition.
    define: (proccode: string, stmts: Ref[], opts: { warp?: boolean; x?: number; y?: number; args?: string[] } = {}) => {
      const names = opts.args ?? [];
      if (names.length !== (proccode.match(/%s/g) ?? []).length) throw new Error(`${proccode}: ${names.length} args for its %s inputs`);
      const ids = names.map((_, i) => `a${i}`);
      const inputs = Object.fromEntries(names.map((n, i) => [ids[i], [1, B.shadow("argument_reporter_string_number", { VALUE: [n, null] })]]));
      const proto = B.add("procedures_prototype", inputs, {}, { shadow: true, mutation: {
        tagName: "mutation", children: [], proccode, argumentids: JSON.stringify(ids), argumentnames: JSON.stringify(names),
        argumentdefaults: JSON.stringify(names.map(() => "")), warp: String(opts.warp ?? false) } });
      B.script(B.add("procedures_definition", { custom_block: [1, proto.id] }), stmts, opts.x ?? 0, opts.y ?? 0);
    },
    call: (proccode: string, ...values: In[]) => B.add("procedures_call",
      Object.fromEntries(values.map((v, i) => [`a${i}`, txt(v)])), {}, { mutation: {
        tagName: "mutation", children: [], proccode, argumentids: JSON.stringify(values.map((_, i) => `a${i}`)), warp: "false" } }),
    // The value of a custom block's input, inside its definition.
    arg: (name: string) => B.add("argument_reporter_string_number", {}, { VALUE: [name, null] }),
    whenFlag: () => B.add("event_whenflagclicked"),
    setRotationStyle: (style: "all around" | "left-right" | "don't rotate") => B.add("motion_setrotationstyle", {}, { STYLE: [style, null] }),
    whenKey: (k: string) => B.add("event_whenkeypressed", {}, { KEY_OPTION: [k, null] }),
    switchBackdrop: (name: In) => B.add("looks_switchbackdropto", { BACKDROP: typeof name === "string"
      ? [1, B.shadow("looks_backdrops", { BACKDROP: [name, null] })]
      : [3, num(name)[1], B.shadow("looks_backdrops", { BACKDROP: ["", null] })] }),
    whenClicked: () => B.add("event_whenthisspriteclicked"),
    whenStageClicked: () => B.add("event_whenstageclicked"),
    whenReceive: (name: string) => B.add("event_whenbroadcastreceived", {}, { BROADCAST_OPTION: [name, P.bcastId(name)] }),
    ifThen: (c: Ref, a: Ref[]) => B.add("control_if", { CONDITION: bool(c), SUBSTACK: sub(a) }),
    ifElse: (c: Ref, a: Ref[], b: Ref[]) => B.add("control_if_else", { CONDITION: bool(c), SUBSTACK: sub(a), SUBSTACK2: sub(b) }),
    repeat: (n: In, a: Ref[]) => B.add("control_repeat", { TIMES: num(n), SUBSTACK: sub(a) }),
    until: (c: Ref, a: Ref[]) => B.add("control_repeat_until", { CONDITION: bool(c), SUBSTACK: sub(a) }),
    waitUntil: (c: Ref) => B.add("control_wait_until", { CONDITION: bool(c) }),
    stopThis: () => B.add("control_stop", {}, { STOP_OPTION: ["this script", null] },
      { mutation: { tagName: "mutation", children: [], hasnext: "false" } }),
  };

  // ---- Custom blocks with a return value (Scratch has none; this is compiled to plain blocks).
  // Inside the definition, ret(f, value) stores the value in the global "↩ f" and stops the block.
  // A caller runs calls and uses the results right away with compute(...), before any other call can change them.
  // Several results wait on the list "↩ stack", so recursion works (see tests/generator.test.ts: fib).
  // Use warp blocks, so no other script runs between a call and the use of its result.
  const retVar = (proccode: string) => `↩ ${proccode.replace(/ ?%s/g, "")}`;
  const STACK = "↩ stack";
  /** A call to a custom block that returns a value, for compute and retCalls. */
  const fn = (proccode: string, ...args: In[]): Call => ({ proccode, args });
  /** The calls in order, then name = combine(results), then the stack is cleaned up. */
  const runCalls = (calls: Call[], combine: (...values: In[]) => In, store: (x: In) => Ref): Ref[] => {
    const k = calls.length, out: Ref[] = [];
    calls.forEach((c, i) => {
      out.push(api.call(c.proccode, ...c.args));
      if (i < k - 1) out.push(api.addTo(STACK, { v: retVar(c.proccode) }));
    });
    // Result i (of the first k - 1) is item length - (k - 1) + 1 + i of the stack; the last is still in its variable.
    const values: In[] = calls.map((c, i) => i === k - 1 ? { v: retVar(c.proccode) }
      : api.item(STACK, api.add(api.length(STACK), i + 2 - k)));
    out.push(store(combine(...values)));
    for (let i = 0; i < k - 1; i++) out.push(api.deleteOf(STACK, "last"));
    return out;
  };
  // Expression macros: plain arithmetic, so they work anywhere a number goes. Each input is used twice (copied).
  const max = (a: In, b: In): Ref => api.div(api.add(api.add(a, b), api.abs(api.sub(a, b))), 2);
  /** if c1 then a1, else if c2 then a2, ..., else otherwise: nested if/else blocks. */
  function cond(cases: [Ref, Ref[]][], otherwise: Ref[] = []): Ref {
    const [[c, a], ...rest] = cases;
    if (rest.length === 0) return otherwise.length ? api.ifElse(c, a, otherwise) : api.ifThen(c, a);
    return api.ifElse(c, a, [cond(rest, otherwise)]);
  }
  const min = (a: In, b: In): Ref => api.div(api.sub(api.add(a, b), api.abs(api.sub(a, b))), 2);
  return {
    ...api,
    max, min,
    clamp: (x: In, lo: In, hi: In): Ref => max(lo, min(x, hi)),
    /** if c1 then a1, else if c2 then a2, ..., else otherwise: nested if/else blocks. */
    cond,
    /** A value chosen by conditions (Scratch has no "if" reporter): blocks that set variable `name` to the value of the
     *  first case whose test holds, else to `otherwise`. Read it with v(name). */
    choose: (name: string, cases: [Ref, In][], otherwise: In): Ref => cond(cases.map(([c, x]) => [c, [api.set(name, x)]] as [Ref, Ref[]]), [api.set(name, otherwise)]),
    fn,
    /** The last value custom block `proccode` returned. */
    result: (proccode: string) => ({ v: retVar(proccode) }) as VarRef,
    /** Return value from the custom block `proccode` (use inside its definition). */
    ret: (proccode: string, value: In): Ref[] => [api.set(retVar(proccode), value), api.stopThis()],
    /** Run the calls, then set variable `name` to combine(their results). */
    compute: (name: string, calls: Call[], combine: (...values: In[]) => In = x => x): Ref[] =>
      runCalls(calls, combine, x => api.set(name, x)),
    /** Inside custom block `proccode`: run the calls, then return combine(their results). */
    retCalls: (proccode: string, calls: Call[], combine: (...values: In[]) => In = x => x): Ref[] =>
      [...runCalls(calls, combine, x => api.set(retVar(proccode), x)), api.stopThis()],
  };
}

// ---------------------------------------------------------------- zip (store only, no compression)
const CRC = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc32 = (b: Buffer) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export function zip(files: Record<string, Buffer>): Buffer {
  const local: Buffer[] = [], central: Buffer[] = [];
  let offset = 0;
  for (const [name, data] of Object.entries(files)) {
    const n = Buffer.from(name), crc = crc32(data);
    const h = Buffer.alloc(30);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt32LE(crc, 14);
    h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26);
    const c = Buffer.alloc(46);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(20, 4); c.writeUInt16LE(20, 6); c.writeUInt32LE(crc, 16);
    c.writeUInt32LE(data.length, 20); c.writeUInt32LE(data.length, 24); c.writeUInt16LE(n.length, 28);
    c.writeUInt32LE(offset, 42);
    local.push(h, n, data); central.push(c, n);
    offset += 30 + n.length + data.length;
  }
  const cd = Buffer.concat(central), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(central.length / 2, 8); end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(cd.length, 12); end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, cd, end]);
}
