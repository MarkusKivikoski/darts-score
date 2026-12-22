// Narrowing for untrusted values, e.g. parsed JSON.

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
