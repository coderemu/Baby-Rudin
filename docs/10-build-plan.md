# Build plan

## Where the kit stands

The app in `app/` runs from the first scene to the last. All 134 scenes, 486 questions, 102 proofs, 59 duels, 414 cards, 287 exercises and 12 letters are in. All tests pass. So you don’t start with an empty folder: you take over a finished first version and build what makes it special.

What’s still open:

| | Now | After this plan |
|---|---|---|
| Five theorems that are best understood with a finger (5.10, 3.39, 2.44, 9.23, 10.8) | A story, questions, a proof | A board of their own |
| The Lean project | The card names the theorem and the line | The card can show the statement |
| The 414 cards | Written with the text of the scan and the Lean names | Compared with the printed page, one by one |
| Speed | Feels fine on a computer | Measured, with a limit in the tests |
| On your phone | Prepared (`npm run release`) | Installed |

Milestones M0 to M8 are for Claude Code alone. M9 needs you. Work from top to bottom, one milestone, one commit. Tick the boxes in this file as you go.

## Every milestone ends the same way

1. `npm test` prints “All 10 tests are fine”.
2. The pictures of what changed have been looked at: 390 × 750, 700 × 900 and 1280 × 760.
3. New parts are on the component page, and the document that belongs to them is up to date.
4. The boxes are ticked, and everything is committed.

If a step in this plan turns out to be wrong, change the plan, say why in `docs/12-decisions.md`, and go on.

---

## M0 Take over

- [x] `npm install`, then `npx playwright install chromium`
- [x] `npm test`. All ten have to pass before anything is changed
- [x] First commit (the repository was there already, so no `git init`): “The kit, as delivered”. Check with `git status` that `reference/` isn’t in it
- [x] Look at `design/screens/phone/`, `design/screens/desktop/` and `design/reference/`, so you know what it has to look like
- [x] Read `docs/02-story.md`, `docs/06-design-system.md` and `docs/07-boards.md`

**Done when** the tests are fine and `git log` shows one commit.

## M1 `spot`: the speed camera

The full description is in `docs/07-boards.md`, part “Five boards for a finger”. The same goes for M2 to M5.

- [x] The kind `spot`, listed in `KIND` (in `app/js/duels2.js`, drawn in `app/js/boards2.js`)
- [x] The keys of its rounds in `tools/build-content.mjs`
- [x] `### Duel spot` in the scene `flash`, between the story and the questions
- [x] One right and one wrong move in `DUEL` in `tests/play.mjs`; a second calculation in `tests/maths.mjs`: for every round, the spots found on a fine grid are the ones the board accepts, and |_x_| has none
- [x] An example on the component page, and the row in the table of kinds
- [x] Played with `node tests/play.mjs flash right 700 900 pics` and `node tests/play.mjs flash wrong 390 750 pics`

**Done when** you can drag the point with a finger, the two slopes stand side by side, and the last round ends with “Any wins”.

## M2 `fire`: how close to the fire?

- [x] The kind `fire`, with Crab where your finger is and the small walk of partial sums beside it
- [x] The slider has a first stop “only the fire itself” and a last stop “everywhere”
- [x] After the first round, Crab stands at 1 and at −1 on the edge, and the two walks for Σ_z_^n^/_n_ behave differently
- [x] `### Duel fire` in the scene `campfire`; test moves; the radius checked by the root test with logarithms
- [x] Component page, table, pictures

**Done when** all five fires of Example 3.40 can be told apart by moving Crab around, without reading anything.

## M3 `dust`: closer and closer

- [x] The kind `dust`: three choices, a view that zooms by three, the digits in base 3 growing at the top
- [x] `### Duel dust` in the scene `dust` with 1/4, 7/9, 1/2, 3/10, 7/31 and 1
- [x] Exact fractions (`Core.Q`), no decimals: after ten zooms the picture is still right
- [x] Test: for every fraction _p_/_q_ with _q_ up to 81, the board and a second calculation (digits in base 3) agree on whether it survives
- [x] Component page, table, pictures

**Done when** you’ve seen the same picture come back three times, and it’s clear why 1/4 survives although it’s no end of a piece.

## M4 `pin`: the map on the ground

- [x] The kind `pin`: a country, a smaller copy on it, a pin that jumps
- [x] `### Duel pin` in the scene `xmarks`: three maps, the last one doesn’t shrink
- [x] The rule with _cⁿ_/(1 − _c_) and its two wrong neighbours, tried on 1,000 maps
- [x] Test: the point that stays is found once by solving the equations and once by jumping 200 times
- [x] Component page, table, pictures

