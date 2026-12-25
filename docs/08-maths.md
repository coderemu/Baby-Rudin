# The maths has to be right

One wrong statement and the player can’t trust any of the 414. So this file wins over every other one.

## Where to look, in this order

1. **The book.** `reference/book/` has the PDF and its text. The PDF is a scan: the text files are good for searching and bad for formulas. Read the page itself before you write or change a statement. Book page *n* is PDF page *n* + 9.
2. **The Lean project.** `reference/rudin-lean/`. Every statement there has been checked by a computer. It knows every condition, also the ones that a book says once at the start of a chapter. `content/book/meta.json` names the file and the line for each of the 414 numbers.
3. **Your own proof.** If the two seem to disagree, they usually mean the same thing with other conventions. Work it out before you change anything, and write down what you found in `docs/12-decisions.md`.

Never write a statement from memory.

One gap: in the Lean project, the last part of 10.43 (the one that needs two continuous derivatives) isn’t finished. For that part, only the book counts.

## What the book means

- **Positive** means > 0, **negative** < 0. “Not negative” is ≥ 0. We say “above 0”.
- **Increasing** in Rudin allows standing still. We say “never goes down”, and “goes up all the time” only for the strict kind.
- A **neighborhood** is an open ball. A **segment** is (a, b), an **interval** is [a, b].
- **Countable** doesn’t include finite sets. “At most countable” does.
- A **limit point** needs other points of the set as close as you like. The point itself doesn’t count and needn’t belong to the set.
- A **perfect** set is closed, and every point of it is a limit point.
- In 4.1 the **limit** at *p* ignores the value at *p*. In 4.5 **continuous** doesn’t.
- **Compact** is about covers. “Closed and bounded” is the same only in ℝ^k^.
- The **integral** in Chapter 6 is the Riemann–Stieltjes integral with *α*, which never goes down. In Chapter 11 it’s Lebesgue’s.
- **𝓡** needs bounded functions on bounded intervals.
- In Chapter 10 a **surface** is a map, not a set. The same picture walked twice is another surface.
- *π* is defined in 8.7 as twice the smallest positive zero of cosine. Before 8.7 it’s only a name for a number everybody knows.

## Places where it’s easy to slip

| Number | The slip |
|---|---|
| 1.20 | Between any two reals there’s a fraction. Not “right after” |
| 2.38 | Nested **closed bounded** intervals. With open ones, or with [n, ∞), nothing may be left |
| 3.17 | The upper limit is itself a limit of some part of the walk. That has to be proved |
| 3.33, 3.34 | When the limit is exactly 1, the root test and the ratio test say nothing |
| 3.54 | Only for sums that converge, but not absolutely |
| 4.8 | Continuous means that open sets come from open sets. Not that they go to open sets |
| 5.8 | Only for a top **inside** the stretch |
| 5.12 | A derivative skips nothing, but it needn’t be continuous |
| 5.13 | The denominator’s slope must not be 0 near the point |
| 5.19 | For arrows the mean value theorem only gives “≤” |
| 6.20, 6.21 | Two directions with different conditions. 6.21 needs a slope that is integrable |
| 7.16 | Uniform convergence is enough, but you don’t need it. *x*ⁿ on [0, 1] already shows that, and 11.32 gives a weaker condition |
| 7.17 | The **slopes** have to converge uniformly, not only the roads |
| 8.5 | Endlessly many zeros aren’t enough, they need a limit point inside |
| 8.14 | The tune comes back at spots where *f* isn’t too steep. Continuity alone doesn’t promise it |
| 9.21 | All partial derivatives exist: not enough. They have to be continuous |
| 9.24 | Locally one-to-one. Not all over |
| 10.27, 10.29 | The sign of a permutation, and the sign that changes with the corner you leave out |
| 10.36 | Closed isn’t exact when there’s a hole |
| 11.9 | “Finitely measurable”: sets made of finitely many boxes come as close as you like. “Measurable”: a countable union of those |
| 11.33 | Riemann-integrable: exactly when the bad spots have measure zero |

## Rules for texts

- A statement on a card has all its conditions. If it gets too long, make two sentences, not a weaker theorem.
- “Tested” for a rule that survived. “Proved” only after the reason.
- A question has exactly one right answer, also for somebody who thinks hard. Try to defend each wrong one.
- Numbers in reasons are computed, not guessed. If you can, add them to `tests/maths.mjs`.
- “As close as you like”, not “infinitely close”. “Never stops”, not “goes on to infinity”. ∞ is a sign on a post, not a place on the Line.
- If the picture is a special case, say so once.

## Checking a change

1. The page in the PDF.
2. The Lean statement.
3. For a rule or a number: a second calculation in `tests/maths.mjs` that doesn’t use the app’s code for the same thing.
4. `npm test`.

All 414 statements, 102 proofs and 486 questions were written with the text of the scan and the names in the Lean project, and every scripted rule was recomputed. After that all cards were read once more, nine pages were opened as pictures, and nineteen cards and eleven keep cards got a condition or a word that was missing. **In milestone M7 every card and every keep card was compared with its printed page.** What was read and what changed is in `docs/13-checked.md`. That was one careful reading, not a proof. If you find a slip, fix it in `content/`, never in `app/data/`.
