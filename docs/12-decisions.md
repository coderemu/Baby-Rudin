# Decisions

What was decided, why, and what was turned down. When you decide something that somebody could ask about later, add a line at the end.

| Decision | Why | Turned down |
|---|---|---|
| A theorem is a game with two players | “For any” and “there is some” are moves, and their order is the whole difficulty of analysis | Lessons with a text and a quiz, like the older Lang app |
| The opponent is a character, not a person | One player only. An inspector who picks the worst case is what “for any” means | Playing against friends, a ranking |
| Any’s eyes are triangles | Your wish. It makes Any the only one with edges | Round eyes like everybody else |
| Chapter 0 before Chapter 1 | Seven years without maths. It brings back nine things as nine friends | A test at the start, a list of videos |
| One story for all chapters | So that every chapter begins with a reason. The plot of a scene is the plot of its theorem | A new frame for each chapter |
| Off-white everywhere, coloured things | Your wish. Every colour you see belongs to something, so it means something | Muted colours behind the boards (the first version), bright boards |
| Everything isometric, characters too | Your wish. Islands, friends, stars and the name are built from the same six solids, so they look like one toy box | Flat drawings with patterns and grain (the first version) |
| Boards stay flat where you measure | On a slanted graph nobody can read whether 0.31 lies under 0.3 | A 3D graph for its looks |
| No outlines, no black | Your wish. Three tones of one colour make the form. The darkest colour is an indigo, so nothing looks stamped on | Black contours and black shoes |
| The colours are made from three numbers each | Lightness, strength, hue (OKLCH). Six tones come from one line, so a new colour fits at once | A hand-picked list of hex values |
| Green and red only in the verdict | A red board looked like a mistake before anybody had made one | Coloured curves for “inside” and “outside”. What gets away turns to ink now |
| “Any wins” as a third verdict | Some rounds can’t be won, and seeing that is the lesson. It must not feel like failing | Calling it “Wrong” |
| Tested isn’t proved | A thousand good tries prove nothing. The app must not teach the opposite | “Correct!” after a rule survived |
| Proofs as stones over a gap | You see what’s missing, and the order of the steps counts | Filling words into gaps |
| Nothing is locked | Everybody gets stuck somewhere else. A lock would end the road there | Levels that open one after the other |
| No clock, no lives, no coins | Thinking takes time. Pressure works against it | Energy, timers, a shop |
| A row of days that forgives | One missed day in seven doesn’t count, days away come back as double points | A streak that breaks |
| Plain scripts, no framework | Opens by double click, still runs in ten years, and any tool can read it | React, a bundler, TypeScript |
| Scenes as text files | You can read, check and change them without knowing the code | Scenes in code, a database |
| Figures as one line of text | 200 figures would be 200 pieces of code otherwise | Images, a drawing library |
| Two typefaces | The book needs its own voice. STIX Two was made for mathematics | One family for everything |
| Drawings made by code | They share the colours of the buttons, weigh little and stay sharp. Both directions and seven moods come from one description | Image files, 3D models |
| Letters in drawings are outlines | A picture on a canvas or in Figma knows no fonts | Text elements that jump to another font |
| Questions keep their place in the list | Adding a step to a scene must not throw away what the notebook knows | Ids with the number of the step |
| The app says everything in its own words | Rudin’s text belongs to its publisher. And our own words are the point | Quotes from the book |
| Exercises are ticked by you | An app that claims to check proofs would be wrong too often | Multiple choice for exercises |
| Tests run side by side | `npm test` took eleven minutes, most of it waiting for one browser. Three at a time do the same checks sooner. `JOBS=1 npm test` is the old way | Fewer scenes or sizes |
| `.gitignore` says `/reference/` | Without the slash it also hid `design/reference/README.md`, which other documents point to. The book and the Lean project stay out as before | |
| The boards for a finger live in `duels2.js` and `boards2.js` | The plan said `duels.js`. That file has ten kinds already, and these five share a way of working (drag, watch, set) that the others don’t have | One long file |
| At the fire the walk has 400 steps, on a stretched road | After 40 steps nobody can tell 0.95 from 1.05. The road shows the first steps wide and the last ones close together | Forty steps |
| On the edge you look for the cold spot yourself | The plan put Crab at 1 and at −1 without you. Now you take Crab once round the line, and then both walks are shown | Only watching |
| In the dust you may go on after five turns, and Any also names 7/31 | With the plan’s five numbers every one that got past the first cut stayed, so “it stays” was always right. 7/31 lies close to 1/4 and falls at cut 7. You know that a number stays when it’s back at a place where it has been | Five turns, then one question |
| The sum of the lamps is a yellow line on off-white | One document said yellow, the plan said white. A white line can’t be seen on our paper, and yellow is what’s yours. Any’s dashed 1 is ink | A night board |
| The statements in Lean aren’t in the repository | The Lean project has no licence. `npm run lean` makes the file from your own copy in two seconds, and without it the card says so | Committing somebody else’s text |
| A definition in Lean is shown whole, a theorem without its proof | For a theorem the statement ends at `:=`. For a definition the part after `:=` is the statement | Cutting everything at `:=`, which leaves “def pma6_1_contract : Prop” |

## The five signature boards

They were left for the build because each needs a new kind of control. They’re in now: `spot`, `fire`, `dust`, `pin` and `lamps`. Each one is checked twice, by the board and by a second calculation in `tests/maths.mjs`.

## What the reference pictures decided

`design/reference/README.md` says for each of your pictures what the app takes from it and what it leaves out.
