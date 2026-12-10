// All sounds are generated procedurally via Web Audio API — no external files needed.

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new AudioContext();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function clamp(v: number, lo: number, hi: number) {
  return Math.max(lo, Math.min(hi, v));
}

export type SoundName = "pour" | "harden" | "ready" | "crack" | "done";

export function playSound(name: SoundName, volume = 1) {
  try {
    const v = clamp(volume, 0, 1);
    if (v === 0) return;
    switch (name) {
      case "pour":   playPour(v);   break;
      case "harden": playHarden(v); break;
      case "ready":  playReady(v);  break;
      case "crack":  playCrack(v);  break;
      case "done":   playDone(v);   break;
    }
  } catch {
    // Audio blocked or unavailable — silent fail
  }
}

/** Liquid pour: pink noise with a low-pass sweep */
function playPour(vol: number) {
  const c = getCtx();
  const bufSize = c.sampleRate * 1.8;
  const buf = c.createBuffer(1, bufSize, c.sampleRate);
  const data = buf.getChannelData(0);
  // Pink-ish noise
  let b0 = 0, b1 = 0, b2 = 0;
  for (let i = 0; i < bufSize; i++) {
    const white = Math.random() * 2 - 1;
    b0 = 0.99886 * b0 + white * 0.0555179;
    b1 = 0.99332 * b1 + white * 0.0750759;
    b2 = 0.96900 * b2 + white * 0.1538520;
    data[i] = (b0 + b1 + b2 + white * 0.5362) * 0.11;
  }
  const src = c.createBufferSource();
  src.buffer = buf;

  const filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.setValueAtTime(800, c.currentTime);
  filter.frequency.linearRampToValueAtTime(300, c.currentTime + 1.8);

  const gain = c.createGain();
  gain.gain.setValueAtTime(0, c.currentTime);
  gain.gain.linearRampToValueAtTime(vol * 0.7, c.currentTime + 0.1);
  gain.gain.linearRampToValueAtTime(vol * 0.5, c.currentTime + 1.4);
  gain.gain.linearRampToValueAtTime(0, c.currentTime + 1.8);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start();
  src.stop(c.currentTime + 1.8);
}

/** Hardening: a slow crystalline shimmer */
function playHarden(vol: number) {
  const c = getCtx();
  const freqs = [880, 1100, 1320, 1760];
  freqs.forEach((f, i) => {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;
    const gain = c.createGain();
    const start = c.currentTime + i * 0.15;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(vol * 0.08, start + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 1.2);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(start);
    osc.stop(start + 1.2);
  });
}

/** Ready ping */
function playReady(vol: number) {
  const c = getCtx();
  [523, 659, 784].forEach((f, i) => {
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = f;
    const gain = c.createGain();
    const t = c.currentTime + i * 0.12;
    gain.gain.setValueAtTime(vol * 0.3, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.4);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.4);
  });
}

/** Wax crack: sharp transient + high-freq burst */
function playCrack(vol: number) {
  const c = getCtx();

  // Click transient
  const bufSize = Math.floor(c.sampleRate * 0.08);
  const buf = c.createBuffer(1, bufSize, c.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < bufSize; i++) {
    data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize * 0.12));
  }
  const src = c.createBufferSource();
  src.buffer = buf;

  const filter = c.createBiquadFilter();
  filter.type = "highpass";
  filter.frequency.value = 1200;

  const gain = c.createGain();
  gain.gain.setValueAtTime(vol * 1.4, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.08);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(c.destination);
  src.start();
  src.stop(c.currentTime + 0.08);

  // Subtle crunch tail
  const bufSize2 = Math.floor(c.sampleRate * 0.15);
  const buf2 = c.createBuffer(1, bufSize2, c.sampleRate);
  const data2 = buf2.getChannelData(0);
  for (let i = 0; i < bufSize2; i++) {
    data2[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufSize2 * 0.3));
  }
  const src2 = c.createBufferSource();
  src2.buffer = buf2;

  const filter2 = c.createBiquadFilter();
  filter2.type = "bandpass";
  filter2.frequency.value = 3000;
  filter2.Q.value = 0.5;

  const gain2 = c.createGain();
  gain2.gain.setValueAtTime(vol * 0.4, c.currentTime + 0.01);
  gain2.gain.exponentialRampToValueAtTime(0.0001, c.currentTime + 0.15);

  src2.connect(filter2);
  filter2.connect(gain2);
  gain2.connect(c.destination);
  src2.start(c.currentTime + 0.01);
  src2.stop(c.currentTime + 0.15);
}

/** Completion fanfare */
function playDone(vol: number) {
  const c = getCtx();
  const melody = [523, 659, 784, 1047];
  melody.forEach((f, i) => {
    const osc = c.createOscillator();
    osc.type = "triangle";
    osc.frequency.value = f;
    const gain = c.createGain();
    const t = c.currentTime + i * 0.14;
    gain.gain.setValueAtTime(vol * 0.35, t);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
    osc.connect(gain);
    gain.connect(c.destination);
    osc.start(t);
    osc.stop(t + 0.5);
  });
  // Shimmer
  setTimeout(() => playCrack(vol * 0.5), 650);
  setTimeout(() => playCrack(vol * 0.4), 750);
}
