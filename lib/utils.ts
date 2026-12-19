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

const ORDINAL_SUFFIXES = ["th", "st", "nd", "rd"];
const TEEN_START = 11;
const TEEN_END = 13;

/** 1 → "1st", 2 → "2nd", 11 → "11th", 23 → "23rd". */
export function ordinal(position: number): string {
  const lastTwoDigits = position % 100;
  const lastDigit = position % 10;
  const isTeen = lastTwoDigits >= TEEN_START && lastTwoDigits <= TEEN_END;
  const suffix = !isTeen && lastDigit < ORDINAL_SUFFIXES.length ? ORDINAL_SUFFIXES[lastDigit] : "th";
  return `${position}${suffix}`;
}

const PERCENT = 100;

/** "42%" for a share, or null when there was nothing to take a share of. */
export const formatPercent = (part: number, whole: number): string | null =>
  whole > 0 ? `${Math.round((part / whole) * PERCENT)}%` : null;

/** A number with fixed decimals, or null for no value. */
export const formatDecimal = (value: number | null, decimals: number): string | null =>
  value === null ? null : value.toFixed(decimals);
