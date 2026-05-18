// Lightweight ambient pad — generated entirely via WebAudio (no asset files).
// Slow detuned sine + triangle oscillators with very slow LFO on filter.
// Toggle via start()/stop().

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let nodes: { osc: OscillatorNode; gain: GainNode }[] = [];
let lfo: OscillatorNode | null = null;
let filter: BiquadFilterNode | null = null;

function ensureCtx() {
  if (typeof window === "undefined") return null;
  if (!ctx) {
    const C =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new C();
  }
  return ctx;
}

export function isBgmPlaying() {
  return nodes.length > 0;
}

export function startBgm(volume = 0.08) {
  const c = ensureCtx();
  if (!c) return;
  if (nodes.length > 0) return;
  // resume in case the context was suspended due to autoplay policy
  if (c.state === "suspended") c.resume();

  master = c.createGain();
  master.gain.value = 0;
  master.connect(c.destination);

  filter = c.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 1200;
  filter.Q.value = 0.7;
  filter.connect(master);

  // gentle LFO sweeping the filter cutoff
  lfo = c.createOscillator();
  const lfoGain = c.createGain();
  lfo.frequency.value = 0.07; // very slow
  lfoGain.gain.value = 400;
  lfo.connect(lfoGain);
  lfoGain.connect(filter.frequency);
  lfo.start();

  // chord — Cmaj7-ish: C2 E3 G3 B3 (we shift up by 2 octaves for shimmer)
  const freqs = [130.81, 164.81, 196.0, 246.94];
  for (const f of freqs) {
    const osc = c.createOscillator();
    osc.type = "sine";
    osc.frequency.value = f;

    // slight detune wobble
    const detune = c.createOscillator();
    const detuneGain = c.createGain();
    detune.frequency.value = 0.13;
    detuneGain.gain.value = 4;
    detune.connect(detuneGain);
    detuneGain.connect(osc.detune);
    detune.start();

    const g = c.createGain();
    g.gain.value = 0.18;
    osc.connect(g);
    g.connect(filter);

    osc.start();
    nodes.push({ osc, gain: g });
  }

  // fade in
  master.gain.linearRampToValueAtTime(volume, c.currentTime + 2);
}

export function stopBgm() {
  if (!ctx || !master || nodes.length === 0) return;
  const c = ctx;
  const m = master;
  m.gain.cancelScheduledValues(c.currentTime);
  m.gain.linearRampToValueAtTime(0, c.currentTime + 1);
  const toStop = nodes;
  const oldLfo = lfo;
  const oldFilter = filter;
  setTimeout(() => {
    toStop.forEach(({ osc, gain }) => {
      try {
        osc.stop();
      } catch {}
      try {
        gain.disconnect();
      } catch {}
    });
    try {
      oldLfo?.stop();
    } catch {}
    try {
      oldFilter?.disconnect();
    } catch {}
    try {
      m.disconnect();
    } catch {}
  }, 1100);
  nodes = [];
  lfo = null;
  filter = null;
  master = null;
}

export function setBgmVolume(volume: number) {
  if (!ctx || !master) return;
  master.gain.linearRampToValueAtTime(
    Math.max(0, Math.min(1, volume)),
    ctx.currentTime + 0.3,
  );
}
