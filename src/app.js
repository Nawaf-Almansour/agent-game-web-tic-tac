/**
 * App state machine: owns game state, wires pure logic + AI + UI together.
 */
import {
  createBoard,
  applyMove,
  getWinningLine,
  isBoardFull,
  nextPlayer,
} from './game.js';
import { getBestMove } from './ai.js';
import { createUI } from './ui.js';

const AI_PLAYER = 'O';
const HUMAN_PLAYER = 'X';
const AI_THINKING_MS = 420; // small delay so the AI move feels deliberate

function createInitialState() {
  return {
    board: createBoard(),
    currentPlayer: 'X',
    mode: 'human',
    result: null, // { type: 'win', winner, line } | { type: 'draw' } | null
    scores: { X: 0, O: 0, draw: 0 },
    waitingForAI: false,
    locked: false,
  };
}

export function createApp(root) {
  let state = createInitialState();
  const ui = createUI(root, {
    onCellClick: handleCellClick,
    onModeChange: handleModeChange,
    onRestart: handleRestart,
    onNewRound: handleNewRound,
  });

  function setState(patch) {
    state = { ...state, ...patch };
    ui.render(state);
  }

  function handleCellClick(index) {
    if (state.result || state.waitingForAI || state.locked) return;
    if (state.mode === 'ai' && state.currentPlayer === AI_PLAYER) return;

    const board = applyMove(state.board, index, state.currentPlayer);
    if (!board) return; // illegal move

    advance(board);
  }

  function advance(board) {
    const win = getWinningLine(board);
    const result = win
      ? { type: 'win', winner: win.winner, line: win.line }
      : (isBoardFull(board) ? { type: 'draw' } : null);

    if (result) {
      const scores = { ...state.scores };
      if (result.type === 'win') scores[result.winner] += 1;
      else scores.draw += 1;
      setState({ board, result, scores, waitingForAI: false, locked: false });
      return;
    }

    const currentPlayer = nextPlayer(state.currentPlayer);
    setState({ board, currentPlayer, waitingForAI: false });

    if (state.mode === 'ai' && currentPlayer === AI_PLAYER) {
      scheduleAIMove();
    }
  }

  function scheduleAIMove() {
    setState({ waitingForAI: true });
    window.setTimeout(() => {
      // Re-check state: the player may have reset while the timer was pending.
      if (state.result || !state.waitingForAI || state.currentPlayer !== AI_PLAYER) return;
      const move = getBestMove(state.board, AI_PLAYER);
      if (move === null) {
        setState({ waitingForAI: false });
        return;
      }
      const board = applyMove(state.board, move, AI_PLAYER);
      advance(board);
    }, AI_THINKING_MS);
  }

  function handleModeChange(mode) {
    if (mode === state.mode) return;
    const fresh = createInitialState();
    setState({ ...fresh, mode }); // switching modes resets the round + scores
  }

  function handleNewRound() {
    const fresh = createInitialState();
    setState({ ...fresh, mode: state.mode, scores: state.scores });
  }

  function handleRestart() {
    const fresh = createInitialState();
    setState({ ...fresh, mode: state.mode });
  }

  ui.render(state);
  return {
    get state() {
      return state;
    },
    // Test hooks (not used by the UI):
    click: handleCellClick,
    setMode: handleModeChange,
    newRound: handleNewRound,
    restart: handleRestart,
  };
}
