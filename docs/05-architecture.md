# How it’s built

Plain HTML, CSS and JavaScript. No framework, no bundler, no packages at run time. `app/index.html` opens by double click, from a web server and from the home screen of a phone.

The only build step turns texts and tokens into script files (`npm run build`). The page itself is never compiled: what you edit is what runs.

## The folders

| Folder | What’s in it | Who writes it |
|---|---|---|
| `app/` | The whole app. Copy it to a web host and it works | You, except the made files below |
| `content/` | Scenes, cards, exercises, letters, the index of the book, the words we use | You |
| `design/` | Tokens, the component page, exported drawings, pictures, your references | Tokens and component page: you. `design/svg` and `design/screens` are made |
| `docs/` | What you’re reading | You |
| `tools/` | Small Node scripts, no packages | You |
| `tests/` | Everything that can be checked by a machine | You |
| `reference/` | The book, its text, the Lean project | Nobody. Only for reading |

**Made files.** Change the source, then run the command. `npm test` complains if one is out of date.

| File | Source | Command |
|---|---|---|
| `app/data/scenes.js`, `app/data/items.js`, `app/data/exercises.js`, `app/data/letters.js` | `content/` | `npm run content` |
| `app/data/lean.js` (only on your computer, never in the repository) | `reference/rudin-lean/` | `npm run lean` |
| `app/css/tokens.css`, `app/js/tokens.js` | `design/tokens.json` | `npm run tokens` |
| `design/svg/` | the drawing code | `npm run svg` |
| `app/icons/` | the cube in `app/js/pictures.js` | `npm run icons` |
| `app/js/signs.js` | the fonts, and the list in `tools/signs.py` | `python3 tools/signs.py`, only when a drawing needs a new letter |
| `design/screens/` | the running app | `npm run shots` |
| `dist/` | `app/` | `npm run release` |

## The scripts, in the order they load

All files are plain scripts that hang one name on `window`. They load in the order of `app/index.html`, and that order matters.

| File | Name | What it does |
|---|---|---|
| `js/tokens.js` | `Tokens` | Colours and measures for drawings (made) |
| `js/icons.js` | `Icon` | The 20 or so line icons |
| `js/save.js` | `Save` | Everything the app remembers |
| `js/sound.js` | `Sound` | Notes, voices, buzz. No audio files |
| `js/core.js` | `Core` | Exact fractions, the rule language, Any’s attacks. No screen code |
| `js/expr.js` | `Expr` | Turns `x^2+sin(x)` into a function, without `eval` |
| `js/signs.js` | `Signs` | Letters and signs as outlines, for the drawings (made) |
| `js/iso.js` | `Iso` | The six solids, the angle, the light, the shared gradients |
| `js/cast.js`, `js/cast2.js` | `Cast` | The 18 friends, built from solids |
| `js/props.js` | `Props` | What stands about on the Line: trees, lamps, cones, a crane |
| `js/places.js` | `Places` | The 23 islands on which the stories happen |
| `js/art.js` | `Art` | How a drawing gets into the page or onto a canvas |
| `js/pictures.js` | `Pict` | The chapter islands, the name, glyphs, things for tiles, a day with rain or sun |
| `js/boards.js`, `js/boards0.js`, `js/boards1.js` | `Boards` | Drawing helpers, the island of a story, the hand-made boards |
| `js/figs.js` | `Boards.fig` | Draws any figure from one line of text |
| `js/boards2.js` | `Boards.spot`, … | The boards you play with a finger |
| `js/book.js`, `data/items.js` | `Book`, `Items` | The numbers of the book, and the texts of the cards |
| `js/story.js` | `Story` | Chapter names and questions, the scenes of Chapter 0 |
| `js/app.js` | `Game` | The engine |
| `js/duels.js` | `Duels` | Duels, proofs and questions made from scripts |
| `js/duels2.js` | adds to `Duels` | The games on those boards |
| `js/home.js` | adds to `Game` | Map, chapters, notebook, cards, settings, tab bar |
| `js/exercises.js`, `js/letters.js` | `Game.ex`, `Game.post` | Exercises, letters |
| `js/levels.js` | adds scenes | The hand-made scenes of Chapters 1 to 4, and the chapter openings |
| `data/scenes.js`, `js/start.js` | `SceneData` | The scripts, and the start |

## Life of a scene

1. The address changes (`#settle`). `route()` in `app/js/app.js` finds the scene, or shows a page (`#ch7`, `#x7`, `#notebook`, `#cards`, `#settings`, `#today`).
2. `start(id)` sets the score to zero, the accent and the title.
3. `mount(n)` begins step *n*: it clears `V` and all timers and calls `K[kind].mount()`.
4. `render()` asks the step for its view and fills the parts of the card: tiles, speech, controls, bar.
5. A control changes the state and calls `tick()`. That updates words and values, and draws the board again. It doesn’t rebuild the controls, so a slider stays under your finger.
6. `Game.round(ok, why, then)` decides a round: score, stars, sound, the sign, the verdict. After “Continue” it calls `then`.

A **scene** is `{ id, no, name, tool, friend, place, hue, items, steps }`. A **step** is one of `talk`, `toy`, `quiz`, `play`, `keep`.

What a `play` step has to offer:

