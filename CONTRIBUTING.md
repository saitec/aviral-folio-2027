# Changing things

## Change some words, with nothing installed

1. Open [`site/index.html`](site/index.html) on GitHub.
2. Press the pencil.
3. Find the sentence, change it, press **Commit changes**.

A few minutes later it's live. If something broke, the old site stays up.

## The proper way

```bash
npm install
npx playwright install chromium
npm run dev
```

Make a branch, change things, run `npm run check`, open a pull request. Merge it when it's green.

## Common jobs

**Add a photo of Aviral.** Save it as `site/aviral.webp`, about 1200 pixels wide. Put an `<img>` in the About section of `site/index.html`, with `width`, `height` and `alt`.

**Change a colour.** Every section has one ground colour. They're at the top of `site/site.css`, once for light and once for dark.

**Add a job.** Copy a `<section class="job right">` block. Give it an `id`, a `data-tone`, and a colour for that tone. It can use a cursor that already exists, or a new one.

**Make a new cursor.** Model it in `tools/oven/toys.py`, bake it with the steps at the top of `tools/oven/bake.py`, then write how it moves in `site/js/machines.js`.

**Use your own domain.** Set it in the repo's settings, under Pages. Then change the `og:` addresses in `site/index.html`.

**Let Google find it.** Delete the line `<meta name="robots" content="noindex">` in `site/index.html`.

## You see this, do that

| You see | Do this |
| --- | --- |
| "is missing" in the check | A picture is listed in `toys.json` but isn't in `site/toys/` |
| "there is a long dash in the words" | Use a full stop or a comma |
| "keep it under 5" | A picture is too heavy. Make it smaller |
| "did nothing" | That cursor's `press` stopped moving anything |
| Green, but the site looks old | Hard refresh. GitHub keeps files for up to ten minutes |
