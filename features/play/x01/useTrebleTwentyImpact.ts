import { dartsThrown } from "@/domain/game/gameMode";
import type { X01Game } from "@/domain/x01/x01Game";
import {
  IMPACT_DURATION_MS,
  TREBLE_TWENTY_STRENGTH,
  WIN_IMPACT,
  type ImpactCue,
} from "@/features/play/effects/impactAnimation";
import { useFreshMoment } from "@/features/play/effects/useFreshMoment";
import { latestTrebleTwentyHit } from "./trebleTwentyHit";

/** Each T20 lands an emerald flash, ripple and jolt on the thrower's card — no sparks. */
export function useTrebleTwentyImpact(game: X01Game): ImpactCue | null {
  const dartCount = dartsThrown(game);
  const throwerIndex = useFreshMoment(dartCount, latestTrebleTwentyHit(game), IMPACT_DURATION_MS);
  return throwerIndex === null
    ? null
    : {
        playerIndex: throwerIndex,
        palette: WIN_IMPACT,
        strength: TREBLE_TWENTY_STRENGTH,
        id: `treble-twenty-${dartCount}`,
      };
}
