import { dartsThrown } from "@/domain/game/gameMode";
import type { X01Game } from "@/domain/x01/x01Game";
import {
  checkoutHitStrength,
  IMPACT_DURATION_MS,
  WIN_IMPACT,
  type ImpactCue,
} from "@/features/play/effects/impactAnimation";
import { useFreshMoment } from "@/features/play/effects/useFreshMoment";
import { latestCheckoutHit } from "./checkoutHit";

/**
 * Each dart that hits the suggested checkout lands an emerald impact on the
 * thrower's card, building up towards the finish: the setup darts hit
 * lighter and without sparks, the finishing dart in full.
 */
export function useCheckoutHitImpact(game: X01Game): ImpactCue | null {
  const dartCount = dartsThrown(game);
  const hit = useFreshMoment(dartCount, latestCheckoutHit(game), IMPACT_DURATION_MS);
  return hit === null
    ? null
    : {
        playerIndex: hit.playerIndex,
        palette: WIN_IMPACT,
        strength: checkoutHitStrength(hit.dartsToFinish),
        id: `checkout-${dartCount}`,
      };
}
