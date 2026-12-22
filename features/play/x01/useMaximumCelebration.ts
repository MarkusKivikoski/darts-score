import { dartsThrown } from "@/domain/game/gameMode";
import { latestMaximum, reopenLastTurn, type X01Game } from "@/domain/x01/x01Game";
import {
  FULL_IMPACT,
  GOLD_IMPACT,
  IMPACT_DURATION_MS,
  type ImpactCue,
} from "@/features/play/effects/impactAnimation";
import { useFreshMoment } from "@/features/play/effects/useFreshMoment";

/**
 * A 180 thrown just now gets its moment: `impactCue` plays the gold impact
 * around the thrower's card, and while it plays `displayGame` keeps that card
 * up with all three darts in — the turn only visibly passes once it's over.
 * The real game has already moved on (so undo works as usual).
 */
export function useMaximumCelebration(game: X01Game): {
  displayGame: X01Game;
  impactCue: ImpactCue | null;
  isHoldingTurn: boolean;
} {
  const dartCount = dartsThrown(game);
  const celebration = useFreshMoment(dartCount, latestMaximum(game), IMPACT_DURATION_MS);
  const displayGame = celebration ? reopenLastTurn(game) : game;

  return {
    displayGame,
    impactCue: celebration && {
      playerIndex: celebration.playerIndex,
      palette: GOLD_IMPACT,
      strength: FULL_IMPACT,
      id: `maximum-${dartCount}`,
    },
    isHoldingTurn: displayGame !== game,
  };
}
