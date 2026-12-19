import {
  checkoutHitStrength,
  IMPACT_DURATION_MS,
  WIN_IMPACT,
  type ImpactCue,
} from "@/lib/cardImpact";
import { latestCheckoutHit } from "@/lib/checkoutHit";
import type { X01Game } from "@/lib/dartsGame";
import { dartsThrown } from "@/lib/gameMode";
import { useFreshMoment } from "@/hooks/useFreshMoment";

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
