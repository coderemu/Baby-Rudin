---
name: new-board
description: Build a new kind of duel or figure, from the drawing to the tests and the component page. Use it for the boards in docs/10-build-plan.md and for any other board.
argument-hint: "[name of the kind, like spot]"
---

# The board $ARGUMENTS

Read first: `docs/07-boards.md`. If the board is described there, that description counts. Then read `make` and `nb` in `app/js/duels.js` (the shared part and the shortest kind) and look at three boards in `design/screens/boards.jpg`.

1. **The rules in one sentence each.** What does Any do, what do you do, when is a round won, what's the worst case, which round can't be won, what's the rule for all cases? If you can't write that down, don't start with code.

2. **The numbers.** Write the functions that decide a round without any drawing. Exact fractions (`Core.Q`) where it goes, otherwise a tolerance that is written down. Never decide with a rounded number.

3. **The drawing.** Use the helpers in `app/js/boards.js`. What's measured is flat, what you count or build may be isometric (`block`). Colours mean what they mean everywhere: yellow is yours and what the question is about, ink is Any's or got away, blue is the curve, an open ring is a missing point. The ground stays off-white, and nothing gets an outline. Names find their own place: give them to `labels` with a list of good places (docs/07, “Labels look for room”). The board draws everything from `S` and `V` and keeps nothing.

4. **The controls.** From `Game.U`: slider, stepper, tiles, touching the board. At least 44 px. Everything that can be dragged also has buttons or works with arrow keys.

5. **The script.** Keys in `tools/build-content.mjs`, then the duel in its scene. The first round can be won without knowing anything. The last one hurts.

6. **The tests.** A right and a wrong move in `DUEL` in `tests/play.mjs`. A second calculation in `tests/maths.mjs` that doesn't call the board's own code. Break it once on purpose and see that the test notices.

7. **The page.** An example in `design/ui-kit.js`, a row in the table in `docs/07-boards.md`.

8. `npm run test:fast`, the `look` skill for the scene, then `npm test`.

It's finished when somebody who has read only the story understands the board within ten seconds, and the wrong answer teaches them something.
