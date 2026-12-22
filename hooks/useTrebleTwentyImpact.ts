import {
  IMPACT_DURATION_MS,
  TREBLE_TWENTY_STRENGTH,
  WIN_IMPACT,
  type ImpactCue,
} from "@/lib/cardImpact";
import type { X01Game } from "@/lib/dartsGame";
import { dartsThrown } from "@/lib/gameMode";
import { latestTrebleTwentyHit } from "@/lib/trebleTwentyHit";
import { useFreshMoment } from "@/hooks/useFreshMoment";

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
