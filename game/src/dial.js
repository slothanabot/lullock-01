// Tide Lullaby — the moon dial: the one slow rotating control.
// The player turns it by dragging around its ring, or with the arrow keys.
// Its angle is the tide's direction: the river's current follows the dial,
// so the lanterns drift where the moon points. It never spins fast —
// the dial eases toward its target at a gentle, sleepy pace.

export const DIAL_X = 640;
export const DIAL_Y = 630;
export const DIAL_R = 52;

const MAX_TURN_SPEED = 0.55; // radians per second: deliberately slow

export function createDial() {
  return {
    angle: -Math.PI / 2, // the tide starts pointing up-river, toward the first berth
    target: -Math.PI / 2,
    dragging: false,
    lastPointerAngle: 0,
  };
}

/** Ease the dial toward its target, never faster than a slow turn. */
export function updateDial(dial, dt) {
  let diff = dial.target - dial.angle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  const step = Math.max(-MAX_TURN_SPEED * dt, Math.min(MAX_TURN_SPEED * dt, diff));
  dial.angle += step;
}

/** Arrow keys nudge the tide a little at a time. */
export function nudgeDial(dial, direction) {
  dial.target += direction * 0.22;
}

/** Begin a drag: remember where around the ring the pointer started. */
export function dialPointerDown(dial, x, y) {
  const dx = x - DIAL_X;
  const dy = y - DIAL_Y;
  if (Math.hypot(dx, dy) > DIAL_R + 34) return false;
  dial.dragging = true;
  dial.lastPointerAngle = Math.atan2(dy, dx);
  return true;
}

/** A drag around the ring turns the tide with the pointer. */
export function dialPointerMove(dial, x, y) {
  if (!dial.dragging) return;
  const angle = Math.atan2(y - DIAL_Y, x - DIAL_X);
  let diff = angle - dial.lastPointerAngle;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  dial.target += diff;
  dial.lastPointerAngle = angle;
}

export function dialPointerUp(dial) {
  dial.dragging = false;
}

/** Draw the dial: a soft ring, a crescent marker, and the tide's direction. */
export function drawDial(ctx, dial, light, time) {
  const pulse = 1 + 0.02 * Math.sin(time * 0.0009);

  // A faint glow behind the ring so it stays findable as the scene dims.
  const glow = ctx.createRadialGradient(DIAL_X, DIAL_Y, DIAL_R * 0.4, DIAL_X, DIAL_Y, DIAL_R * 2.1);
  glow.addColorStop(0, `rgba(180, 195, 240, ${0.10 + 0.10 * light})`);
  glow.addColorStop(1, 'rgba(180, 195, 240, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(DIAL_X, DIAL_Y, DIAL_R * 2.1, 0, Math.PI * 2);
  ctx.fill();

  // The ring itself.
  ctx.strokeStyle = `rgba(214, 222, 248, ${0.28 + 0.30 * light})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(DIAL_X, DIAL_Y, DIAL_R * pulse, 0, Math.PI * 2);
  ctx.stroke();

  // Tick marks around the ring, like hours on a quiet clock.
  ctx.strokeStyle = `rgba(214, 222, 248, ${0.16 + 0.22 * light})`;
  ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const r1 = DIAL_R - 8;
    const r2 = DIAL_R - 2;
    ctx.beginPath();
    ctx.moveTo(DIAL_X + Math.cos(a) * r1, DIAL_Y + Math.sin(a) * r1);
    ctx.lineTo(DIAL_X + Math.cos(a) * r2, DIAL_Y + Math.sin(a) * r2);
    ctx.stroke();
  }

  // The crescent marker: it rides the ring at the tide's angle.
  const mx = DIAL_X + Math.cos(dial.angle) * DIAL_R;
  const my = DIAL_Y + Math.sin(dial.angle) * DIAL_R;
  ctx.fillStyle = '#f2e9c9';
  ctx.beginPath();
  ctx.arc(mx, my, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = `rgba(24, 30, 58, ${0.85})`;
  ctx.beginPath();
  ctx.arc(mx + 4, my - 2, 7.5, 0, Math.PI * 2);
  ctx.fill();

  // A soft needle from the dial's centre, pointing where the tide flows.
  ctx.strokeStyle = `rgba(242, 233, 201, ${0.55})`;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(DIAL_X, DIAL_Y);
  ctx.lineTo(DIAL_X + Math.cos(dial.angle) * (DIAL_R - 16), DIAL_Y + Math.sin(dial.angle) * (DIAL_R - 16));
  ctx.stroke();

  // The label, in small calm letters.
  ctx.fillStyle = `rgba(222, 228, 248, ${0.45 + 0.35 * light})`;
  ctx.font = '13px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('turn the moon — drag the ring, or use ← →', DIAL_X, DIAL_Y + DIAL_R + 26);
}
