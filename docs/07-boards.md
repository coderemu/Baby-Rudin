# Boards

A board is what the canvas shows. There are three sorts:

1. **Figures** (`app/js/figs.js`): one line of text draws them. For questions, proofs, and as the base of most duels.
2. **Duels** (`app/js/duels.js`, `duels2.js`): fifteen kinds of game that a script fills with numbers and rules.
3. **Hand-made boards** (`app/js/boards.js`, `boards0.js`, `boards1.js`): one scene each.

All of them are drawn with the same few helpers from `boards.js`: `box` (a slab with a lip), `block` (a box seen from the corner, for towers), `line` (heavy widths are made thinner there), `dot` (a marble, or an open ring), `T` (text with maths marks and a label behind it), `axis`, `road` (the Line, seen from the front), `hills` (the off-white ground with its faint isometric paper), `guy` (a friend). `TONE` holds the tones of all solids, `MEAN` the colours that mean something. `design/ui-kit.html`, part “Boards”, shows every figure.

A board on which you read a value is drawn straight from the front. Everything else stands in isometric view: towers, bricks, the row of dominoes, a day with rain or sun. `block` has the same angle and the same light as `iso.js`, and `B.fall` in `boards0.js` shows how to turn points of the road into points of the canvas (`at`). Drawings of `iso.js` come onto a board with `Art.put(c, key, box, () => svg, x, y, k)`. They are painted once per size and then only copied, so the board stays quick.

## Marks mean the same everywhere

| Mark | Meaning |
|---|---|
| Yellow marble | What the question is about, or what you moved |
| Ink marble | Any’s, or a point that got away |
| Open ring | The point is missing there |
| Blue line | The curve. A second one is coral, a third one teal |
| Ink on the same line | The part that leaves the band |
| Grey band with ink edges | The room that _ε_ leaves you. Any made it |
| Yellow window | Your _δ_, on the ground and up through the picture |
| Yellow slabs | Your slabs: the paving that fits. The ink caps on top are the gap that Any still sees |
| Dashed line | Only helps you see |
| Ink label, white label | Any said it; a name or a value |
| Sand with ticks | The Line. You can walk on it |

Green and red never appear on a board. They belong to the verdict.

## Labels look for room

A name must never lie on a curve, a marble, a friend or another name. So a figure doesn’t write its names itself. It makes `const L = labels(c, W, H)`, tells it what is there (`L.spot`, `L.path`, `L.curve`, `L.rect`), and then hands over each name with a list of good places: `L.put('_ε_ = 0.5', [[x, y, 'right'], …], { size: 15, bg: INK })`. The first free place wins, and if none is free, the one that covers least. With `free: 1` a name stays away when there’s no room, which is right for the numbers on the axes. So the same figure works on a small phone and on a laptop.

In a label single letters are maths and stand in italics by themselves: `arrow 0,0 4,1 z`, `h 4 a = 4`. As soon as there is a whole word in it, you say which letters are maths: `_n_ above 5`. `~n~` and `^n^` make small letters below and above the line.

## Figures

`kind first-part ; part ; part`. Numbers may be formulas (`pi/2`, `1/3`). Formulas know `+ - * / ^`, comparisons, `pi`, `e_`, `sin cos tan atan exp ln sqrt abs floor ceil round sign min max mod fact step`, `if(test,a,b)` and `sum(k,from,to,term)`. Write them without spaces. Colours: `yellow pink sky orange lilac cream green coral blue white ink tan purple`. As an area a colour is pale, as a line it’s strong, so the same word works for both. `ink` is Any’s, `yellow` is yours.

