# Ember Ledger — Chain 3 Suits, Burn 24 HP

[![make.fun](https://make.fun/badge/best-card-game-20261218-0000.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![rank](https://make.fun/badge/best-card-game-20261218-0000/emasinves0-commits/ember-ledger/rank.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)
[![reward](https://make.fun/badge/best-card-game-20261218-0000/emasinves0-commits/ember-ledger/reward.svg)](https://make.fun/bounty/best-card-game-20261218-0000?utm_source=github&utm_medium=readme&utm_campaign=best-card-game-20261218-0000)

A complete, original card duel that runs offline in a desktop browser from
`game/index.html` — no build step, no network, no library.

## The game

You duel **Vex the ledger-keeper** trick by trick. Her five cards lie
**face-up** on the table: read her counters, bait them out cheap, then chain
the same suit twice in a row to **double your damage**.

- ▲ **Ember** burns ✦ **Thorn** · ✦ Thorn drinks ● **Tide** · ● Tide drowns ▲ Ember
- The right suit is **+3 power**, so a humble ▲4 fells a careless ✦6
- ☾ **Moon** beats every suit and costs its player **2 HP**
- Higher power deals the difference **+1**; a chained suit pays **x2**
- Both duelists start at **24 HP**; first ledger to burn to zero loses

Every card shows its forecast before you commit: how many of her answers it
beats, the best swing and the worst. Vex answers with the cheapest card that
wins, sheds her lowest when she cannot, and only spends a Moon to kill or
when desperate — a rival whose choices you can read and counter.

## Controls

- Mouse: click a card to select it, click again to play it
- Keyboard: `1`–`5` select, `Enter` play, `R` restart

## Layout

- `game/index.html` — table, HUD and card styling
- `game/src/cards.js` — suits, deck, suit cycle
- `game/src/state.js` — match state, trick resolution, forecast
- `game/src/ai.js` — Vex's readable answering brain
- `game/src/render.js` — DOM table, title and end screens
- `game/src/audio.js` — WebAudio card snaps, chain chimes, win flourish
- `game/src/main.js` — input, trick flow, staged screenshot scenes
- `main.ts` — hand-in program: copies `game/` + `screenshots/` to the output
  directory and writes `dossier.json` with `vendor/makefun-game.ts`

Run locally with any static server over `game/`, or hand in with
`MAKEFUN_OUTPUT_DIR=out node main.ts`.
