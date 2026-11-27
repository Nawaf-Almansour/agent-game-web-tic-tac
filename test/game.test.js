/**
 * Unit tests for pure game logic + AI, run with: npm test
 * Uses node:test — no extra dependencies required.
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  createBoard,
  applyMove,
  getWinner,
  getWinningLine,
  isDraw,
  isGameOver,
  getAvailableMoves,
  nextPlayer,
} from '../src/game.js';
import { getBestMove, evaluateBoard } from '../src/ai.js';

const lines = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

// ---------- game.js ----------

test('createBoard returns 9 empty cells', () => {
  const board = createBoard();
  assert.equal(board.length, 9);
  assert.ok(board.every((c) => c === null));
});

test('applyMove is immutable and validates input', () => {
  const board = createBoard();
  const next = applyMove(board, 0, 'X');
  assert.deepEqual(board, createBoard(), 'original board unchanged');
  assert.equal(next[0], 'X');
  assert.equal(applyMove(next, 0, 'O'), null, 'occupied cell rejected');
  assert.equal(applyMove(board, 9, 'X'), null, 'out-of-range rejected');
  assert.equal(applyMove(board, 0, 'Z'), null, 'unknown player rejected');
});

test('every winning line is detected', () => {
  for (const player of ['X', 'O']) {
    for (const line of lines) {
      let board = createBoard();
      for (const cell of line) board = applyMove(board, cell, player);
      assert.equal(getWinner(board), player, `line ${line} for ${player}`);
      assert.deepEqual(getWinningLine(board).line, line);
    }
  }
});

test('no false positives on mixed boards', () => {
  assert.equal(getWinner(['X', 'O', 'X', 'O', 'X', 'O', 'O', 'X', 'O']), null);
  assert.equal(getWinner(createBoard()), null);
});

test('draw detection', () => {
  const full = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
  assert.ok(isDraw(full));
  assert.ok(isGameOver(full));
  assert.equal(getWinner(full), null);
  assert.equal(isDraw(createBoard()), false, 'empty board is not a draw');
});

test('nextPlayer alternates', () => {
  assert.equal(nextPlayer('X'), 'O');
  assert.equal(nextPlayer('O'), 'X');
});

test('getAvailableMoves lists empty cells only', () => {
  const board = ['X', null, 'O', null, null, null, null, null, null];
  assert.deepEqual(getAvailableMoves(board), [1, 3, 4, 5, 6, 7, 8]);
});

// ---------- ai.js ----------

test('AI takes an immediate winning move', () => {
  // O has 0 and 1; winning move is 2.
  const board = ['O', 'O', null, 'X', 'X', null, null, null, null];
  assert.equal(getBestMove(board, 'O'), 2);
});

test('AI blocks an immediate threat', () => {
  // X has 0 and 1; AI (O) must block at 2.
  const board = ['X', 'X', null, 'O', null, null, null, null, null];
  assert.equal(getBestMove(board, 'O'), 2);
});

test('AI prefers the center on an empty board', () => {
  assert.equal(getBestMove(createBoard(), 'O'), 4);
});

test('AI returns null on a finished board', () => {
  const full = ['X', 'O', 'X', 'X', 'O', 'O', 'O', 'X', 'X'];
  assert.equal(getBestMove(full, 'O'), null);
});

/**
 * Exhaustive unbeatability check: the AI (O) plays every possible position
 * reachable in real games; the human (X) tries every legal counter-move.
 * Outcome: O never loses from any reachable position.
 */
test('AI is unbeatable from every reachable position', () => {
  let positions = 0;
  let aiLosses = 0;

  /** Returns true when X (the human) can force a win against best O. */
  function humanCanWin(board) {
    if (getWinner(board) === 'X') return true;
    if (getWinner(board) === 'O' || isGameOver(board)) return false;

    if (getWinner(board) === null) {
      for (const move of getAvailableMoves(board)) {
        const afterHuman = applyMove(board, move, 'X');
        if (getWinner(afterHuman) === 'X') return true;

        // AI replies with its best move
        const aiMove = getBestMove(afterHuman, 'O');
        if (aiMove === null) continue; // draw
        const afterAI = applyMove(afterHuman, aiMove, 'O');
        if (humanCanWin(afterAI)) return true;
      }
    }
    return false;
  }

  function walk(board) {
    if (getWinner(board) !== null || isGameOver(board)) return;
    positions += 1;

    const humanMoves = getAvailableMoves(board);
    for (const move of humanMoves) {
      const afterHuman = applyMove(board, move, 'X');
      if (getWinner(afterHuman) !== null) {
        if (getWinner(afterHuman) === 'X') aiLosses += 1;
        continue;
      }
      const aiMove = getBestMove(afterHuman, 'O');
      if (aiMove === null) continue;
      const afterAI = applyMove(afterHuman, aiMove, 'O');
      if (getWinner(afterAI) === 'X') aiLosses += 1;
      else walk(afterAI);
    }
  }

  walk(createBoard());
  assert.equal(aiLosses, 0, `AI lost in ${aiLosses} of ${positions} positions`);
  assert.ok(positions >= 300, `explored a meaningful number of positions (${positions})`);
});

test('evaluateBoard values a winning position at the maximum score', () => {
  // O to move, can win immediately at 2.
  const board = ['O', 'O', null, 'X', 'X', null, null, null, null];
  assert.equal(evaluateBoard(board, 'O'), 9); // 10 - depth(1)
});
