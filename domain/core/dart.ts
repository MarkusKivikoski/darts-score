// A single dart: what it can be, what it scores and how it is written. Shared by
// every game mode — each mode's own rules live in its folder.

import { asRecord } from "@/shared/lib/parsing";

export type Multiplier = 1 | 2 | 3;

/** A single dart. `value` is 0 (miss), 1–20, or 25 (bull). `multiplier` is the ring. */
export type Dart = { value: number; multiplier: Multiplier };

export const MISS_VALUE = 0;
export const BULL_VALUE = 25;
export const HIGHEST_NUMBER = 20;
export const DARTS_PER_TURN = 3;

export function dartScore(dart: Dart): number {
  return dart.value * dart.multiplier;
}

/** Same bed and ring, not just the same score: S20 and D10 are different darts. */
export const isSameDart = (first: Dart, second: Dart): boolean =>
  first.value === second.value && first.multiplier === second.multiplier;

/** Treble 20 — the bed X01 players aim at while scoring. */
export const TREBLE_TWENTY: Dart = { value: HIGHEST_NUMBER, multiplier: 3 };

/** Rejects impossible darts (e.g. triple bull, doubled miss, out-of-range values). */
export function isValidDart(dart: Dart): boolean {
  if (dart.value === MISS_VALUE) return dart.multiplier === 1; // a miss has no ring
  if (dart.value === BULL_VALUE) return dart.multiplier === 1 || dart.multiplier === 2;
  return Number.isInteger(dart.value) && dart.value >= 1 && dart.value <= HIGHEST_NUMBER;
}

export function dartLabel(dart: Dart): string {
  if (dart.value === MISS_VALUE) return "Miss";
  if (dart.value === BULL_VALUE) return dart.multiplier === 2 ? "Bull" : "25";
  const prefix = dart.multiplier === 3 ? "T" : dart.multiplier === 2 ? "D" : "";
  return `${prefix}${dart.value}`;
}

const isMultiplier = (value: unknown): value is Multiplier =>
  value === 1 || value === 2 || value === 3;

export function normalizeDarts(stored: unknown): Dart[] {
  if (!Array.isArray(stored)) return [];
  return stored.flatMap((entry): Dart[] => {
    const record = asRecord(entry);
    const multiplier = record?.multiplier ?? record?.mult; // v1 called it `mult`
    if (typeof record?.value !== "number" || !isMultiplier(multiplier)) return [];
    const dart: Dart = { value: record.value, multiplier };
    return isValidDart(dart) ? [dart] : [];
  });
}
