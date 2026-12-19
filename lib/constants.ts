import type { MatchSettings } from "@/lib/dartsGame";
import { LANGUAGE_STORAGE_KEY } from "@/lib/i18n/language";
import { THEME_STORAGE_KEY } from "@/lib/theme";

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

/** How long "Clear all data" waits for the second, confirming tap. */
export const CLEAR_DATA_CONFIRM_TIMEOUT_MS = 5000;

export const DEFAULT_MATCH_SETTINGS: MatchSettings = {
  startScore: 501,
  outRule: "double",
  format: { kind: "single" },
};

/** Shown for 1st–3rd place; later places fall back to "4th", "5th", … */
export const MEDALS = ["🥇", "🥈", "🥉"];

/** Breathing room between the active card and the pinned keypad when scrolling to it. */
export const ACTIVE_CARD_GAP_PX = 8;

/** The suggested checkout plus up to two alternatives. */
export const CHECKOUT_ROUTE_LIMIT = 3;

export type HapticKind = "dart" | "toggle" | "undo" | "bust" | "checkout";

/** Vibration patterns in ms — alternating buzz / pause. */
export const HAPTIC_PATTERNS: Record<HapticKind, VibratePattern> = {
  dart: 15,
  toggle: 8,
  undo: [20, 70, 20],
  bust: [60, 60, 60],
  checkout: [30, 50, 30, 50, 120],
};

/** Shared look for every key on the number pad. */
export const PAD_KEY_CLASS =
  "flex h-11 items-center justify-center rounded-lg border text-base font-semibold tabular-nums transition-colors select-none sm:h-12";

export const PAD_NUMBER_KEY_CLASS =
  "border-zinc-200 bg-zinc-50 active:bg-emerald-100 hover:bg-emerald-50 hover:text-emerald-700 dark:border-zinc-700 dark:bg-zinc-800 dark:hover:bg-emerald-950/40 dark:hover:text-emerald-300";

export const PRIMARY_BUTTON_CLASS =
  "flex-1 rounded-xl bg-emerald-600 py-3 text-base font-semibold text-white transition-colors hover:bg-emerald-500";

export const SECONDARY_BUTTON_CLASS =
  "flex-1 rounded-xl border border-zinc-300 bg-white py-3 text-base font-medium text-zinc-700 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:bg-zinc-800";

export const UNDO_BUTTON_CLASS =
  "w-full rounded-xl border border-amber-300 bg-amber-50 py-2.5 text-sm font-semibold text-amber-700 transition-colors hover:bg-amber-100 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-300";

/** A destructive action, styled to stand apart from the emerald/amber ones. */
export const DANGER_BUTTON_CLASS =
  "shrink-0 rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 font-semibold text-red-700 transition-colors hover:bg-red-100 dark:border-red-800 dark:bg-red-950/40 dark:text-red-300 dark:hover:bg-red-950/70";

export const CARD_CLASS =
  "rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900";

/** A small bordered button for the top bar, away from the keypad. */
export const TOP_BAR_BUTTON_CLASS =
  "shrink-0 rounded-lg border border-zinc-300 px-3 py-1.5 font-medium text-zinc-600 transition-colors hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800";

/**
 * Hot-zone colour steps, fewest hits first: one emerald hue, light → dark on
 * a light surface and dark → bright on a dark one.
 */
export const HEAT_STEP_CLASSES = [
  "fill-emerald-200 dark:fill-emerald-900",
  "fill-emerald-300 dark:fill-emerald-800",
  "fill-emerald-400 dark:fill-emerald-600",
  "fill-emerald-600 dark:fill-emerald-500",
  "fill-emerald-800 dark:fill-emerald-300",
];

export const UNHIT_AREA_CLASS = "fill-zinc-100 dark:fill-zinc-800";

export const BACKUP_FILE_PREFIX = "darts-history-";
export const BACKUP_MIME_TYPE = "application/json";
export const BACKUP_FILE_ACCEPT = "application/json,.json";

/**
 * A full-screen layer for the pixel-art effects: above the pinned keypad,
 * crisp scaled-up pixels, and taps go straight through to the page below.
 */
export const PIXEL_OVERLAY_CLASS =
  "pointer-events-none fixed inset-0 z-20 h-full w-full [image-rendering:pixelated]";

/** How long the tumbleweed takes to roll across after a turn of three misses. */
export const TUMBLEWEED_DURATION_MS = 2600;

/** The app's name — a brand, so the same in every language. */
export const APP_NAME = "Dartshub";
