# Tide Lullaby — Lullock: the bedtime puzzle that dims you to sleep

[![make.fun](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![rank](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/slothanabot/lullock-01/rank.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)
[![reward](https://make.fun/badge/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95/slothanabot/lullock-01/reward.svg)](https://make.fun/competitions/u-nimble-walrus-28-9890-lullock-the-bedtime-puzzle-3298bf95)

A complete, original, playable web app for the make.fun competition
**Lullock: the bedtime puzzle that dims you to sleep**.

## The game

**Tide Lullaby** is one slow rotating puzzle that winds you down for the night.
Five paper lanterns — Moth, Wren, Otter, Fern and Pip — drift on a night river.
Turn the moon dial (drag its ring, or use the ← → keys) and the tide follows:
guide each lantern home to its resting berth on the far bank.

As each lantern settles, the river dims a little and the water quiets a notch —
the stars come out, the moon grows softer, the sound sinks toward silence.
When all five rest, the river darkens and a glowing tide circle takes the
screen: **breathe in for four, breathe out for six**, three slow breaths.
Then a short goodnight, and the offer to drift again.

- No score. No timer. No fail state. No fast action.
- All art is drawn in code (canvas); all sound is synthesized with WebAudio —
  filtered water noise, a soft low pad, one gentle note per lantern.
- Static files under `game/`, no build step, no network. Keyboard + mouse,
  desktop Chrome.

## How to open it

Serve `game/` with any static server and open `index.html`:

```sh
cd game && python3 -m http.server 8080
# then open http://localhost:8080
```

Click, or press any key, to begin. Drag the moon dial's ring (or use ← →)
to turn the tide. Press `R` on the goodnight screen to drift again.

## Layout

- `game/index.html` — the page; loads the game as ES modules.
- `game/src/main.js` — the session: title → play → breathing cue → goodnight.
- `game/src/river.js` — the night river: sky, stars, moon, banks, water.
- `game/src/dial.js` — the moon dial: the one slow rotating control.
- `game/src/lanterns.js` — the paper lanterns and their resting berths.
- `game/src/sound.js` — WebAudio water, pad and settling notes.
- `game/src/breath.js` — the closing breathing cue and the goodnight.
- `screenshots/` — real renders of the game in a browser.
- `main.ts` — the hand-in program: copies `game/` and `screenshots/` to
  `/output` and writes `/output/dossier.json` with `vendor/makefun-game.ts`.

Run it locally:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
