// What identifies one game, whatever its mode.

/** Minted by the caller (randomness and clocks stay out of this module). */
export type GameIdentity = { id: string; startedAt: string };

/** The ID given to a game saved before games had IDs — there can only be one such game. */
export const LEGACY_GAME_ID = "legacy-game";
