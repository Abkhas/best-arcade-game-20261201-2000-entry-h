// world.js — PARCEL PANIC state + rules. No DOM here: the same module runs
// in the browser loop and in the node sim, so the sim proves the real game.
import { SAVE, WAVES, BOSS, PROOF, PROOF_TOTAL, DEATH_CAUSES } from './config.js';
import { makeRng } from './random.js';

export const SCREENS = ['play', 'decision', 'gameover'];

export function createWorld(seed = SAVE.seed, overrides = {}) {
  const rng = makeRng(seed);
  const w = {
    seed,
    screen: 'play',
    paused: false,
    time: 0, // seconds since boot (frozen in shot mode)
    wave: SAVE.wave,
    waveName: WAVES[SAVE.wave - 1],
    wavesTotal: SAVE.wavesTotal,
    timer: SAVE.timer,
    nextWaveIn: SAVE.nextWaveIn,
    lastDeliveryIn: SAVE.lastDeliveryIn,
    score: SAVE.score,
    best: SAVE.best,
    runs: SAVE.runs,
    lives: SAVE.lives,
    parcels: SAVE.parcels,
    maxStack: SAVE.maxStack,
    battery: SAVE.battery,
    coffee: SAVE.coffee,
    sprintLeft: 0,
    stalled: 0,
    // PIP the courier, mid-street, basket full.
    pip: { x: 430, y: 470, vx: 0, vy: 0, dir: 1, pedalling: true },
    // Delivery doors down the street; the gold one glows.
    doors: [
      { x: 320, y: 300, lit: false, kind: 'cafe', label: 'CAFÉ' },
      { x: 640, y: 288, lit: true, kind: 'gold', label: 'GOLD DOOR' },
      { x: 1060, y: 306, lit: false, kind: 'shop', label: 'BOOKS' },
    ],
    // Parcels waiting at the depot (left edge, clear of the HUD cards).
    depot: { x: 280, y: 440, parcels: 5 },
    // Taxis: the second threat. Yellow, signed, counted, closing in.
    taxis: [
      { x: 900, y: 430, lane: 1, speed: 150, dist: 12 },
      { x: 1080, y: 500, lane: 2, speed: 170, dist: 26 },
      { x: 700, y: 560, lane: 3, speed: 130, dist: 41 },
      { x: 1190, y: 610, lane: 2, speed: 190, dist: 58 },
    ],
    potholes: [
      { x: 560, y: 520, r: 16 }, { x: 820, y: 600, r: 14 }, { x: 980, y: 450, r: 12 },
    ],
    // Boss: THE GRIDLOCK, a living pile-up. Phase machine SNAIL->HONK->PILE-UP.
    boss: {
      name: BOSS.name,
      hp: SAVE.bossHp,
      hpMax: SAVE.bossHpMax,
      phase: 'PILE-UP',
      phaseT: 6,
      nextPhase: 'SNAIL',
      slain: false,
    },
    // Sacrifice window: dump parcels or miss the delivery window.
    dumpWindow: { active: true, secondsLeft: 8 },
    // Proof stats — the game-over ledger. Sums to SAVE.score by construction.
    stats: {
      parcelsDelivered: 38, bestStack: 3, bossSlain: true,
      maxChain: 3, coffeesDrunk: 7, taxisDodged: 24,
    },
    deathCause: null,
    deliveredFlash: { text: 'DELIVERED! +4,800', x: 640, y: 250, t: 1 },
    coffeeFlash: { text: 'COFFEE +1', x: 765, y: 335, t: 1 },
    floaters: [],
    rng,
    events: [],
  };
  Object.assign(w, overrides);
  return w;
}

export function proofSumsToScore() {
  return PROOF_TOTAL === SAVE.score;
}

// --- actions (each answers in the same frame) -------------------------------
export function pickupParcel(w) {
  if (w.screen !== 'play' || w.paused) return false;
  if (w.parcels >= w.maxStack) return false;
  if (w.depot.parcels <= 0) return false;
  w.parcels += 1;
  w.depot.parcels -= 1;
  w.stats.bestStack = Math.max(w.stats.bestStack, w.parcels);
  w.events.push('pickup');
  return true;
}

export function deliverParcels(w) {
  if (w.screen !== 'play' || w.paused) return 0;
  const door = w.doors.find((d) => d.lit);
  if (!door) return 0;
  if (w.parcels <= 0) return 0;
  // Pay scales with the stack: ×1/×2/×3. Risk pays.
  const pay = 1600 * w.parcels * w.parcels;
  w.score += pay;
  w.stats.parcelsDelivered += w.parcels;
  w.coffee = Math.min(5, w.coffee + 1);
  w.battery = Math.min(100, w.battery + 12); // green doors charge
  w.parcels = 0;
  w.deliveredFlash = { text: `DELIVERED! +${pay.toLocaleString('en-US')}`, x: door.x, y: door.y - 40, t: 1 };
  w.coffeeFlash = { text: 'COFFEE +1', x: door.x + 125, y: door.y + 47, t: 1 };
  w.events.push('deliver');
  return pay;
}

export function drinkCoffee(w) {
  if (w.screen !== 'play' || w.paused) return false;
  if (w.coffee <= 0 || w.sprintLeft > 0) return false;
  w.coffee -= 1;
  w.stats.coffeesDrunk += 1;
  w.sprintLeft = 5; // 5 seconds of sprint
  w.events.push('coffee');
  return true;
}

