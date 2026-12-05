# Jotun Sword bot

Plays [Jotun Sword](https://onelifeleft.itch.io/rpg) in a headless browser whose clock only advances when the bot
steps it. Runs are repeatable (fixed random seed) and the in-game timer is what counts, not real time.

```
npm install
npm run play -- --fresh --fast --until 3   # new game, realms 1-3, no drawing (about 8x real time)
npm run play -- --until 9 --headed          # continue from state/save.json in a visible browser
npm run check                         # type check
```

## Files

| File | Purpose |
|---|---|
| `config.json` | Target splits, tactics and upgrade weights: the knobs to adjust |
| `src/browser.ts` | Opens the itch.io page, finds the game build, fixes the seed, restores saves, adds a read-only state hook |
| `src/bot.ts` | Fight tactic, navigation, shopping and the play loop |
| `src/cli.ts` | Command line |
| `state/` (ignored) | `log.jsonl` (one line per lair, purchase and realm), `save.json`, `last.png` |

## How it plays

- Attacks are automatic in a lair; the sword swings left or right only. The bot stands so the target sits on the
  sword point (`tactics.strikeAt`, 0 = nearest hit point, 1 = farthest), turns with Space when needed, and steps away
  from monsters about to touch it.
- After each realm it spends gold at open temples, best `weight / cost` first.

## Speed

`--fast` turns canvas drawing into no-ops and gives the per-pixel terrain painter a 1x1 buffer. The game logic is
unchanged; only screenshots are lost.

## Limits

The state hook uses the minified names of game build v9. A new upload of the game will likely rename them; the bot
then fails at start-up and `src/browser.ts` (HOOK) needs updating.
