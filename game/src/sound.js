// Tide Lullaby — the sound of the river, made only from WebAudio.
// No audio files: the water is filtered noise, the pad is three slow sines,
// and each lantern's settling is one soft plucked note. Everything starts
// quiet and gets quieter as the lanterns come home — never louder, never sudden.

export function createSound() {
  return {
    ctx: null,
    waterGain: null,
    padGain: null,
    started: false,
    quiet: 0, // 0 = the river at dusk, 1 = nearly asleep
  };
}

/** Build the audio graph on the first user gesture (browsers require one). */
export function startSound(sound) {
  if (sound.started) return;
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    const ctx = new AudioCtx();
    sound.ctx = ctx;

    // Water: brown noise through a low, slow-breathing filter.
    const noise = makeBrownNoise(ctx);
    const noiseSrc = ctx.createBufferSource();
    noiseSrc.buffer = noise;
    noiseSrc.loop = true;
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 420;
    filter.Q.value = 0.6;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 0.07;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 140;
    lfo.connect(lfoGain);
    lfoGain.connect(filter.frequency);
    lfo.start();

    sound.waterGain = ctx.createGain();
    sound.waterGain.gain.value = 0.0;
    noiseSrc.connect(filter);
    filter.connect(sound.waterGain);
    sound.waterGain.connect(ctx.destination);
    noiseSrc.start();

    // Pad: three low sines a fifth apart, barely there, like a held breath.
    sound.padGain = ctx.createGain();
    sound.padGain.gain.value = 0.0;
    sound.padGain.connect(ctx.destination);
    const padNotes = [130.81, 196.0, 246.94]; // C3, G3, B3 — a soft open chord
    for (const freq of padNotes) {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const g = ctx.createGain();
      g.gain.value = 0.33;
      osc.connect(g);
      g.connect(sound.padGain);
      osc.start();
    }
    // A slow swell on the pad, one breath every twenty seconds.
    const swell = ctx.createOscillator();
    swell.frequency.value = 0.05;
    const swellGain = ctx.createGain();
    swellGain.gain.value = 0.012;
    swell.connect(swellGain);
    swellGain.connect(sound.padGain.gain);
    swell.start();

    sound.started = true;
    applyQuiet(sound);
  } catch (err) {
    // Sound is a kindness, not a requirement: silence is a fine fallback.
    sound.started = false;
  }
}

/** The river quiets as lanterns settle: water down, pad just audible. */
export function setQuiet(sound, quiet) {
  sound.quiet = quiet;
  applyQuiet(sound);
}

function applyQuiet(sound) {
  if (!sound.started || !sound.ctx) return;
  const t = sound.ctx.currentTime;
  const waterLevel = 0.16 * (1 - 0.78 * sound.quiet);
  const padLevel = 0.028 + 0.02 * sound.quiet;
  sound.waterGain.gain.setTargetAtTime(waterLevel, t, 1.2);
  sound.padGain.gain.setTargetAtTime(padLevel, t, 1.2);
}

/** One soft note when a lantern comes home — low, short, and fading. */
export function playSettleNote(sound, freq) {
  if (!sound.started || !sound.ctx) return;
  const ctx = sound.ctx;
  const t = ctx.currentTime;
  const osc = ctx.createOscillator();
  osc.type = 'sine';
  osc.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0, t);
  gain.gain.linearRampToValueAtTime(0.11, t + 0.03);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + 2.4);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(t);
  osc.stop(t + 2.5);
  // A faint fifth above it, like an echo across the water.
  const echo = ctx.createOscillator();
  echo.type = 'sine';
  echo.frequency.value = freq * 1.5;
  const echoGain = ctx.createGain();
  echoGain.gain.setValueAtTime(0.0, t + 0.08);
  echoGain.gain.linearRampToValueAtTime(0.04, t + 0.12);
  echoGain.gain.exponentialRampToValueAtTime(0.0001, t + 2.0);
  echo.connect(echoGain);
  echoGain.connect(ctx.destination);
  echo.start(t + 0.08);
  echo.stop(t + 2.1);
}

/** Two seconds of brown noise, looped, for the water bed. */
function makeBrownNoise(ctx) {
  const len = ctx.sampleRate * 2;
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.02 * white) / 1.02;
    data[i] = last * 3.2;
  }
  return buffer;
}
