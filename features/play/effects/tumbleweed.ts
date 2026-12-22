// A turn where every dart came to nothing gets a tumbleweed rolling past —
// the cue for an awkward silence. What "nothing" means depends on the mode:
// in X01 every dart missed the board; in Killer every dart was wasted (see
// `isWastedDart`): a killer hit no one's number, a non-killer never found
// their own.

import { DARTS_PER_TURN, MISS_VALUE, type Dart } from "@/domain/core/dart";
import { isGameAcceptingDarts, type Game } from "@/domain/game/gameMode";
import { dealtCopy, throwKillerDart, type KillerGame } from "@/domain/killer/killerGame";
import { isWastedDart } from "@/domain/killer/killerRules";

/** How long the tumbleweed takes to roll across after a turn of three misses. */
export const TUMBLEWEED_DURATION_MS = 2600;

const isMiss = (dart: Dart): boolean => dart.value === MISS_VALUE;

/**
 * Whether every dart of the game's last turn was wasted, judged on the board
 * as it stood when the turn began. That holds for the whole turn: a wasted
 * dart changes no one's health or killer status, so until the first dart
 * that isn't wasted, nothing has moved — and that one settles it anyway.
 */
function isLastKillerTurnWasted(game: KillerGame): boolean {
  const turn = game.turns.at(-1);
  if (!turn) return false;
  const earlierDarts = game.turns.slice(0, -1).flatMap((earlierTurn) => earlierTurn.darts);
  const turnStart = earlierDarts.reduce(throwKillerDart, dealtCopy(game));
  // A log that doesn't replay to this turn (a damaged save) gets no tumbleweed.
  if (turnStart.currentPlayer !== turn.playerIndex || turnStart.currentDarts.length > 0) {
    return false;
  }
  return turn.darts.every((dart) => isWastedDart(turnStart.players, turn.playerIndex, dart));
}

/**
 * The number of the turn that just ended with all its darts coming to
 * nothing, or null. Only right after it ends — once the next dart is in, the
 * moment has passed — and never when that turn also ended the game (the
 * result gets the stage).
 */
export function latestMissedTurn(game: Game): number | null {
  if (game.currentDarts.length > 0 || !isGameAcceptingDarts(game)) return null;
  const lastTurn = game.turns.at(-1);
  if (!lastTurn || lastTurn.darts.length < DARTS_PER_TURN) return null;
  const isWholeTurnWasted =
    game.mode === "killer" ? isLastKillerTurnWasted(game) : lastTurn.darts.every(isMiss);
  return isWholeTurnWasted ? game.turns.length : null;
}
