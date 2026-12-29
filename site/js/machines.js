// How each cursor moves. Units are the oven's: (0, 0) is the middle, y goes up.
// A rig has step(dt, w) → still busy?, draw(pen, w), press(w), and p() for the checks.
// w: mx, my pointer in those units, over, held, dark 0..1, calm (less motion), time.
import { Tub } from "./tub.js";

const { sin, cos, abs, min, max, hypot, PI, exp, random, atan2, round } = Math;
const clamp = (v, a = 0, b = 1) => min(b, max(a, v));
const smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const wrap = (a) => atan2(sin(a), cos(a));

export class Spring {
  constructor(x, k, c) { this.x = this.to = x; this.v = 0; this.k = k; this.c = c; }
  step(dt) { for (let i = 0; i < 4; i++) { this.v += (this.k * (this.to - this.x) - this.c * this.v) * (dt / 4); this.x += this.v * (dt / 4); } return abs(this.v) > 0.05 || abs(this.to - this.x) > 0.02; }
  set(x) { this.x = this.to = x; this.v = 0; }
}
const NIGHT = (w) => 0.85 * w.dark;

/** Uber. A crossroads. Somebody is always waiting at the end of a street. */
function move(info, say) {
  const DIR = [[0, 1], [1, 0], [0, -1], [-1, 0]], STOP = 196, WAIT = 262;
  let x = 0, y = -120, a = 0, v = 0, rides = 0, on = null, pause = 0, glow = 0;
  let who = { arm: 1, t: 0 }, from = 2, way = [];
  const route = (arm) => { way = (from === arm ? [] : [[0, 0]]).concat([[DIR[arm][0] * STOP, DIR[arm][1] * STOP]]); way.arm = arm; };
  const other = (not) => { let k; do k = (random() * 4) | 0; while (k === not); return k; };
  route(1);
  return {
    step(dt, w) {
      glow *= exp(-dt * 3); if (w.calm) return glow > 0.01;
      who && (who.t += dt); if (on) on.t += dt;
      if (pause > 0) { pause -= dt; return true; }
      const t = way[0];
      if (!t) { // here
        from = way.arm; v = 0;
        if (on) { on = null; rides++; glow = 0.5; say("move", rides === 1 ? "That's a ride. Press a street for another." : `${rides} rides so far.`); who = { arm: other(from), t: 0 }; route(who.arm); }
        else if (who) { on = { t: 0 }; who = null; route(other(from)); }
        pause = 0.38; return true;
      }
      // it turns the way a car does: slow in the corner, quick on the straight
      const dx = t[0] - x, dy = t[1] - y, d = hypot(dx, dy), aim = atan2(dx, dy), off = wrap(aim - a), last = way.length === 1;
      a += clamp(off, -7 * dt, 7 * dt); const top = (last ? min(330, 40 + d * 4.5) : 330) * max(0, cos(off)) ** 3;
      v += (top - v) * (1 - exp(-dt * 9)); const s = min(d, v * dt); x += sin(a) * s; y += cos(a) * s;
      if (abs(off) < 0.05) { x += (dx / (d || 1)) * 0.2; y += (dy / (d || 1)) * 0.2; }
      if (d < (last ? 3 : 14)) { if (last) { x = t[0]; y = t[1]; } way.shift(); }
      return true;
    },
    press(w) {
      glow = 1; if (w.calm) return;
      const arm = w.over || w.touch ? (abs(w.mx) > abs(w.my) ? (w.mx > 0 ? 1 : 3) : w.my > 0 ? 0 : 2) : other(-1);
      if (!on) { who = { arm, t: 0 }; if (hypot(x, y) > 40) from = abs(x) > abs(y) ? (x > 0 ? 1 : 3) : y > 0 ? 0 : 2; route(arm); if (hypot(x, y) <= 40) way.shift(), way.length || route(arm), (way = Object.assign([way.at(-1)], { arm })); }
      else { route(arm); if (arm === from) from = other(arm); }
    },
    draw(pen, w) {
      pen("move", "body", 0, 0, { light: NIGHT(w) + glow * 0.4 });
      if (who) { const s = min(1, who.t * 5), hop = abs(sin(who.t * 5)) * 7 * (who.t > 0.3 ? 1 : 0); pen("big", "white", DIR[who.arm][0] * WAIT, DIR[who.arm][1] * WAIT + hop, { sx: 0.3 * s, sy: 0.3 * s }); }
      const q = round(a / (PI / 2)), n = ["n", "e", "s", "w"][((q % 4) + 4) % 4];
      pen("car", n, x, y, { turn: -(a - (q * PI) / 2), light: 0.9 * w.dark });
      if (on) { const s = 0.21; pen("big", "white", x - sin(a) * 4, y - cos(a) * 4, { sx: s, sy: s }); }
    },
    p: () => x / 40 + y / 40 + rides,
  };
}

