// Tide Lullaby — the night river itself: sky, stars, moon, banks and water.
// Every picture in the game is drawn here in code; nothing is loaded from a file.
// `light` runs from 1 (dusk, the session's start) down toward 0.45 (nearly asleep):
// the sky deepens, the stars come out, and the water darkens with it.

export const RIVER_TOP = 190;
export const RIVER_BOTTOM = 545;

const STARS = [];
for (let i = 0; i < 90; i++) {
  // A fixed, gentle scatter of stars, seeded once so the sky never jumps.
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  const t = Math.sin(i * 269.5 + 183.3) * 43758.5453;
  STARS.push({
    x: (s - Math.floor(s)) * 1280,
    y: (t - Math.floor(t)) * 210,
    r: 0.6 + ((s * 7.3) % 1 + 1) % 1 * 1.1,
    tw: 0.4 + ((t * 3.1) % 1 + 1) % 1 * 0.6,
  });
}

const REEDS = [];
for (let i = 0; i < 26; i++) {
  const s = Math.sin(i * 57.7 + 91.2) * 43758.5453;
  REEDS.push({
    x: (s - Math.floor(s)) * 1280,
    h: 26 + ((s * 13.7) % 1 + 1) % 1 * 34,
    lean: (((s * 5.9) % 1 + 1) % 1 - 0.5) * 14,
    bank: i % 2 === 0 ? 'top' : 'bottom',
  });
}

/** Draw the whole scene behind the lanterns and the dial. */
export function drawRiver(ctx, width, height, light, time, tideAngle) {
  // Sky: dusk indigo at the start, deep night by the end.
  const skyTop = mixColor([58, 74, 122], [10, 14, 34], 1 - light);
  const skyBottom = mixColor([126, 138, 178], [22, 28, 58], 1 - light);
  const sky = ctx.createLinearGradient(0, 0, 0, RIVER_TOP + 40);
  sky.addColorStop(0, rgb(skyTop));
  sky.addColorStop(1, rgb(skyBottom));
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, width, RIVER_TOP + 40);

  // Stars wake up as the light fades.
  const starAlpha = 0.12 + 0.88 * (1 - light);
  for (const s of STARS) {
    const twinkle = 0.75 + 0.25 * Math.sin(time * 0.0006 * s.tw + s.x);
    ctx.globalAlpha = starAlpha * twinkle;
    ctx.fillStyle = '#e8ecff';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;

  drawMoon(ctx, width - 150, 92, 46, light, time);

  // Far bank: a low, dark treeline under the sky.
  ctx.fillStyle = rgb(mixColor([52, 62, 96], [14, 18, 38], 1 - light));
  ctx.beginPath();
  ctx.moveTo(0, RIVER_TOP + 6);
  for (let x = 0; x <= width; x += 64) {
    const h = 14 + 10 * Math.sin(x * 0.011 + 2.0);
    ctx.lineTo(x, RIVER_TOP - h);
  }
  ctx.lineTo(width, RIVER_TOP + 6);
  ctx.closePath();
  ctx.fill();

  drawReeds(ctx, light, time);

  // The river: slow bands of light sliding with the tide.
  const waterTop = mixColor([74, 96, 138], [18, 26, 54], 1 - light);
  const waterBottom = mixColor([44, 62, 104], [10, 15, 34], 1 - light);
  const water = ctx.createLinearGradient(0, RIVER_TOP, 0, RIVER_BOTTOM);
  water.addColorStop(0, rgb(waterTop));
  water.addColorStop(1, rgb(waterBottom));
  ctx.fillStyle = water;
  ctx.fillRect(0, RIVER_TOP, width, RIVER_BOTTOM - RIVER_TOP);

  // Ripples: long, slow strokes that drift in the tide's direction.
  ctx.save();
  ctx.beginPath();
  ctx.rect(0, RIVER_TOP, width, RIVER_BOTTOM - RIVER_TOP);
  ctx.clip();
  const dirX = Math.cos(tideAngle);
  const dirY = Math.sin(tideAngle);
  for (let i = 0; i < 46; i++) {
    const seed = i * 61.7;
    const baseX = ((seed * 37.3) % 1400) - 60;
    const baseY = RIVER_TOP + 14 + ((seed * 91.1) % (RIVER_BOTTOM - RIVER_TOP - 28));
    const drift = (time * 0.004 * (0.5 + (i % 5) * 0.12)) % 1400;
    const x = wrap(baseX + drift * dirX, -80, width + 80);
    const y = baseY + drift * dirY * 0.25 + Math.sin(time * 0.0004 + i) * 3;
    const len = 26 + (i % 4) * 12;
    ctx.strokeStyle = `rgba(190, 205, 235, ${0.05 + 0.09 * light})`;
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + len * 0.5, y + 2.5, x + len, y);
    ctx.stroke();
  }
  ctx.restore();

  // Near bank: a soft dark shore the berths rest against.
  ctx.fillStyle = rgb(mixColor([38, 46, 76], [9, 12, 28], 1 - light));
  ctx.beginPath();
  ctx.moveTo(0, RIVER_BOTTOM);
  ctx.quadraticCurveTo(width * 0.3, RIVER_BOTTOM - 18, width * 0.55, RIVER_BOTTOM + 4);
  ctx.quadraticCurveTo(width * 0.8, RIVER_BOTTOM + 22, width, RIVER_BOTTOM - 4);
  ctx.lineTo(width, height);
  ctx.lineTo(0, height);
  ctx.closePath();
  ctx.fill();
}

