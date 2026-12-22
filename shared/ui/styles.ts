// Class strings shared by several features. A look only one feature uses lives there.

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