| Kind | Parts |
|---|---|
| **plot** `on a b` | `y low high` · `f formula [colour] [label]` · `fam formula(n,x) 1,2,5` a family · `hill f` shaded ground · `fill f a b [colour] [label]` area · `slabs f a b n lower/upper/both` · `band middle radius [label]` · `win middle radius [label]` · `tube f radius` · `chord f a b` · `tan f a slope` · `dot x y` · `ring x y` open dot · `v x [label]`, `h y [label]` dashed lines · `x value [label]` tick · `at x y label` · `nox` no road below |
| **seq** `s formula(n) [name]` | `n how-many` · `y low high` · `band middle radius [label]` · `from N` · `t formula` a second walk · `h y [label]` |
| **line** `view a b` | `iv [0,1) [colour] [label]` (`-inf`, `inf` allowed) · `pts formula(n) count [label]` · `mark x [label]` · `pt x [label]` · `ptup` labels above · `ball x r [label]` · `inf` the two signposts |
| **plane** `view x0 x1 y0 y1` | `disc x,y r` · `ell x,y rx,ry` · `box x0,y0 x1,y1` · `poly x,y x,y … [turn/back]` · `curve x(t) y(t) from to [colour] [plain]` · `seg a,b c,d [dash]` · `arrow a,b c,d [colour] [label]` · `field f(x,y) g(x,y) [step]` · `pt x,y [out] [label]` · `txt x,y words` · `grid a b c d` the bent grid of a map · `noaxes`, `bare`. Shapes take `open`, a colour, `cut` (a hole) and a label |
| **map** `A a b c` | `B 1 2 3` · `to a>1 b>2` · `la words`, `lb words` names of the two sets |
| **table** `row 1/1 1/2` | more `row`s, `.` leaves a cell empty · `hi 1,1 2,2` · `hirow 2` · `diag` · `path` the slanted walk |
| **tiles** | `row n`, `ring n` or `twist n` |
| **cantor** `n 4` | `pt .25 1/4` |
| **bars** `f formula(n)` | `n count` · `sum` stack them · `h y [label]` · `lab words` |
| **cover** | only in the duel of the same name |
| **ask** | the default: Any’s sheet with the `show:` lines |

The parts are checked twice: `FIG` in `tools/build-content.mjs` and `B.fig.KINDS` in `figs.js` must be the same, and `npm test` compares them.

## Duels

Every duel has two parts: a few **rounds** with numbers, then **the rule**. The player picks one of three rules, and Any attacks it with up to 1,000 moves, simple numbers first. A wrong rule breaks at a real example, which the board shows. A right rule is only “tested”; the `why:` is the proof.

Common keys: `lead:` what Any says first. With more than 60 letters it gets a bubble of its own before the first round · `goal:` the last tile · `hint:` · `why:` · `askrule:` Any’s question before the rules · `chip:` name of the bar.

| Kind | The game | Keys | A rule is a formula in |
|---|---|---|---|
| **band** | Any names _ε_, you name _N_. Every later step has to stay inside. | `seq` (n), `name`, `to`, `toname` (how to write it: _π_), `eps: 1/2 1/10`, `cap`, `mode: cauchy` (any two of them) or `mode: up` (above every _y_) | `e`; `>1/e` means “first whole number above” |
| **win** | Any names a point and _ε_, you name _δ_. | `f` (x), `at: 1 3`, `on: 0 4`, `eps`, `to` (a limit; the point itself doesn’t count), `more` (figure parts), `letter`, `value`, `pts: a b` where Any may stand, `least` | `e`, `x` |
| **unif** | First Any’s _x_, then your _n_; then the other way round. | `fn` (n, x), `f` (x), `on`, `y`, `round: x=1/2 e=1/10` and `round: e=1/10`, `cap`, `watch` (extra spots), `never`, `sayx`, `sayn`, `unit: plain` | `e` |
| **cuts** | Lay slabs until the gap is under _ε_. | `f`, `on`, `y`, `eps`, `max` | `e` |
| **nb** | How much room has a point of this set? | `set: (0,1)`, `at`, `setname`, `never` | `x` |
| **lin** | Four numbers that bend the grid. The first and third say where the step across lands, the second and fourth where the step up lands. | `want: 1 1 0 1 \| text` Any’s tile · `want: det 6 \| text` any tile of that area · `back: 2 1 1 1 \| text` the country is bent, bring it back (with area 0: “Any wins”) · `view`, `either: yes` | no rules |
| **diag** | Write a row that isn’t on the list. | `n`, `rounds` | words only |
| **mix** | Find the volumes of the notes. | `want: 2 0 -1 \| text`, `notes` | words only |
| **turn** | Turn tiles so that every inner edge cancels. | `lay: row 4 \| text`, `ring`, `twist` | words only |
| **cover** | Endlessly many pieces, at most _ε_ together. | `eps` | `e`, `n` |
| **spot** | Any puts up two cameras, you slide a marble until your slope is the average slope. | `f`, `on`, `round: a=0 b=2`, and with `f=abs(x)` another hill for one round · `never` | `a`, `b` (a rule without a formula is the one with the tilted picture) |
| **fire** | A power series is a campfire. Drag Crab about, see where the walk of its sums settles, and draw the circle. | `round: c=1/2^n R=2 \| text` (`R=0`, `R=inf`), `edge=1`: find the one cold spot on the line; the walk at −1 is shown beside it | words; after the bar `root`, `first` or `ten` says what Any computes |
| **dust** | Middle thirds are cut out for ever. Follow one number: left third, right third, or the gap. When it comes back to a place where it has been, it stays. | `at: 1/4 7/9` as fractions | words; after the bar `digits`, `end` or `power` |
| **pin** | A map lies on its country. Ask where your pin lies on the map, and it jumps there. Find the place that stays. | `map: .45 30 -.35 .12`: how big, turned by how many degrees, moved to the right and up (the country is 2 wide). With size 1: “Any wins” | `c`, `n` |
| **lamps** | Umbrellas over the road from 1 to 9, a lamp under each. First you turn one lamp by hand, then each lamp takes all it wants or its part of what’s left. The sum has to be 1 everywhere. | `round: hand=3,4,5,6,7 dim=1,.9,.6,.2,0`: five spots, and how bright Any’s lamp is there · `round: lamps=.3:1:3.2:4.4,…`: dark up to, full from, full to, dark from. With a hole between two umbrellas: “Any wins” | `p` what the lamp wants, `r` what’s left, `n` how many lamps |

