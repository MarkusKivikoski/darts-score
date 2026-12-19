// Generic, domain-free helpers. Anything here should be pasteable into an
// unrelated project unchanged (darts rules live in `darts.ts`/`dartsGame.ts`).
import { HAPTIC_PATTERNS, type HapticKind } from "./constants";

/** Narrow parsed JSON to a plain object, or null for arrays/primitives. */
export const asRecord = (value: unknown): Record<string, unknown> | null =>
  typeof value === "object" && value !== null && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;

export const asString = (value: unknown, fallback: string): string =>
  typeof value === "string" ? value : fallback;

/** A finite number, or `fallback` for anything else (NaN, strings, null…). */
export const asFiniteNumber = (value: unknown, fallback: number): number =>
  typeof value === "number" && Number.isFinite(value) ? value : fallback;

/**
 * Buzz the phone where the browser allows it. Android browsers support the
 * Vibration API; iOS Safari doesn't, so this is a silent no-op on iPhones.
 */
export function triggerHaptic(kind: HapticKind): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  navigator.vibrate(HAPTIC_PATTERNS[kind]);
}

const PERCENT = 100;

/** "42%" for a share — machine format, e.g. a CSS width. Text for people uses `messages.format.percent`. */
export const formatPercent = (part: number, whole: number): string | null =>
  whole > 0 ? `${Math.round((part / whole) * PERCENT)}%` : null;

/** The date as "YYYY-MM-DD" — for timestamped filenames. */
export const dateStamp = (date: Date = new Date()): string => date.toISOString().slice(0, 10);

/** Long enough for the browser to start the download before the URL is released (Safari needs a moment). */
const DOWNLOAD_URL_LIFETIME_MS = 1000;

/** Save text as a file through the browser's download flow. Call from an event handler. */
export function downloadTextFile(filename: string, text: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_URL_LIFETIME_MS);
}

/**
 * Ask the browser not to clear this site's storage on its own. Chrome decides
 * silently; Firefox may ask the user once. Safe to call repeatedly.
 */
export function requestPersistentStorage(): void {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return;
  navigator.storage.persist().catch(() => {
    /* not granted — storage just stays "best effort" */
  });
}

/** A shuffled copy (Fisher–Yates). */
export function shuffled<Item>(items: Item[]): Item[] {
  const copy = [...items];
  for (let index = copy.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[swapIndex]] = [copy[swapIndex], copy[index]];
  }
  return copy;
}

/** A copy with the item at `index` swapped with its neighbour `offset` away; unchanged if out of range. */
export function withItemMoved<Item>(items: Item[], index: number, offset: number): Item[] {
  const target = index + offset;
  if (target < 0 || target >= items.length) return items;
  const copy = [...items];
  [copy[index], copy[target]] = [copy[target], copy[index]];
  return copy;
}
