let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

export function playBeep(final = false) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(final ? 1046 : 680, ctx.currentTime);

  gain.gain.setValueAtTime(0.001, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.14, ctx.currentTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (final ? 0.16 : 0.09));

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start();
  osc.stop(ctx.currentTime + (final ? 0.18 : 0.11));
}

export function playShutterSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const bufferSize = Math.floor(ctx.sampleRate * 0.07);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = 1800;

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.28, ctx.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.07);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start();
}

/**
 * Synthesizes a stepped thermal photobox printer feed + final paper snip sound.
 */
export function playPrinterSound() {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const steps = [0, 0.52, 1.05, 1.58];

  steps.forEach((offset) => {
    const start = now + offset;
    const dur = 0.34;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(145, start);
    osc.frequency.linearRampToValueAtTime(170, start + dur * 0.5);
    osc.frequency.linearRampToValueAtTime(140, start + dur);

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 460;

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.045, start + 0.04);
    gain.gain.linearRampToValueAtTime(0.035, start + dur - 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);

    osc.connect(lowpass);
    lowpass.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc.stop(start + dur + 0.02);
  });

  // Final crisp paper cut "snip!" at ~2.05s
  const snipTime = now + 2.02;
  const snipSize = Math.floor(ctx.sampleRate * 0.06);
  const snipBuf = ctx.createBuffer(1, snipSize, ctx.sampleRate);
  const d = snipBuf.getChannelData(0);
  for (let i = 0; i < snipSize; i++) {
    d[i] = (Math.random() * 2 - 1) * Math.exp(-i / (snipSize * 0.18));
  }
  const snipSrc = ctx.createBufferSource();
  snipSrc.buffer = snipBuf;
  const hp = ctx.createBiquadFilter();
  hp.type = 'highpass';
  hp.frequency.value = 2400;
  const snipGain = ctx.createGain();
  snipGain.gain.setValueAtTime(0.18, snipTime);
  snipGain.gain.exponentialRampToValueAtTime(0.001, snipTime + 0.06);

  snipSrc.connect(hp);
  hp.connect(snipGain);
  snipGain.connect(ctx.destination);
  snipSrc.start(snipTime);
}
