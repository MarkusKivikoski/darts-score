// Replays a game's logged turns to recover what the log doesn't store
// directly: the score each player had left before every dart, who threw first
// in each leg, and which turn won it. Every statistic is built on this.

import { dartScore, type Dart } from "@/domain/core/dart";
import type { X01Game } from "./x01Game";
import { legStarterIndex } from "./x01Rules";

export type ReplayedDart = { dart: Dart; remainingBefore: number };

export type ReplayedTurn = {
  playerIndex: number;
  legNumber: number;
  /** The player's own turn count within the leg, from 0 (so 0–2 are the first nine darts). */
  turnInLeg: number;
  startRemaining: number;
  darts: ReplayedDart[];
  scored: number;
  isBust: boolean;
  /** The turn ended on exactly zero — a leg win or, when playing on, a place. */
  isCheckout: boolean;
  /** The first checkout of its leg, i.e. the turn that won the leg. */
  isLegWin: boolean;
};

export type CompletedLeg = { legNumber: number; starterIndex: number; winnerIndex: number };

const legPlayerKey = (legNumber: number, playerIndex: number) => `${legNumber}:${playerIndex}`;

/** Every completed turn, oldest first, with the scores left before each dart. */
export function replayTurns(game: X01Game): ReplayedTurn[] {
  const remainingByLegPlayer = new Map<string, number>();
  const turnCountByLegPlayer = new Map<string, number>();
  const decidedLegs = new Set<number>();

  return game.turns.map((turn) => {
    const key = legPlayerKey(turn.legNumber, turn.playerIndex);
    const startRemaining = remainingByLegPlayer.get(key) ?? game.startScore;
    const turnInLeg = turnCountByLegPlayer.get(key) ?? 0;

    let runningRemaining = startRemaining;
    const darts = turn.darts.map((dart) => {
      const replayed = { dart, remainingBefore: runningRemaining };
      runningRemaining -= dartScore(dart);
      return replayed;
    });

    const endRemaining = startRemaining - turn.scored;
    const isCheckout = !turn.isBust && endRemaining === 0;
    const isLegWin = isCheckout && !decidedLegs.has(turn.legNumber);
    if (isLegWin) decidedLegs.add(turn.legNumber);
    remainingByLegPlayer.set(key, endRemaining);
    turnCountByLegPlayer.set(key, turnInLeg + 1);

    return {
      playerIndex: turn.playerIndex,
      legNumber: turn.legNumber,
      turnInLeg,
      startRemaining,
      darts,
      scored: turn.scored,
      isBust: turn.isBust,
      isCheckout,
      isLegWin,
    };
  });
}

/** Legs that have a winner, with who threw first in each. */
export function completedLegs(game: X01Game, turns: ReplayedTurn[]): CompletedLeg[] {
  return turns
    .filter((turn) => turn.isLegWin)
    .map((turn) => ({
      legNumber: turn.legNumber,
      starterIndex: legStarterIndex(game.initialStarter, turn.legNumber, game.players.length),
      winnerIndex: turn.playerIndex,
    }));
}
