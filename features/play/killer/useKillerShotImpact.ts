import { dartsThrown } from "@/domain/game/gameMode";
import type { KillerGame } from "@/domain/killer/killerGame";
import {
  IMPACT_DURATION_MS,
  SHOT_IMPACT,
  SHOT_STRENGTH,
  type ImpactCue,
} from "@/features/play/effects/impactAnimation";
import { useFreshMoment } from "@/features/play/effects/useFreshMoment";
import { shotTarget } from "./killerShots";

/** A muzzle-flash impact on the card of whoever a killer just hit. */
export function useKillerShotImpact(game: KillerGame): ImpactCue | null {
  const dartCount = dartsThrown(game);
  const targetIndex = useFreshMoment(dartCount, shotTarget(game.lastEvent), IMPACT_DURATION_MS);
  return targetIndex === null
    ? null
    : { playerIndex: targetIndex, palette: SHOT_IMPACT, strength: SHOT_STRENGTH, id: `shot-${dartCount}` };
}
