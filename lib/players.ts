// Player identity. A player is an ID plus a display name; the ID is what ties
// one person together across the roster, games in progress and saved history.

import { asRecord, asString } from "@/lib/utils";

export type PlayerRef = { id: string; name: string };

const LEGACY_PLAYER_ID_PREFIX = "name:";

/**
 * The ID for a player saved before players had IDs. Derived from the name so
 * the roster, an old game in progress and its history entry all agree.
 */
export const legacyPlayerId = (name: string): string =>
  `${LEGACY_PLAYER_ID_PREFIX}${name.trim().toLowerCase()}`;

/** A stored player: the old bare-name shape or `{ id, name }`. */
export function normalizePlayerRef(stored: unknown): PlayerRef | null {
  if (typeof stored === "string") {
    const name = stored.trim();
    return name ? { id: legacyPlayerId(name), name } : null;
  }
  const record = asRecord(stored);
  const name = asString(record?.name, "").trim();
  if (!name) return null;
  return { id: asString(record?.id, "") || legacyPlayerId(name), name };
}

/** A saved roster (old `string[]` or new `PlayerRef[]`), without duplicates. */
export function normalizeRoster(stored: unknown): PlayerRef[] {
  if (!Array.isArray(stored)) return [];
  const roster: PlayerRef[] = [];
  for (const entry of stored) {
    const player = normalizePlayerRef(entry);
    if (player && !roster.some((existing) => existing.id === player.id)) roster.push(player);
  }
  return roster;
}

export const hasPlayerNamed = (roster: PlayerRef[], name: string): boolean =>
  roster.some((player) => player.name.toLowerCase() === name.trim().toLowerCase());