A rule is `* right rule | formula` or `- wrong rule | formula | why it breaks`. The engine checks the formula itself. If it disagrees with the script, the console warns and the tests fail.

When no move can win a round (an _x_ after your _n_, a twisted ring), the verdict says “Any wins”, costs no star, and gives the reason.

### Adding a kind of duel

1. A function in `duels.js` (or `duels2.js`, for boards you play with a finger) that returns `make(spec, { fig, rounds, deal, ctl, say, hint, cards, verdict, test, … })`. Copy `nb`, the shortest one. `verdict(S)` returns `[won, reason]` or `[false, reason, 'Any wins']`. `test(rule)` returns `null` or `{ at, why, show(S) }`.
2. Add it to `KIND`, and to `ruleFn` if its rules are formulas.
3. Keys that hold lists go into the build tool (`['eps', 'on', …]`).
4. Teach `tests/play.mjs` one right and one wrong move (function `DUEL`), and `tests/maths.mjs` a second, independent check of its rules (object `CHECK`).
5. Put it into a scene, play it at 390 × 750 and at 1280 × 760, and look at the pictures.
6. One line in the table above, one example in `design/ui-kit.js`.

## Five boards for a finger

These are the first five steps of `docs/10-build-plan.md`, built in `duels2.js` and drawn in `boards2.js`. Each one turns a sentence of the book into something you do with a finger. This is the thinking behind them. The keys are in the table above, and where the build went another way than this plan, `docs/12-decisions.md` says why.

### `spot`: the speed camera (5.10, scene `flash`)

- **You see** a hill between two points, the chord between them in ink, and your own tangent in coral on a yellow marble.
- **You do**: slide the point until your tangent lies as steep as the chord. A small gauge under the board shows both slopes.
- **Script**: `### Duel spot`, `f: x^3-3*x`, `on: -2.2 2.2`, then one line per round with the two ends: `round: a=0 b=2` (chord 1, one spot at 1.155), `round: a=-2 b=2` (chord 1, two spots at ±1.155), `round: a=-2 b=1` (chord 0, one spot at −1; the other flat spot is the end itself and doesn’t count). Last a round that can’t be won: `round: a=-1 b=2 f=abs(x)`.
- **A round is won** when |_f_′(_x_) − chord| is under 5 % of the largest slope between _a_ and _b_, and _x_ lies strictly between them. Then the point slides to the exact spot. Compute _f_′ from the formula by a symmetric difference with _h_ = 1e-5.
- **More than one spot** may work. The verdict says how many there are and shows them all.
- **The round that can’t be won** is |_x_|: it has a corner, no tangent there, and no spot with the slope of the chord. “Any wins. One corner is enough.”
- **The rule** (words only): right: “Tilt the picture until the chord is flat, and take the highest or lowest point”. Wrong: “Take the middle of the stretch”, “Take the steepest spot”.
- **why**: _h_(_t_) = _f_(_t_) minus the chord is equal at both ends, so it has a highest or lowest point inside, and there the slope is 0 (5.8).

### `fire`: how close to the fire? (3.38 to 3.40, scene `campfire`)

