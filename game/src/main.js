// Tide Lullaby — the session: one slow rotating puzzle that dims and quiets.
// Title → play (turn the moon dial, guide five paper lanterns home) →
// breathing cue (three slow breaths) → goodnight. No score, no timer,
// no fail state, no fast action: the whole point is winding down.
//
// A `?shot=` query puts the game straight into a pictured moment, so the
// screenshots are honest renders of the real game: start, mid, dim, end.

import { drawRiver, RIVER_TOP, RIVER_BOTTOM } from './river.js';
import {
  createDial, updateDial, nudgeDial, dialPointerDown, dialPointerMove,
  dialPointerUp, drawDial, DIAL_X, DIAL_Y,
} from './dial.js';
import {
  createLanterns, updateLanterns, settledCount, easeSettled, drawBerth, drawLantern,
} from './lanterns.js';
import { createSound, startSound, setQuiet, playSettleNote } from './sound.js';
import {
  createBreath, updateBreath, drawBreath, drawGoodnight,
} from './breath.js';

const W = 1280;
const H = 720;

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const statusEl = document.getElementById('status');

const dial = createDial();
const lanterns = createLanterns();
const sound = createSound();
const breath = createBreath();

let phase = 'title'; // title | play | breath | end
let light = 1; // 1 at dusk, sinking toward 0.45 as lanterns rest
let lastTime = 0;
let announced = '';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot === 'mid' || shot === 'dim') {
  // A later moment, pictured honestly: some lanterns already home.
  const settled = shot === 'mid' ? 2 : 4;
  for (let i = 0; i < settled; i++) {
    lanterns[i].settled = true;
    lanterns[i].settleT = 1;
    lanterns[i].x = lanterns[i].berth.x;
    lanterns[i].y = lanterns[i].berth.y;
  }
  phase = 'play';
  light = 1 - 0.5 * (settled / lanterns.length);
  setQuiet(sound, settled / lanterns.length);
} else if (shot === 'end') {
  for (const l of lanterns) {
    l.settled = true;
    l.settleT = 1;
    l.x = l.berth.x;
    l.y = l.berth.y;
  }
  phase = 'breath';
  breath.t = 2; // mid-inhale, the circle half risen
  light = 0.45;
} else if (shot === 'start') {
  phase = 'title';
}

function announce(text) {
  if (text === announced) return;
  announced = text;
  statusEl.textContent = text;
}

function begin() {
  if (phase !== 'title') return;
  phase = 'play';
  startSound(sound);
  announce('The river is open. Turn the moon dial to guide the lanterns home.');
}

function restart() {
  for (const l of lanterns) {
    l.settled = false;
    l.settleT = 0;
  }
  // The lanterns drift back upstream to where they started, slowly.
  const starts = [
    { x: 120, y: 260 }, { x: 300, y: 330 }, { x: 520, y: 250 },
    { x: 760, y: 340 }, { x: 980, y: 270 },
  ];
  lanterns.forEach((l, i) => { l.x = starts[i].x; l.y = starts[i].y; });
  breath.t = 0;
  breath.done = false;
  light = 1;
  setQuiet(sound, 0);
  phase = 'play';
  announce('A new drift begins. Turn the moon dial to guide the lanterns home.');
}

// ---- input: keyboard and mouse, nothing fast ----

window.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') { nudgeDial(dial, -1); e.preventDefault(); }
  else if (e.key === 'ArrowRight') { nudgeDial(dial, 1); e.preventDefault(); }
  else if (phase === 'title') { begin(); }
  else if (phase === 'end' && (e.key === 'r' || e.key === 'R')) { restart(); }
});

canvas.addEventListener('pointerdown', (e) => {
  const p = toGame(e);
  if (phase === 'title') { begin(); return; }
  if (phase === 'end') return;
  dialPointerDown(dial, p.x, p.y);
});
canvas.addEventListener('pointermove', (e) => {
  dialPointerMove(dial, ...Object.values(toGame(e)));
});
canvas.addEventListener('pointerup', () => dialPointerUp(dial));
canvas.addEventListener('pointercancel', () => dialPointerUp(dial));

function toGame(e) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - rect.left) * (W / rect.width),
    y: (e.clientY - rect.top) * (H / rect.height),
  };
}

// ---- the frame ----

