# The product

## In one sentence

*Any and Some* is a game that walks one person through all of Baby Rudin (*Principles of Mathematical Analysis*, third edition): every number of the book is a move in a story about a bird that can’t fly and an inspector who tests every step.

## Who it’s for

One player: a designer who hasn’t done maths for seven years and wants to get through the whole book. There are no accounts, no other players and nothing to buy. The opponent, Any, is played by the app.

That player needs three things that the book doesn’t give:

1. **A way in.** Chapter 0 brings back letters, fractions, distance, sets, functions, “if … then” and “for any … there is”, as part of the story.
2. **A reason to go on.** A story with a question at the end of every chapter, an opponent, stars, cards, letters.
3. **A picture before the symbol.** Rudin prints almost no pictures. Here every idea is first something you move.

And one thing that the book does give and that must not get lost: **real proofs**.

## The idea that holds it together

A theorem of analysis is a game for two. “For any” is a move of the opponent, “there is some” is your move, and the order of the words is the order of the moves.

> For any *ε* there is some *N* so that for any *n* ≥ *N* …

Any names *ε*, you name *N*, Any attacks with every *n*. If you can always win, the theorem is true. That one idea explains why the order matters (continuous or *uniformly* continuous is only a swap of two moves), why a counterexample is enough, and why a thousand good tries prove nothing.

## What’s in it

| | |
|---|---|
| Chapters | 12: Chapter 0 with the basics, then Rudin’s 11 |
| Scenes | 134, three to eight minutes each |
| Questions | 486 written ones, and in Chapter 0 new numbers every time |
| Duels | 50 from scripts, 9 more made by hand |
| Proofs | 102, laid stone by stone |
| Cards | 414, one for every number in the book: the statement in our words and why it’s true |
| Exercises | all 287 of Rudin’s, one line each, with a first step and a place for notes |
| Letters | 12 from Any, one after every gate |
| Cast | 18 characters, 7 moods, 23 places |

## What counts as done

A scene is good when all of this is true:

- Somebody who doesn’t know the theorem can say after the story what the problem is.
- The first thing the player does is on the board, not in a text.
- A wrong answer tells you something you didn’t know.
- The proof is Rudin’s proof. If a step was left out, the keep card says which one.
- The keep card would be enough to remember the theorem a month later.
- It fits on a phone, works with one thumb, and makes sense without sound.

The app is good when the player opens the real book after a scene and can read that page.

## What it isn’t

- **Not a replacement for the book.** It says what page you’re on, and it wants you to look there.
- **Not a calculator or a proof checker.** Exercises are solved on paper, and the player decides whether they’re solved.
- **Not a school.** No grades, no levels that lock, no “you should know this by now”.
- **Not a money machine.** No lives, coins, ads, streaks to buy back, or messages that make you feel bad.

## The book, the Lean project and the app’s own words

The app never shows Rudin’s text. Statements, reasons, stories and exercises are written in our own words, and every card names the number and the page. The book itself is in `reference/book` for looking things up. The Lean project in `reference/rudin-lean` is the second opinion about what each statement needs. Both stay out of the repository and out of anything you put online (`.gitignore`, `tools/release.mjs`).
