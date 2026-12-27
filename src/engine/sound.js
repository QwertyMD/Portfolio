// All sound is synthesised. Nothing plays until the visitor turns it on.

const NOTE = (n) => 440 * 2 ** ((n - 69) / 12);

export class Sound {
  constructor() {
    this.on = false;
    this.id = null;
    this.stopAmbience = null;
  }

  toggle(on = !this.on) {
    if (on && !this.ac) this.setup();
    if (!this.ac) return false;
    this.on = on;
    if (on) void this.ac.resume();
    this.master.gain.setTargetAtTime(on ? 0.7 : 0, this.ac.currentTime, on ? 0.4 : 0.12);
    if (on) this.play(this.id);
    else this.quiet();
    return on;
  }

  // Quiet while the visitor is in another tab.
  hush(hidden) {
    if (!this.ac || !this.on) return;
    void (hidden ? this.ac.suspend() : this.ac.resume());
  }

  setup() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ac = (this.ac = new AC());
    this.master = ac.createGain();
    this.master.gain.value = 0;
    const limiter = ac.createDynamicsCompressor();
    this.master.connect(limiter).connect(ac.destination);
    // A short generated impulse gives every world some air.
    const len = ac.sampleRate * 2.6;
    const ir = ac.createBuffer(2, len, ac.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = ir.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3.2;
    }
    this.reverb = ac.createConvolver();
    this.reverb.buffer = ir;
    const wet = ac.createGain();
    wet.gain.value = 0.35;
    this.reverb.connect(wet).connect(this.master);
    const nlen = ac.sampleRate * 3;
    this.noise = ac.createBuffer(1, nlen, ac.sampleRate);
    const nd = this.noise.getChannelData(0);
    for (let i = 0; i < nlen; i++) nd[i] = Math.random() * 2 - 1;
  }

  quiet() {
    this.stopAmbience?.();
    this.stopAmbience = null;
  }

  play(id) {
    this.id = id;
    if (!this.on || !this.ac) return;
    this.quiet();
    this.stopAmbience = AMBIENCE[id]?.(this) ?? null;
  }

  // One enveloped oscillator.
  tone({ freq, to, type = "sine", dur = 0.3, gain = 0.1, attack = 0.005, wet = 0.4, at = 0, out }) {
    if (!this.on || !this.ac) return;
    const t = this.ac.currentTime + at;
    const o = this.ac.createOscillator();
    const g = this.ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g);
    g.connect(out ?? this.master);
    if (wet) {
      const s = this.ac.createGain();
      s.gain.value = wet;
      g.connect(s).connect(this.reverb);
    }
    o.start(t);
    o.stop(t + dur + 0.05);
  }

  hiss({ dur = 0.4, gain = 0.1, from = 800, to = 800, q = 1, type = "bandpass", at = 0, wet = 0.2 }) {
    if (!this.on || !this.ac) return;
    const t = this.ac.currentTime + at;
    const s = this.ac.createBufferSource();
    s.buffer = this.noise;
    s.loop = true;
    const f = this.ac.createBiquadFilter();
    f.type = type;
    f.Q.value = q;
    f.frequency.setValueAtTime(from, t);
    f.frequency.exponentialRampToValueAtTime(to, t + dur);
    const g = this.ac.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(gain, t + dur * 0.3);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(this.master);
    if (wet) {
      const w = this.ac.createGain();
      w.gain.value = wet;
      g.connect(w).connect(this.reverb);
    }
    s.start(t, Math.random() * 2);
    s.stop(t + dur + 0.05);
  }

  fx(name, v = 0) {
    if (this.on) FX[name]?.(this, v);
  }

  dispose() {
    this.quiet();
    void this.ac?.close();
  }
}

const FX = {
  whoosh: (s) => s.hiss({ dur: 1.1, gain: 0.16, from: 180, to: 2600, q: 0.7 }),
  warp: (s) => {
    s.hiss({ dur: 2.4, gain: 0.2, from: 120, to: 5200, q: 0.6 });
    s.tone({ freq: 48, to: 190, type: "sawtooth", dur: 2.2, gain: 0.05, attack: 0.6 });
  },
  arrive: (s) => [0, 7, 12].forEach((n, i) => s.tone({ freq: NOTE(57 + n), dur: 1.6, gain: 0.05, at: i * 0.09, wet: 0.8 })),
  land: (s) => s.hiss({ dur: 0.08, gain: 0.05, from: 300, to: 120, wet: 0 }),
  cut: (s) => {
    s.hiss({ dur: 0.12, gain: 0.25, from: 5000, to: 1500, q: 2 });
    [64, 67, 71, 76].forEach((n, i) => s.tone({ freq: NOTE(n), type: "triangle", dur: 0.7, gain: 0.07, at: 0.08 + i * 0.06, wet: 0.6 }));
  },
};

