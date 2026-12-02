// shots.js — stages the four screenshots from the live game code.
// URL: ?shot=cover|decision|gameover|gridlock&seed=N
// The staged world is frozen (time fixed, seeded rng), painted twice, then
// window.__shotReady is set so the screenshot driver knows the frame is done.
import { createWorld } from './world.js';
import { SAVE } from './config.js';
import { paintPlay, paintDecision, paintGameOver, paintGridlock } from './render.js';

export const SHOTS = {
  cover: { screen: 'play', paint: paintPlay },
  decision: { screen: 'decision', paint: paintDecision },
  gameover: { screen: 'gameover', paint: paintGameOver },
  gridlock: { screen: 'gridlock', paint: paintGridlock },
};

export function stageShot(world, name) {
  const shot = SHOTS[name];
  if (!shot) return null;
  if (name === 'gameover') {
    world.screen = 'gameover';
    world.lives = 0;
    world.deathCause = 'TAXI HIT — YOU CUT ACROSS THE YELLOW LANE';
  } else if (name === 'decision') {
    world.screen = 'decision';
  } else if (name === 'gridlock') {
    world.screen = 'play';
    world.boss.phase = 'PILE-UP';
    world.boss.nextPhase = 'SNAIL';
  } else {
    world.screen = 'play';
  }
  world.time = 0; // frozen frame — deterministic paint
  world.paused = true;
  return shot;
}

export function paintShot(ctx, world, name) {
  const shot = stageShot(world, name);
  if (!shot) return false;
  // Paint twice: the second pass is the frozen frame the driver captures.
  shot.paint(ctx, world);
  shot.paint(ctx, world);
  window.__shotReady = true;
  return true;
}

export function shotFromUrl() {
  const q = new URLSearchParams(window.location.search);
  const shot = q.get('shot');
  const seed = Number(q.get('seed') || SAVE.seed);
  if (!shot || !SHOTS[shot]) return null;
  const world = createWorld(seed);
  // Keep the save state exactly as briefed on every shot.
  world.score = SAVE.score; world.best = SAVE.best; world.runs = SAVE.runs;
  world.lives = SAVE.lives; world.parcels = SAVE.parcels;
  world.battery = SAVE.battery; world.coffee = SAVE.coffee;
  world.timer = SAVE.timer; world.wave = SAVE.wave;
  return { world, shot, seed };
}
