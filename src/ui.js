/**
 * DOM rendering + user interaction for tic-tac-toe.
 * Keeps all DOM access in one module so game logic stays pure.
 */
import { cellName } from './game.js';

/**
 * Build the UI once and return handles for updating it.
 * @param {HTMLElement} root  container element (#app)
 * @param {object} handlers  { onCellClick, onModeChange, onRestart, onNewRound }
 */
export function createUI(root, { onCellClick, onModeChange, onRestart, onNewRound }) {
  root.innerHTML = `
    <main class="app" aria-labelledby="game-title">
      <h1 id="game-title" class="game-title">Tic-Tac-Toe</h1>

      <div class="mode-switch" role="group" aria-label="Game mode">
        <button type="button" class="mode-btn" data-mode="human" aria-pressed="true">2 Players</button>
        <button type="button" class="mode-btn" data-mode="ai" aria-pressed="false">vs AI</button>
      </div>

      <p class="status" id="status" role="status" aria-live="polite">Player X's turn</p>

      <div class="board" id="board" role="grid" aria-label="Tic-tac-toe board">
        ${Array.from({ length: 9 }, (_, i) => cellButton(i)).join('')}
      </div>

      <div class="scoreboard" id="scoreboard" aria-label="Score">
        <div class="score score-x"><span class="score-label">X</span><span class="score-value" id="score-x">0</span></div>
        <div class="score score-draw"><span class="score-label">Draws</span><span class="score-value" id="score-draw">0</span></div>
        <div class="score score-o"><span class="score-label">O</span><span class="score-value" id="score-o">0</span></div>
      </div>

      <div class="actions">
        <button type="button" class="btn btn-secondary" id="new-round">New round</button>
        <button type="button" class="btn btn-primary" id="restart">Reset all</button>
      </div>

      <p class="hint" id="hint">Tip: in vs-AI mode the computer never loses — a draw is a good result.</p>
    </main>
  `;

  const boardEl = root.querySelector('#board');
  const statusEl = root.querySelector('#status');
  const hintEl = root.querySelector('#hint');
  const modeButtons = Array.from(root.querySelectorAll('.mode-btn'));
  const cellButtons = Array.from(boardEl.querySelectorAll('.cell'));

  // --- events ---
  boardEl.addEventListener('click', (event) => {
    const cell = event.target.closest('.cell');
    if (!cell) return;
    onCellClick(Number(cell.dataset.index));
  });

  modeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      onModeChange(btn.dataset.mode);
    });
  });

  root.querySelector('#new-round').addEventListener('click', onNewRound);
  root.querySelector('#restart').addEventListener('click', onRestart);

  // --- progressive enhancement for keyboard users ---
  boardEl.addEventListener('keydown', (event) => {
    const cell = event.target.closest('.cell');
    if (!cell) return;
    const deltas = {
      ArrowUp: -3,
      ArrowDown: 3,
      ArrowLeft: -1,
      ArrowRight: 1,
    };
    if (event.key in deltas) {
      event.preventDefault();
      const current = Number(cell.dataset.index);
      const next = current + deltas[event.key];
      const wrapsRow = Math.abs(deltas[event.key]) === 1
        && Math.floor(next / 3) !== Math.floor(current / 3);
      if (next >= 0 && next < 9 && !wrapsRow) cellButtons[next].focus();
    }
  });

  // --- render helpers ---

  /** Render the full state: board, status, scores, mode. */
  function render(state) {
    renderBoard(state);
    renderStatus(state);
    renderScores(state);
    renderMode(state);
  }

  function renderBoard(state) {
    cellButtons.forEach((btn, i) => {
      const value = state.board[i];
      const winningCell = state.result?.type === 'win' && state.result.line.includes(i);
      btn.textContent = value ?? '';
      btn.dataset.mark = value ?? '';
      btn.disabled = state.locked || value !== null;
      btn.classList.toggle('cell--win', winningCell);
      btn.setAttribute('aria-label', value ? `${value} at ${cellName(i)}` : `empty, ${cellName(i)}`);
    });
  }

  function renderStatus(state) {
    if (state.result?.type === 'win') {
      statusEl.textContent = `Player ${state.result.winner} wins! 🎉`;
      statusEl.dataset.state = 'win';
    } else if (state.result?.type === 'draw') {
      statusEl.textContent = "It's a draw!";
      statusEl.dataset.state = 'draw';
    } else if (state.waitingForAI) {
      statusEl.textContent = 'AI is thinking…';
      statusEl.dataset.state = 'waiting';
    } else {
      statusEl.textContent = `Player ${state.currentPlayer}'s turn`;
      statusEl.dataset.state = 'playing';
    }
  }

  function renderScores(state) {
    root.querySelector('#score-x').textContent = state.scores.X;
    root.querySelector('#score-o').textContent = state.scores.O;
    root.querySelector('#score-draw').textContent = state.scores.draw;
  }

  function renderMode(state) {
    modeButtons.forEach((btn) => {
      const active = btn.dataset.mode === state.mode;
      btn.setAttribute('aria-pressed', String(active));
      btn.classList.toggle('mode-btn--active', active);
    });
    hintEl.textContent = state.mode === 'ai'
      ? 'You are X. The AI (O) never loses — a draw is a good result.'
      : 'Two players share this device: X starts each round.';
  }

  return { render, boardEl };
}

/** A single button cell (buttons are keyboard-focusable by default). */
function cellButton(index) {
  return `<button type="button" class="cell" data-index="${index}" role="gridcell" aria-label="empty, ${cellName(index)}"></button>`;
}
