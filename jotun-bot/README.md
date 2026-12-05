# Jotun Sword bot

Plays [Jotun Sword](https://onelifeleft.itch.io/rpg) in a headless browser whose clock only advances when the bot
steps it. Runs are repeatable (fixed random seed) and the in-game timer is what counts, not real time.

```
npm install
npm run play -- --fresh --fast --until 3   # new game, realms 1-3, no drawing (about 8x real time)
npm run play -- --until 9 --headed          # continue from state/save.json in a visible browser
npm run play -- --fast --from realm2 --until 3   # start from the snapshot taken when realm 2 was cleared
npm run saves                         # list snapshots
npm run plan -- --multi 2             # damage and Strength/Fury needed per realm to match the record (needs state/places.jsonl: npm run -s places -- --fast --from realm4 | grep '^{' > state/places.jsonl)
npm run play -- --fast --strategy sword --from realm4 --until 5   # strategies/sword.json over config.json, own folder state/sword
npm run check                         # type check
```

## Files

| File | Purpose |
|---|---|
| `config.json` | Target splits, tactics and the upgrade model: the knobs to adjust |
| `strategies/*.json` | Variations merged over `config.json` with `--strategy NAME` (for example `model.bias` per stat) |
| `src/browser.ts` | Opens the itch.io page, finds the game build, fixes the seed, restores saves, adds a read-only state hook |
| `src/bot.ts` | Fight tactic, navigation, shopping and the play loop |
| `src/cli.ts` | Command line |
| `state/` (ignored) | `log.jsonl` (one line per lair, purchase and realm), `save.json` (latest), `saves/realmN.json` (snapshot when realm N was cleared; `--save-as NAME` adds one at the end of a run), `last.png`, `lairs.jsonl` (per lair visit: monsters, seconds walking in / fighting / walking out, upgrade levels, gold), `shots/` (one screenshot per lair, `game.shotAtMs` into the fight) |

## How it plays

- Attacks are automatic in a lair; the sword swings left or right only. A swing hits a monster once if any of its four
  hit circles overlaps it, so the bot stands near the far edge of reach (`tactics.reachMargin` inside it), which is
  outside touch range. Shooters are targeted first (`shooterPriority`). Movement is chosen by a planner that looks `planSec` ahead at bullets and monsters and can circle around shooters (`orbit`). It turns with Space when needed, steps away from monsters about to touch it (more carefully at
  low health, `lowHpCaution`) and slides up and down while a bullet is in flight (`strafe`) and sidesteps bullets heading its way (`bulletLookahead`, `bulletMargin`).
- Shopping buys the level that raises estimated gold per minute the most per gold spent (`model` in `config.json`),
  and waits until enough levels can be bought at once (`upgrades.minGain`, `minPerTemple`).
- With `retry.variants` a death is undone: the save from before the lair is reloaded and the lair tried again with
  the next tactics variant (logged as `retry-result`). Without it, a single death is retried at once. After a second death in the same lair it grinds: replays the cleared lair with the best measured gold per minute until a worthwhile
  purchase is affordable, then shops and tries again.

## Speed

`--fast` turns canvas drawing into no-ops and gives the per-pixel terrain painter a 1x1 buffer. The game logic is
unchanged. Drawing is switched back on for a moment when the bot takes a fight screenshot.

## Limits

The state hook uses the minified names of game build v9. A new upload of the game will likely rename them; the bot
then fails at start-up and `src/browser.ts` (HOOK) needs updating.
