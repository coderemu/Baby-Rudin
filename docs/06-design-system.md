# The design system

Open `design/ui-kit.html`. That page is the design system: every component in every state, made by the app’s own stylesheet and drawing code. This file holds the rules that a page can’t show.

The values live in `design/tokens.json`. Change them there and run `npm run tokens`.

## Eight rules

When two of them fight, the one higher up wins.

1. **Ink is Any’s, yellow is yours.** On tiles, in speech and on the boards. Nothing else may use that contrast to mean something different.
2. **One yellow thing to press.** Yellow is also the number the question is about, because that number is yours too. If two things are yellow, one is wrong.
3. **Green and red mean right and wrong.** Only in the verdict. No button, no board, no border. Trees may be green and a crab may be red.
4. **One corner, one light.** Every picture is seen from the same corner, 30° from above, with the light at the left.
5. **No outlines.** Three tones of one colour make the form. If something disappears, change its tone.
6. **Off-white everywhere.** Pages, boards and pictures lie on the same paper. Colour belongs to the things.
7. **Flat where you measure.** A graph, a table and a diagram stand straight in front of you, with the same marbles, slabs and colours. Everything else is isometric, toys on a board too: the dominoes, the bricks on the scale, a day with rain.
8. **Two voices.** Archivo for signs, buttons, characters. STIX Two for everything the book says, and for every letter in a formula.

## Colour

- Text is `--ink` on `--paper`, `--card` or `--soft`. Secondary text is `--muted`. Nothing is paler. There is no black: ink is a deep indigo.
- A **solid** needs more than one colour. Each hue in the tokens is one line, `[lightness, strength, hue]` in OKLCH. `npm run tokens` makes six tones of it: `glow` and `top` catch the light, `left` is the colour itself, `right` lies in the shade, `deep` is for details, `pale` is the same colour on paper. In code: `Tokens.ramp.coral.left`, or just `'coral'` when a solid asks for a colour.
- **Signals** (coral, sun, teal, blue, lilac …) are for friends and pieces. **Grounds** (grass, wet, sea, haze, dusk) are softer and only for the lids of islands. **Materials** (cream, sand, kraft, wood, stone, slate, glass) are for everything that’s built.
- A scene names one of nine **accents**. The board stays off-white. `pale` lies behind the friend on the keep card, `loud` is the same colour at full strength, for small marks.
- Each **chapter** has one colour. `data-ch="7"` on an element sets `--p` (the colour), `--pf` (lettering on it), `--pl` (its lip) and `--pt` (pale) for everything inside.
- Each **friend** has a ground behind its head when it talks, chosen so that nobody disappears into it.
- Contrast: 4.5 : 1 for text, 3 : 1 for signs, icons and the focus ring. The test checks every pair.

**Changing the whole look** is changing a few lines. Warmer paper: `paper`, `board`, `soft`, `line`. Another main colour: the hue `sun`, everything that points to it follows. Run `npm run tokens`, look at `design/ui-kit.html`, then `npm run svg`, `npm run icons` and `npm run shots`.

## Solids

There is no picture file in the app. `app/js/iso.js` knows six solids, and everything you see is made of them:

| Solid | Call | For |
|---|---|---|
| box | `mid(x, y, z, w, d, h, colour, { r, b })` | Slabs, houses, islands. `r` rounds the corners, `b` the upper edge |
| drum | `drum(x, y, z, r, h, colour)` | Lids, jars, shoes, posts |
| turned | `turned(x, y, [[z, r], …], colour)` | Everything a lathe could make: lamps, bells, fir trees |
| ball | `ball(x, y, z, r, colour)` | Heads, tree tops, clouds, marbles |
| tube | `tube([[x, y, z], …], r, colour)` | Arms, necks, ropes. It runs through its points |
| plate | `plate('l' or 'r', [x, y, z], outline, thickness, colour)` | Any outline that stands up: signs, stars, gables |

`on('l', …)`, `on('r', …)` and `lay(…)` put flat drawings on a side or on a lid, `onTurned(…)` on a ball. `word(…)` writes letters as outlines from `app/js/signs.js`, because a picture on a canvas knows no fonts.