**Done when** the jumps get visibly shorter, and the pin ends up at the same place from any start.

## M5 `lamps`: exactly 1 everywhere

- [x] The kind `lamps`: four lamps, four umbrellas, one yellow line for the sum
- [x] First two lamps by hand, then the recipe, then a stretch where nobody shines
- [x] `### Duel lamps` in the scene `tent`; test: the sum is within 1e-9 of 1 on the whole stretch, every lamp is 0 outside its umbrella
- [x] Component page, table, pictures

**Done when** the yellow line lies exactly on 1 after the recipe, and you can see which lamp takes how much.

## M6 The Lean statement on the card

- [x] `tools/lean.mjs`: for each number, read the file and line from `content/book/meta.json`, take the statement from there up to its `:=`, without the comments above it, and write `app/data/lean.js` as `window.Lean = { "2.41": "theorem …", … }`
- [x] The card gets a button “Show it in Lean”. It loads `data/lean.js` with a script tag the first time, so it still works from the disk and costs nothing before
- [x] The text stands in a box that scrolls sideways, in a monospace font, with signs like ∀ and ε readable
- [x] `npm run lean`, and a check in the content test: 414 entries, none empty, none with `:= by` inside
- [x] The Lean project came without a licence. `tools/release.mjs` leaves `data/lean.js` out of `dist/` unless it’s started with `--with-lean`, and the button hides itself when the file isn’t there

**Done when** the card 2.41 shows the statement of its theorem on a phone, and the first start of the app loads no more than before.

## M7 Every card against the printed page

The most careful part. The PDF is a scan, so look at the pages, not only at the text files.

- [ ] For each chapter: open its pages in `reference/book/parts`, 10 to 15 at a time, and compare every card (`## cards` in `content/scenes/`) and every keep card with the page: all conditions there? the right direction? the right letters? the right kind (definition, theorem, example)?
- [ ] Where a card leaves something out, compare with the Lean statement and decide whether it matters
- [ ] Correct in `content/`, then `npm run content`
- [ ] Write one line per chapter into `docs/13-checked.md`: pages read, cards checked, what was changed and why

**Done when** `docs/13-checked.md` has eleven lines, and the numbers in it add up to 414.

## M8 Speed, and one more look at everything

- [ ] `tests/speed.mjs`, added to `tests/run.mjs`: with the processor slowed down four times, the first scene can be pressed within 2.5 s; the middle value of drawing one frame is under 16 ms for the slowest ten boards; nothing the app loads at the start is bigger than 600 KB
- [ ] Fix whatever is over the limit. Usual reasons: a sum that’s computed anew for every pixel, a pattern that’s made in every frame
- [ ] Play twelve scenes, one per chapter, with pictures in all three sizes. Compare each picture with `docs/06-design-system.md`, part “Before you say it’s finished”
- [ ] Read the stories of all chapters in one go, as somebody who hasn’t seen them. Fix lines that explain too much, repeat a picture or sound like a schoolbook
- [ ] `npm run svg`, `npm run shots`

**Done when** eleven tests are fine (change the number in this file and in `PROMPT.md`), and the list of what you changed in the texts is in the commit message.

## M9 On your phone (with you)

Here Claude Code has to stop and ask, because it needs an account of yours.

- [ ] `npm run release` makes `dist/`: about 55 files, 1.7 MB, without the book, the Lean project and your references
- [ ] Put `dist/` on any host that serves files over https. A private or hard-to-guess address is enough: nobody else needs the app
- [ ] Open the address on the phone, add it to the home screen, start it once from there
- [ ] Switch on flight mode and play a scene
- [ ] Settings, “Save to a file”. If you’ve already played on the computer, load that file on the phone and your stars come along. Do it again now and then, because a phone sometimes clears what a browser remembers

**Done when** you’ve played a scene in the train.

---

## After that

Ideas in the order in which they’d help most. None of them is needed.

1. **More boards for Chapters 2, 9 and 10.** They have the most ideas that want to be touched: nested boxes (2.38), umbrellas over a square (2.40), east first or north first (9.40), a round lake paved with bent tiles (10.9), a noose around a lamp post (10.38).
2. **Proof without help.** On the second visit the stones come without choices: you type or say the next step, and the app shows the stone.
3. **A second hint** for each exercise, behind the first one.
4. **Your own cards.** A note field on every card, like the one for exercises.
5. **A night walk.** One scene per chapter in dark colours, for reading in bed. The tokens are ready for a second set of values.
