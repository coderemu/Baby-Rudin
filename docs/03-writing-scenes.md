# Writing scenes

Every scene after the hand-made ones is a text file: `content/scenes/ch01.md` to `ch11.md`. `npm run content` turns them into `app/data/`. When a line doesn’t make sense, the tool stops and names the file and the line.

The hand-made scenes (Chapter 0, most of Chapter 1, `umbrellas`, `steer`, `first`) are in `app/js/story.js` and `app/js/levels.js`. If a script and a hand-made scene have the same id, the hand-made one wins.

## A whole scene

```
## chain | 5.5 – 5.6 | Gears | The chain rule | parcel works gold | 5.5-5.6

### Story
cast: emu, parcel
parcel happy: Look, I have gears now! When the first one turns a little, the second turns three times as much. The third one turns twice as much as the second.
emu ok: So the last one turns six times as much as the first.
cast: emu, any
any smug: For gears. And for two bent hills behind each other, where the slope is different at every spot?

### Quiz
? _f_′(2) = 3, _f_(2) = 5 and _g_′(5) = 4. How steep is _g_(_f_(_x_)) at _x_ = 2?
# 12 [0..30]
= _g_′(_f_(2)) · _f_′(2) = 4 · 3 = 12. The slope of _g_ is taken where _f_ arrives, at 5.
? What is the slope of (_x_² + 1)³ at _x_ = 1?
show: outside: _s_³ | inside: _x_² + 1
* 24
- 12 :: Don’t forget the inner gear, 2_x_.
- 6
= 3 · (1 + 1)² · 2 · 1 = 24. Outer slope at the inner value, times inner slope.
? _x_ sin(1/_x_), with 0 at 0. Does it have a slope at 0?
fig: plot on -.4 .4 ; y -.4 .4 ; f x*sin(1/x) ; dot 0 0
* No
- Yes, 0
= The slope from 0 to _t_ is sin(1/_t_), and that never settles. The road is continuous there, but it has no slope.

### Proof 5.5: The slope of _g_(_f_(_x_)) is _g_′(_f_(_x_)) · _f_′(_x_)
ask: Two bent hills behind each other. Prove that the slopes multiply.
1. _f_(_t_) − _f_(_x_) = (_t_ − _x_)(_f_′(_x_) + _u_), where _u_ → 0 as _t_ → _x_. :: That’s the definition of the slope, written without a fraction.
2. In the same way: _g_(_s_) − _g_(_y_) = (_s_ − _y_)(_g_′(_y_) + _v_), where _v_ → 0 as _s_ → _y_. :: The same for the second hill.
3. Put in _s_ = _f_(_t_): _h_(_t_) − _h_(_x_) = (_f_(_t_) − _f_(_x_))(_g_′(_y_) + _v_). :: The second hill starts where the first one ends.
x Divide both sides by _f_(_t_) − _f_(_x_). :: That may be 0, even close to _x_. That’s why we got rid of the fractions.
end: No fraction anywhere until the very end. You learned that from me, I suppose.

### Keep
- Behind each other means times: _h_′(_x_) = _g_′(_f_(_x_)) · _f_′(_x_).
- A derivative can exist everywhere and still not be continuous.
show: (_x_² + 1)³ → 3(_x_² + 1)² · 2_x_
book: 5.5 and 5.6. The line without the fraction is the one that survives in Chapter 9, when there are many directions.
```

This is `chain` from Chapter 5, a little shortened. The full one has four questions and six stones.

## The scene line

`## id | numbers | name | tool | friend place ground | items | after`

- **id**: short, small letters, unique. It’s also the address: `#chain`. Never change an id that has been released, because saved stars and the notebook use it.
- **numbers**: what stands at the top right, as in the book.
- **name**: what the player sees. A picture or a question, not the maths word. At most 30 letters.
- **tool**: the maths word. It’s the title of the keep card.
- **friend place ground**: one of each list below. The ground is the scene’s accent colour: it lies behind the friend on the keep card. The board itself is always off-white.
- **items**: the numbers of the book that this scene plays, `7.1-7.6` or `2.31, 2.41`. They become the player’s cards. Every number of the book needs a scene; `npm test` checks it.
- **after** (optional): sort this scene behind that number. For scenes without items.

| Lists | |
|---|---|
| friends | `emu any parcel orange crab snail beet jar postbox cloud domino slab camera worm fork kite rope mote` (`camera` is called Flash, `worm` is called Inch) |
| moods | `ok talk happy sad wow smug wink` |
| places | `home grove beach miles garden stall street rain row gate pit works sky cliff open quarry night harbour country lake dunes fire lamps` |
| grounds (accents) | `violet blue pink orange orchid teal sky gold grey` |

## Text marks

