import { rigs, uses, Spring } from "./machines.js";
import { play, sound } from "./sound.js";

const { min, max, exp, hypot, atan2, sin, cos, PI, random, round } = Math;
const still = matchMedia("(prefers-reduced-motion: reduce)");
const isDark = () => document.documentElement.dataset.theme === "dark";
const toys = await (await fetch("./toys/toys.json")).json();

// ---- pictures
const pics = {}, got = {};
const picture = (f) => (pics[f] ??= (async () => { const i = new Image(); await new Promise((yes, no) => { i.onload = yes; i.onerror = no; i.src = `./toys/${f}.webp`; }); await i.decode().catch(() => {}); return (got[f] = i); })());

// ---- the pointer
const mouse = { x: 0, y: 0, here: false };
addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.here = true; }, { passive: true });
addEventListener("pointerdown", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.here = true; }, { passive: true });
document.documentElement.addEventListener("pointerleave", () => { mouse.here = false; });

const say = (name, text) => { const p = document.querySelector(`[data-say="${name}"]`); if (p) p.textContent = text; };
for (const p of document.querySelectorAll("[data-say]")) p.setAttribute("aria-live", "polite");

// ---- a machine: baked pictures on a canvas, moved about by its rig
function machine(root) {
  const name = root.dataset.machine, canvas = root.querySelector("canvas"), img = root.querySelector("img"), ctx = canvas.getContext("2d"), css = getComputedStyle(root);
  const W = +css.getPropertyValue("--w"), H = +css.getPropertyValue("--h"), body = toys[name].body, rig = rigs[name](toys[name].info ?? {}, say, root), BW = rig.box ?? body.w, BH = rig.box ?? body.h;
  Object.assign(img.style, { width: `${(body.w / W) * 100}%`, height: `${(body.h / H) * 100}%` }); Object.assign(canvas.style, { width: `${(BW / W) * 100}%`, height: `${(BH / H) * 100}%` });
  const need = [name, ...uses[name]].flatMap((t) => Object.entries(toys[t]).filter(([k]) => k !== "info").map(([k, l]) => ({ f: `${t}-${k}`, l })));
  const w = { mx: 0, my: 0, over: false, held: false, touch: false, dark: isDark() ? 1 : 0, calm: still.matches, time: 0, real: false, mine: false };
  let ready = false, seen = false, raf = 0, last = 0, k = 1, quiet = 0, shown = false, down = 0;

  const pen = (set, layer, x = 0, y = 0, o = {}) => {
    const l = toys[set][layer], f = `${set}-${layer}`, i = got[f], g = got[f + "-glow"]; if (!i) return;
    ctx.setTransform(k, 0, 0, k, (BW / 2 + x) * k, (BH / 2 - y) * k); if (o.turn) ctx.rotate(-o.turn); if (o.sx || o.sy) ctx.scale(o.sx ?? 1, o.sy ?? 1);
    ctx.globalAlpha = o.alpha ?? 1; ctx.drawImage(i, -l.w / 2, -l.h / 2, l.w, l.h);
    if (g && o.light > 0.01) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = min(1, o.light * (o.alpha ?? 1)); ctx.drawImage(g, -l.w / 2, -l.h / 2, l.w, l.h); ctx.globalCompositeOperation = "source-over"; }
    ctx.globalAlpha = 1;
  };
  const paint = () => { if (!ready || canvas.width < 3) return; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, canvas.width, canvas.height); k = canvas.width / BW; rig.draw(pen, w); root.dataset.p = rig.p().toFixed(3); };
  const where = () => { const b = root.getBoundingClientRect(), s = W / b.width; w.mx = (mouse.x - b.left) * s - W / 2; w.my = H / 2 - (mouse.y - b.top) * s; };
  const tick = (now) => {
    raf = 0; const dt = min(0.034, last ? (now - last) / 1000 : 0.016); last = now; where();
    const to = isDark() ? 1 : 0, fading = Math.abs(to - w.dark) > 0.004; w.dark = w.calm || !fading ? to : w.dark + (to - w.dark) * (1 - exp(-dt * 7)); w.time += dt;
    const busy = rig.step(dt, w); paint(); quiet = busy || fading || w.over ? 0 : quiet + dt; if (quiet < 0.4 && seen) raf = requestAnimationFrame(tick);
  };
  const wake = () => { quiet = 0; if (ready && seen && !raf) { last = 0; raf = requestAnimationFrame(tick); } };
  const load = async () => {
    try { await Promise.all(need.map((n) => picture(n.f))); } catch { return; } // the plain picture stays up
    ready = true; rig.step(0.001, w); paint(); root.classList.add("live"); wake();
    await Promise.all(need.filter((n) => n.l.glow).map((n) => picture(n.f + "-glow").catch(() => {}))); paint(); wake();
  };
  new ResizeObserver(() => { const q = min(2 * BW, round(canvas.clientWidth * min(devicePixelRatio || 1, 2))); if (q > 2 && q !== canvas.width) { canvas.width = q; canvas.height = round((q * BH) / BW); paint(); } }).observe(canvas);
  const near = new IntersectionObserver((all) => { if (all.at(-1).isIntersecting) { near.disconnect(); load(); } }, { rootMargin: "1200px" }); near.observe(root);
  new IntersectionObserver((all) => { const e = all.at(-1); seen = e.isIntersecting; wake();
    if (e.intersectionRatio > 0.6 && !shown && !w.calm && rig.shows) { shown = true; setTimeout(() => { if (!w.mine && ready) { rig.press(w); wake(); } }, 700); } // it shows what it does, once
  }, { threshold: [0, 0.65] }).observe(root);

  const press = (e) => { w.held = w.real = w.mine = true; w.touch = !!e; down = performance.now(); where(); if (!e) w.over = false; rig.press(w); w.real = true; wake(); play(name); };
  const release = () => setTimeout(() => { w.held = w.touch = false; wake(); }, max(0, 130 - (performance.now() - down)));
  root.addEventListener("pointerdown", (e) => { if (e.button === 0) press(e); });
  for (const t of ["pointerup", "pointercancel"]) root.addEventListener(t, release);
  root.addEventListener("pointerenter", (e) => { if (e.pointerType !== "touch") { w.over = w.mine = true; wake(); } }); root.addEventListener("pointerleave", () => { w.over = false; release(); });
  root.addEventListener("click", (e) => { if (e.detail === 0) { press(); release(); } });
  still.addEventListener("change", () => { w.calm = still.matches; wake(); });
  return wake;
}
const wakes = [...document.querySelectorAll(".machine")].map(machine);

