/**
 * Unbeatable AI via the minimax algorithm with alpha-beta pruning.
 * The AI never loses: it wins when possible, blocks when it must,
 * and forces a draw otherwise.
 */
import {
  getWinner,
  isBoardFull,
  getAvailableMoves,
  nextPlayer,
} from './game.js';

/**
 * Score a finished game from `aiPlayer`'s perspective.
 * Faster wins (and slower losses) score better so the AI prefers
 * to win quickly and lose as slowly as possible.
 */
function scoreOutcome(winner, aiPlayer, depth) {
  if (winner === null) return 0; // draw
  if (winner === aiPlayer) return 10 - depth; // prefer quick wins
  return depth - 10; // delay unavoidable losses
}

/**
 * Minimax with alpha-beta pruning.
 * Returns the best score achievable from this board for `aiPlayer`.
 */
function minimax(board, current, aiPlayer, depth, alpha, beta) {
  const winner = getWinner(board);
  if (winner !== null || isBoardFull(board)) {
    return scoreOutcome(winner, aiPlayer, depth);
  }

  const moves = getAvailableMoves(board);
  const maximizing = current === aiPlayer;

  let best = maximizing ? -Infinity : Infinity;
  for (const move of moves) {
    board[move] = current; // mutate; caller owns the board copy
    const score = minimax(board, nextPlayer(current), aiPlayer, depth + 1, alpha, beta);
    board[move] = null;

    if (maximizing) {
      if (score > best) best = score;
      if (best > alpha) alpha = best;
    } else {
      if (score < best) best = score;
      if (best < beta) beta = best;
    }
    if (beta <= alpha) break; // prune
  }
  return best;
}

/**
 * Pick the AI's best move for `aiPlayer`.
 * Returns the chosen cell index, or null when the board is full/finished.
 */
export function getBestMove(board, aiPlayer) {
  if (getWinner(board) !== null || isBoardFull(board)) return null;

  let bestScore = -Infinity;
  let bestMoves = [];
  for (const move of getAvailableMoves(board)) {
    const trial = board.slice();
    trial[move] = aiPlayer;
    const score = minimax(trial, nextPlayer(aiPlayer), aiPlayer, 1, -Infinity, Infinity);
    if (score > bestScore) {
      bestScore = score;
      bestMoves = [move];
    } else if (score === bestScore) {
      bestMoves.push(move); // collect equally optimal moves
    }
  }

  // Among equally optimal moves, prefer center, then corners, then edges.
  const preference = [4, 0, 2, 6, 8, 1, 3, 5, 7];
  const ordered = bestMoves.slice().sort((a, b) => preference.indexOf(a) - preference.indexOf(b));
  return ordered[0];
}

/**
 * Convenience wrapper: minimax result for analysis/tests.
 */
export function evaluateBoard(board, aiPlayer) {
  return minimax(board.slice(), aiPlayer, aiPlayer, 0, -Infinity, Infinity);
}