/** Tinder. The finger goes down, and two halves find each other. */
function hand(info, say) {
  const b = new Spring(0, 900, 26), gap = new Spring(30, 260, 11); let lit = 0, hold = 0, n = 0, beat = 0;
  const LINES = ["It's a match.", "And another one.", "You're good at this.", "Leave some for everybody else."];
  return {
    shows: true,
    step(dt, w) {
      b.to = w.held ? 1 : 0; hold = max(0, hold - dt); beat += dt;
      gap.to = hold > 0 ? 0 : (w.over ? 17 : 30) + (w.calm ? 0 : 3 * sin(beat * 1.7)); lit += ((hold > 0 ? 1 : 0) - lit) * (1 - exp(-dt * (hold > 0 ? 12 : 2.5)));
      if (w.calm) { b.set(b.to); gap.set(gap.to); return lit > 0.01 || hold > 0; }
      b.step(dt); gap.step(dt); return true;
    },
    press(w) { hold = 1.7; gap.v -= 260; if (w.real) say("hand", LINES[min(n++, 3)]); },
    draw(pen, w) {
      pen("hand", "body", 0, 0, { light: NIGHT(w) + lit * 0.35 });
      const y = 190 - 46 * b.x, L = y - 14 - 84; pen("coil", "v", -62, 84 + L / 2, { sx: 0.7, sy: max(0.2, L / 100) }); pen("big", "orange", -62, y, { sx: 0.45, sy: 0.45, light: 0.3 * w.dark + lit * 0.3 });
      const s = 1 + 0.06 * lit * abs(sin(beat * 7)), g = max(-3, gap.x), o = { sx: s, sy: s, light: 0.12 * w.dark + lit * 0.35 };
      pen("hand", "left", 54 - g, -118 + g * 0.25, o); pen("hand", "right", 54 + g, -118 - g * 0.25, o);
    },
    p: () => b.x * 2 + gap.x / 10,
  };
}

/** Polygon. The caret bounces on every letter, and the word beside it changes. */
function caret(info, say, root) {
  const y = new Spring(0, 420, 13), word = document.querySelector(".typed"); let glow = 0, text = "Polygon", goal = "Polygon", wait = 0, then = null, started = false;
  const tap = (k) => { y.v += k; glow = 0.6; };
  const go = () => { goal = "Matic"; then = "Polygon"; wait = 0; };
  return {
    shows: true, keeps: true,
    step(dt, w) {
      glow *= exp(-dt * 4); if (w.calm) return glow > 0.01;
      wait -= dt;
      if (wait <= 0) {
        if (text !== goal) {
          if (goal.startsWith(text)) { text += goal[text.length]; tap(-520); wait = 0.1 + random() * 0.07; } else { text = text.slice(0, -1); tap(300); wait = 0.055; }
          word.textContent = text; if (text === goal && then) wait = 1.1;
        } else if (then) { goal = then; then = null; if (w.real) say("caret", "Took him a little longer than that."); }
      }
      if (abs(y.x) > 92) { y.x = clamp(y.x, -92, 92); y.v *= -0.4; }
      return y.step(dt) || text !== goal || !!then || glow > 0.01;
    },
    press(w) { glow = 1; if (!w.calm) go(); },
    draw(pen, w) {
      pen("caret", "body", 0, 0, { light: NIGHT(w) + glow * 0.4 }); const q = 172, r = 25;
      for (const s of [1, -1]) { const L = q - s * y.x - r; pen("coil", "v", 0, s * (q - L / 2), { sx: 0.62, sy: max(0.1, L / 100) }); }
      pen("big", "orange", 0, y.x, { sx: r / 60, sy: r / 60, light: 0.3 * w.dark + glow * 0.4 });
    },
    p: () => y.x / 10 + text.length,
  };
}

