// Shared helpers for the unit tests (not a test file itself).

import type { GameIdentity } from "@/domain/core/gameIdentity";
import { legacyPlayerId, type PlayerRef } from "@/domain/core/players";

export const TEST_GAME_IDENTITY: GameIdentity = {
  id: "test-game",
  startedAt: "2026-12-19T18:00:00.000Z",
};

export const namedPlayers = (names: string[]): PlayerRef[] =>
  names.map((name) => ({ id: legacyPlayerId(name), name }));

/** Park–Miller "minimal standard" generator constants. */
const LCG_MULTIPLIER = 16807;
const LCG_MODULUS = 2147483647;

/** A stand-in for `Math.random`: the same sequence every run, spread across [0, 1). */
export function seededRandom(seed = 1): () => number {
  let state = seed;
  return () => {
    state = (state * LCG_MULTIPLIER) % LCG_MODULUS;
    return (state - 1) / (LCG_MODULUS - 1);
  };
}
