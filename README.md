# Aviral Avasthi

A personal site for Aviral Avasthi, who gets people to look and then to click.

**Live: [saitec.github.io/aviral-folio-2027](https://saitec.github.io/aviral-folio-2027/)**

![A crowd of see-through plastic arrows, all pointing at one orange ball, above the words Made you look](docs/top-light.jpg)

Marketing is getting a lot of people to look the same way. So the page opens on a crowd of little arrows, and they all look at you. Move the mouse and they turn. Press and they come running.

After that, every job Aviral has had is a cursor. You already know what each one means, because you've used it all your life. These ones are thick see-through plastic, with something working inside.

## What's on the page

| | |
| --- | --- |
| ![Uber](docs/uber-light.jpg) | **Uber is the move cursor.** It's also a crossroads. A car drives around inside, picking people up. Press a street and somebody will be waiting there. |
| ![Tinder](docs/tinder-light.jpg) | **Tinder is the pointing hand.** Tap it. The finger goes down, and two halves of a heart find each other. |
| ![Polygon](docs/polygon-light.jpg) | **Polygon is the text caret.** It used to be called Matic. The caret deletes the old name and types the new one, and bounces on every letter. |
| ![Immutable](docs/immutable-light.jpg) | **Immutable is the crosshair.** Pop the red balls. Leave the white ones alone. |
| ![Chronux](docs/chronux-light.jpg) | **Chronux is the hourglass.** Real balls fall through a real neck. Turn it over and down turns with it. |
| ![Lido](docs/lido-light.jpg) | **Lido is the zoom.** Underneath, staking the long way. In the glass, the short way. |
| ![TAC](docs/tac-light.jpg) | **TAC is the arrow with two ends.** Two crowds, one pipe. Press it and everybody crosses over. |

Then come the campaigns, what colleagues say about him, and the crowd again. This time they're all pointing at the button that says "Message Aviral".

The switch at the top turns the lights off, and the plastic glows.

![The same crowd at night, glowing](docs/top-dark.jpg)

Every part, in light, dark and on a phone, is in [the tour](docs/tour.md).

## Start it on your computer

You need [Node](https://nodejs.org) 22 or newer. No accounts, no keys, nothing to build.

```bash
npm install
npm run dev
```

Then open http://localhost:4173. Change a file in `site/`, refresh, and there it is.

## What's in the folder

```
site/                the website, exactly as it goes live
  index.html         all the words
  site.css           all the colours and the layout
  js/                how things move, and the sounds
  toys/              the baked pictures of the cursors
tools/
  check.mjs          opens the site like a visitor and tries everything
  shots.mjs          takes every picture in docs/
  oven/              the 3D models, and the thing that renders them
docs/                pictures, and the tour
.github/workflows/   checks every push, then puts it live
```

## I want to change something

| I want to change | Go to |
| --- | --- |
| A sentence, a date, a link | [`site/index.html`](site/index.html) |
| A colour | The top of [`site/site.css`](site/site.css) |
| How a cursor behaves | [`site/js/machines.js`](site/js/machines.js) |
| How many arrows there are, or how they look at you | The crowd in [`site/js/main.js`](site/js/main.js) |
| A sound | [`site/js/sound.js`](site/js/sound.js) |
| The shape of a cursor | [`tools/oven/toys.py`](tools/oven/toys.py), then bake it again |

You can change words right on GitHub, with nothing installed. [CONTRIBUTING.md](CONTRIBUTING.md) shows how, step by step.

## How it goes live

Push to `main`. GitHub opens the site in two browsers, Chromium and WebKit, which is the engine inside Safari. It moves the mouse, presses every cursor, waits for the car to give somebody a ride, and turns the hourglass over. If all of that works, the site goes out. Then it downloads every live file and compares it with the one in the repo.

If anything fails, nothing goes out and the old site stays up.

This is already switched on. In a copy of the repo, go to **Settings**, then **Pages**, and set the source to **GitHub Actions**.

## How to undo

Open the commit on GitHub and press **Revert**. Merge it, and the last version comes back in a few minutes.

## How it's made

There's no framework and no build. The page is one HTML file, one stylesheet and four small scripts.

The cursors are 3D models written in Python and ray traced in Blender. Each one is rendered twice, once on white and once on black. The difference between the two says how see-through each pixel is. That's why the plastic sits right on any colour, with its own coloured shadow. A third picture holds only the light, for when it's dark.

Nothing on the page is a video. The browser gets the pictures once, then moves the parts around on a canvas. The springs, the car and the balls are worked out as you watch, so it's never the same twice.

The sounds are made in code too. You only hear one when you press something, and there's a switch to stop them.

## What the checks protect

- Every picture the page needs is there, and the whole site stays under 5 MB
- Every cursor answers a mouse and a keyboard
- The crowd turns, the car gives rides, the hourglass empties twice
- No sentence runs off the side, from a small phone to a big screen
- The light switch remembers what you picked
- If someone's computer asks for less motion, everything holds still
- With JavaScript off, you can still read it all

Run them yourself:

```bash
npx playwright install chromium
npm run check
```

## For agents

Start with [AGENTS.md](AGENTS.md). It's under a page. It has the commands, the rules, and the parts that will trip you up.

## Things to keep in mind

- **The facts come from Aviral's LinkedIn**, with a few from the press. If one is wrong, change it in `site/index.html`.
- **LinkedIn spells it Avasthi**, so the site does too.
- **The site is about him, not by him.** The line about Chronux is his own, word for word. The jokes aren't.
- **The three quotes are real.** They're from recommendations on his LinkedIn. If someone would rather not be quoted, take theirs out.
- **Search engines are asked to stay away**, until Aviral has seen it and is happy. CONTRIBUTING.md says which line to delete.
- **What other people made** is listed in [THIRD-PARTY.md](THIRD-PARTY.md), with licences.

## Looking after it

There isn't much to do. When Aviral changes jobs, add one. Once in a while, press the links and see that they still go somewhere. Nothing expires and nothing costs money.

## What's not perfect yet

- There's no photo of Aviral. He should pick one.
- It has been tested in the engine inside Safari, but not yet on a real iPhone.
- On an old phone the crowd may turn a little slowly.
- Baking all the cursors again takes about half an hour.

Made for Aviral by [Sai](https://5aitec.com), December 2026.
