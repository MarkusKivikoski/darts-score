// Shared helpers for the unit tests (not a test file itself).

import { legacyPlayerId, type PlayerRef } from "@/lib/players";
import type { GameIdentity } from "@/lib/dartsGame";

export const TEST_GAME_IDENTITY: GameIdentity = {
  id: "test-game",
  startedAt: "2026-12-19T18:00:00.000Z",
};

export const namedPlayers = (names: string[]): PlayerRef[] =>
  names.map((name) => ({ id: legacyPlayerId(name), name }));
