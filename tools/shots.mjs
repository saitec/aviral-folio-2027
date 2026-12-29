// Takes every picture in docs/, and the one people see when they share the link: npm run shots
import { mkdirSync } from "node:fs"; import * as pw from "playwright"; import { serve } from "./serve.mjs";
const { chromium } = pw.default ?? pw, out = process.argv[2] ?? "docs"; mkdirSync(out, { recursive: true });
const IDS = ["top", "uber", "tinder", "polygon", "immutable", "chronux", "lido", "tac", "seen", "about", "hello"], s = await serve(), b = await chromium.launch();
for (const [kind, dark, o] of [["light", 0, { viewport: { width: 1440, height: 900 } }], ["dark", 1, { viewport: { width: 1440, height: 900 } }], ["phone", 0, { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true }]]) {
  const p = await (await b.newContext(o)).newPage(); if (dark) await p.addInitScript(() => localStorage.setItem("aviral-theme", "dark")); await p.goto(s.url); await p.waitForTimeout(1500);
  for (const id of IDS) { await p.evaluate((q) => document.getElementById(q).scrollIntoView({ behavior: "instant" }), id); await p.waitForTimeout(id === "polygon" ? 5500 : 2800); await p.screenshot({ path: `${out}/${id}-${kind}.jpg`, type: "jpeg", quality: 80 }); }
}
const p = await (await b.newContext({ viewport: { width: 1200, height: 630 } })).newPage(); await p.goto(s.url); await p.addStyleTag({ content: ".top nav,.hush,.switch,.how{display:none!important}.hero .words{max-width:19em}" }); await p.waitForTimeout(2500); await p.screenshot({ path: new URL("../site/og.jpg", import.meta.url).pathname, type: "jpeg", quality: 86 });
await b.close(); s.close();
