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
| The speed test also counts the painting | On a computer without a graphics chip the browser puts the painting off, so a board looked fast in the numbers and slow on the screen. The test reads one pixel back, which makes it paint at once | Measuring only our own code |
| A picture that keeps its size is kept as an exact copy on whole pixels | Scaling big pictures anew in every frame took up to 65 ms. Now the slowest board takes about 14.5. A friend who breathes has one copy for each of the few sizes, and the country behind the pin, a tower of bricks and a shadow are one picture each | Smaller pictures, which would be blurred |
| The speed test spreads its frames over five rounds | In one go a hiccup of the computer hit all frames of one board: the same picture took 3 ms or 20, and each run blamed another one. The limit and the middle value are the same as before | A higher limit |
| The speed test draws the figure of every question | The app picks a question at random, so the slowest figure of all, the road with nothing but corners, was only met now and then. Its sum is now worked out once and remembered | Hoping to meet it |
| The app is hosted on Vercel | Netlify’s free plan puts a badge over the yellow button while you’re online. Vercel doesn’t, and it takes new versions from `main` by itself | Netlify |
| In “How far?” you walk with Snail before you build a stretch | The first real player didn’t understand the scene. The bars were explained only after a task was solved, the plus never, and a solved task could come back as if it were open. Now the formula stands there from the start and changes with every step. Any’s line about the cage had to go, because the notebook knows a question by its step | A longer explanation |
| Every task and every explanation is in Simplified Technical English (ASD-STE100) | The player found the language vague. One word for one thing, short sentences, no figures of speech, no contractions. The rules of the style are kept, but nobody checked the words against its official dictionary. It began as a trial in “How far?” | Friends who talk around the maths |
| The friends keep their voices in the stories and in Any’s letters | The style is for instructions. A story in it would read like a manual, and the pictures help to remember | One language everywhere |
| Crab shows all four operations before Any asks about them | The questions used 1/*x* and −2*x*, and the practice page only showed × −1. Any’s line about pointing had to go, because the notebook knows a question by its step | A longer hint |
| Short brackets don’t break across two lines | “[B, / C]” and “(t − / α)²” are hard to read on a phone. Up to 14 signs stay together, longer ones may break | No rule, or wider cards |

## The five signature boards

They were left for the build because each needs a new kind of control. They’re in now: `spot`, `fire`, `dust`, `pin` and `lamps`. Each one is checked twice, by the board and by a second calculation in `tests/maths.mjs`.

## What the reference pictures decided

`design/reference/README.md` says for each of your pictures what the app takes from it and what it leaves out.
