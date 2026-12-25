# Any and Some

A playable companion to Baby Rudin. You are Emu, a bird that can’t fly. Any, the inspector, tests every step of the road.

## Look at it first

1. Unzip the folder. Put it where your projects live.
2. Double click `app/index.html`. That’s the app. Play the first two scenes.
3. Double click `design/ui-kit.html`. That’s the design system: the rules, the colours, 18 friends, 23 islands, and every part of the interface in every state.

Both run without installing anything.

## Build it with Claude Code

You need [Node.js](https://nodejs.org) 20 or newer, and [Claude Code](https://code.claude.com/docs/en/overview).

1. Open a terminal in this folder and start `claude --permission-mode auto`. In the desktop app, open this folder instead.
2. Say yes when it asks whether you trust the folder.
3. Copy the big prompt from `PROMPT.md` and send it.

Claude Code then works through `docs/10-build-plan.md`: it checks the kit, builds the five signature boards, brings the Lean statements onto the cards, compares every card with the printed page and measures the speed. It stops where it needs you. `PROMPT.md` also has a smaller prompt for each step, if you’d rather go one at a time.

## What’s in the folder

| | |
|---|---|
| `CLAUDE.md` | What Claude Code reads at every start |
| `PROMPT.md` | The prompts |
| `docs/` | Twelve documents, one question each: product, story, writing scenes, gameplay, architecture, design system, boards, maths, testing, build plan, engagement, decisions |
| `app/` | The running app: 134 scenes, 64 duels, 102 proofs, 414 cards |
| `content/` | All texts: scenes, cards, exercises, letters, the index of the book, the words we use |
| `design/` | Tokens, the component page, 381 SVGs, 44 pictures, your reference pictures |
| `reference/` | Your PDF, the same in parts of ten pages, its text, and the Lean project |
| `tools/`, `tests/` | Small scripts that make files and check everything |
| `.claude/` | Settings, four skills and three helpers for Claude Code |

## By hand

```
npm install                       once, for the tests
npx playwright install chromium   once, the browser for the tests
npm run dev                       the app on http://localhost:4173/app/
npm test                          checks everything, 10 to 15 minutes
npm run lean                      “Show it in Lean” on the cards, from your copy of the Lean project
npm run release                   makes dist/, ready for a web host
```

## Good to know

- Your progress stays in the browser. Settings, “Save to a file” takes it to another device.
- `reference/` holds the book and somebody else’s Lean project. They’re for you alone: `.gitignore` keeps them out of the repository, and `npm run release` never copies them.
- The fonts are open: Archivo, STIX Two and a few signs from Noto Sans Math, all under the SIL Open Font License (`app/fonts/`).
- The drawings are made by the app’s own code. Only the arithmetic that turns three directions into a flat picture comes from Anatomy’s iso-kit (MIT, licence in `app/js/LICENSE-iso-kit.txt`).
