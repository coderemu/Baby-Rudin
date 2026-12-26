---
name: new-scene
description: Write a new scene, or rewrite one, in content/scenes. Covers the story, questions, duel, proof, keep card and the check against the book.
argument-hint: "[number of the book or scene id, like 2.38 or nest]"
---

# A scene for $ARGUMENTS

Read first: `docs/03-writing-scenes.md`, the scenes before and after this one, and the chapter's part in `docs/02-story.md`.

1. **The book.** Look up the page in `content/book/meta.json`. Read that page and the next one in `reference/book/parts/` (Read opens these PDFs as pictures). Read the Lean statement in the file and line that `meta.json` names. Write down for yourself: all conditions, what's claimed, how Rudin proves it, which example he gives.

2. **The plot.** One friend wants something. The theorem is how it goes on. It happens on one of the 23 islands (`design/ui-kit.html`, “Places”). Any names the challenge last. If the story could be told without the theorem, look for another one.

3. **The first move.** What can the player do on a board before anybody explains anything? Look through the kinds of duels in `docs/07-boards.md`. Most theorems with “for any … there is some …” fit one of them.

4. **Questions.** Five or six. Each wrong answer is a mistake that a real person makes. Try to defend it; if you can, it isn't wrong enough. Every reason has a number or a picture in it.

5. **The proof.** Rudin's proof in 3 to 8 stones. No stone may fit at two places. One or two wrong stones that look tempting.

6. **The keep card.** Right word by word. All conditions.

7. `npm run content`, `npm run test:fast`, then the `look` skill for this scene.

8. Give the text to the agents `maths-checker` and `first-reader`. Work through what they find.

Words: Simplified Technical English outside the `### Story` parts (see “The voice” in `docs/03-writing-scenes.md`). No long dash, no exclamation mark in a verdict, no maths word before it has been met (`content/notation.md`). Never copy a sentence from the book.
