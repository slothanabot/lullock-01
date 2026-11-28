// Tide Lullaby — the paper lanterns and their resting berths.
// Five lanterns drift on the tide. Each has one berth, a glowing ring on the
// near bank. When a lantern floats close to its berth, the water there holds
// it: it eases in, settles, and glows a little warmer. A settled lantern
// never moves again, and each one dims the scene and quiets the river a notch.

import { RIVER_TOP, RIVER_BOTTOM } from './river.js';

const LANTERN_NAMES = ['Moth', 'Wren', 'Otter', 'Fern', 'Pip'];
const SETTLE_NOTES = [523.25, 493.88, 440.0, 392.0, 329.63]; // C5 B4 A4 G4 E4, a slow falling line

const BERTHS = [
  { x: 205, y: 505 },
  { x: 420, y: 520 },
  { x: 640, y: 512 },
  { x: 860, y: 522 },
  { x: 1075, y: 505 },
];

const STARTS = [
  { x: 120, y: 260 },
  { x: 300, y: 330 },
  { x: 520, y: 250 },
  { x: 760, y: 340 },
  { x: 980, y: 270 },
];

export function createLanterns() {
  return LANTERN_NAMES.map((name, i) => ({
    name,
    x: STARTS[i].x,
    y: STARTS[i].y,
    berth: BERTHS[i],
    settled: false,
    settleT: 0, // 0..1, the soft easing into the berth
    bobPhase: i * 1.7,
    glowPhase: i * 2.3,
    note: SETTLE_NOTES[i],
  }));
}

/**
 * Drift the lanterns. `tideAngle` is where the moon dial points; the river
 * also carries them gently downstream. Near its berth a lantern feels a soft
 * eddy pulling it home, so the puzzle stays kind. Returns the lantern that
 * settled on this step, if any.
 */
export function updateLanterns(lanterns, tideAngle, dt, time, onSettle) {
  let newlySettled = null;
  for (const l of lanterns) {
    if (l.settled) {
      if (l.settleT < 1) l.settleT = Math.min(1, l.settleT + dt * 0.8);
      continue;
    }
    const dx = l.berth.x - l.x;
    const dy = l.berth.y - l.y;
    const dist = Math.hypot(dx, dy);

    // The tide: a slow push in the dial's direction, plus the river's own drift.
    let vx = Math.cos(tideAngle) * 12 + 5;
    let vy = Math.sin(tideAngle) * 12 + 1.5;

    // The eddy near a berth: a gentle pull, stronger the closer the lantern is.
    if (dist < 130) {
      const pull = (1 - dist / 130) * 22;
      vx += (dx / dist) * pull;
      vy += (dy / dist) * pull;
    }

    // A slow wander, so the drift never looks mechanical.
    vx += Math.sin(time * 0.0004 + l.bobPhase) * 2.5;
    vy += Math.cos(time * 0.0003 + l.bobPhase * 1.3) * 1.8;

    l.x += vx * dt;
    l.y += vy * dt;

    // Keep lanterns on the river, not on the banks.
    l.x = Math.max(28, Math.min(1252, l.x));
    l.y = Math.max(RIVER_TOP + 22, Math.min(RIVER_BOTTOM - 18, l.y));

    if (Math.hypot(l.berth.x - l.x, l.berth.y - l.y) < 30) {
      l.settled = true;
      l.settleT = 0;
      newlySettled = l;
      if (onSettle) onSettle(l);
    }
  }
  return newlySettled;
}

export function settledCount(lanterns) {
  return lanterns.filter((l) => l.settled).length;
}

/** Keep easing settled lanterns into their berths, even after play ends. */
export function easeSettled(lanterns, dt) {
  for (const l of lanterns) {
    if (l.settled && l.settleT < 1) l.settleT = Math.min(1, l.settleT + dt * 0.8);
  }
}

/** Ease a settling lantern into the centre of its berth. */
export function settlePosition(l) {
  const t = l.settleT * l.settleT * (3 - 2 * l.settleT);
  return {
    x: l.x + (l.berth.x - l.x) * t,
    y: l.y + (l.berth.y - l.y) * t,
  };
}

/** Draw one berth: a soft ring of light on the water, waiting. */
export function drawBerth(ctx, berth, occupied, light, time) {
  const breathe = 1 + 0.05 * Math.sin(time * 0.0007 + berth.x * 0.01);
  ctx.strokeStyle = occupied
    ? `rgba(242, 226, 170, ${0.35 + 0.25 * light})`
    : `rgba(214, 222, 248, ${0.18 + 0.22 * light})`;
  ctx.lineWidth = occupied ? 2.5 : 2;
  ctx.beginPath();
  ctx.arc(berth.x, berth.y, 30 * breathe, 0, Math.PI * 2);
  ctx.stroke();
  if (!occupied) {
    ctx.strokeStyle = `rgba(214, 222, 248, ${0.10 + 0.12 * light})`;
    ctx.beginPath();
    ctx.arc(berth.x, berth.y, 22 * breathe, 0, Math.PI * 2);
    ctx.stroke();
  }
}

/** Draw one paper lantern: a warm glowing shape with a tiny flame inside. */
export function drawLantern(ctx, l, light, time) {
  const pos = settlePosition(l);
  const bob = Math.sin(time * 0.0011 + l.bobPhase) * 2.5;
  const x = pos.x;
  const y = pos.y + bob;
  const warm = l.settled ? 1 : 0.55 + 0.45 * light;
  const flicker = 0.92 + 0.08 * Math.sin(time * 0.006 + l.glowPhase);

  // The glow the lantern throws on the water.
  const glowR = l.settled ? 46 : 38;
  const glow = ctx.createRadialGradient(x, y, 4, x, y, glowR);
  glow.addColorStop(0, `rgba(255, 214, 140, ${0.34 * warm * flicker})`);
  glow.addColorStop(1, 'rgba(255, 214, 140, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(x, y, glowR, 0, Math.PI * 2);
  ctx.fill();

  // The paper body: a soft rounded lantern, slightly squashed.
  ctx.fillStyle = `rgba(255, 226, 170, ${0.92 * warm})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 15, 18, 0, 0, Math.PI * 2);
  ctx.fill();

  // Paper ribs, drawn as faint vertical curves.
  ctx.strokeStyle = `rgba(190, 140, 80, ${0.45 * warm})`;
  ctx.lineWidth = 1;
  for (const off of [-8, 0, 8]) {
    ctx.beginPath();
    ctx.moveTo(x + off * 0.7, y - 16);
    ctx.quadraticCurveTo(x + off, y, x + off * 0.7, y + 16);
    ctx.stroke();
  }

  // The rim and the little hanging tassel.
  ctx.fillStyle = `rgba(150, 96, 50, ${0.85 * warm})`;
  ctx.fillRect(x - 9, y - 20, 18, 3);
  ctx.fillRect(x - 9, y + 17, 18, 3);
  ctx.strokeStyle = `rgba(190, 130, 70, ${0.7 * warm})`;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(x, y + 20);
  ctx.lineTo(x + Math.sin(time * 0.001 + l.bobPhase) * 3, y + 30);
  ctx.stroke();

  // The flame: a small warm heart that never hurries.
  ctx.fillStyle = `rgba(255, 178, 92, ${0.95 * warm * flicker})`;
  ctx.beginPath();
  ctx.ellipse(x, y + 1, 4.5, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  // Its name, in tiny letters beneath, so each lantern feels like someone.
  ctx.fillStyle = `rgba(232, 236, 250, ${0.35 + 0.35 * light})`;
  ctx.font = 'italic 12px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(l.name, x, y + 44);
}