- _x_ runs to the lower right, _y_ to the lower left, _z_ upwards. A friend is about 150 high, an island is 256 × 256.
- Build a thing the way it’s built in real life: foot, body, lid. Paint from back to front and from the bottom to the top. `sorted([[x, y, z, svg], …])` does it.
- Things stand on things. Nothing floats, except what can fly.
- Round every edge a little. A real edge catches light.
- `shadow(x, y, r)` under everything that stands: violet, soft, never black.
- No outline, no gloss, no grain, no pattern for its own sake. Detail comes from parts that belong to the thing.

The projection is the one of [Anatomy](https://github.com/wheresryan22/anatomy)’s iso-kit (MIT, © 2026 Ryan). It’s credited at the top of `iso.js`, and the licence lies next to it.

## Type

| Voice | Family | Where |
|---|---|---|
| Signs | Archivo 840 to 880, width 76 to 122 % | The name, names of the chapters, page titles, numbers |
| Buttons and speech | Archivo 460 to 800, width 100 % | Everything a character says, everything you press |
| The book | STIX Two Text 500 | Narration, scene titles, statements, reasons in a proof, card texts, letters |
| Formulas | STIX Two Text, letters in italics | `<i>ε</i>`, `<sub>`, `<sup>`. Digits stand upright |

Width is a tool: long words narrow, short ones and numbers wide.

Sizes are in rem, so the player’s own text size counts. Nothing is smaller than 12 px. Speech, tiles, answers and reasons are never smaller than 15.

Lines of the book run to about 60 letters. Headings break where a person would pause (`text-wrap: balance`).

## Measures

Spaces: 4, 8, 12, 16, 20, 24, 32, 40. Corners: the bigger the thing, the rounder. A thing inside another gets the outer corner minus the space between them.

Everything you can press is a slab, seen from the front: a face and a lip of 3, 4 or 5 px, the same edge the slabs in the pictures have. Pressing moves the face down by the lip in 70 ms. A lip is one flat colour, never a blurred shadow.

A white surface on off-white paper gets a hairline of 1 px in `--line` and a very soft shadow (`--sh-card`), so that its edge shows. What floats has a deeper one (`--sh-float`): the play card on a desktop, an opened sheet, the bar at the bottom. There’s no other border anywhere.

## Components

All of them are on the component page, with their class names.

| Group | Parts | States |
|---|---|---|
| Slabs | `.btn` main, `.btn.w` white, `.btn.quiet`, `.btn.small`, `.rb` round, `.pick` answers, `.key`, `.pm` | rest, hover, pressed, focus, off |
| Play card | `#tab` score, `#pips`, `#ttl`, `.tile` moves, `#tray` board, `.bub` speech, `.tell`, `.vd` verdict, `#bar` | per step: story, try, quiz, play, keep |
| Controls | slider, stepper, number, fraction, matrix, keys, lines, segments | rest, focus, at the end of the range, off |
| Keep | `#keep .big` stars, `.tool`, `.stamp`, `.show`, `.got`, `.bk` | 1, 2, 3 stars |
| Map | `.poster` first visit, `.nx` next stop, `.tl` tiles, `.trail`, `.isle` and `.way` the road of islands | first visit, in the middle, all done |
| Chapter | `.chh` island and question, `.rw` rows, `.nos` numbers | open, now, done, gate |
| Pages | `.pg` header, `.pan`, `.nums`, `.notes`, `.cd`, `.sheet`, `.xr`, `.env`, `.let`, `.sw`, `#tabs`, `#toast`, `.none` | each on the page |

**A new component** has to answer: can you press it? Then it has a lip. Which of the two voices speaks? What does it look like pressed, focused, off, empty, with the longest text and with none? Then it goes on the component page first and into the app after that.

## Layouts

| Window | The play card |
|---|---|
| Under 640 wide | Fills the screen. Board on top, then speech, controls, the button at the thumb |
| 640 to 899, or higher than 830 | A card in the middle, same order. Wider than 1060: the two players stand beside it |
| 900 and wider, up to 830 high | The card on its side: board left, words and controls right. A story takes the whole width, like a film |
| Under 880 high and under 900 wide | Everything one size down, nothing hidden |

The page around it: one column on a phone, four tiles side by side from 700 on, tiles and islands next to each other from 1040 on. The cover puts picture and name side by side when the window is wide and low.

The board gets what’s left after words and controls, never less than 190 px. If something has to give, take away words, not the board.

Test sizes: 360 × 640, 390 × 750, 390 × 844, 700 × 900, 820 × 1180, 1280 × 760, 1440 × 900.

## Motion

Motion says who moved and what changed. It never decorates.

| | Time | Curve |
|---|---|---|
| A slab goes down | 70 ms | straight |
| Speech, small swaps | 180 to 260 ms | spring |
| Tiles change places, a stamp lands | 420 ms | settle |
| The board zooms | 700 ms | slows down |
| Small cubes fly around a tick | 900 ms | slows down |

- One thing moves at a time. First the board shows the case, then the sign falls, then the words come.
- Nobody waits for motion. Everything can be pressed while it runs, except while Any tries a rule (a second).
- Nothing loops while you think, except rain, fire, the breathing of the cast in a story, and a tile that wants to be moved.
- With “Hold still” or the system’s setting, every state is there at once.

## Sound

Made on the spot by `app/js/sound.js`, short and quiet. Right goes up, wrong goes down one step and isn’t loud. Everybody has a voice of five notes. No music, because the player is thinking.

## Drawing

**Friends.** One solid that says who it is, a second colour for a small part, shoes, one thing it carries. The face is small, close together, in the middle. A friend looks to the right front or to the left front, and both are built, not mirrored: the light stays at the left and letters stay readable. In a story the two look at each other. Any is the only one with triangle eyes. Everybody has to be clear at 28 px.

**Places.** A slab of ground, 20 thick, with the Line across it from the left corner to the right corner, and one idea: a stall, a crane, a fire. High things stand behind the road, low ones in front. The colours of the ground are softer than those of the friends.

**Chapter islands.** The same slab, seen from a little further away. The road comes in at the back and leaves at the front, so the islands join up on the map. A friend may stand on them, small.

**Boards.** Off-white with faint isometric paper. What’s measured is flat. Pieces are marbles, slabs and towers with the same light. The marks mean the same everywhere, and the list is in `docs/07-boards.md`.

**Glyphs.** One per chapter, one colour, flat, readable at 20 px. At that size an angle is only noise.

**Icons.** 24 × 24, one round line of 2 to 2.4. Filled: only the star and the footprint.

**The name** is a block: Any on the ink side, Some on the yellow side, the road between them on the lid. On one line it’s two slabs with “and” in between. The app icon is the cube with ∀ and ∃.

Everything is drawn by code. `design/svg/` has it as files for Figma, Paper or print, with letters as outlines. If you change a file there, nothing happens in the app.

## Words

Tasks and explanations are in Simplified Technical English. The friends keep their own voices, but only in the stories. The rules are in “The voice” in `docs/03-writing-scenes.md`.

- Short, whole sentences in sentence case. No contractions and no figures of speech outside a story.
- Say what to do: “Check *N*”, not “Submit”.
- Right and wrong always say why, with a number or a picture in it.
- No “Oops”, no “Amazing”, no exclamation mark in a verdict.
- The picture stands in the story, the exact word in the task. The list is in `content/notation.md`.
- Any is “they”. You are “you”. The people on the road have names, not titles.
- No long dash, no emoji, no words in capitals, except PASSED.
- An empty page says what to do next. An error says what happened and what helps.

## For everybody

44 px for everything you press, 6 px between neighbours. Every action works with finger, mouse and keyboard. The score, the verdict and each new line are announced. A picture is hidden from screen readers or has a sentence. Colour is never the only sign. There are no timers.

## Before you say it’s finished

1. Squint. Do you see one thing to press?
2. Cover the text. Does the board tell the same story?
3. In grey: can you still tell yours from Any’s, and right from wrong?
4. Does the light come from the left, everywhere?
5. At 360 px and with bigger text: does it still hold?
6. Put it next to the picture in `design/screens/` that belongs to it. Does it look like the same app?
