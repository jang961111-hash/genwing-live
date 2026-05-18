// Lightweight WebAudio cues — no asset files, runtime synthesis.
let ctx: AudioContext | null = null;

function getCtx(): AudioContext | null {
  if (typeof window === "undefined") return null;
  if (ctx) return ctx;
  try {
    const C =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    ctx = new C();
  } catch {
    ctx = null;
  }
  return ctx;
}

function blip(opts: {
  freq: number;
  freqEnd?: number;
  duration: number;
  type?: OscillatorType;
  gain?: number;
  delay?: number;
}) {
  const c = getCtx();
  if (!c) return;
  const { freq, freqEnd = freq, duration, type = "sine", gain = 0.15, delay = 0 } = opts;
  const t0 = c.currentTime + delay;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.connect(g);
  g.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  osc.frequency.exponentialRampToValueAtTime(Math.max(20, freqEnd), t0 + duration);
  g.gain.setValueAtTime(gain, t0);
  g.gain.exponentialRampToValueAtTime(0.001, t0 + duration);
  osc.start(t0);
  osc.stop(t0 + duration + 0.02);
}

// Soft pop for joins
export function playPop() {
  blip({ freq: 880, freqEnd: 440, duration: 0.18, type: "sine", gain: 0.12 });
}

// Drumroll-ish for quiz reveal
export function playReveal() {
  blip({ freq: 220, freqEnd: 330, duration: 0.12, type: "triangle", gain: 0.12, delay: 0 });
  blip({ freq: 440, freqEnd: 660, duration: 0.18, type: "triangle", gain: 0.14, delay: 0.12 });
  blip({ freq: 880, freqEnd: 1320, duration: 0.25, type: "triangle", gain: 0.18, delay: 0.3 });
}

// Match fanfare — ascending arpeggio
export function playMatch() {
  const notes = [523.25, 659.25, 783.99, 1046.5]; // C5, E5, G5, C6
  notes.forEach((f, i) => {
    blip({
      freq: f,
      freqEnd: f * 1.001,
      duration: 0.22,
      type: "triangle",
      gain: 0.14,
      delay: i * 0.09,
    });
  });
}
