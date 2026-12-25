# Testing

```
npm install                       once
npx playwright install chromium   once: the browser for the tests
npm test                          everything, about ten minutes
npm run test:fast                 content, design, figures, maths: a few seconds, no browser
```

If `npm test` ends with “All 11 tests are fine”, the kit is in order. A line that starts with `WRONG:` says what’s off and where.

| Test | What it checks |
|---|---|
| `content` | 414 numbers without a gap, in page order. Each one has a statement and is played in some scene. Scenes start with a story and end with a card. 287 exercises, 12 letters. No slips in any text: straight quotes, long dashes, double spaces, emoji. Made files are up to date. Files named in the documents exist |
| `design` | Contrast of every pair of colours in use. Paper is off-white, nothing is black, nothing has an outline. Green and red only in the verdict. Every colour in the stylesheet is a token. Every drawing can be drawn: 18 friends × 7 moods × 2 directions, 23 places, 12 chapters, 36 things. The component page uses only classes that exist, and nothing asks another server |
| `figures` | Draws the more than 150 figures at five sizes and looks at their names: every one is written, stands on the board, and lies on no curve, marble or other name |
| `maths` | Exact fractions, the proofs with numbers in them, and every scripted rule by a second calculation: right rules hold, wrong ones break |
| `app` | Saving, the notebook, stars, cards, exercises, letters. Mouse, finger and keyboard. Names for screen readers, 44 px for everything you press. More than 10,000 made-up questions of Chapter 0, each recomputed |
| `kit` | The component page opens without an error, wide and narrow, also from the disk. No drawing in `design/svg` is cut off at its edge |
| `right` | Plays all 134 scenes with right answers at 700 × 900 |
| `wrong` | Plays them with a wrong answer first wherever there is one, at 390 × 750, by touch |
| `wide` | Plays them at 1280 × 760 |
| `offline` | `dist/` works with the server switched off |
| `speed` | With the processor slowed down four times: the first scene can be pressed within 2.5 s, one frame of the ten slowest boards takes less than 16 ms in the middle, and no file at the start is bigger than 600 KB. It runs alone at the end, because its neighbours would slow it down. `node tests/speed.mjs all` lists more boards |

`node tests/run.mjs maths app` runs only these two. Tests that don’t depend on each other run side by side; `JOBS=1 npm test` runs them one at a time.

## One scene

```
node tests/play.mjs settle right 700 900 pics
node tests/play.mjs settle wrong 390 750 pics
node tests/play.mjs ch7 right 1280 760
```

`pics` takes a picture of every state into `tests/shots/`. **Look at them.** The player finds dead ends, errors in the console, text wider than the screen and verdicts that don’t fit. It doesn’t notice a name that sits on a curve: the test `figures` does that, but only for figures, not for what a duel moves.

What to look for:

- Can you tell in two seconds what you have to do?
- Does the board show what the sentence says? Is the worst case marked?
- Do labels touch each other, a curve or an edge?
- Is there more than one yellow thing?
- After a wrong answer: does the reason help?
- On the phone: is the yellow button in view?

A list of “States that scroll” at the end isn’t an error. A keep card may be longer than a small phone. A round of a duel shouldn’t be.

## By hand

Some things need a person. Before you call something finished:

- Play it once on a real phone, with one thumb.
- Play it with sound off, and once with “Hold still”.
- Read the story aloud. Where you stumble, there’s a word too many.

`Save.clock(() => new Date('2027-03-01'))` in the console moves the app to another day, to see the notebook and the rested bonus.

## Adding a test

`tests/lib.mjs` has the counter: `const is = suite('name'); is('what', yes, more); is.end();`. `tests/browser.mjs` opens the app: `open({ w, h, hash, touch, state })`. New files go into the list in `tests/run.mjs`.

A new duel needs three things: a move in `DUEL` in `tests/play.mjs`, a second calculation in `CHECK` in `tests/maths.mjs`, and an entry on the component page.

## Another browser

`CHROME=/path/to/chrome npm test` uses a browser that’s already there. For Safari and Firefox there’s no test, only your eyes: open `npm run dev` in them once before a release.
