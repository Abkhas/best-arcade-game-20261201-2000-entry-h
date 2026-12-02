// main.js — boot + 1/60 loop + screen routing for PARCEL PANIC.
// The loop reads input every frame, steps the world, and paints. In shot
// mode (?shot=...) the world is staged frozen and painted twice instead.
import { CANVAS_W, CANVAS_H, SAVE } from './config.js';
import { createWorld, step, pickupParcel, deliverParcels, drinkCoffee, takeShortcut, dumpParcels, crash, restart } from './world.js';
import { createInput } from './input.js';
import { render } from './render.js';
import { shotFromUrl, paintShot } from './shots.js';
import { sfx } from './audio.js';

const canvas = document.getElementById('game');
canvas.width = CANVAS_W;
canvas.height = CANVAS_H;
const ctx = canvas.getContext('2d');

const input = createInput();
input.attach(window);

const staged = shotFromUrl();
let world = staged ? staged.world : createWorld(SAVE.seed);

function applyActions(w, snap) {
  if (snap.pause) { w.paused = !w.paused; return; }
  if (w.screen === 'gameover') {
    if (snap.restart) world = restart(w);
    return;
  }
  if (w.screen === 'decision') {
    if (snap.pick1 || snap.pick2 || snap.pick3) {
      sfx.click();
      w.screen = 'play';
      w.wave = Math.min(20, w.wave + 1);
    }
    return;
  }
  // Play screen.
  if (snap.stack) { if (pickupParcel(w)) sfx.pickup(); }
  if (snap.deliver) { const pay = deliverParcels(w); if (pay > 0) sfx.deliver(); }
  if (snap.coffee) { if (drinkCoffee(w)) sfx.coffee(); }
  if (snap.shortcut) {
    if (w.dumpWindow.active) { if (dumpParcels(w)) sfx.click(); }
    else if (takeShortcut(w)) sfx.click();
  }
  if (snap.restart) world = restart(w);
}

if (staged) {
  // Shot mode: frozen staged frame, painted twice, flag for the driver.
  paintShot(ctx, world, staged.shot);
} else {
  let last = performance.now();
  function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const snap = input.poll();
    applyActions(world, snap);
    step(world, snap, dt);
    // Wave cleared -> decision screen.
    if (world.screen === 'play' && world.timer <= 0) {
      world.screen = 'decision';
      world.timer = SAVE.timer;
    }
    // Boss honk shoves PIP back (audio cue for the phase change).
    if (world.events.includes('boss-honk')) sfx.honk();
    if (world.events.includes('crash') || world.events.includes('gameover')) sfx.crash();
    world.events.length = 0;
    render(ctx, world);
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
