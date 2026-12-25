# Prompts for Claude Code

## Everything in one go

Start Claude Code in this folder with `claude --permission-mode auto` and send this. `/goal` keeps Claude working, turn after turn, until the condition is met.

```
/goal Milestones M0 to M8 in docs/10-build-plan.md are done, and all of this has been shown in this conversation after the last change: (1) `npm test` ends with "All 11 tests are fine". (2) `grep -c "^- \[ \]" docs/10-build-plan.md` prints 5, so only the boxes of M9 are open. (3) `git status --short` prints nothing. (4) `git log --oneline` lists at least nine commits, one or more per milestone. (5) For each of the boards spot, fire, dust, pin and lamps, the pictures at 390 x 750, 700 x 900 and 1280 x 760 have been opened, and it says in one sentence each what they show. (6) docs/13-checked.md has a line for each of the eleven chapters, and its cards add up to 414. How to work: read CLAUDE.md and docs/10-build-plan.md first. Go through the milestones in order, one at a time, with the skills new-board, look and check-maths. Before each new board, read its description in docs/07-boards.md to the end. Commit after each milestone. If a step of the plan turns out to be wrong, change the plan, write the reason into docs/12-decisions.md and go on. Never weaken or skip a test to make it pass, never change a file in reference/, never put text of the book into the app. If something blocks a milestone for good, write down in docs/12-decisions.md what's missing, and go on with the next one. Stop before M9, because it needs me. Stop after 300 turns at the latest and tell me where things stand.
```

`/goal` alone shows how far it is, `/goal clear` ends it. If you close the terminal, start again with `claude --continue` and send the goal once more.

It’s a long run. The plan is made so that you can stop after any milestone and still have an app that works.

## One milestone at a time

If you’d rather watch, send these one after the other and look at the result in between.

**M0** `Read CLAUDE.md and docs/10-build-plan.md. Do milestone M0 and show me the result of the tests.`

**M1 to M5** `Do milestone M1 with the skill new-board. Show me the pictures on phone and computer before you commit.` And so on with M2, M3, M4, M5.

**M6** `Do milestone M6. Show me the card 2.41 on a phone.`

**M7** `Do milestone M7 for chapter 3 with the skill check-maths. Tell me what you changed and why.` One chapter per session keeps it careful.

**M8** `Do milestone M8. Show me the numbers before and after.`

**M9** `Let’s do M9 together. Tell me what you need from me, one step at a time.`

## Later

**A new scene** `/new-scene 2.38 – I want nested boxes that I can close with my finger.`

**A better scene** `Play scene tests as first-reader. Where would I get lost? Then make it better and show me before and after.`

**More duels** `Look for five scenes in chapters 2, 9 and 10 without a duel where one of the existing kinds fits. Suggest them in one sentence each, then wait for me.`

**Something looks off** `In scene settle on my phone, the label sits on the curve. Find out why, fix it for all figures, and look at ten others.`

**A question about the maths** `I don’t understand why 7.12 needs uniform. Explain it with the board of the scene blanket, and then tell me whether the scene should say it better.`

**A change of the look** `I want the paper a bit warmer and the yellow a bit calmer. Change the tokens, show me the map, a story, a duel and a card before and after.`

## If it doesn’t go as planned

- **It stops too early.** `Which boxes in docs/10-build-plan.md are still open? Go on with the first one.`
- **It says it’s done, but it isn’t good.** `Open the pictures of this board on the phone and compare them with design/screens/phone. What would the design-reviewer say?`
- **The tests don’t start.** `npm install` and `npx playwright install chromium` have to run once.
- **You want to go back.** Every milestone is a commit: `Take back everything since the commit for M3.`
