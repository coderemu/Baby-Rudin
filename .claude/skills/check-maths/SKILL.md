---
name: check-maths
description: Compare the cards, keep cards and proofs of a chapter with the printed pages of the book and with the Lean project. Use it for milestone M7 and after any change to a statement.
argument-hint: "[chapter 1 to 11, or a number like 4.19]"
---

# Check $ARGUMENTS against the book

1. List the numbers with their pages from `content/book/meta.json`.

2. Take ten pages at a time. Give the agent `maths-checker` the part of the book (`reference/book/parts/pages-…pdf`), the numbers on those pages, and the script file. It reads the pages as pictures and reports. Several of them can work side by side on different pages.

3. For each finding, open the page yourself. Then read the Lean statement. Decide:
   - A condition is missing or wrong: correct the card, the keep card and every question that relies on it.
   - The words are only different: leave them.
   - The book itself is unclear: follow the Lean statement and write one line into `docs/12-decisions.md`.

4. Change only files in `content/`. A question's place in its list must stay the same, because the notebook remembers it.

5. `npm run content`, `npm run test:fast`.

6. Write the line for this chapter into `docs/13-checked.md`: pages, number of cards, what was changed and why. If nothing had to be changed, say so.

The text files in `reference/book/text/` have errors in formulas. Never decide by them.