/** Immutable. Red ones pop. White ones just mind their own business. */
function aim(info, say) {
  const R = 203, r = 31, B = []; let score = 0, glow = 0, bits = [], oops = 0;
  const make = (hot) => { const a = random() * 6.28, d = random() * 130, v = 110 + random() * 90, q = random() * 6.28; return { x: cos(a) * d, y: sin(a) * d, vx: cos(q) * v, vy: sin(q) * v, hot, born: 0 }; };
  for (let i = 0; i < 7; i++) B.push(make(i < 4));
  const LINES = { 1: "One.", 5: "Five. Not bad.", 10: "Ten. You've done this before.", 20: "Twenty. Don't you have work?" };
  return {
    step(dt, w) {
      glow *= exp(-dt * 4); oops *= exp(-dt * 4); if (w.calm) { for (const b of B) b.born = 1; bits = []; return glow > 0.01; }
      for (const b of B) {
        b.born = min(1, b.born + dt * 4); b.x += b.vx * dt; b.y += b.vy * dt; const d = hypot(b.x, b.y);
        if (d > R - r) { const nx = b.x / d, ny = b.y / d, v = b.vx * nx + b.vy * ny; if (v > 0) { b.vx -= 2 * v * nx; b.vy -= 2 * v * ny; } b.x = nx * (R - r); b.y = ny * (R - r); }
      }
      for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) { const a = B[i], b = B[j], dx = b.x - a.x, dy = b.y - a.y, d = hypot(dx, dy) || 1; if (d < 2 * r) { const nx = dx / d, ny = dy / d, v = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny, o = (2 * r - d) / 2; a.x -= nx * o; a.y -= ny * o; b.x += nx * o; b.y += ny * o; if (v > 0) { a.vx -= v * nx; a.vy -= v * ny; b.vx += v * nx; b.vy += v * ny; } } }
      bits = bits.filter((b) => (b.t += dt * 2.4) < 1); for (const b of bits) { b.x += b.vx * dt; b.y += b.vy * dt; }
      return true;
    },
    press(w) {
      const mx = w.over || w.touch ? w.mx : 0, my = w.over || w.touch ? w.my : 0, near = [...B].sort((a, b) => hypot(a.x - mx, a.y - my) - hypot(b.x - mx, b.y - my));
      const hit = w.over || w.touch ? near.find((b) => hypot(b.x - mx, b.y - my) < r + 12) : near.find((b) => b.hot);
      if (!hit) { glow = 0.3; return; } if (!hit.hot) { oops = 1; say("aim", "That one was on your side."); hit.vx *= -1.4; hit.vy *= -1.4; return; }
      glow = 1; score++; for (let i = 0; i < 9; i++) { const a = (i / 9) * 6.28; bits.push({ x: hit.x, y: hit.y, vx: cos(a) * 260, vy: sin(a) * 260, t: 0 }); }
      say("aim", LINES[score] ?? `${score} popped.`); Object.assign(hit, make(true));
    },
    draw(pen, w) {
      pen("aim", "body", 0, 0, { light: NIGHT(w) + glow * 0.5 });
      for (const b of [...B].sort((a, c) => a.x - a.y - c.x + c.y)) { const s = (r / 60) * smooth(0, 1, b.born); pen("big", b.hot ? "orange" : "white", b.x, b.y, { sx: s, sy: s, light: (b.hot ? 0.35 : 0.06) * w.dark }); }
      for (const b of bits) { const s = 0.13 * (1 - b.t); pen("big", "orange", b.x, b.y, { sx: s, sy: s, light: 0.4 }); }
    },
    p: () => B[0].x / 20 + score,
  };
}

