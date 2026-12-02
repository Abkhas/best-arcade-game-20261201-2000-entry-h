[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-h/rank.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/Abkhas/best-arcade-game-20261201-2000-entry-h/reward.svg)](https://make.fun/competitions/best-arcade-game-20261201-2000)

# PARCEL PANIC

A courier on a bike in a golden-hour cartoon city. Stack parcels up to 3, deliver them to the glowing gold door — every delivery pays, but **one crash drops everything you stacked**. The more you stack, the bigger the pay, the bigger the risk.

**One rule, ten seconds:** STACK THE PARCELS — DELIVER THEM ALL. ONE CRASH DROPS EVERYTHING.

## The risk economy

- **[SPACE] STACK +1** — pick up another parcel. Pay rises to ×3, but a crash loses the whole stack.
- **[D] DELIVER NOW** — bank the stack at the gold door. Safe now, small pay.
- **[C] COFFEE** — spend 1 coffee to sprint 5 seconds. Coffee comes from deliveries. Sprint drains BATTERY; battery 0 stalls the bike for 3 seconds.
- **[X] ALLEY SHORTCUT** — save 10 seconds through the alley, but it is full of taxis and potholes.
- **[X] DUMP 2 PARCELS** — when the 8-second window is open, dump 2 parcels to slip through a gap, or keep them and miss the delivery window.

## The boss

**THE GRIDLOCK** — a living pile-up led by a bus with a grinning grille. It cycles SNAIL (crawls, blocks the road) → HONK (its horn shoves you back) → PILE-UP (cars stack three high — alley or die). HP 7/9 on the lead bus. Taxis are the second threat: 4 coming, counted, with distance ticking down.

## The waves

20 named waves, FIRST SHIFT to DAWN DELIVERY. Wave 14 GOLDEN HOUR is the save state: SCORE 214,860 · BEST 214,860 · RUNS 17 · LIVES 3 · PARCELS 3 · BATTERY 71%.

## Controls

Arrows / WASD to ride, SPACE stack, D deliver, C coffee, X shortcut / dump, P pause, R instant restart.

## Shots

1. `01-cover.jpg` — live play, WAVE 14 GOLDEN HOUR, RUSH HOUR! ×3
2. `02-decision.jpg` — WAVE CLEAR, PICK 1 OF 3
3. `03-gameover.jpg` — GAME OVER, TAXI HIT, proof ledger sums to 214,860
4. `04-gridlock.jpg` — THE GRIDLOCK in PILE-UP, and the same street at DAWN

Serve locally with `node serve.ts` (port 8085), then open http://localhost:8085/.
