// The dart thrown most recently in an X01 game, with the score and darts its
// thrower had just before it — what the on-throw effects (checkout hits, T20
// hits) look at to decide whether that dart deserves a moment.

import { dartScore, DARTS_PER_TURN, type Dart } from "@/domain/core/dart";
import type { X01Game } from "@/domain/x01/x01Game";

/** The latest dart, who threw it, and the score and darts they had just before. */
export type DartJustThrown = {
  dart: Dart;
  playerIndex: number;
  remainingBefore: number;
  dartsLeftBefore: number;
};

/** Null before anything is thrown, and for a dart that bust (a bust earns no moment). */
export function dartJustThrown(game: X01Game): DartJustThrown | null {
  const midTurnDart = game.currentDarts.at(-1);
  if (midTurnDart) {
    return {
      dart: midTurnDart,
      playerIndex: game.currentPlayer,
      remainingBefore: game.players[game.currentPlayer].remaining + dartScore(midTurnDart),
      dartsLeftBefore: DARTS_PER_TURN - game.currentDarts.length + 1,
    };
  }
  // Otherwise the latest dart ended a turn — unless nothing has been thrown yet.
  const lastTurn = game.turns.at(-1);
  const turnEndingDart = lastTurn?.darts.at(-1);
  if (!lastTurn || !turnEndingDart || lastTurn.isBust) return null;
  const thrower = game.players[lastTurn.playerIndex];
  // A checkout leaves the thrower on 0 — or, once the leg is over, already reset for the next.
  const hasCheckedOut = thrower.remaining === 0 || lastTurn.legNumber !== game.legNumber;
  return {
    dart: turnEndingDart,
    playerIndex: lastTurn.playerIndex,
    remainingBefore: hasCheckedOut
      ? dartScore(turnEndingDart)
      : thrower.remaining + dartScore(turnEndingDart),
    dartsLeftBefore: DARTS_PER_TURN - lastTurn.darts.length + 1,
  };
}
