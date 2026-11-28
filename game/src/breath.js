// Tide Lullaby — the closing breathing cue and the goodnight.
// When every lantern rests, the river darkens and one glowing tide circle
// takes the middle of the screen: it swells for a slow breath in (4 seconds)
// and settles back for a slow breath out (6 seconds), three breaths in all.
// Then a short goodnight, and the offer to drift again.

const BREATH_IN = 4; // seconds
const BREATH_OUT = 6; // seconds
const BREATHS_TOTAL = 3;

export function createBreath() {
  return {
    t: 0, // seconds since the cue began
    done: false,
  };
}

export function updateBreath(breath, dt) {
  if (breath.done) return;
  breath.t += dt;
  if (breath.t >= BREATHS_TOTAL * (BREATH_IN + BREATH_OUT)) {
    breath.done = true;
  }
}

/** 0 = start of the in-breath, 1 = fully in; then back down on the out-breath. */
export function breathPhase(breath) {
  const cycle = BREATH_IN + BREATH_OUT;
  const inCycle = breath.t % cycle;
  if (inCycle < BREATH_IN) {
    const k = inCycle / BREATH_IN;
    return k * k * (3 - 2 * k); // smooth in
  }
  const k = (inCycle - BREATH_IN) / BREATH_OUT;
  return 1 - k * k * (3 - 2 * k); // smooth out
}

export function breathNumber(breath) {
  return Math.min(BREATHS_TOTAL, Math.floor(breath.t / (BREATH_IN + BREATH_OUT)) + 1);
}

export function breathIsInhale(breath) {
  return breath.t % (BREATH_IN + BREATH_OUT) < BREATH_IN;
}

/** Draw the breathing cue: the tide circle, the words, the three small dots. */
export function drawBreath(ctx, breath, width, height, time) {
  const cx = width / 2;
  const cy = height / 2 - 20;
  const phase = breathPhase(breath);
  const r = 66 + phase * 92;

  // The scene behind the cue is at its darkest here.
  ctx.fillStyle = 'rgba(6, 9, 22, 0.55)';
  ctx.fillRect(0, 0, width, height);

  // A halo that grows with the breath.
  const halo = ctx.createRadialGradient(cx, cy, r * 0.3, cx, cy, r * 1.7);
  halo.addColorStop(0, `rgba(168, 188, 240, ${0.10 + 0.14 * phase})`);
  halo.addColorStop(1, 'rgba(168, 188, 240, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 1.7, 0, Math.PI * 2);
  ctx.fill();

  // The tide circle itself, edged in moonlight.
  ctx.strokeStyle = `rgba(214, 226, 252, ${0.45 + 0.35 * phase})`;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(214, 226, 252, 0.14)';
  ctx.beginPath();
  ctx.arc(cx, cy, r + 14, 0, Math.PI * 2);
  ctx.stroke();

  // A soft moon at the circle's heart, rising and falling with the breath.
  const moonR = 22 + phase * 10;
  ctx.fillStyle = 'rgba(242, 233, 201, 0.9)';
  ctx.beginPath();
  ctx.arc(cx, cy, moonR, 0, Math.PI * 2);
  ctx.fill();

  // The words: one breath at a time, nothing else to read.
  ctx.fillStyle = 'rgba(232, 238, 252, 0.92)';
  ctx.font = '28px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText(breathIsInhale(breath) ? 'breathe in…' : 'breathe out…', cx, cy + r + 64);

  ctx.fillStyle = 'rgba(200, 210, 238, 0.55)';
  ctx.font = 'italic 15px Georgia, "Times New Roman", serif';
  ctx.fillText('slowly, like the tide — four in, six out', cx, cy + r + 92);

  // Three small dots: one fills per breath, so the end is never a surprise.
  for (let i = 0; i < BREATHS_TOTAL; i++) {
    const dx = cx + (i - 1) * 26;
    const dy = height - 84;
    ctx.fillStyle = i < breathNumber(breath)
      ? 'rgba(242, 233, 201, 0.9)'
      : 'rgba(214, 222, 248, 0.25)';
    ctx.beginPath();
    ctx.arc(dx, dy, 5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Draw the goodnight: the session's last screen. */
export function drawGoodnight(ctx, width, height, time) {
  ctx.fillStyle = 'rgba(5, 8, 20, 0.72)';
  ctx.fillRect(0, 0, width, height);

  const glow = 0.75 + 0.25 * Math.sin(time * 0.0008);
  ctx.fillStyle = `rgba(242, 233, 201, ${0.9 * glow})`;
  ctx.font = '44px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('goodnight.', width / 2, height / 2 - 30);

  ctx.fillStyle = 'rgba(216, 224, 248, 0.75)';
  ctx.font = 'italic 18px Georgia, "Times New Roman", serif';
  ctx.fillText('the river rests now — thank you for drifting with it.', width / 2, height / 2 + 12);

  ctx.fillStyle = 'rgba(190, 200, 232, 0.5)';
  ctx.font = '15px Georgia, "Times New Roman", serif';
  ctx.fillText('press R to drift again', width / 2, height / 2 + 64);
}
