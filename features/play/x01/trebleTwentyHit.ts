// Did the dart just thrown land in treble 20? A scoring player is aiming
// there all leg, so each one gets a lighter, spark-free version of the
// emerald impact a checkout dart gets.

import { isSameDart, TREBLE_TWENTY } from "@/domain/core/dart";
import type { X01Game } from "@/domain/x01/x01Game";
import { dartJustThrown } from "./latestDart";

/** The thrower's index if the latest dart was a T20 that didn't bust, otherwise null. */
export function latestTrebleTwentyHit(game: X01Game): number | null {
  const thrown = dartJustThrown(game);
  return thrown && isSameDart(thrown.dart, TREBLE_TWENTY) ? thrown.playerIndex : null;
}