// ---- the crowd: everybody points at the same thing
const COLS = ["cherry", "tang", "rose", "lemon", "grape"], LEAN = (112.5 * PI) / 180;
const SHADE = { cherry: "190,20,20", tang: "210,84,10", rose: "200,20,70", lemon: "190,120,0", grape: "84,40,170" };
async function crowd(canvas) {
  const room = canvas.parentElement, ctx = canvas.getContext("2d"), hero = canvas.dataset.crowd === "hero", l = toys.arrow.cherry;
  await Promise.all([...COLS.flatMap((c) => [picture(`arrow-${c}`), picture(`arrow-${c}-glow`).catch(() => {})]), picture("big-orange")]);
  const shadow = Object.fromEntries(COLS.map((c) => { // its shadow, coloured, made once
    const s = document.createElement("canvas"); s.width = s.height = 200; const x = s.getContext("2d"); x.translate(100, 100); x.scale(1.2, 1.2);
    for (let i = 0; i < 26; i++) { const a = i * 2.4, d = Math.sqrt(i / 26) * 9; x.globalAlpha = 0.07; x.drawImage(got[`arrow-${c}`], -l.w / 2 + cos(a) * d, -l.h / 2 + sin(a) * d, l.w, l.h); }
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-in"; x.fillStyle = `rgb(${SHADE[c]})`; x.fillRect(0, 0, 200, 200); return [c, s];
  }));
  let W = 0, H = 0, dpr = 1, all = [], raf = 0, last = 0, seen = false, time = 0, rush = null, ball = 1; const eye = { x: 0, y: 0 };
  const build = () => {
    const b = room.getBoundingClientRect(); if (b.width === W && b.height === H) return; W = b.width; H = b.height; dpr = min(devicePixelRatio || 1, 2); canvas.width = round(W * dpr); canvas.height = round(H * dpr);
    const small = W < 820, gap = small ? 66 : max(84, min(128, W / 13)), busy = [...room.querySelectorAll("h1, h2, .words, .button, .else, footer")].map((e) => e.getBoundingClientRect()).map((r) => [r.left - b.left - gap * 0.62, r.top - b.top - gap * 0.5, r.right - b.left + gap * 0.62, hero ? H + gap : r.bottom - b.top + gap * 0.5]);
    const head = document.querySelector(".top").getBoundingClientRect().height; all = []; let row = 0;
    for (let y = hero ? head + gap * 0.42 : gap * 0.3; y < H + gap * 0.3; y += gap * 0.87, row++) for (let x = (row % 2) * gap * 0.5 - gap * 0.1, i = 0; x < W + gap * 0.4; x += gap, i++) {
      const hx = x + (((i * 37 + row * 91) % 17) / 17 - 0.5) * gap * 0.3, hy = y + (((i * 53 + row * 29) % 13) / 13 - 0.5) * gap * 0.3;
      if (busy.some(([a, c, d, e]) => hx > a && hx < d && hy > c && hy < e)) continue;
      all.push({ hx, hy, x: new Spring(0, 90 + random() * 60, 11), y: new Spring(0, 90 + random() * 60, 11), a: 0, av: 0, s: (gap / 128) * (0.78 + ((i * 7 + row * 5) % 9) / 26), c: COLS[(i * 2 + row * 3 + ((i * row) % 2)) % 5], q: 5 + random() * 6 });
    }
    all.sort((p, q) => p.hx + p.hy - q.hx - q.hy); eye.x ||= W * 0.6; eye.y ||= H * 0.42; look(0); for (const p of all) p.a = p.to; draw();
  };
  const look = (dt) => {
    const b = canvas.getBoundingClientRect(), inside = mouse.here && mouse.y > b.top && mouse.y < b.bottom; let tx, ty;
    if (!hero) { const r = room.querySelector(".button").getBoundingClientRect(); tx = r.left + r.width / 2 - b.left; ty = r.top + r.height / 2 - b.top; }
    else if (inside) { tx = mouse.x - b.left; ty = mouse.y - b.top; } else { tx = W * (0.5 + 0.36 * sin(time * 0.62)); ty = H * ((W < 820 ? 0.3 : 0.37) + (W < 820 ? 0.12 : 0.15) * sin(time * 1.13 + 1)); }
    const k = dt ? 1 - exp(-dt * (inside ? 16 : 4)) : 1; eye.x += (tx - eye.x) * k; eye.y += (ty - eye.y) * k; ball += ((hero && !inside ? 1 : 0) - ball) * (1 - exp(-dt * 8));
    for (const p of all) { p.to = atan2(-(eye.y - p.hy - p.y.x), eye.x - p.hx - p.x.x); }
  };
  const draw = () => {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H); const dark = isDark();
    const at = (p, dx, dy, z = 1) => { ctx.setTransform(dpr, 0, 0, dpr, (p.hx + p.x.x + dx) * dpr, (p.hy + p.y.x + dy) * dpr); ctx.rotate(-(p.a - LEAN)); ctx.scale(p.s * z, p.s * z); };
    for (const p of all) { at(p, 9 * p.s * 1.5, 12 * p.s * 1.5); ctx.globalAlpha = dark ? 0.5 : 0.62; ctx.drawImage(shadow[p.c], -83, -83, 166, 166); }
    ctx.globalAlpha = 1; for (const p of all) { at(p, 0, 0); ctx.drawImage(got[`arrow-${p.c}`], -l.w / 2, -l.h / 2, l.w, l.h); const g = got[`arrow-${p.c}-glow`]; if (dark && g) { ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = 0.8; ctx.drawImage(g, -l.w / 2, -l.h / 2, l.w, l.h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = "source-over"; } }
    if (ball > 0.02) { const s = (W < 820 ? 0.36 : 0.5) * ball, q = toys.big.orange; ctx.setTransform(dpr, 0, 0, dpr, eye.x * dpr, eye.y * dpr); ctx.drawImage(got["big-orange"], (-q.w * s) / 2, (-q.h * s) / 2, q.w * s, q.h * s); }
  };
  const tick = (now) => {
    raf = 0; const dt = min(0.034, last ? (now - last) / 1000 : 0.016); last = now; time += dt; look(dt);
    if (rush && (rush.t -= dt) < 0) rush = null;
    for (const p of all) {
      const d = wrap(p.to - p.a); p.av += (d * p.q * 22 - p.av * 9) * dt; p.a += p.av * dt;
      const ex = eye.x - p.hx, ey = eye.y - p.hy, far = hypot(ex, ey) || 1, R = W < 820 ? 90 : 150; let ox = 0, oy = 0; // step back for whoever they are looking at
      if (far < R) { const f = (1 - far / R) * R * 0.55; ox = (-ex / far) * f; oy = (-ey / far) * f; }
      if (rush) { const dx = rush.x - p.hx, dy = rush.y - p.hy, q = hypot(dx, dy) || 1, go = max(0, q - 70) * 0.5; ox = (dx / q) * go; oy = (dy / q) * go; }
      p.x.to = ox; p.y.to = oy; p.x.step(dt); p.y.step(dt);
    }
    draw(); canvas.dataset.p = all.reduce((n, p) => n + p.a, 0).toFixed(2); if (seen && !still.matches) raf = requestAnimationFrame(tick);
  };
  const wrap = (a) => atan2(sin(a), cos(a));
  const wake = () => { if (seen && !raf) { if (still.matches) { look(0); for (const p of all) p.a = p.to; draw(); } else { last = 0; raf = requestAnimationFrame(tick); } } };
  new ResizeObserver(build).observe(room); document.fonts?.ready.then(() => { W = 0; build(); });
  new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; wake(); }).observe(canvas);
  room.addEventListener("pointerdown", (e) => { if (e.target.closest("a")) return; const b = canvas.getBoundingClientRect(); rush = { x: e.clientX - b.left, y: e.clientY - b.top, t: 0.55 }; play("crowd"); wake(); });
  if (!hero) room.querySelector(".button").addEventListener("pointerenter", (e) => { const b = canvas.getBoundingClientRect(), r = e.target.getBoundingClientRect(); rush = { x: r.left + r.width / 2 - b.left, y: r.top + r.height / 2 - b.top, t: 0.6 }; });
  wakes.push(() => { draw(); wake(); });
}
document.querySelectorAll(".crowd").forEach(crowd);