```js
{ k: 'play', board: 'fig', chip: 'Duel',
  start() { Game.S = { … }; },          // the state of this step
  ui() { return {
    key: 'r1',                          // when it changes, the controls are built anew
    cards: [{ id, who: 'any'|'some'|'goal', t: 'For any <i>ε</i>', v: '0.1' }], now: 1,
    say: ['any', 'smug', 'text'], tell: 'more text', hint: 'text', lab: 'Round 1 of 3',
    ctl: () => [ U.rng({ … }) ],        // the controls
    main: ['Put it down', () => { … }]  // the yellow button
  }; },
  point(type, x, y) { … } }             // touching the board; return true to follow the finger
```

`Game.S` is the state of the step, for the board to read. `Game.V` holds numbers on the move: `Game.to('k', 1, 700)` lets `V.k` run to 1 in 700 ms, and at once if the player wants things to hold still.

A **board** is `Boards.name = (c, W, H, V, S, t) => { … }`. It draws everything from `V` and `S`, every time. It keeps nothing and changes nothing, except `S.fr` and `S.cell`, which translate pixels back into numbers.

## What’s remembered

One entry in the browser: `any-some-2`.

```js
{ s: { settle: 3 },                    // stars per scene
  t: { y: 128, a: 97 },                // points: you, Any
  n: { 'settle#4': { b: 2, d: 20814, x: 1 } },     // question: box, day it’s due, times it beat you
  x: { '3.7': { s: 1, t: 'my notes' } },            // exercise: 1 on it, 2 solved; notes
  l: ['gate1'],                        // letters you’ve read
  w: [20811, 20812],                   // days with a walk
  rest: 2,                             // rested days that count today
  o: { sound, buzz, calm, big } }
```

`Save.read()` cleans whatever it finds, so a broken or strange file can’t break the app. A question’s id is the scene and its place in the scene’s list of questions, counted from 0. If you put a question in the middle, the ones behind it get another id, and their boxes go to the wrong question. **Add new questions at the end**, and never rename a scene. Steps may be added anywhere.

A new field: add it to `blank()` and to `clean()`, and give it a default. No versions, no migrations.

## How to add things

**A scene**: `docs/03-writing-scenes.md`.

**A duel or a figure**: `docs/07-boards.md`.

**A friend.** Build it in `app/js/cast2.js`: `CAST.name = (mood, F) => svg`. `F` holds the solids for the direction the friend looks to: _s_ runs along its front, _f_ towards you, _z_ up, so one function gives both directions. The feet stand on the ground around (0, 0), and a friend is about 150 high. `F.legs()` makes the shoes and legs, `face(mood)` the face, `F.onSide()` or `F.onBall()` puts it on. Then add the frame of its head to `BUST` in `app/js/art.js`, its name to `NAMES` in `app/js/app.js`, the ground behind its head to `friend` in `design/tokens.json`, its id to `FRIENDS` in `tools/build-content.mjs`, its voice in `app/js/sound.js`, and its name and line in `design/ui-kit.js`.

**A place.** A function in `PLACE` in `app/js/places.js`: `name: () => ground({ top, soil, road, seed }) + items([put('tree', x, y), …])`. `put` takes anything from `props.js`, `own(x, y, svg)` anything else. High things go behind the road (_y_ < −30), low ones in front. `items` sorts them, and paints what is nearer than the friends over them. Rain, fire and lights that move are drawn by the board: `LIVE` in `app/js/boards0.js`. Add the id to `PLACES` in the build tool.

**A thing.** A function in `app/js/props.js` that gets a point on the ground, and a line in `design/objects.js` with its box.

**A colour.** One line under `hue` in `design/tokens.json`. Look first whether one of the 32 is close enough.

**A setting.** `DEF` in `app/js/save.js`, a switch in `settings()` in `app/js/home.js`.

**A page.** A `div class="page"` in `app/index.html`, a function in `PAGE` in `app/js/home.js`.

## Without a connection

The app is hosted on Vercel, which builds it from `main`: Framework Preset “Other”, Build Command `npm run release`, Output Directory `dist`. Without these two it would run `npm run build`, which only makes the files in `app/`.

The Lean statements stay out of `dist/`, and the button on the card goes with them. `npm run release -- --with-lean` takes them along, once the author has said yes.

`npm run release` copies `app/` to `dist/` and writes the list of all files into `dist/sw.js`, with a version made from their content. The browser then keeps the whole app (1.7 MB). When a file changes, the version changes, and the player gets the new app the next time they open it. The service worker is only registered over https, so it can’t get in your way while you build.

## Rules for the code

- No dependency at run time. For tests there’s Playwright, and nothing else.
- Decide wins with exact fractions (`Core.Q`) or with a tolerance that is written down, never with a rounded number that’s on the screen.
- Text that a person typed never goes into `innerHTML` without `esc()`.
- Everything that moves goes through `Game.to` or a CSS animation, so that “Hold still” works.
- Comments say why, in one line. The first lines of each file say what the file is for.
- It has to run in the last two versions of Chrome, Safari, Firefox and Edge.
- A phone from five years ago draws a board in under 8 ms. If a loop runs over 2,000 times per frame, compute it once in `deal` or `mount`.
