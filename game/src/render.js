// render.js — draws ONLY. The city is painted: gradients, speckles, lit
// windows, shadows, exhaust smoke. No flat vector shapes, no pasted images.
// Every staged shot is deterministic: all randomness comes from a rng
// seeded with the world seed + the screen name.
import { CANVAS_W, CANVAS_H, SAVE, WAVES, BOSS, PROOF, PICK_CARDS, PAL, DEATH_CAUSES } from './config.js';
import { makeRng, hashString } from './random.js';

const SERIF = 'Georgia, "DejaVu Serif", serif';
const SANS = '"DejaVu Sans", Arial, sans-serif';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, font, color, align = 'left', stroke = null) {
  ctx.font = font;
  ctx.textAlign = align;
  ctx.textBaseline = 'alphabetic';
  if (stroke) { ctx.lineWidth = 4; ctx.strokeStyle = stroke; ctx.strokeText(s, x, y); }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

function speckle(ctx, rng, x, y, w, h, n, colors, aMin = 0.08, aMax = 0.3) {
  for (let i = 0; i < n; i++) {
    ctx.globalAlpha = aMin + rng.next() * (aMax - aMin);
    ctx.fillStyle = colors[Math.floor(rng.next() * colors.length)];
    const s = 1 + rng.next() * 3;
    ctx.fillRect(x + rng.next() * w, y + rng.next() * h, s, s);
  }
  ctx.globalAlpha = 1;
}

// --- sky ---------------------------------------------------------------------
function paintSky(ctx, rng, dawn = false) {
  const g = ctx.createLinearGradient(0, 0, 0, 340);
  if (dawn) {
    g.addColorStop(0, PAL.dawnSkyTop); g.addColorStop(0.6, '#5d7ba8'); g.addColorStop(1, PAL.dawnSkyLow);
  } else {
    g.addColorStop(0, PAL.skyTop); g.addColorStop(0.55, PAL.skyMid); g.addColorStop(1, PAL.skyLow);
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, CANVAS_W, 340);
  // Sun (golden hour) or pale dawn moon.
  if (dawn) {
    ctx.fillStyle = 'rgba(220, 232, 245, 0.9)';
    ctx.beginPath(); ctx.arc(170, 90, 34, 0, Math.PI * 2); ctx.fill();
  } else {
    const glow = ctx.createRadialGradient(1010, 130, 10, 1010, 130, 180);
    glow.addColorStop(0, PAL.sunGlow); glow.addColorStop(1, 'rgba(255,190,80,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(820, -50, 380, 360);
    ctx.fillStyle = PAL.sun;
    ctx.beginPath(); ctx.arc(1010, 130, 52, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255, 240, 180, 0.85)';
    ctx.beginPath(); ctx.arc(1010, 130, 38, 0, Math.PI * 2); ctx.fill();
  }
  // Painted cloud streaks.
  for (let i = 0; i < 7; i++) {
    const cx = rng.range(40, 1200), cy = rng.range(30, 220), cw = rng.range(90, 220);
    ctx.globalAlpha = dawn ? 0.25 : 0.35;
    ctx.fillStyle = dawn ? '#b9cbe4' : '#ffd9a0';
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw, rng.range(10, 18), 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

// --- buildings ---------------------------------------------------------------
function paintBuildings(ctx, rng, dawn = false) {
  const far = dawn ? '#4a4a72' : PAL.buildingFar;
  const near = dawn ? '#33355c' : PAL.buildingNear;
  const dark = dawn ? '#232442' : PAL.buildingDark;
  // Far row.
  let x = -20;
  while (x < CANVAS_W) {
    const bw = rng.range(70, 130), bh = rng.range(90, 190);
    ctx.fillStyle = far;
    ctx.fillRect(x, 330 - bh, bw, bh);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x, 330 - bh, bw, 6);
    for (let wy = 330 - bh + 14; wy < 318; wy += 22) {
      for (let wx = x + 10; wx < x + bw - 12; wx += 20) {
        ctx.fillStyle = rng.chance(dawn ? 0.12 : 0.55) ? PAL.windowLit : PAL.windowDim;
        ctx.globalAlpha = dawn ? 0.5 : 0.9;
        ctx.fillRect(wx, wy, 10, 13);
      }
    }
    ctx.globalAlpha = 1;
    x += bw + rng.range(4, 18);
  }
  // Near row (taller, closer, shopfronts at the bottom).
  x = -30;
  while (x < CANVAS_W) {
    const bw = rng.range(90, 160), bh = rng.range(150, 240);
    ctx.fillStyle = near;
    ctx.fillRect(x, 345 - bh, bw, bh);
    ctx.fillStyle = dark;
    ctx.fillRect(x, 345 - bh, bw, 8);
    // Lit windows.
    for (let wy = 345 - bh + 18; wy < 300; wy += 26) {
      for (let wx = x + 12; wx < x + bw - 14; wx += 24) {
        ctx.fillStyle = rng.chance(dawn ? 0.08 : 0.7) ? PAL.windowLit : PAL.windowDim;
        ctx.globalAlpha = dawn ? 0.45 : 0.95;
        ctx.fillRect(wx, wy, 12, 16);
      }
    }
    ctx.globalAlpha = 1;
    // Shopfront awning + sign on some buildings.
    if (rng.chance(0.6)) {
      const awn = ['#d9382b', '#2f7d4f', '#e0a100', '#3f6fb5'][Math.floor(rng.next() * 4)];
      ctx.fillStyle = awn;
      ctx.fillRect(x + 6, 308, bw - 12, 12);
      for (let s = x + 6; s < x + bw - 6; s += 14) {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.fillRect(s, 308, 7, 12);
      }
      ctx.fillStyle = '#f5ead6';
      ctx.fillRect(x + 10, 288, bw - 20, 16);
      text(ctx, rng.pick(['CAFÉ', 'BOOKS', 'FLOWERS', 'BAKERY', 'TOYS', 'NEWS']), x + bw / 2, 301, 'bold 11px ' + SANS, '#241a33', 'center');
    }
    x += bw + rng.range(6, 20);
  }
  // Painted grime + light at the base.
  speckle(ctx, rng, 0, 300, CANVAS_W, 45, 260, ['#2a1544', '#ffd76a', '#ffffff'], 0.05, 0.2);
}

// --- street --------------------------------------------------------------------
function paintStreet(ctx, rng, dawn = false) {
  const road = dawn ? PAL.dawnRoad : PAL.road;
  // Sidewalk.
  ctx.fillStyle = dawn ? '#5a5f73' : PAL.sidewalk;
  ctx.fillRect(0, 330, CANVAS_W, 26);
  speckle(ctx, rng, 0, 330, CANVAS_W, 26, 200, ['#8a6a42', '#ffffff', '#3a2a4a'], 0.06, 0.22);
  // Road.
  ctx.fillStyle = road;
  ctx.fillRect(0, 356, CANVAS_W, 364);
  speckle(ctx, rng, 0, 356, CANVAS_W, 364, 700, ['#2c2140', '#6b4d8f', '#8a6fb0', '#ffd76a'], 0.05, 0.25);
  // Lane dashes (taxi yellow).
  ctx.fillStyle = PAL.asphaltLine;
  for (let y = 0; y < 3; y++) {
    const ly = 430 + y * 92;
    for (let x = 20; x < CANVAS_W; x += 90) ctx.fillRect(x, ly, 46, 7);
  }
  // Zebra crossing.
  ctx.fillStyle = PAL.zebra;
  for (let i = 0; i < 8; i++) ctx.fillRect(600 + i * 16, 360, 9, 52);
  // Kerb shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.fillRect(0, 352, CANVAS_W, 5);
  // Potholes are painted by the world painter.
}

function paintDepot(ctx, w) {
  const d = w.depot;
  ctx.fillStyle = 'rgba(36,26,51,0.6)';
  rr(ctx, d.x - 52, d.y - 30, 104, 62, 8); ctx.fill();
  for (let i = 0; i < Math.min(5, d.parcels); i++) {
    const px = d.x - 36 + (i % 3) * 26, py = d.y + 8 - Math.floor(i / 3) * 20;
    ctx.fillStyle = i % 2 ? '#c98a4b' : PAL.parcelBrown;
    ctx.fillRect(px, py - 14, 22, 15);
    ctx.fillStyle = PAL.parcelTape;
    ctx.fillRect(px + 9, py - 14, 4, 15);
  }
  text(ctx, `DEPOT · ${d.parcels} PARCELS`, d.x, d.y - 36, 'bold 11px ' + SANS, '#ffffff', 'center', '#241a33');
}

function paintPotholes(ctx, w) {
  for (const p of w.potholes) {
    if (p.x < 0) continue;
    ctx.fillStyle = '#241a33';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r + 4, p.r * 0.6 + 2, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#120a1e';
    ctx.beginPath(); ctx.ellipse(p.x, p.y, p.r, p.r * 0.6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffd76a';
    text(ctx, '!', p.x, p.y + 5, 'bold 14px ' + SANS, '#ffd76a', 'center');
  }
}

function paintTrafficLight(ctx, x, y, state = 'green') {
  ctx.fillStyle = '#241a33';
  rr(ctx, x - 12, y - 44, 24, 88, 6); ctx.fill();
  ctx.fillStyle = '#3a2a4a';
  ctx.fillRect(x - 3, y + 44, 6, 60);
  const lamps = ['red', 'amber', 'green'];
  const colors = { red: '#ff3b30', amber: '#ffb340', green: '#37d67a' };
  lamps.forEach((lamp, i) => {
    ctx.beginPath(); ctx.arc(x, y - 30 + i * 28, 9, 0, Math.PI * 2);
    ctx.fillStyle = lamp === state ? colors[lamp] : '#4a3a5e';
    ctx.fill();
    if (lamp === state) {
      ctx.globalAlpha = 0.35; ctx.fillStyle = colors[lamp];
      ctx.beginPath(); ctx.arc(x, y - 30 + i * 28, 15, 0, Math.PI * 2); ctx.fill();
      ctx.globalAlpha = 1;
    }
  });
}

function paintDoor(ctx, d, w) {
  // Door on the building face, with a glowing frame when lit.
  const lit = d.lit;
  ctx.fillStyle = lit ? '#ffe9a8' : '#6b4d8f';
  rr(ctx, d.x - 26, d.y - 58, 52, 84, 6); ctx.fill();
  if (lit) {
    ctx.globalAlpha = 0.4; ctx.fillStyle = '#ffd76a';
    rr(ctx, d.x - 34, d.y - 66, 68, 100, 10); ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.fillStyle = lit ? '#2f7d4f' : '#3f1d5e';
  ctx.fillRect(d.x - 18, d.y - 48, 36, 74);
  ctx.fillStyle = '#ffd76a';
  ctx.beginPath(); ctx.arc(d.x + 12, d.y - 10, 3, 0, Math.PI * 2); ctx.fill();
  // The lit gold door carries its label ON the door, so it never collides
  // with the DELIVERED! floater above it.
  if (lit) text(ctx, d.label, d.x, d.y + 42, 'bold 11px ' + SANS, '#ffe066', 'center', '#241a33');
  else text(ctx, d.label, d.x, d.y - 66, 'bold 11px ' + SANS, '#c9a06a', 'center');
}

// --- vehicles ------------------------------------------------------------------
function paintTaxi(ctx, t, rng) {
  const x = t.x, y = t.y;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 16, 46, 8, 0, 0, Math.PI * 2); ctx.fill();
  // Body: unmistakably a taxi — yellow, signed, checkered.
  ctx.fillStyle = PAL.taxi;
  rr(ctx, x - 44, y - 14, 88, 26, 9); ctx.fill();
  ctx.fillStyle = PAL.taxiDark;
  rr(ctx, x - 44, y + 2, 88, 10, 5); ctx.fill();
  // Cabin + windshield.
  ctx.fillStyle = '#bfe3f0';
  rr(ctx, x - 26, y - 30, 52, 20, 7); ctx.fill();
  ctx.fillStyle = '#241a33';
  ctx.fillRect(x - 26, y - 30, 52, 5);
  // TAXI roof sign.
  ctx.fillStyle = PAL.taxiSign;
  rr(ctx, x - 18, y - 42, 36, 12, 3); ctx.fill();
  text(ctx, 'TAXI', x, y - 33, 'bold 8px ' + SANS, '#ffd76a', 'center');
  // Checker band.
  for (let i = 0; i < 8; i++) {
    ctx.fillStyle = i % 2 ? '#241a33' : '#ffffff';
    ctx.fillRect(x - 42 + i * 11, y - 2, 11, 6);
  }
  // Wheels + headlights.
  ctx.fillStyle = '#1c1426';
  ctx.beginPath(); ctx.arc(x - 26, y + 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 26, y + 12, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#fff6c9';
  ctx.beginPath(); ctx.arc(x - 42, y - 6, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 42, y - 6, 4, 0, Math.PI * 2); ctx.fill();
  // Distance tag on the road, ticking down.
  text(ctx, `${t.dist}m`, x, y + 34, 'bold 13px ' + SANS, '#ffe066', 'center', '#241a33');
}

// --- boss: THE GRIDLOCK ---------------------------------------------------------
// A living pile-up: a bus with a grinning grille and eyes leads, cars stack
// three high behind it, exhausts smoking. Drawn whole — never primitives.
function paintBoss(ctx, w, rng, opts = {}) {
  const bx = 800, by = 118;
  // Exhaust smoke puffs.
  for (let i = 0; i < 9; i++) {
    const sx = bx + rng.range(-140, 260), sy = by + rng.range(-70, -10);
    ctx.globalAlpha = 0.22;
    ctx.fillStyle = '#e8d9f2';
    ctx.beginPath(); ctx.arc(sx, sy, rng.range(10, 22), 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Stacked cars, three high, behind the bus.
  const carCols = ['#3f6fb5', '#c96a2b', '#7a3fa0', '#2f7d4f'];
  const stack = [
    { x: bx + 100, y: by - 58, c: 0, tilt: -0.08 },
    { x: bx + 160, y: by - 58, c: 1, tilt: 0.06 },
    { x: bx + 70, y: by - 14, c: 2, tilt: 0.1 },
    { x: bx + 146, y: by - 12, c: 3, tilt: -0.05 },
  ];
  for (const car of stack) {
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.tilt);
    ctx.fillStyle = carCols[car.c];
    rr(ctx, -34, -12, 68, 22, 7); ctx.fill();
    ctx.fillStyle = '#bfe3f0';
    rr(ctx, -20, -24, 40, 15, 5); ctx.fill();
    ctx.fillStyle = '#1c1426';
    ctx.beginPath(); ctx.arc(-18, 11, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(18, 11, 7, 0, Math.PI * 2); ctx.fill();
    // Eyes on the windshield — it is alive.
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-8, -18, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(8, -18, 5, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a33';
    ctx.beginPath(); ctx.arc(-7, -18, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -18, 2.5, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }
  // The lead bus, face-on, grinning grille, eyes in the windshield.
  const busX = bx - 40, busY = by + 30;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath(); ctx.ellipse(busX, busY + 42, 120, 12, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.busRed;
  rr(ctx, busX - 110, busY - 46, 220, 84, 14); ctx.fill();
  ctx.fillStyle = '#a82418';
  rr(ctx, busX - 110, busY + 18, 220, 20, 8); ctx.fill();
  // Windshield with two big eyes.
  ctx.fillStyle = '#cfe9f5';
  rr(ctx, busX - 96, busY - 38, 192, 34, 8); ctx.fill();
  for (const ex of [-48, 48]) {
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(busX + ex, busY - 21, 15, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#241a33';
    ctx.beginPath(); ctx.arc(busX + ex + 3, busY - 20, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(busX + ex + 6, busY - 23, 2.5, 0, Math.PI * 2); ctx.fill();
  }
  // Grinning grille: teeth.
  ctx.fillStyle = PAL.busGrille;
  rr(ctx, busX - 70, busY + 4, 140, 26, 6); ctx.fill();
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < 7; i++) ctx.fillRect(busX - 62 + i * 19, busY + 8, 12, 18);
  // Headlights.
  ctx.fillStyle = '#fff6c9';
  ctx.beginPath(); ctx.arc(busX - 96, busY + 14, 8, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(busX + 96, busY + 14, 8, 0, Math.PI * 2); ctx.fill();
  // Boss name + HP on the bus itself. Name sits left of the bus so it never
  // collides with the headline above or the delivery text below.
  if (opts.name !== false) {
    text(ctx, 'THE GRIDLOCK', busX - 118, busY - 8, 'bold 17px ' + SERIF, '#ffffff', 'right', '#241a33');
  }
  text(ctx, `HP ${w.boss.hp}/${w.boss.hpMax}`, busX, busY + 58, 'bold 15px ' + SANS, '#ffd76a', 'center', '#241a33');
}

// --- PIP the courier ------------------------------------------------------------
function paintPip(ctx, w, rng) {
  const p = w.pip;
  const x = p.x, y = p.y;
  const bob = Math.sin(w.time * 9) * (p.pedalling ? 2 : 0.5);
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(x, y + 34, 40, 7, 0, 0, Math.PI * 2); ctx.fill();
  // Bike: two wheels, frame, handlebar.
  ctx.strokeStyle = '#241a33'; ctx.lineWidth = 4;
  for (const wx of [-26, 26]) {
    ctx.beginPath(); ctx.arc(x + wx, y + 22, 13, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(x - 26, y + 22); ctx.lineTo(x - 4, y + 2); ctx.lineTo(x + 22, y + 2);
  ctx.moveTo(x - 4, y + 2); ctx.lineTo(x + 26, y + 22); ctx.lineTo(x - 26, y + 22);
  ctx.moveTo(x + 22, y + 2); ctx.lineTo(x + 30, y - 12);
  ctx.stroke();
  // Basket on the front, parcels stacked inside.
  ctx.fillStyle = '#8a5a2b';
  ctx.beginPath();
  ctx.moveTo(x + 26, y - 8); ctx.lineTo(x + 52, y - 8); ctx.lineTo(x + 48, y + 14); ctx.lineTo(x + 30, y + 14);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#5d3a17'; ctx.lineWidth = 2; ctx.stroke();
  for (let i = 0; i < w.parcels; i++) {
    const py = y - 12 - i * 15;
    ctx.fillStyle = i % 2 ? '#c98a4b' : PAL.parcelBrown;
    ctx.fillRect(x + 30, py - 12, 20, 13);
    ctx.fillStyle = PAL.parcelTape;
    ctx.fillRect(x + 38, py - 12, 4, 13);
  }
  // Stack multiplier ON the basket.
  text(ctx, `×${w.parcels}`, x + 41, y - 12 - w.parcels * 15 - 6, 'bold 17px ' + SANS, '#ffffff', 'center', '#241a33');
  // Courier: leaning forward, helmet, red jacket, coffee bottle.
  const cy = y - 8 + bob;
  ctx.fillStyle = PAL.pipSkin;
  ctx.beginPath(); ctx.arc(x - 2, cy - 26, 10, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = PAL.pipHelmet;
  ctx.beginPath(); ctx.arc(x - 2, cy - 29, 11, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 13, cy - 30, 22, 4);
  ctx.fillStyle = PAL.pipJacket;
  rr(ctx, x - 12, cy - 20, 26, 24, 7); ctx.fill();
  // Legs pedalling.
  ctx.strokeStyle = '#2b3a6e'; ctx.lineWidth = 5;
  const legSwing = Math.sin(w.time * 9) * 8;
  ctx.beginPath(); ctx.moveTo(x - 4, cy + 2); ctx.lineTo(x - 14 + legSwing, y + 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 2, cy + 2); ctx.lineTo(x + 12 - legSwing, y + 18); ctx.stroke();
  // Coffee bottle on the frame (coffee count shown beside it).
  ctx.fillStyle = '#fff6c9';
  rr(ctx, x + 8, y - 2, 8, 14, 2); ctx.fill();
  text(ctx, `☕${w.coffee}`, x + 12, y - 8, 'bold 12px ' + SANS, '#ffffff', 'center', '#241a33');
  // Battery lamp on the bike: dims as battery drains.
  ctx.globalAlpha = 0.3 + (w.battery / 100) * 0.7;
  ctx.fillStyle = w.battery > 25 ? '#7dff9a' : '#ff5a5a';
  ctx.beginPath(); ctx.arc(x + 30, y - 14, 4, 0, Math.PI * 2); ctx.fill();
  ctx.globalAlpha = 1;
  // Sprint speed lines.
  if (w.sprintLeft > 0) {
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 3;
    for (let i = 0; i < 3; i++) {
      const ly = y - 20 + i * 14;
      ctx.beginPath(); ctx.moveTo(x - 44, ly); ctx.lineTo(x - 70, ly); ctx.stroke();
    }
  }
}

// --- world floaters: numbers painted ON the world -------------------------------
function paintFloaters(ctx, w) {
  if (w.deliveredFlash.t > 0) {
    ctx.globalAlpha = Math.min(1, w.deliveredFlash.t);
    text(ctx, w.deliveredFlash.text, w.deliveredFlash.x, w.deliveredFlash.y, 'bold 26px ' + SERIF, '#ffe066', 'center', '#241a33');
    ctx.globalAlpha = 1;
  }
  if (w.coffeeFlash.t > 0) {
    ctx.globalAlpha = Math.min(1, w.coffeeFlash.t);
    text(ctx, w.coffeeFlash.text, w.coffeeFlash.x, w.coffeeFlash.y, 'bold 18px ' + SANS, '#ffffff', 'center', '#241a33');
    ctx.globalAlpha = 1;
  }
  // Distance marker painted on the road, clear of the HUD.
  text(ctx, '12m', 1010, 592, 'bold 15px ' + SANS, '#ffe066', 'center', '#241a33');
}

// --- HUD: one skin, road-sign + asphalt ---------------------------------------
// Layout (E9): score CENTER-BOTTOM in a road sign, lives TOP-LEFT helmets,
// wave ROUTE MAP vertical strip RIGHT, boss-next banner BOTTOM-LEFT,
// 3 decision cards vertical LEFT, goal placard TOP-RIGHT.
function paintLives(ctx, w) {
  text(ctx, 'LIVES', 24, 34, 'bold 13px ' + SANS, '#ffffff', 'left', '#241a33');
  for (let i = 0; i < 3; i++) {
    const hx = 52 + i * 40, hy = 52;
    ctx.fillStyle = i < w.lives ? PAL.pipHelmet : 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.arc(hx, hy, 13, Math.PI, 0); ctx.fill();
    ctx.fillRect(hx - 13, hy, 26, 5);
    ctx.fillStyle = i < w.lives ? '#241a33' : 'rgba(255,255,255,0.4)';
    ctx.fillRect(hx - 13, hy + 5, 26, 3);
  }
  text(ctx, `×${w.lives}`, 170, 58, 'bold 16px ' + SANS, '#ffffff', 'left', '#241a33');
}

function paintHeadline(ctx, w) {
  text(ctx, 'RUSH HOUR! ×3', 640, 62, 'bold 46px ' + SERIF, '#ffe066', 'center', '#241a33');
  text(ctx, `TAXIS · ${w.taxis.length} COMING · ${w.taxis[0].dist}m · ${SAVE.taxiDirection}`, 640, 96, 'bold 17px ' + SANS, '#ffffff', 'center', '#241a33');
}

function paintGoal(ctx, w) {
  ctx.fillStyle = PAL.hudPanel;
  rr(ctx, 1000, 14, 256, 66, 10); ctx.fill();
  ctx.strokeStyle = PAL.signBorder; ctx.lineWidth = 2;
  rr(ctx, 1000, 14, 256, 66, 10); ctx.stroke();
  text(ctx, 'GOAL — DELIVER ×3', 1128, 40, 'bold 16px ' + SANS, '#ffe066', 'center');
  text(ctx, 'TO THE GOLD DOOR', 1128, 64, 'bold 14px ' + SANS, '#ffffff', 'center');
}

function paintRouteMap(ctx, w) {
  const x0 = 1212, y0 = 120, h = 470;
  ctx.fillStyle = PAL.hudPanel;
  rr(ctx, x0, y0, 56, h, 10); ctx.fill();
  text(ctx, '14/20', x0 + 28, y0 + 22, 'bold 13px ' + SANS, '#ffe066', 'center');
  text(ctx, 'WAVE', x0 + 28, y0 + 40, 'bold 10px ' + SANS, '#ffffff', 'center');
  // Stops 1-20 down the strip; stop 14 filled gold.
  for (let i = 1; i <= 20; i++) {
    const y = y0 + 58 + ((i - 1) / 19) * (h - 76);
    ctx.fillStyle = i === w.wave ? '#ffd76a' : (i < w.wave ? '#7dff9a' : 'rgba(255,255,255,0.35)');
    ctx.beginPath(); ctx.arc(x0 + 28, y, i === w.wave ? 9 : 5, 0, Math.PI * 2); ctx.fill();
    if (i === w.wave) {
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(x0 + 28, y, 12, 0, Math.PI * 2); ctx.stroke();
    }
  }
  ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(x0 + 28, y0 + 58); ctx.lineTo(x0 + 28, y0 + h - 18); ctx.stroke();
  text(ctx, 'GOLDEN', x0 + 28, y0 + h - 4, 'bold 9px ' + SANS, '#ffffff', 'center');
}

function paintDecisionCards(ctx, w) {
  const cards = w.dumpWindow.active ? [
    { key: '[SPACE]', title: 'STACK +1', body: 'Pay ×3 — crash loses all' },
    { key: '[D]', title: 'DELIVER NOW', body: 'Safe now — small pay' },
    { key: '[X] 8s', title: 'DUMP 2 PARCELS', body: 'Drop 2 or miss the window' },
  ] : [
    { key: '[SPACE]', title: 'STACK +1', body: 'Pay ×3 — crash loses all' },
    { key: '[C]', title: `COFFEE ×${w.coffee}`, body: 'Sprint 5s — costs coffee' },
    { key: '[X]', title: 'ALLEY SHORTCUT', body: 'Save 10s — taxis + holes' },
  ];
  const x0 = 16, y0 = 150, cw = 196, ch = 104, gap = 12;
  cards.forEach((c, i) => {
    const y = y0 + i * (ch + gap);
    const hot = i === 2 && w.dumpWindow.active;
    ctx.fillStyle = hot ? 'rgba(217, 56, 43, 0.88)' : PAL.hudPanel;
    rr(ctx, x0, y, cw, ch, 10); ctx.fill();
    ctx.strokeStyle = hot ? '#ffd76a' : PAL.signBorder; ctx.lineWidth = 2;
    rr(ctx, x0, y, cw, ch, 10); ctx.stroke();
    text(ctx, c.key, x0 + 12, y + 26, 'bold 15px ' + SANS, '#ffe066', 'left');
    text(ctx, c.title, x0 + 12, y + 50, 'bold 16px ' + SANS, '#ffffff', 'left');
    text(ctx, c.body, x0 + 12, y + 72, '11px ' + SANS, '#e8d9f2', 'left');
    if (i === 0) text(ctx, `BASKET ×${w.parcels} — PAY ×${w.parcels}`, x0 + 12, y + 92, 'bold 11px ' + SANS, '#7dff9a', 'left');
    if (i === 1) text(ctx, `COFFEE ${w.coffee} · BATTERY ${Math.round(w.battery)}%`, x0 + 12, y + 92, 'bold 11px ' + SANS, '#7dff9a', 'left');
    if (i === 2 && w.dumpWindow.active) text(ctx, `${Math.ceil(w.dumpWindow.secondsLeft)}s TO DECIDE`, x0 + 12, y + 92, 'bold 11px ' + SANS, '#ffffff', 'left');
    if (i === 2 && !w.dumpWindow.active) text(ctx, 'SAVE 10 SECONDS', x0 + 12, y + 92, 'bold 11px ' + SANS, '#7dff9a', 'left');
  });
}

function paintBossBanner(ctx, w) {
  const x0 = 16, y0 = 606, bw = 400, bh = 96;
  ctx.fillStyle = PAL.hudPanel;
  rr(ctx, x0, y0, bw, bh, 10); ctx.fill();
  ctx.strokeStyle = PAL.signBorder; ctx.lineWidth = 2;
  rr(ctx, x0, y0, bw, bh, 10); ctx.stroke();
  const desc = BOSS.phaseDesc[w.boss.phase];
  text(ctx, `${w.boss.name} — NOW: ${w.boss.phase}`, x0 + 14, y0 + 26, 'bold 15px ' + SANS, '#ff8a7a', 'left');
  text(ctx, desc, x0 + 14, y0 + 48, '12px ' + SANS, '#ffffff', 'left');
  text(ctx, `NEXT: ${w.boss.nextPhase} · HP ${w.boss.hp}/${w.boss.hpMax}`, x0 + 14, y0 + 70, 'bold 13px ' + SANS, '#ffe066', 'left');
  // HP bar.
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, x0 + 14, y0 + 80, 200, 8, 4); ctx.fill();
  ctx.fillStyle = '#ff5a5a';
  rr(ctx, x0 + 14, y0 + 80, 200 * (w.boss.hp / w.boss.hpMax), 8, 4); ctx.fill();
}

function fmtTime(s) {
  const m = Math.floor(s / 60), ss = Math.floor(s % 60);
  return `${m}:${String(ss).padStart(2, '0')}`;
}

function paintScoreSign(ctx, w) {
  const x0 = 452, y0 = 606, bw = 376, bh = 100;
  // Road sign: green, white border, big number.
  ctx.fillStyle = PAL.signGreen;
  rr(ctx, x0, y0, bw, bh, 12); ctx.fill();
  ctx.strokeStyle = PAL.signBorder; ctx.lineWidth = 3;
  rr(ctx, x0, y0, bw, bh, 12); ctx.stroke();
  ctx.fillStyle = '#241a33';
  ctx.fillRect(x0 + bw / 2 - 3, y0 + bh, 6, 14);
  text(ctx, w.score.toLocaleString('en-US'), x0 + bw / 2, y0 + 44, 'bold 40px ' + SERIF, '#ffffff', 'center');
  text(ctx, `SCORE · WAVE ${w.wave}/20 ${w.waveName}`, x0 + bw / 2, y0 + 66, 'bold 13px ' + SANS, '#ffe066', 'center');
  text(ctx, `${fmtTime(w.timer)} — WAVE ENDS · NEXT ${fmtTime(w.nextWaveIn)} · LAST ${fmtTime(w.lastDeliveryIn)}`, x0 + bw / 2, y0 + 86, '11px ' + SANS, '#ffffff', 'center');
}

// Battery lives in the free bottom-right corner (the score sign has no room).
function paintBattery(ctx, w) {
  const bx = 856, by = 636;
  ctx.fillStyle = 'rgba(36,26,51,0.85)';
  rr(ctx, bx - 10, by - 6, 300, 56, 10); ctx.fill();
  ctx.strokeStyle = PAL.signBorder; ctx.lineWidth = 2;
  rr(ctx, bx - 10, by - 6, 300, 56, 10); ctx.stroke();
  text(ctx, `BATTERY ${Math.round(w.battery)}%`, bx, by + 16, 'bold 15px ' + SANS, '#ffffff', 'left');
  text(ctx, 'DRAINS ON SPRINT · CHARGE AT GREEN DOORS', bx, by + 36, '11px ' + SANS, '#e8d9f2', 'left');
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  rr(ctx, bx + 150, by + 4, 160, 12, 4); ctx.fill();
  ctx.fillStyle = w.battery > 25 ? '#7dff9a' : '#ff5a5a';
  rr(ctx, bx + 150, by + 4, 160 * (w.battery / 100), 12, 4); ctx.fill();
}

// --- screens -------------------------------------------------------------------
function paintWorld(ctx, w, rng, dawn = false, skipDepot = false) {
  paintSky(ctx, rng, dawn);
  paintBuildings(ctx, rng, dawn);
  paintStreet(ctx, rng, dawn);
  for (const d of w.doors) paintDoor(ctx, d, w);
  paintTrafficLight(ctx, 255, 305, 'green');
  if (!skipDepot) paintDepot(ctx, w);
  paintPotholes(ctx, w);
}

export function paintPlay(ctx, w) {
  const rng = makeRng(hashString('cover-' + w.seed));
  paintWorld(ctx, w, rng, false);
  paintBoss(ctx, w, rng);
  for (const t of w.taxis) paintTaxi(ctx, t, rng);
  paintPip(ctx, w, rng);
  paintFloaters(ctx, w);
  // HUD: five edge clusters, centre is the world.
  paintLives(ctx, w);
  paintHeadline(ctx, w);
  paintGoal(ctx, w);
  paintRouteMap(ctx, w);
  paintDecisionCards(ctx, w);
  paintBossBanner(ctx, w);
  paintScoreSign(ctx, w);
  paintBattery(ctx, w);
  text(ctx, 'STACK THE PARCELS — DELIVER THEM ALL. ONE CRASH DROPS EVERYTHING.', 640, 716, 'bold 13px ' + SANS, '#ffffff', 'center', '#241a33');
}

export function paintDecision(ctx, w) {
  const rng = makeRng(hashString('decision-' + w.seed));
  paintWorld(ctx, w, rng, false);
  paintPip(ctx, w, rng);
  // Dusk veil over the street.
  ctx.fillStyle = 'rgba(36, 26, 51, 0.68)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  text(ctx, 'WAVE CLEAR — PICK 1 OF 3', 640, 110, 'bold 44px ' + SERIF, '#ffe066', 'center', '#241a33');
  text(ctx, `WAVE ${w.wave} ${w.waveName} DONE · SCORE ${w.score.toLocaleString('en-US')} · BEST ${w.best.toLocaleString('en-US')} · RUNS ${w.runs}`, 640, 148, 'bold 16px ' + SANS, '#ffffff', 'center', '#241a33');
  text(ctx, `NEXT WAVE: ${w.wave + 1} ${WAVES[w.wave]}`, 640, 176, 'bold 15px ' + SANS, '#7dff9a', 'center', '#241a33');
  const cw = 330, ch = 330, gap = 30, x0 = (CANVAS_W - (cw * 3 + gap * 2)) / 2, y0 = 220;
  PICK_CARDS.forEach((card, i) => {
    const x = x0 + i * (cw + gap);
    ctx.fillStyle = 'rgba(245, 234, 214, 0.96)';
    rr(ctx, x, y0, cw, ch, 14); ctx.fill();
    ctx.strokeStyle = '#241a33'; ctx.lineWidth = 3;
    rr(ctx, x, y0, cw, ch, 14); ctx.stroke();
    ctx.fillStyle = PAL.signGreen;
    rr(ctx, x + 16, y0 + 16, 52, 52, 10); ctx.fill();
    text(ctx, card.key, x + 42, y0 + 54, 'bold 30px ' + SERIF, '#ffffff', 'center');
    text(ctx, card.name, x + 80, y0 + 44, 'bold 22px ' + SERIF, '#241a33', 'left');
    text(ctx, card.cost, x + 80, y0 + 66, 'bold 13px ' + SANS, '#2f7d4f', 'left');
    text(ctx, card.effect, x + 20, y0 + 120, '16px ' + SANS, '#241a33', 'left');
    ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(x + 20, y0 + 160); ctx.lineTo(x + cw - 20, y0 + 160); ctx.stroke();
    text(ctx, card.bonus, x + 20, y0 + 190, 'bold 14px ' + SANS, '#7a4d00', 'left');
    ctx.fillStyle = '#d9382b';
    rr(ctx, x + 20, y0 + 240, cw - 40, 56, 10); ctx.fill();
    text(ctx, `TAKE IT — [${card.key}]`, x + cw / 2, y0 + 277, 'bold 20px ' + SANS, '#ffffff', 'center');
  });
  text(ctx, 'ONE CARD ONLY — THE OTHERS RIDE AWAY', 640, 600, 'bold 16px ' + SANS, '#ffe066', 'center', '#241a33');
}

export function paintGameOver(ctx, w) {
  const rng = makeRng(hashString('gameover-' + w.seed));
  paintWorld(ctx, w, rng, false);
  // Crash scene: taxi stopped over scattered parcels, PIP on the ground.
  ctx.fillStyle = 'rgba(36, 26, 51, 0.45)';
  ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
  const t = w.taxis[0];
  paintTaxi(ctx, { ...t, x: 640, y: 520 }, rng);
  for (let i = 0; i < 3; i++) {
    const px = 560 + i * 46, py = 580 + (i % 2) * 18;
    ctx.save(); ctx.translate(px, py); ctx.rotate((i - 1) * 0.4);
    ctx.fillStyle = PAL.parcelBrown; ctx.fillRect(-14, -10, 28, 20);
    ctx.fillStyle = PAL.parcelTape; ctx.fillRect(-2, -10, 4, 20);
    ctx.restore();
  }
  // Panel.
  ctx.fillStyle = 'rgba(24, 14, 36, 0.94)';
  rr(ctx, 300, 60, 680, 600, 16); ctx.fill();
  ctx.strokeStyle = PAL.signBorder; ctx.lineWidth = 3;
  rr(ctx, 300, 60, 680, 600, 16); ctx.stroke();
  text(ctx, 'GAME OVER', 640, 130, 'bold 52px ' + SERIF, '#ff5a5a', 'center', '#241a33');
  text(ctx, w.deathCause || DEATH_CAUSES.taxi, 640, 168, 'bold 16px ' + SANS, '#ffe066', 'center');
  text(ctx, 'FINAL SCORE', 640, 216, 'bold 15px ' + SANS, '#ffffff', 'center');
  text(ctx, w.score.toLocaleString('en-US'), 640, 272, 'bold 56px ' + SERIF, '#ffffff', 'center');
  let y = 316;
  for (const line of PROOF) {
    text(ctx, line.label, 360, y, '15px ' + SANS, '#e8d9f2', 'left');
    text(ctx, line.amount.toLocaleString('en-US'), 920, y, 'bold 15px ' + SANS, '#ffffff', 'right');
    y += 30;
  }
  ctx.strokeStyle = '#c9a06a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(360, y + 2); ctx.lineTo(920, y + 2); ctx.stroke();
  text(ctx, 'TOTAL', 360, y + 32, 'bold 17px ' + SANS, '#ffe066', 'left');
  text(ctx, w.score.toLocaleString('en-US'), 920, y + 32, 'bold 17px ' + SANS, '#ffe066', 'right');
  text(ctx, `BEST ${w.best.toLocaleString('en-US')} · RUNS ${w.runs} · WAVE ${w.wave}/20 ${w.waveName}`, 640, y + 74, 'bold 15px ' + SANS, '#ffffff', 'center');
  text(ctx, 'PRESS R — INSTANT RESTART', 640, y + 112, 'bold 20px ' + SANS, '#7dff9a', 'center', '#241a33');
}

export function paintGridlock(ctx, w) {
  // Boss fight climax on top; the same street at dawn below — the world changed.
  const rng = makeRng(hashString('gridlock-' + w.seed));
  paintWorld(ctx, w, rng, false, true);
  // Pile-up phase: boss bigger, more smoke, more taxis. No boss name here —
  // the headline above already names it.
  paintBoss(ctx, { ...w, boss: { ...w.boss, hp: 3 } }, rng, { name: false });
  for (const t of w.taxis) paintTaxi(ctx, t, rng);
  paintTaxi(ctx, { x: 300, y: 600, lane: 1, speed: 0, dist: 4 }, rng);
  // PIP rides just above the dawn divider so the strip does not cut the bike.
  paintPip(ctx, { ...w, pip: { ...w.pip, y: 432 } }, rng);
  paintFloaters(ctx, w);
  text(ctx, 'THE GRIDLOCK — PILE-UP!', 640, 62, 'bold 40px ' + SERIF, '#ffe066', 'center', '#241a33');
  text(ctx, `BOSS HP 3/9 · PIP ×${w.parcels} · SCORE ${w.score.toLocaleString('en-US')}`, 640, 94, 'bold 16px ' + SANS, '#ffffff', 'center', '#241a33');
  // Dawn strip: the same street, empty, named.
  const dy = 470;
  ctx.fillStyle = '#1c2440';
  ctx.fillRect(0, dy, CANVAS_W, CANVAS_H - dy);
  const dawnRng = makeRng(hashString('dawn-' + w.seed));
  const g = ctx.createLinearGradient(0, dy, 0, CANVAS_H);
  g.addColorStop(0, PAL.dawnSkyTop); g.addColorStop(1, PAL.dawnSkyLow);
  ctx.fillStyle = g;
  ctx.fillRect(0, dy, CANVAS_W, 110);
  ctx.fillStyle = 'rgba(220, 232, 245, 0.9)';
  ctx.beginPath(); ctx.arc(170, dy + 40, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#33355c';
  let x = 0;
  while (x < CANVAS_W) {
    const bw = dawnRng.range(80, 140), bh = dawnRng.range(50, 90);
    ctx.fillRect(x, dy + 110 - bh, bw, bh);
    x += bw + 10;
  }
  ctx.fillStyle = PAL.dawnRoad;
  ctx.fillRect(0, dy + 110, CANVAS_W, CANVAS_H - dy - 110);
  ctx.fillStyle = '#5a5f73';
  ctx.fillRect(0, dy + 110, CANVAS_W, 8);
  // One lone cyclist far away, street empty.
  ctx.fillStyle = '#8a93b8';
  ctx.beginPath(); ctx.arc(1080, dy + 190, 5, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(1072, dy + 190, 16, 3);
  text(ctx, 'DAWN — THE STREETS ARE EMPTY', 640, dy + 52, 'bold 30px ' + SERIF, '#dce8f5', 'center', '#1c2440');
  text(ctx, 'THE SAME STREET · 05:12 · SHOPS SHUT · NO TAXIS · WAVE 20 DAWN DELIVERY', 640, dy + 84, 'bold 14px ' + SANS, '#b9cbe4', 'center');
  text(ctx, `WAVE ${w.wave}/20 ${w.waveName} · SCORE ${w.score.toLocaleString('en-US')} · BEST ${w.best.toLocaleString('en-US')} · RUNS ${w.runs}`, 640, dy + 214, 'bold 14px ' + SANS, '#dce8f5', 'center');
}

export function render(ctx, w) {
  if (w.screen === 'decision') paintDecision(ctx, w);
  else if (w.screen === 'gameover') paintGameOver(ctx, w);
  else paintPlay(ctx, w);
}
