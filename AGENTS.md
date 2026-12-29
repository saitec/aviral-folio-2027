# For agents

A one-page site about Aviral Avasthi. Plain HTML, CSS and JavaScript in `site/`. There is no build step. What is in `site/` is what goes live.

## Commands

- `npm install`, then `npx playwright install chromium` once
- `npm run dev` serves `site/` at http://localhost:4173
- `npm run check` tries everything in Chromium. `npm run check webkit` does it in the engine inside Safari
- `npm run shots` retakes every picture in `docs/` and `site/og.jpg`

## Where things are

- `site/index.html`: all the words
- `site/site.css`: colours at the top, one ground colour for each section, light and dark
- `site/js/machines.js`: one rig for each cursor: `step` moves it, `draw` paints it, `press` answers a press
- `site/js/main.js`: the canvas engine, the crowd of arrows, Lido's glass, the light and sound switches
- `site/js/tub.js`: the ball physics. `site/js/sound.js`: every sound, made in code
- `site/toys/`: the baked pictures, and `toys.json` with their sizes. Never edit these by hand
- `tools/oven/toys.py`: the 3D models behind the pictures. `bake.py` renders them

## Rules

- Never make up a fact, a number or a quote about Aviral. His LinkedIn is the source. If you can't source it, leave it out.
- The site talks about Aviral, not as him. The only words of his are the Chronux line. Colleagues' quotes are word for word.
- Short plain sentences. No long dashes. The check fails if there is one.
- One press, one sound. Nothing makes noise by itself.
- Respect less motion: `w.calm` is true, and nothing moves by itself.
- Paths stay relative (`./`), because GitHub Pages serves this from `/aviral-folio-2027/`.
- Don't copy cursors, logos or art from other sites. Model your own in `toys.py`.

## Tricky parts

- Units in the rigs are the oven's: (0, 0) is the middle and y goes up. `--w` and `--h` on a button must match its model.
- The hourglass turns by turning gravity. Halfway, the upright picture fades in so the light stays put. When it lands, every ball is mirrored back.
- `data-p` on each machine is one number that says where it is. The checks read it.

## Done means

`npm run check` passes, you looked at the change on a laptop size and a phone size in light and dark, and the push to `main` went green.
