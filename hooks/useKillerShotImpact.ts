import { IMPACT_DURATION_MS, SHOT_IMPACT, SHOT_STRENGTH, type ImpactCue } from "@/lib/cardImpact";
import { dartsThrown } from "@/lib/gameMode";
import type { KillerGame } from "@/lib/killerGame";
import { shotTarget } from "@/lib/killerShots";
import { useFreshMoment } from "@/hooks/useFreshMoment";

/** A muzzle-flash impact on the card of whoever a killer just hit. */
export function useKillerShotImpact(game: KillerGame): ImpactCue | null {
  const dartCount = dartsThrown(game);
  const targetIndex = useFreshMoment(dartCount, shotTarget(game.lastEvent), IMPACT_DURATION_MS);
  return targetIndex === null
    ? null
    : { playerIndex: targetIndex, palette: SHOT_IMPACT, strength: SHOT_STRENGTH, id: `shot-${dartCount}` };
}
