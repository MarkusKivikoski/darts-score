// Killer "shots": darts a killer lands on another player. No React. The game
// keeps no per-dart record of who was hit, so it's worked out by replaying
// the dart log — that way undo and reload need nothing extra.

import { randomFromSeed } from "@/lib/utils";
import {
  createKillerGame,
  throwKillerDart,
  type KillerEvent,
  type KillerGame,
} from "@/lib/killerGame";

/** A bullet hole on the hit player's card, placed in % of the card's box. */
export type BulletHole = { id: string; leftPercent: number; topPercent: number };

export type Shot = { targetIndex: number; hole: BulletHole };

/** Holes keep clear of the card's very edges, so none hangs off a corner. */
const HOLE_MIN_LEFT_PERCENT = 8;
const HOLE_MAX_LEFT_PERCENT = 92;
const HOLE_MIN_TOP_PERCENT = 20;
const HOLE_MAX_TOP_PERCENT = 80;

const PERCENT_DIGITS = 1;

/** Who a dart shot, if it was a killer hitting someone else (a knock-out counts). */
export function shotTarget(event: KillerEvent | null): number | null {
  if (event?.kind !== "hit" && event?.kind !== "knockedOut") return null;
  return event.throwerIndex === event.targetIndex ? null : event.targetIndex;
}

/** Where a hole goes: scattered, but the same spot every time for the same dart. */
function bulletHole(gameId: string, dartNumber: number): BulletHole {
  const random = randomFromSeed(`${gameId}/${dartNumber}`);
  const spread = (low: number, high: number) =>
    Number((low + random() * (high - low)).toFixed(PERCENT_DIGITS));
  return {
    id: `${gameId}/${dartNumber}`,
    leftPercent: spread(HOLE_MIN_LEFT_PERCENT, HOLE_MAX_LEFT_PERCENT),
    topPercent: spread(HOLE_MIN_TOP_PERCENT, HOLE_MAX_TOP_PERCENT),
  };
}

/** The game as it was dealt: same players, numbers and rules, no darts thrown. */
const freshCopy = (game: KillerGame): KillerGame =>
  createKillerGame(
    { rules: game.rules, players: game.players.map(({ id, name }) => ({ id, name })) },
    { id: game.id, startedAt: game.startedAt },
    game.players.map((player) => player.sector),
  );

/**
 * Every shot of the turn in progress, in throwing order. Empty once the turn
 * has passed — the holes go with it.
 */
export function currentTurnShots(game: KillerGame): Shot[] {
  if (game.currentDarts.length === 0) return [];
  const earlierDarts = game.turns.flatMap((turn) => turn.darts);
  const turnStart = earlierDarts.reduce(throwKillerDart, freshCopy(game));
  // A log that doesn't replay to this turn (a damaged save) gets no holes.
  if (turnStart.currentPlayer !== game.currentPlayer || turnStart.currentDarts.length > 0) {
    return [];
  }

  const shots: Shot[] = [];
  game.currentDarts.reduce((state, dart, dartIndex) => {
    const next = throwKillerDart(state, dart);
    const targetIndex = shotTarget(next.lastEvent);
    if (targetIndex !== null) {
      shots.push({ targetIndex, hole: bulletHole(game.id, earlierDarts.length + dartIndex) });
    }
    return next;
  }, turnStart);
  return shots;
}

/** The holes on one player's card. */
export const holesOn = (shots: Shot[], playerIndex: number): BulletHole[] =>
  shots.flatMap((shot) => (shot.targetIndex === playerIndex ? [shot.hole] : []));
