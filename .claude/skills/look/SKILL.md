---
name: look
description: Play scenes like a person would, take a picture of every state, and judge the pictures. Use it after every change to a scene, a board, a drawing or the stylesheet.
argument-hint: "[scene ids or chapters, like settle or ch7]"
---

# Look at it

Scenes: $ARGUMENTS

1. Play them three times:

   ```
   node tests/play.mjs $0 right 700 900 look-r
   node tests/play.mjs $0 wrong 390 750 look-w
   node tests/play.mjs $0 right 1280 760 look-d
   ```

   Several scenes go in one word with commas: `settle,blanket`. Lines that start with `!!` are mistakes. Fix them first.

2. Open the pictures in `tests/shots/` with Read. Their names say what they show: `look-w-012-settle.2.play.unif.play.0.Wrong.png` is scene `settle`, step 2, round 0, after a wrong answer. Open every picture of what has changed, and one of each step of the rest.

3. Ask for each picture:
   - Do you know within two seconds what you have to do?
   - Is exactly one thing yellow that you can press?
   - Does the board show what the sentence says? After a wrong answer: is the worst case marked?
   - Do words sit on a line, on each other or on an edge? Is anything cut off?
   - On the phone: is the yellow button in view, and nothing hidden behind the bar?
   - Does the light come from the left on everything? Does a friend stand on the ground, and is nobody hidden behind a thing?
   - Would it fit next to the pictures in `design/screens/`?

4. Change what isn't right and look again. Don't stop at “the test passes”.

5. Say in two or three sentences what you saw and what you changed.