function bed(s, build) {
  const out = s.ac.createGain();
  out.gain.value = 0;
  out.gain.setTargetAtTime(1, s.ac.currentTime, 0.8);
  out.connect(s.master);
  const stops = [];
  build(out, (n) => stops.push(n));
  return () => {
    out.gain.setTargetAtTime(0, s.ac.currentTime, 0.25);
    setTimeout(() => {
      stops.forEach((n) => (typeof n === "function" ? n() : n.stop?.()));
      out.disconnect();
    }, 1200);
  };
}

function loopNoise(s, out, { type = "lowpass", freq, q = 0.7, gain, lfo = 0, depth = 0 }) {
  const src = s.ac.createBufferSource();
  src.buffer = s.noise;
  src.loop = true;
  const f = s.ac.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  f.Q.value = q;
  const g = s.ac.createGain();
  g.gain.value = gain;
  src.connect(f).connect(g).connect(out);
  src.start();
  const nodes = [src];
  if (lfo) {
    const o = s.ac.createOscillator();
    const d = s.ac.createGain();
    o.frequency.value = lfo;
    d.gain.value = depth;
    o.connect(d).connect(f.frequency);
    o.start();
    nodes.push(o);
  }
  return () => nodes.forEach((n) => n.stop());
}

function drone(s, out, notes, { type = "sine", gain = 0.04, detune = 6 } = {}) {
  const nodes = [];
  for (const n of notes) {
    for (const d of [-detune, detune]) {
      const o = s.ac.createOscillator();
      const g = s.ac.createGain();
      o.type = type;
      o.frequency.value = NOTE(n);
      o.detune.value = d;
      g.gain.value = gain / notes.length;
      o.connect(g).connect(out);
      g.connect(s.reverb);
      o.start();
      nodes.push(o);
    }
  }
  return () => nodes.forEach((o) => o.stop());
}

// Schedules a pattern a little ahead of time so it survives a busy main thread.
function sequence(s, bpm, steps, fn) {
  const len = 60 / bpm / 4;
  let i = 0;
  let next = s.ac.currentTime + 0.1;
  const id = setInterval(() => {
    while (next < s.ac.currentTime + 0.35) {
      fn(i % steps, Math.max(0, next - s.ac.currentTime), len, Math.floor(i / steps));
      next += len;
      i++;
    }
  }, 90);
  return () => clearInterval(id);
}

const AMBIENCE = {
  space: (s) =>
    bed(s, (out, add) => {
      add(drone(s, out, [33, 40, 45, 52], { gain: 0.16, detune: 5 }));
      add(loopNoise(s, out, { freq: 160, gain: 0.12, lfo: 0.05, depth: 70 }));
      add(sequence(s, 46, 32, (i, at) => {
        const n = { 0: 69, 6: 76, 13: 73, 22: 80 }[i];
        if (n && Math.random() > 0.25) s.tone({ freq: NOTE(n), dur: 3.5, gain: 0.02, attack: 0.5, at, wet: 1, out });
      }));
    }),
  // Wind over a ridge, a far-off madal, and a bamboo flute that takes its time.
  dashain: (s) =>
    bed(s, (out, add) => {
      add(loopNoise(s, out, { type: "bandpass", freq: 420, q: 0.5, gain: 0.11, lfo: 0.07, depth: 240 }));
      add(loopNoise(s, out, { type: "bandpass", freq: 1500, q: 0.8, gain: 0.018, lfo: 0.13, depth: 700 }));
      const tune = [74, 0, 76, 79, 0, 81, 79, 76, 0, 74, 71, 0, 74, 0, 0, 0, 69, 0, 71, 74, 0, 76, 74, 71, 0, 69, 67, 0, 69, 0, 0, 0];
      add(sequence(s, 76, 32, (i, at, len, bar) => {
        const n = tune[i];
        if (n && bar % 3 === 0) s.tone({ freq: NOTE(n), dur: len * 3, gain: 0.028, attack: 0.07, at, wet: 1, out });
        if ([0, 3, 6].includes(i % 8)) s.tone({ freq: i % 8 ? 190 : 120, to: i % 8 ? 150 : 70, dur: 0.2, gain: 0.03, at, wet: 0.6, out });
      }));
    }),
  // Low orbit: air in the cabin and a slow chord.
  home: (s) =>
    bed(s, (out, add) => {
      add(drone(s, out, [38, 45, 50, 57], { gain: 0.13, detune: 4 }));
      add(loopNoise(s, out, { freq: 190, gain: 0.09, lfo: 0.04, depth: 60 }));
    }),
};