// ---- Lido's glass
{
  const box = document.querySelector(".glass"), x = new Spring(0.6, 150, 17), y = new Spring(0.42, 150, 17); let raf = 0, last = 0, seen = false, mine = false, t = 0;
  const put = () => { box.style.setProperty("--x", `${(x.x * 100).toFixed(2)}%`); box.style.setProperty("--y", `${(y.x * 100).toFixed(2)}%`); };
  const tick = (now) => { raf = 0; const dt = min(0.034, last ? (now - last) / 1000 : 0.016); last = now; t += dt; if (!mine) { x.to = 0.5 + 0.17 * sin(t * 0.55 + 0.6); y.to = 0.45 + 0.13 * sin(t * 0.9); } const a = x.step(dt), b = y.step(dt); put(); if (seen && !still.matches && (a || b || !mine)) raf = requestAnimationFrame(tick); };
  const wake = () => { if (!raf && seen) { last = 0; raf = requestAnimationFrame(tick); } };
  new IntersectionObserver((e) => { seen = e.at(-1).isIntersecting; if (!still.matches) wake(); }).observe(box);
  const to = (e) => { const b = box.getBoundingClientRect(); mine = true; x.to = min(0.86, max(0.12, (e.clientX - b.left) / b.width)); y.to = min(0.9, max(0.08, (e.clientY - b.top) / b.height)); if (still.matches) { x.set(x.to); y.set(y.to); put(); } else wake(); };
  box.addEventListener("pointermove", to); box.addEventListener("pointerdown", (e) => { to(e); play("lens"); });
}

// ---- the ground drifts
const rooms = [...document.querySelectorAll("section[data-tone]")];
const tone = () => { const m = innerHeight * 0.55, r = rooms.find((s) => { const b = s.getBoundingClientRect(); return b.top <= m && b.bottom > m; }); if (r && document.body.dataset.tone !== r.dataset.tone) document.body.dataset.tone = r.dataset.tone; };
addEventListener("scroll", tone, { passive: true }); addEventListener("resize", tone); tone();

// ---- light and sound
const light = document.querySelector(".switch"), hush = document.querySelector(".hush");
light.setAttribute("aria-pressed", isDark());
light.addEventListener("click", () => { const d = isDark() ? "light" : "dark"; document.documentElement.dataset.theme = d; light.setAttribute("aria-pressed", d === "dark"); try { localStorage.setItem("aviral-theme", d); } catch {} wakes.forEach((f) => f()); });
hush.setAttribute("aria-pressed", sound.on);
hush.addEventListener("click", () => { sound.set(!sound.on); hush.setAttribute("aria-pressed", sound.on); if (sound.on) play("toggle"); });
document.documentElement.dataset.ready = "";
