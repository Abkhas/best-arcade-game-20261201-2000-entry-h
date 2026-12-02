// config.js — PARCEL PANIC constants. One save state, one palette, one key map.
// Golden-hour cartoon city. Every number here is the game's own; nothing is
// copied from any other entry.
export const CANVAS_W = 1280;
export const CANVAS_H = 720;

// The one save state, identical on all four shots.
export const SAVE = {
  wave: 14,
  waveName: 'GOLDEN HOUR',
  wavesTotal: 20,
  score: 214860,
  best: 214860,
  runs: 17,
  lives: 3,
  parcels: 3,
  maxStack: 3,
  battery: 71,
  coffee: 3,
  timer: 44, // seconds left in the wave
  nextWaveIn: 4,
  lastDeliveryIn: 12,
  bossHp: 7,
  bossHpMax: 9,
  taxisComing: 4,
  taxiDistanceM: 12,
  taxiDirection: 'E',
  deliveredPlus: 4800,
  seed: 214860,
};

// Twenty named waves — each one a visibly different pattern.
export const WAVES = [
  'FIRST SHIFT', 'MORNING RUSH', 'THE GRIDLOCK', 'DOUBLE PARKED',
  'THE WALL', 'TAXI SWARM', 'RAIN SLICK', 'THE GRIDLOCK RETURNS',
  'LUNCH RUSH', 'SCHOOL ZONE', 'THE DETOUR', 'NIGHT MARKET',
  'THE GRIDLOCK AGAIN', 'GOLDEN HOUR', 'THE PILE-UP', 'BRIDGE JAM',
  'THE LAST MILE', 'RED LIGHT DISTRICT', 'THE GRIDLOCK FINAL',
  'DAWN DELIVERY',
];

// Boss state machine: SNAIL -> HONK -> PILE-UP -> SNAIL ...
export const BOSS = {
  name: 'THE GRIDLOCK',
  phases: ['SNAIL', 'HONK', 'PILE-UP'],
  phaseDesc: {
    SNAIL: 'crawls, blocks the road — weave through',
    HONK: 'horn shoves you back — sprint or brake',
    'PILE-UP': 'cars stack three high — alley or die',
  },
};

// Proof ledger for the game-over screen. Must sum to SAVE.score exactly.
export const PROOF = [
  { label: 'PARCELS DELIVERED 38', amount: 84000 },
  { label: 'BEST STACK ×3', amount: 57600 },
  { label: 'RUSH HOUR BONUS', amount: 42000 },
  { label: 'BOSS SLAIN: THE GRIDLOCK', amount: 18000 },
  { label: 'COFFEES DRUNK 7', amount: 9660 },
  { label: 'TAXIS DODGED 24', amount: 3600 },
];
export const PROOF_TOTAL = PROOF.reduce((s, l) => s + l.amount, 0);

// Pick-1-of-3 cards for the wave-clear decision screen.
export const PICK_CARDS = [
  { key: '1', name: 'BIGGER BASKET', cost: 'FREE — WAVE CLEAR',
    effect: 'Carry 4 parcels — stack pays ×4', bonus: 'SET BONUS: 2 BASKET — STACK ×4' },
  { key: '2', name: '+1 COFFEE', cost: 'FREE — WAVE CLEAR',
    effect: 'One more sprint — 5s of speed', bonus: 'SET BONUS: 2 COFFEE — SPRINT 8s' },
  { key: '3', name: 'FASTER PEDAL', cost: 'FREE — WAVE CLEAR',
    effect: 'Pedal 20% faster, battery lasts', bonus: 'SET BONUS: 2 PEDAL — NO STALL' },
];

// Golden-hour palette: warm orange sky, purple buildings, taxi yellow.
export const PAL = {
  skyTop: '#ff9a3d', skyMid: '#ff7e5f', skyLow: '#c86dd7',
  sun: '#ffd76a', sunGlow: 'rgba(255, 190, 80, 0.55)',
  buildingFar: '#7b4b94', buildingNear: '#5b2d82', buildingDark: '#3f1d5e',
  windowLit: '#ffd76a', windowDim: '#8a5fb0',
  road: '#4a3a5e', roadEdge: '#6b4d8f', sidewalk: '#c9a06a',
  asphaltLine: '#ffe066', zebra: '#f5ead6',
  taxi: '#ffc61a', taxiDark: '#e0a100', taxiSign: '#22223a',
  pipJacket: '#ff5a5a', pipHelmet: '#ffe066', pipSkin: '#f2c184',
  parcelBrown: '#b5773a', parcelTape: '#ffe066',
  busRed: '#d9382b', busGrille: '#7a130c',
  signGreen: '#2f7d4f', signBorder: '#f5ead6', signText: '#ffffff',
  hudInk: '#241a33', hudPanel: 'rgba(36, 26, 51, 0.82)',
  dawnSkyTop: '#2b3a6e', dawnSkyLow: '#7fa8c9', dawnRoad: '#3c4257',
};

// Controls. One rule, ten seconds: STACK THE PARCELS — DELIVER THEM ALL.
export const KEYS = {
  up: ['ArrowUp', 'KeyW'], down: ['ArrowDown', 'KeyS'],
  left: ['ArrowLeft', 'KeyA'], right: ['ArrowRight', 'KeyD'],
  stack: ['Space'], deliver: ['KeyD'],
  coffee: ['KeyC'], shortcut: ['KeyX'], dump: ['KeyX'],
  restart: ['KeyR'], pause: ['KeyP'],
  pick1: ['Digit1'], pick2: ['Digit2'], pick3: ['Digit3'],
};

export const DEATH_CAUSES = {
  taxi: 'TAXI HIT — YOU CUT ACROSS THE YELLOW LANE',
  pileup: 'PILE-UP — THE GRIDLOCK ATE YOUR LANE',
  battery: 'BATTERY DEAD — YOU SPRINTED TOO FAR FROM A DOOR',
};