| You write | You get |
|---|---|
| `_x_` | an italic letter in the maths font. Every variable needs it |
| `**bold**` | bold. Rare |
| `_s_~n~` | a lowered n. Single letters inside lean by themselves |
| `_x_^2^` or `_x_²` | a raised 2. Use ² ³ ⁿ when they exist |
| `_x_~n{1}~` | an index with its own index |
| `ε δ √ ≤ ≥ ≠ ∞ → · − × ÷ ∈ ⊂ ∪ ∩ ∀ ∃ ℝ ℚ Σ ∫ ∂ ∇ ∧ ′ ″` | the signs themselves. Use the real minus `−`, never a hyphen |
| `"like this"`, `it's` | become curly by themselves |

A formula never breaks around `= < > + − ·`, because the app glues those with fixed spaces.

## Steps

Write them in the order in which they’re played. A normal scene is Story → Quiz → (Duel) → (Proof) → Keep. Put the duel before the quiz when the player should find something out by hand first.

### Story

- `cast: emu, parcel` puts one to three people on stage. A second `cast:` line starts a new picture. `cast: emu .3, any .8` sets the places by hand (0 is left, 1 is right).
- `who mood: text` is one line of speech. The speaker must be on stage. `n: text` is the narrator.
- `crab happy +.9: text` lets somebody walk in at .9 and speak.
- `any smug @letter: text` shows the letter; the bubble then says “The letter says”.
- At most 45 words per line, better 20. Three to six lines per scene. A gate may have more.
- The last line before the game is Any’s: it names the challenge.

### Quiz

- At least 4 questions. The player needs 3 right ones, drawn at random, so write 5 or 6.
- `? question`, one `* right`, one to three `- wrong`, `= reason` (required), `~ hint` (optional). `:: why` after a wrong answer says what’s wrong with it. It’s shown before the reason.
- `# 5 [0..12]` instead of answers asks for a number and gives the range of the stepper.
- `fig: …` draws a figure (see `docs/07-boards.md`). `show: line | line` puts formulas on Any’s sheet. Without either, Any and Emu stand on the scene’s place.
- `### Quiz Inspection 2` gives the bar another name.

### Duel

`### Duel band`, then `key: value` lines and rules. All kinds and keys are in `docs/07-boards.md`. `* right rule | formula`, `- wrong rule | formula | why it breaks`, `why:` is the proof in two to four sentences.

### Proof

- `### Proof 7.12: what is to be shown`. 3 to 8 stones: `1. the line :: the reason`. `x a wrong stone :: why it doesn’t hold`, one or two of them. `~ hint` belongs to the stone above it.
- A stone is one step that somebody could doubt. The reason is why Any has to accept it.
- The player always sees three stones: the right one, and two that come later or are wrong. So a stone must not fit at two places.
- Follow Rudin’s own proof. If you shorten it, the keep card says what was left out.

### Keep

One to four `- lines` in our words, `show:` one formula or picture in words, `sym:` how the book writes it, `book:` where it stands and what comes next. This is what the player rereads a month later, so it has to be right word by word.

### Gates

A gate has a story, `### Big` (nothing below it: the tool collects the questions of the whole chapter, first to five), a second story with the cliffhanger, and a keep card.

## Cards

At the end of each file, `## cards` and `### Cards`: one line per number, `7.12 the statement :: why it’s true`. All 414 are written. The statement needs all its conditions.

## The voice

Read `docs/06-design-system.md`, part “Words”, and any two scenes before you write. In short:

- **Two languages.** Tasks, explanations, questions, answers, hints, verdicts, proofs and keep cards are in Simplified Technical English. Only the `### Story` parts have the friends' own voices, with contractions and pictures.
- Simplified Technical English means: at most 20 words in an instruction and 25 in an explanation. One word for one thing. The exact maths word (sequence, converges, open cover), never the picture (walk, settles, umbrellas). No contractions, no figures of speech. The condition comes first: “If …, then …”.
- A task says what is given, what to do, and what makes the answer right: “*ε* = 0.1. Find an *N*. From *N* on, the distance to 0 must be less than *ε*.”
- `ask:` of a proof says exactly what to prove. A wrong rule gets the number that breaks it: “This is wrong if *ε* is less than 1.”
- Show an operation on a practice page before a question uses it. The snail and the crab scene do it.
- No maths word before the player has met it. `content/notation.md` lists which words are taken, and by which number of the book.
- Every answer gets a reason with a number or a picture in it.
- Any is polite, curious and a bit mean, never cruel. Friends are proud of the one thing they can do.
- No praise words, no exclamation mark in a verdict, no long dash, no emoji.
- “Tested” is not “proved”.

## Before you say it’s done

1. Read the page in `reference/book/parts`. The text files next to it come from a scan and have errors in formulas.
2. Compare with the Lean statement: `content/book/meta.json` names the file and the line.
3. `npm run content`, then `node tests/play.mjs <id> right 700 900 pics` and `node tests/play.mjs <id> wrong 390 750 pics`. The pictures are in `tests/shots/`. Look at every one.
4. `npm run test:fast`.
