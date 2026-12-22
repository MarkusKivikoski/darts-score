// Dartboard geometry for the hot-zone view, in millimetres from the centre
// (regulation board), plus hit counting. SVG angles run clockwise from 12
// o'clock, with y pointing down.

import { BULL_VALUE, dartLabel, MISS_VALUE, type Dart, type Multiplier } from "@/domain/core/dart";

/** Numbers clockwise from the top. */
export const SEGMENT_ORDER = [20, 1, 18, 4, 13, 6, 10, 15, 2, 17, 3, 19, 7, 16, 8, 11, 14, 9, 12, 5];

const FULL_TURN_DEGREES = 360;
const SEGMENT_DEGREES = FULL_TURN_DEGREES / SEGMENT_ORDER.length;
const COORDINATE_DECIMALS = 2;

export const BOARD_RADIUS = {
  bullseye: 6.35,
  outerBull: 15.9,
  trebleInner: 99,
  trebleOuter: 107,
  doubleInner: 162,
  doubleOuter: 170,
  numbers: 186,
} as const;

/** Leaves room for the number ring around the playing area. */
export const BOARD_VIEW_RADIUS = 200;

/** The inner and outer single beds can't be told apart from keypad input, so both share a key. */
const RINGS: { multiplier: Multiplier; inner: number; outer: number }[] = [
  { multiplier: 1, inner: BOARD_RADIUS.outerBull, outer: BOARD_RADIUS.trebleInner },
  { multiplier: 3, inner: BOARD_RADIUS.trebleInner, outer: BOARD_RADIUS.trebleOuter },
  { multiplier: 1, inner: BOARD_RADIUS.trebleOuter, outer: BOARD_RADIUS.doubleInner },
  { multiplier: 2, inner: BOARD_RADIUS.doubleInner, outer: BOARD_RADIUS.doubleOuter },
];

export type BoardShape = { kind: "sector"; path: string } | { kind: "circle"; radius: number };

export type BoardArea = {
  /** Unique per drawn shape (the two single beds of a number differ). */
  id: string;
  /** Same as `dartLabel`, e.g. "T20" — what hits are counted under. */
  dartKey: string;
  dart: Dart;
  shape: BoardShape;
};

export type Point = { x: number; y: number };

/** Rounded, and without a confusing "-0". */
const roundCoordinate = (value: number) => Number(value.toFixed(COORDINATE_DECIMALS)) + 0;

export function polarPoint(radius: number, angleDegrees: number): Point {
  const radians = (angleDegrees * Math.PI) / (FULL_TURN_DEGREES / 2);
  return {
    x: roundCoordinate(radius * Math.sin(radians)),
    y: roundCoordinate(-radius * Math.cos(radians)),
  };
}

/** A ring slice between two radii, centred on `centreDegrees`. */
function sectorPath(inner: number, outer: number, centreDegrees: number): string {
  const start = centreDegrees - SEGMENT_DEGREES / 2;
  const end = centreDegrees + SEGMENT_DEGREES / 2;
  const outerStart = polarPoint(outer, start);
  const outerEnd = polarPoint(outer, end);
  const innerEnd = polarPoint(inner, end);
  const innerStart = polarPoint(inner, start);
  return [
    `M ${outerStart.x} ${outerStart.y}`,
    `A ${outer} ${outer} 0 0 1 ${outerEnd.x} ${outerEnd.y}`,
    `L ${innerEnd.x} ${innerEnd.y}`,
    `A ${inner} ${inner} 0 0 0 ${innerStart.x} ${innerStart.y}`,
    "Z",
  ].join(" ");
}

export const segmentAngle = (segmentIndex: number) => segmentIndex * SEGMENT_DEGREES;

function bullArea(multiplier: Multiplier, radius: number): BoardArea {
  const dart: Dart = { value: BULL_VALUE, multiplier };
  return {
    id: dartLabel(dart),
    dartKey: dartLabel(dart),
    dart,
    shape: { kind: "circle", radius },
  };
}

/** Every drawable area, back to front: number segments, then outer bull, then bullseye. */
export const BOARD_AREAS: BoardArea[] = [
  ...SEGMENT_ORDER.flatMap((value, segmentIndex) =>
    RINGS.map((ring, ringIndex): BoardArea => {
      const dart: Dart = { value, multiplier: ring.multiplier };
      return {
        id: `${dartLabel(dart)}-${ringIndex}`,
        dartKey: dartLabel(dart),
        dart,
        shape: { kind: "sector", path: sectorPath(ring.inner, ring.outer, segmentAngle(segmentIndex)) },
      };
    }),
  ),
  bullArea(1, BOARD_RADIUS.outerBull),
  bullArea(2, BOARD_RADIUS.bullseye),
];

export type AreaHits = { dart: Dart; count: number };

export type HitCounts = {
  /** Hits per area, keyed by `dartLabel` (e.g. "T20"). */
  byArea: Map<string, number>;
  /** Areas that were hit, most hits first. */
  ranked: AreaHits[];
  misses: number;
  total: number;
  mostHits: number;
};

export function countHits(darts: Dart[]): HitCounts {
  const tallies = new Map<string, AreaHits>();
  let misses = 0;
  for (const dart of darts) {
    if (dart.value === MISS_VALUE) {
      misses += 1;
      continue;
    }
    const key = dartLabel(dart);
    const tally = tallies.get(key) ?? { dart, count: 0 };
    tallies.set(key, { dart, count: tally.count + 1 });
  }
  const ranked = [...tallies.values()].sort((first, second) => second.count - first.count);
  return {
    byArea: new Map([...tallies.entries()].map(([key, tally]) => [key, tally.count])),
    ranked,
    misses,
    total: darts.length,
    mostHits: ranked[0]?.count ?? 0,
  };
}

/**
 * Which of `stepCount` colour steps a hit count falls in (0 = fewest), or
 * null for an area with no hits. Steps are equal slices of the busiest area.
 */
export function heatStep(count: number, mostHits: number, stepCount: number): number | null {
  if (count <= 0 || mostHits <= 0) return null;
  return Math.min(stepCount - 1, Math.ceil((count / mostHits) * stepCount) - 1);
}