- **You see** the plane with a campfire at 0, a warm circle whose edge you can’t see yet, Crab where your finger is, and at the side the walk of partial sums at that point, drawn as a small `seq`.
- **You do**: move Crab, watch whether its walk huddles or runs off, and set the size of the circle with a slider. Then “Light the fire”.
- **Script**: `### Duel fire`, `round: 1 | 1 + _z_ + _z_² + …`, `round: 1/n^2`, `round: 1/fact(n)` (warm everywhere: the slider has a last stop “everywhere”), `round: n^n` (only 0: the first stop “only the fire itself”), `round: 1/2^n`.
- **A round is won** when your radius is within 4 % of the true one. The true one is a key of the round, `R=1`, and the maths test compares it with the root test at coefficient 400. Work with logarithms there, or _n_^n^ and _n_! overflow.
- **On the edge** nothing is promised. After round 1 Crab stands on the edge at 1 and at −1, and the board shows two different fates for Σ_z_^n^/_n_.
- **The rule** as formulas is not possible, so words: right: “1 divided by the upper limit of the _n_-th roots of |_c_~n~|”. Wrong: “1 divided by the first coefficient”, “As far as the first ten terms get smaller”.

### `dust`: closer and closer (2.44, scene `dust`)

- **You see** the line [0, 1] with the middle thirds taken out, six rounds deep, and a magnifying glass.
- **You do**: Any names a number (1/4, 7/9, 1/2, 3/10, 1), and you steer: “left third”, “right third”, or “it falls into a gap”. Each right turn zooms in by three, with the same picture again. After five turns you say whether the number survives.
- **What it shows**: numbers survive when they can be written in base 3 with only 0 and 2. The turns write that number at the top: 1/4 = 0.0202…₃.
- **Zoom**: `V.a`, `V.b` (left and right end of the view) move with `g.to(…, 700)`. With “Hold still” the new view is simply there.
- **Careful with ends**: 1/3 = 0.1₃ = 0.0222…₃ survives, because ends stay in. The verdict for 1/3 says that.
- **The rule** (words): right: “It can be written in base 3 without a 1”. Wrong: “It’s the end of some piece” (1/4 isn’t), “It’s a fraction with a power of 3 at the bottom”.

### `pin`: the map on the ground (9.22 to 9.23, scene `xmarks`)

- **You see** a country from above with a few landmarks, and a smaller, turned copy of it lying on it. Your pin is yellow.
- **You do**: press “Where does this spot lie on the map?”, and the pin jumps from _x_ to _φ_(_x_). Again and again. Then you place the pin where it won’t move.
- **Script**: `### Duel pin`, `map: scale turn dx dy` for three maps, the last one with `scale: 1` turned by 0 and moved a little: nothing stays in place. “Any wins. It has to get smaller.”
- **A round is won** when the pin is closer to the fixed point than 1.5 % of the country’s width. The fixed point is solved exactly from the 2 × 2 system, in the board and again in the test.
- **The rule**: how far are you still off after _n_ jumps? `* At most cⁿ/(1 − c) times the first jump | c^n/(1-c)`, `- At most cⁿ times the first jump | c^n`, `- One n-th of the first jump | 1/n`. Any tries 1,000 maps with _c_ from 0.1 to 0.95 and _n_ from 1 to 40. A map that only shrinks towards one point reaches the first bound exactly, so compare with a tolerance of 1e-9.

### `lamps`: exactly 1 everywhere (10.8, scene `tent`)

- **You see** a road at night with four lamps and their umbrellas (open intervals that overlap), and above the road the sum of all lights as one yellow line. Any wants it at exactly 1.
- **You do**: each lamp has a brightness function that is 0 outside its umbrella. You choose the order in which they take their share: “lamp 1 takes what it wants, lamp 2 takes its part of what is left, …”. The board builds _ψ_~1~ = _φ_~1~, _ψ_~2~ = (1 − _φ_~1~)_φ_~2~, and so on, as in the book.
- **Rounds**: first two lamps where you turn the second one by hand (a slider for its height at five spots), then four lamps with the recipe, then a stretch with a hole between two umbrellas. “Any wins. Where nobody shines, nobody can share.”
- **A round is won** when the sum is within 0.02 of 1 on the whole stretch _K_.
- **The rule** (words): right: “Everybody takes a share of what the ones before left over”. Wrong: “Everybody shines with 1 divided by the number of lamps” (then it’s darker at the ends), “Turn all of them up until it’s bright enough”.
- **why**: 1 minus the sum is the product (1 − _φ_~1~)(1 − _φ_~2~)…, and at every spot of _K_ one of these factors is 0.
