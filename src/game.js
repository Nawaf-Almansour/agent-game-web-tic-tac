/**
 * Pure tic-tac-toe game logic. No DOM, no side effects.
 * Board is a flat array of 9 cells: 'X' | 'O' | null.
 * Index layout:  0 1 2
 *                3 4 5
 *                6 7 8
 */

export const BOARD_SIZE = 3;
export const CELL_COUNT = BOARD_SIZE * BOARD_SIZE;
export const PLAYERS = ['X', 'O'];

export const WINNING_LINES = [
  [0, 1, 2], // top row
  [3, 4, 5], // middle row
  [6, 7, 8], // bottom row
  [0, 3, 6], // left column
  [1, 4, 7], // middle column
  [2, 5, 8], // right column
  [0, 4, 8], // main diagonal
  [2, 4, 6], // anti diagonal
];

/** Create a fresh, empty 3x3 board. */
export function createBoard() {
  return Array(CELL_COUNT).fill(null);
}

/** Player who moves after the given player. */
export function nextPlayer(player) {
  return player === 'X' ? 'O' : 'X';
}

/** True when every cell is filled. */
export function isBoardFull(board) {
  return board.every((cell) => cell !== null);
}

/**
 * Returns { winner: 'X'|'O', line: number[] } for the first completed
 * winning line, or null if nobody has won yet.
 */
export function getWinningLine(board) {
  for (const line of WINNING_LINES) {
    const [a, b, c] = line;
    if (board[a] !== null && board[a] === board[b] && board[a] === board[c]) {
      return { winner: board[a], line };
    }
  }
  return null;
}

/** 'X' or 'O' if that player has won, otherwise null. */
export function getWinner(board) {
  const result = getWinningLine(board);
  return result ? result.winner : null;
}

/** True when the board is full and nobody won. */
export function isDraw(board) {
  return getWinner(board) === null && isBoardFull(board);
}

/** True when the game is finished (win or draw). */
export function isGameOver(board) {
  return getWinner(board) !== null || isDraw(board);
}

/** Indices of all empty cells. */
export function getAvailableMoves(board) {
  const moves = [];
  for (let i = 0; i < board.length; i += 1) {
    if (board[i] === null) moves.push(i);
  }
  return moves;
}

/**
 * Immutably place `player` at `index`.
 * Returns a new board, or null when the move is not legal.
 */
export function applyMove(board, index, player) {
  if (!Number.isInteger(index) || index < 0 || index >= board.length) return null;
  if (board[index] !== null) return null;
  if (!PLAYERS.includes(player)) return null;
  const next = board.slice();
  next[index] = player;
  return next;
}

/** Human-readable cell position, e.g. "row 2, column 3". */
export function cellName(index) {
  const row = Math.floor(index / BOARD_SIZE) + 1;
  const column = (index % BOARD_SIZE) + 1;
  return `row ${row}, column ${column}`;
}