function frame(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000 || 0.016);
  lastTime = now;
  const time = now;

  updateDial(dial, dt);

  if (phase === 'play') {
    updateLanterns(lanterns, dial.angle, dt, time, (l) => {
      playSettleNote(sound, l.note);
      const n = settledCount(lanterns);
      setQuiet(sound, n / lanterns.length);
      announce(`${l.name} has come home to rest. ${n} of five lanterns rest now.`);
    });
    const targetLight = 1 - 0.5 * (settledCount(lanterns) / lanterns.length);
    light += (targetLight - light) * Math.min(1, dt * 0.6);
    if (settledCount(lanterns) === lanterns.length) {
      phase = 'breath';
      breath.t = 0;
      breath.done = false;
      announce('Every lantern rests. Breathe with the tide now.');
    }
  } else if (phase === 'breath') {
    easeSettled(lanterns, dt);
    updateBreath(breath, dt);
    light += (0.38 - light) * Math.min(1, dt * 0.5);
    if (breath.done) {
      phase = 'end';
      announce('Goodnight. The river rests now.');
    }
  }

  draw(time);
  requestAnimationFrame(frame);
}

function draw(time) {
  // Fit the 1280x720 river to the window, letterboxed, never stretched.
  const scale = Math.min(canvas.width / W, canvas.height / H);
  ctx.setTransform(scale, 0, 0, scale, (canvas.width - W * scale) / 2, (canvas.height - H * scale) / 2);
  ctx.fillStyle = '#0b1020';
  ctx.fillRect(-100, -100, W + 200, H + 200);

  drawRiver(ctx, W, H, light, time, dial.angle);

  // The berths wait on the water, then the lanterns drift over them.
  for (const l of lanterns) drawBerth(ctx, l.berth, l.settled, light, time);
  for (const l of lanterns) drawLantern(ctx, l, light, time);

  if (phase === 'play') {
    drawDial(ctx, dial, light, time);
    drawProgress(ctx, light);
  } else if (phase === 'title') {
    drawTitle(ctx, time);
  } else if (phase === 'breath') {
    drawBreath(ctx, breath, W, H, time);
  } else if (phase === 'end') {
    drawGoodnight(ctx, W, H, time);
  }
}

/** Five small lantern dots, filling as lanterns rest — progress, not a score. */
function drawProgress(ctx, light) {
  const n = settledCount(lanterns);
  for (let i = 0; i < lanterns.length; i++) {
    const x = W / 2 + (i - 2) * 30;
    const y = 36;
    ctx.fillStyle = i < n
      ? 'rgba(242, 226, 170, 0.95)'
      : `rgba(214, 222, 248, ${0.22 + 0.2 * light})`;
    ctx.beginPath();
    ctx.arc(x, y, i < n ? 6 : 4.5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.fillStyle = `rgba(222, 228, 248, ${0.4 + 0.3 * light})`;
  ctx.font = 'italic 13px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('lanterns at rest', W / 2, 58);
}

function drawTitle(ctx, time) {
  // A soft veil over the river, so the words read at dusk.
  ctx.fillStyle = 'rgba(10, 14, 32, 0.42)';
  ctx.fillRect(0, 0, W, H);

  const bob = Math.sin(time * 0.0008) * 4;
  ctx.fillStyle = 'rgba(242, 233, 201, 0.95)';
  ctx.font = '54px Georgia, "Times New Roman", serif';
  ctx.textAlign = 'center';
  ctx.fillText('Tide Lullaby', W / 2, 238 + bob);

  ctx.fillStyle = 'rgba(216, 224, 248, 0.8)';
  ctx.font = 'italic 19px Georgia, "Times New Roman", serif';
  ctx.fillText('a slow tide puzzle for winding down', W / 2, 276 + bob);

  ctx.fillStyle = 'rgba(222, 228, 248, 0.72)';
  ctx.font = '16px Georgia, "Times New Roman", serif';
  ctx.fillText('Turn the moon dial and guide each paper lantern home', W / 2, 340);
  ctx.fillText('to its resting berth. As they settle, the river dims and quiets.', W / 2, 366);
  ctx.fillText('When all five rest, breathe with the tide — then goodnight.', W / 2, 392);

  const blink = 0.55 + 0.45 * Math.sin(time * 0.002);
  ctx.fillStyle = `rgba(242, 233, 201, ${blink})`;
  ctx.font = '17px Georgia, "Times New Roman", serif';
  ctx.fillText('click, or press any key, to begin', W / 2, 452);

  ctx.fillStyle = 'rgba(200, 210, 238, 0.45)';
  ctx.font = '13px Georgia, "Times New Roman", serif';
  ctx.fillText('no score · no timer · nothing to lose — just the river', W / 2, 500);
}

// ---- start ----

function resize() {
  canvas.width = window.innerWidth * window.devicePixelRatio;
  canvas.height = window.innerHeight * window.devicePixelRatio;
}
window.addEventListener('resize', resize);
resize();
requestAnimationFrame(frame);