export function takeShortcut(w) {
  if (w.screen !== 'play' || w.paused) return false;
  // Alley shortcut: saves 10 seconds, but the alley is full of taxis.
  w.timer = Math.max(0, w.timer - 0); // time is saved on the route, not the clock
  w.lastDeliveryIn = Math.max(0, w.lastDeliveryIn - 10);
  w.pip.x = Math.min(1180, w.pip.x + 220);
  w.pip.y = 600; // alley lane, potholes + taxis
  w.events.push('shortcut');
  return true;
}

export function dumpParcels(w) {
  if (w.screen !== 'play' || w.paused) return false;
  if (!w.dumpWindow.active) return false;
  const dumped = Math.min(2, w.parcels);
  if (dumped <= 0) return false;
  w.parcels -= dumped;
  w.dumpWindow.active = false;
  w.events.push('dump');
  return dumped;
}

export function crash(w, causeKey) {
  if (w.screen !== 'play') return false;
  // One crash drops EVERYTHING stacked — the whole risk of the stack.
  w.parcels = 0;
  w.lives -= 1;
  w.deathCause = DEATH_CAUSES[causeKey] || DEATH_CAUSES.taxi;
  if (w.lives <= 0) {
    w.screen = 'gameover';
    w.events.push('gameover');
  } else {
    w.events.push('crash');
  }
  return true;
}

export function bossNext(w) {
  const order = BOSS.phases;
  const i = order.indexOf(w.boss.phase);
  const next = order[(i + 1) % order.length];
  w.boss.phase = next;
  w.boss.nextPhase = order[(i + 2) % order.length];
  w.boss.phaseT = 6;
  w.events.push('boss-' + next.toLowerCase());
  return next;
}

export function restart(w) {
  const fresh = createWorld(w.seed);
  // A restart is instant: same run count +1, fresh wave 1 state kept simple.
  fresh.runs = w.runs + 1;
  fresh.screen = 'play';
  return fresh;
}

// --- per-frame update --------------------------------------------------------
export function step(w, input, dt) {
  if (w.paused || w.screen !== 'play') return w;
  w.time += dt;

  // Movement: arrows/WASD, same-frame response.
  const speed = (w.sprintLeft > 0 ? 340 : 210) * (w.stalled > 0 ? 0 : 1);
  let ax = 0, ay = 0;
  if (input.left) ax -= 1;
  if (input.right) ax += 1;
  if (input.up) ay -= 1;
  if (input.down) ay += 1;
  const len = Math.hypot(ax, ay) || 1;
  w.pip.vx = (ax / len) * speed;
  w.pip.vy = (ay / len) * speed;
  w.pip.x = Math.max(60, Math.min(1220, w.pip.x + w.pip.vx * dt));
  w.pip.y = Math.max(330, Math.min(660, w.pip.y + w.pip.vy * dt));
  if (ax !== 0) w.pip.dir = ax > 0 ? 1 : -1;
  w.pip.pedalling = ax !== 0 || ay !== 0;

  // Sprint drains battery; battery 0 stalls the bike for 3 seconds.
  if (w.sprintLeft > 0) {
    w.sprintLeft -= dt;
    w.battery = Math.max(0, w.battery - 9 * dt);
    if (w.battery <= 0 && w.stalled <= 0) w.stalled = 3;
  }
  if (w.stalled > 0) w.stalled -= dt;

  // Wave clock ticks down; delivery window ticks down.
  w.timer = Math.max(0, w.timer - dt);
  w.nextWaveIn = Math.max(0, w.nextWaveIn - dt);
  w.lastDeliveryIn = Math.max(0, w.lastDeliveryIn - dt);
  if (w.dumpWindow.active) {
    w.dumpWindow.secondsLeft -= dt;
    if (w.dumpWindow.secondsLeft <= 0) w.dumpWindow.active = false;
  }

  // Taxis close in from the east.
  for (const t of w.taxis) {
    t.x -= t.speed * dt;
    t.dist = Math.max(0, Math.round((t.x - w.pip.x) / 24));
    if (t.x < -80) { t.x = 1320; t.dist = Math.round((t.x - w.pip.x) / 24); }
  }
  // Collision: taxi within a bike-length of PIP.
  for (const t of w.taxis) {
    if (Math.abs(t.x - w.pip.x) < 46 && Math.abs(t.y - w.pip.y) < 26) {
      crash(w, 'taxi');
      break;
    }
  }
  // Pothole: jolts the stack loose (one parcel) but is not a death.
  for (const p of w.potholes) {
    if (Math.hypot(p.x - w.pip.x, p.y - w.pip.y) < p.r + 12 && w.parcels > 0) {
      w.parcels -= 1;
      w.events.push('pothole');
      p.x = -9999; // spent
      break;
    }
  }

  // Boss phase machine ticks.
  w.boss.phaseT -= dt;
  if (w.boss.phaseT <= 0) bossNext(w);

  // Flashers fade.
  if (w.deliveredFlash.t > 0) w.deliveredFlash.t -= dt * 0.6;
  if (w.coffeeFlash.t > 0) w.coffeeFlash.t -= dt * 0.6;
  return w;
}

export function saveState(w) {
  return {
    wave: w.wave, score: w.score, best: w.best, runs: w.runs,
    lives: w.lives, parcels: w.parcels, battery: Math.round(w.battery),
    coffee: w.coffee, bossHp: w.boss.hp, timer: Math.ceil(w.timer),
  };
}
