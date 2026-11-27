# Tic-Tac-Toe

A 3x3 tic-tac-toe web game built with Vite + vanilla JavaScript.

## Features

- **3x3 board** rendered with CSS Grid, fully responsive (mobile-first, scales from ~320px up).
- **Two modes**:
  - **2 Players** — X and O share one device; X starts each round.
  - **vs AI** — you are X; the computer (O) plays a perfect game.
- **Unbeatable AI** using the minimax algorithm with alpha-beta pruning (see `src/ai.js`). The AI never loses — the best you can achieve is a draw.
- **Win / draw detection** with a highlighted winning line, live scoreboard, and new-round / reset-all controls.
- **Accessibility**: semantic buttons (`role="grid"`/`gridcell`), `aria-live` status region, keyboard arrow-key navigation across the board, visible `:focus-visible` rings, and `prefers-reduced-motion` support.

## Run it

Requires Node.js 18+.

```bash
npm install
npm run dev      # then open the printed http://localhost:5173 URL
```

Other scripts:

```bash
npm run build    # production build into dist/
npm run preview  # serve the production build locally
npm test         # unit tests (node:test, no extra deps)
```

> **Note:** if your environment sets `npm`'s `omit=dev` config (or `NODE_ENV=production`),
> dev dependencies like Vite are skipped — install with
> `npm install --include=dev` to get the dev server.

## Architecture

| Module | Responsibility |
|---|---|
| `src/game.js` | Pure game logic: board creation, move application, win/draw detection. No DOM. |
| `src/ai.js` | Minimax + alpha-beta pruning; picks the optimal move (center > corners > edges among ties). |
| `src/ui.js` | All DOM rendering and event wiring. Re-renders from a single state object. |
| `src/app.js` | State machine connecting logic + AI + UI; owns scores and AI turn scheduling. |
| `src/main.js` | Entry point — mounts the app into `#app`. |
| `test/game.test.js` | 13 tests: rules, all 8 winning lines, AI tactics, and an exhaustive unbeatability walk. |

## Tests

`npm test` runs the `node:test` suite. The final test exhaustively walks every
game position reachable when the AI plays best moves and asserts it **never
loses** (0 losses across 500+ verified positions).
