// Every localStorage key, named `darts-score.<purpose>.v<n>`.

import { LANGUAGE_STORAGE_KEY } from "@/shared/i18n/language";
import { THEME_STORAGE_KEY } from "@/shared/lib/theme";

/** v2 stores `{ id, name }` players; v1 stored bare names. */
export const ROSTER_STORAGE_KEY = "darts-score.roster.v2";
export const LEGACY_ROSTER_STORAGE_KEY = "darts-score.roster.v1";
export const SETTINGS_STORAGE_KEY = "darts-score.config.v1";
export const GAME_STORAGE_KEY = "darts-score.game.v1";
export const HISTORY_STORAGE_KEY = "darts-score.history.v1";

/** Everything the app saves on the device — what "Clear all data" deletes. */
export const CLEARABLE_STORAGE_KEYS = [
  ROSTER_STORAGE_KEY,
  LEGACY_ROSTER_STORAGE_KEY,
  SETTINGS_STORAGE_KEY,
  GAME_STORAGE_KEY,
  HISTORY_STORAGE_KEY,
  THEME_STORAGE_KEY,
  LANGUAGE_STORAGE_KEY,
] as const;
