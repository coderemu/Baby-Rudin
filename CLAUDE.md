# Any and Some

A game that walks one person through all of Baby Rudin. The player is Emu, a bird that can't fly. The inspector Any plays the opponent: “for any” is Any's move, “there is some” is yours. It's plain HTML, CSS and JavaScript in `app/`, without a framework and without a build step for the page.

The owner is a designer who last did maths seven years ago, and the only player. Say what changed for the player, show pictures, keep talk about code short.

## Commands

```
npm run dev          the app and the component page on localhost
npm run build        content/ and design/tokens.json → app/data/, tokens.css, tokens.js
npm run test:fast    content, design, figures, maths (15 seconds, no browser)
npm test             everything (10 to 15 minutes)
node tests/play.mjs settle wrong 390 750 pics    play one scene, pictures in tests/shots/
npm run lean         reference/rudin-lean/ → app/data/lean.js, for “Show it in Lean” (stays on this computer)
npm run svg · npm run shots · npm run release    drawings · pictures for design/screens · dist/
```

After an edit in `content/` or `design/tokens.json` a hook builds the files in `app/` again and shows you what doesn't make sense.

## What must stay true

1. **The maths is right.** Look at the printed page (`reference/book/parts/`, as pictures) and at the Lean statement before you write or change a statement. Never from memory. `docs/08-maths.md` wins over every other document.
2. **Our own words.** Nothing from the book goes into the app. `reference/` never goes into a commit or into `dist/`.
3. **Ink is Any's, yellow is yours. One yellow thing to press. Green and red only in the verdict.** Everything lies on off-white, is seen from the same corner with the light at the left, and has no outline. What's measured stays flat. The other rules are in `docs/06-design-system.md`.
4. **Nothing pushes the player.** No clock, no lives, no locks, no message about a missed day.
5. **Tested isn't proved.** The app says so, and so do you.
6. **Any's eyes are triangles.**

## Where to read

| Before you … | Read |
|---|---|
| start | `docs/10-build-plan.md` |
| write a scene, a question, a card | `docs/03-writing-scenes.md`, `docs/02-story.md`, `content/notation.md` |
| build a board or a duel | `docs/07-boards.md` |
| change how something looks | `docs/06-design-system.md`, `design/ui-kit.html`, `design/reference/README.md` |
| draw a friend, a place or a thing | “Solids” in `docs/06-design-system.md`, then “How to add things” in `docs/05-architecture.md` |
| change rules, points, days | `docs/04-gameplay.md`, `docs/11-engagement.md` |
| touch the code | `docs/05-architecture.md` |
| wonder why | `docs/12-decisions.md`, and add your own decisions there |

Skills: `new-scene`, `new-board`, `check-maths`, `look`. Helpers: `maths-checker`, `first-reader`, `design-reviewer`.

## How to work

- One thing at a time: change, test, look at the pictures, commit. A commit says what the player notices.
- **Look at every picture of what you changed**, at 390 × 750, 700 × 900 and 1280 × 760. The tests find errors, not ugliness.
- New parts go on the component page (`design/ui-kit.js`) first, then into the app.
- When a document is wrong or old after your change, correct it in the same commit.
- A milestone is done when its “Done when” is true and `npm test` ends with “All … tests are fine”. Not before.

## Easy to get wrong

- Files in `app/data/`, `app/css/tokens.css`, `app/js/tokens.js`, `app/js/signs.js`, `app/icons/`, `design/svg/` and `design/screens/` are made by tools. Edit the source.
- If a hand-made scene (`app/js/story.js`, `app/js/levels.js`) and a script have the same id, the hand-made one wins, and your change in the script does nothing.
- The scripts in `app/index.html` depend on their order.
- A question's id is its place in the scene's list. Add new ones at the end. Never rename a scene. Otherwise the notebook loses what it knows.
- `render()` rebuilds the controls, `tick()` doesn't. While a finger is on a slider, only `tick()`.
- Everything that moves goes through `Game.to` or a CSS animation. With “Hold still” it has to jump to the end at once.
- A stylesheet colour that isn't a token fails the design test. So do straight quotes, long dashes and emoji in texts.
- “First number above 1/ε”: 25/0.2² is 624.9999999999999 in a computer. Use `whole()` in `app/js/duels.js`.
- A letter in a drawing is `Iso.word(…)`, never `<text>`: a canvas doesn't know our fonts. A new letter needs one line in `tools/signs.py`.
- A friend that looks to the left isn't a mirror picture of the one that looks to the right. Use `F` in `app/js/cast.js`, and look at both.
- Lists that live in two places: friends, places and accents in `tools/build-content.mjs`, parts of figures in `figs.js`. A test compares them.
- The page also has to open by double click. So no `fetch` and no `import` in `app/`.