/** Chronux. Real balls through a real neck. When you turn it, down turns with it. */
function wait(info, say) {
  const t = new Tub(info.room, info.r), a = new Spring(0, 46, 11.5); let n = 0, glow = 0, turning = false;
  const LINES = ["One more go.", "It might work this time.", "You've come this far.", "This is the fallacy, by the way."];
  t.fill(400, 0); t.bits = t.bits.filter((b) => b.y > 34).sort((p, q) => p.y - q.y).slice(0, 88);
  const rot = (x, y, r) => [x * cos(r) + y * sin(r), y * cos(r) - x * sin(r)]; // clockwise
  return {
    box: 760,
    step(dt, w) {
      glow *= exp(-dt * 2.5); if (w.calm) return glow > 0.01;
      if (turning) { a.step(dt); if (abs(PI - a.x) < 0.004 && abs(a.v) < 0.03) { for (const b of t.bits) { b.x *= -1; b.y *= -1; b.vx *= -1; b.vy *= -1; } a.set(0); turning = false; } }
      const g = 900, gx = -sin(-a.x) * -g, gy = -cos(a.x) * g; // down, as the glass feels it
      const life = t.step(dt, 0, (b, q) => { b.vx += gx * q; b.vy += gy * q; if (abs(b.y) < 46) { b.vx *= 1 - 5 * q; b.vy *= 1 - 5 * q; b.vx += (random() - 0.5) * 2600 * q; } }, 0.6, 3);
      return turning || life > 8 || glow > 0.01;
    },
    press(w) { glow = 0.8; if (turning || w.calm) return; turning = true; a.set(0); a.to = PI; if (w.real) say("wait", LINES[min(n++, 3)]); },
    draw(pen, w) {
      // It looks the same upside down, so the light can stay where it is: the upright picture comes in as the old one goes
      const k = smooth(0.42, 0.64, a.x / PI), old = 1 - smooth(0.6, 0.78, a.x / PI), l = NIGHT(w) + glow * 0.3;
      if (old > 0) pen("wait", "body", 0, 0, { turn: -a.x, alpha: old, light: l }); if (k > 0) pen("wait", "body", 0, 0, { turn: -(a.x - PI), alpha: k, light: l });
      const s = info.r / 60; for (const b of t.sorted()) { const [x, y] = rot(b.x, b.y, a.x); pen("big", "orange", x, y, { sx: s, sy: s }); }
    },
    p: () => t.bits.reduce((m, b) => m + b.y, 0) / t.bits.length / 20 + a.x,
  };
}

/** TAC. Two crowds, one pipe. It tips towards you. */
function link(info, say) {
  const t = new Tub(info.room, info.r); let tip = 0, glow = 0, push = 0, side = 1, over = false;
  t.fill(400); t.bits.sort((a, b) => a.x - b.x); const all = t.bits, N = 27; t.bits = [...all.slice(0, N), ...all.slice(-N)]; t.bits.forEach((b, i) => { b.hot = i < N; });
  return {
    shows: true,
    step(dt, w) {
      glow *= exp(-dt * 3); if (w.calm) return glow > 0.01;
      push = max(0, push - dt); const to = push > 0 ? side * 1.5 : w.over ? clamp(w.mx / 260, -1, 1) : 0.75 * sin(w.time * 0.8); tip += (to - tip) * (1 - exp(-dt * 5));
      t.step(dt, 0, (b, q) => { b.vx += tip * 1000 * q; b.vy += (-90 + (random() - 0.5) * 1500) * q; }, 0.7, 3);
      const mean = t.bits.reduce((m, b) => m + (b.hot ? b.x : 0), 0) / N; if (mean > 150 && !over && w.mine) { over = true; say("link", "Everybody's across."); }
      return true;
    },
    press(w) { glow = 0.8; if (w.calm) return; const m = t.bits.reduce((n, b) => n + b.x, 0) / t.bits.length; side = m > 0 ? -1 : 1; push = 0.9; },
    draw(pen, w) { pen("link", "body", 0, 0, { light: NIGHT(w) + glow * 0.3 }); const s = info.r / 60; for (const b of t.sorted()) pen("big", b.hot ? "orange" : "white", b.x, b.y, { sx: s, sy: s }); },
    p: () => t.bits.reduce((m, b) => m + b.x, 0) / t.bits.length / 20,
  };
}

/** The light switch: a ball on a rail and a spring that pushes back. */
function toggle({ at, end }) {
  const x = new Spring(at[0], 260, 17); let first = true;
  return {
    step(dt, w) { x.to = w.dark > 0 && document.documentElement.dataset.theme === "dark" || document.documentElement.dataset.theme === "dark" ? at[1] : at[0]; if (first || w.calm) { x.set(x.to); first = false; } return x.step(dt); },
    press() {},
    draw(pen, w) { const a = x.x + 27, len = max(8, end - a); pen("toggle", "body", 0, 0, { light: 0.5 * w.dark }); pen("toggle", "spring", a + len / 2, 0, { sx: len / 100 }); pen("ball", "white", x.x, 0, { sx: 2.16, sy: 2.16, light: 0.5 * w.dark }); },
    p: () => x.x / 20,
  };
}

export const rigs = { move, hand, caret, aim, wait, link, toggle };
export const uses = { move: ["car", "big"], hand: ["coil", "big"], caret: ["coil", "big"], aim: ["big"], wait: ["big"], link: ["big"], toggle: ["ball"] };
