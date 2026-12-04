// Monster sound effects, made with ElevenLabs sound effects (text to sound) for this repository, then trimmed,
// levelled and converted to mono 22 kHz WAV (sprites/assets/monster-sounds/*.wav). Used by the Grumble sprite in the
// sprite library and by the Grumble's Gift Heist scene pack.
import { readFileSync } from "node:fs";
import type { Project } from "../lib/sb3.ts";

// [file name, sound name in Scratch, what it is]
export const MONSTER_SOUNDS: [string, string, string][] = [
  ["squeaky-fart", "squeaky fart", "A short, squeaky fart"],
  ["rumbly-fart", "rumbly fart", "A long, low, wobbly fart"],
  ["big-burp", "big burp", "A big, deep monster burp"],
  ["hiccup-burp", "hiccup", "A tiny hiccup and burp"],
  ["growl", "growl", "A grumpy (not scary) growl"],
  ["roar", "roar", "A big, silly roar"],
  ["snicker", "snicker", "A sneaky 'heh heh heh'"],
  ["munch", "munch", "Noisy munching and a gulp"],
  ["squelch", "squelch", "A slimy splat"],
  ["sneeze", "sneeze", "A huge 'aah-aah-CHOO'"],
  ["snore", "snore", "A rumbling snore and a whistle"],
  ["eek", "eek", "A startled little 'eek!'"],
  ["tummy-rumble", "tummy rumble", "A hungry tummy gurgling"],
  ["whimper", "whimper", "A sad, sorry 'awww'"],
];
export const monsterSoundFile = (file: string) => new URL(`assets/monster-sounds/${file}.wav`, import.meta.url);
/** One of the monster sounds as a Scratch sound, by its Scratch name (e.g. "big burp"). */
export function monsterSound(P: Project, name: string) {
  const s = MONSTER_SOUNDS.find(([, n]) => n === name);
  if (!s) throw new Error(`no monster sound "${name}"`);
  return P.sound(name, readFileSync(monsterSoundFile(s[0])));
}
