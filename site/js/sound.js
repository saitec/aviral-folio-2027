// Small clicks, made on the spot. One press, one sound, and nothing plays by itself.
let on = true; try { on = localStorage.getItem("aviral-sound") !== "off"; } catch {}
export const sound = { get on() { return on; }, set(v) { on = v; try { localStorage.setItem("aviral-sound", v ? "on" : "off"); } catch {} } };

// [pitch, bend to, length, loudness, delay] for each note, and how much click goes with it
const NOTES = {
  crowd: [[330, 520, 0.09, 0.16, 0], [440, 700, 0.09, 0.14, 0.05], [590, 900, 0.1, 0.12, 0.1]], move: [[392, 392, 0.12, 0.2, 0], [311, 311, 0.2, 0.2, 0.13]], hand: [[523, 523, 0.12, 0.2, 0.05], [784, 784, 0.32, 0.18, 0.15]],
  caret: [[210, 180, 0.05, 0.3, 0], [230, 190, 0.05, 0.25, 0.09], [205, 175, 0.05, 0.25, 0.17]], aim: [[720, 180, 0.13, 0.3, 0]], wait: [[180, 90, 0.4, 0.22, 0]], link: [[260, 520, 0.22, 0.2, 0]], lens: [[880, 940, 0.2, 0.12, 0]], toggle: [[300, 420, 0.07, 0.24, 0]],
};
let ctx, out, hiss;
export function play(name) {
  if (!on || !NOTES[name]) return;
  try {
    if (!ctx) { ctx = new AudioContext(); out = ctx.createGain(); out.gain.value = 0.5; out.connect(ctx.destination); hiss = ctx.createBuffer(1, 600, ctx.sampleRate); const d = hiss.getChannelData(0); for (let i = 0; i < 600; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / 600) ** 3; }
    ctx.resume(); const now = ctx.currentTime + 0.005, c = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(); c.buffer = hiss; f.type = "bandpass"; f.frequency.value = 2600; g.gain.value = 0.4; c.connect(f).connect(g).connect(out); c.start(now);
    for (const [p, to, len, loud, wait] of NOTES[name]) { const o = ctx.createOscillator(), v = ctx.createGain(), t = now + wait; o.type = "triangle"; o.frequency.setValueAtTime(p, t); o.frequency.exponentialRampToValueAtTime(to, t + len); v.gain.setValueAtTime(0, t); v.gain.linearRampToValueAtTime(loud, t + 0.004); v.gain.exponentialRampToValueAtTime(0.001, t + len + 0.06); o.connect(v).connect(out); o.start(t); o.stop(t + len + 0.08); }
  } catch {}
}