/** A soft, sleepy moon with a faint halo, hanging over the river. */
function drawMoon(ctx, x, y, r, light, time) {
  const halo = ctx.createRadialGradient(x, y, r * 0.4, x, y, r * 3.2);
  halo.addColorStop(0, `rgba(232, 236, 255, ${0.20 * light + 0.06})`);
  halo.addColorStop(1, 'rgba(232, 236, 255, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.2, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = rgb(mixColor([238, 240, 250], [196, 202, 228], 1 - light));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  // Two quiet craters, so the moon feels handmade, not flat.
  ctx.fillStyle = `rgba(150, 158, 190, ${0.25 * light + 0.08})`;
  ctx.beginPath();
  ctx.arc(x - r * 0.3, y - r * 0.15, r * 0.18, 0, Math.PI * 2);
  ctx.arc(x + r * 0.25, y + r * 0.3, r * 0.13, 0, Math.PI * 2);
  ctx.fill();

  // A thin veil of cloud drifting past, very slowly.
  ctx.fillStyle = `rgba(200, 210, 235, ${0.10 * light})`;
  ctx.beginPath();
  ctx.ellipse(x - 70 + ((time * 0.004) % 220), y + 26, 66, 9, 0, 0, Math.PI * 2);
  ctx.fill();
}

/** Reeds along both banks, swaying almost imperceptibly. */
function drawReeds(ctx, light, time) {
  ctx.strokeStyle = rgb(mixColor([64, 84, 96], [18, 24, 44], 1 - light));
  ctx.lineWidth = 2;
  ctx.lineCap = 'round';
  for (const reed of REEDS) {
    const sway = Math.sin(time * 0.00035 + reed.x * 0.02) * 3;
    const baseY = reed.bank === 'top' ? RIVER_TOP + 4 : RIVER_BOTTOM - 2;
    const tipY = reed.bank === 'top' ? baseY - reed.h : baseY + reed.h * 0.7;
    ctx.beginPath();
    ctx.moveTo(reed.x, baseY);
    ctx.quadraticCurveTo(reed.x + reed.lean * 0.5 + sway, (baseY + tipY) / 2, reed.x + reed.lean + sway, tipY);
    ctx.stroke();
  }
}

function mixColor(a, b, t) {
  return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
}

function rgb(c) {
  return `rgb(${Math.round(c[0])}, ${Math.round(c[1])}, ${Math.round(c[2])})`;
}

function wrap(v, lo, hi) {
  const span = hi - lo;
  return ((v - lo) % span + span) % span + lo;
}
