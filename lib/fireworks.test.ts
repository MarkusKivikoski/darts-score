import { describe, expect, it } from "vitest";
import {
  advanceShow,
  createShow,
  isShowOver,
  MAX_FRAME_MS,
  sparkOpacity,
  type FireworksShow,
  type Spark,
} from "@/lib/fireworks";

const FIELD = { width: 100, height: 200 };
const FRAME_MS = 16;
/** Long enough for every rocket to launch, burst and burn out. */
const WHOLE_SHOW_MS = 10_000;

/** Park–Miller "minimal standard" generator constants. */
const LCG_MULTIPLIER = 16807;
const LCG_MODULUS = 2147483647;

/** The same sequence every run, spread across [0, 1). */
function seededRandom(seed = 1): () => number {
  let state = seed;
  return () => {
    state = (state * LCG_MULTIPLIER) % LCG_MODULUS;
    return (state - 1) / (LCG_MODULUS - 1);
  };
}

function runFor(show: FireworksShow, durationMs: number, random = seededRandom()): FireworksShow {
  let current = show;
  for (let elapsed = 0; elapsed < durationMs; elapsed += FRAME_MS) {
    current = advanceShow(current, FRAME_MS, FIELD, random);
  }
  return current;
}

describe("createShow", () => {
  it("queues rockets that burst inside the field", () => {
    const show = createShow(FIELD, seededRandom());
    expect(show.rockets).toEqual([]);
    expect(show.sparks).toEqual([]);
    expect(show.pendingLaunches.length).toBeGreaterThan(0);
    for (const launch of show.pendingLaunches) {
      expect(launch.x).toBeGreaterThanOrEqual(0);
      expect(launch.x).toBeLessThanOrEqual(FIELD.width);
      expect(launch.burstY).toBeGreaterThan(0);
      expect(launch.burstY).toBeLessThan(FIELD.height);
    }
  });
});

describe("advanceShow", () => {
  it("launches the first rocket from the bottom edge straight away", () => {
    const show = advanceShow(createShow(FIELD, seededRandom()), FRAME_MS, FIELD, seededRandom());
    expect(show.rockets).toHaveLength(1);
    expect(show.rockets[0].y).toBeLessThan(FIELD.height);
    expect(show.rockets[0].velocityY).toBeLessThan(0);
  });

  it("bursts a rocket into sparks near its planned height", () => {
    const random = seededRandom();
    const start = createShow(FIELD, random);
    const firstLaunch = start.pendingLaunches[0];
    let show = start;
    while (show.sparks.length === 0) show = advanceShow(show, FRAME_MS, FIELD, random);
    const tolerance = 3;
    expect(Math.abs(show.sparks[0].y - firstLaunch.burstY)).toBeLessThan(tolerance);
    expect(show.sparks.every((spark) => spark.color === firstLaunch.color)).toBe(true);
  });

  it("is over once everything has launched and burnt out", () => {
    const show = runFor(createShow(FIELD, seededRandom()), WHOLE_SHOW_MS);
    expect(isShowOver(show)).toBe(true);
  });

  it("is not over while rockets are still queued", () => {
    expect(isShowOver(createShow(FIELD, seededRandom()))).toBe(false);
  });

  it("moves on at most one capped frame after a long pause", () => {
    const show = advanceShow(createShow(FIELD, seededRandom()), WHOLE_SHOW_MS, FIELD, seededRandom());
    expect(show.elapsedMs).toBe(MAX_FRAME_MS);
  });
});

describe("sparkOpacity", () => {
  const spark: Spark = {
    x: 0,
    y: 0,
    velocityX: 0,
    velocityY: 0,
    ageMs: 0,
    lifetimeMs: 1000,
    color: "#fff",
  };

  it("starts fully visible and fades in steps", () => {
    expect(sparkOpacity(spark)).toBe(1);
    expect(sparkOpacity({ ...spark, ageMs: 300 })).toBe(0.75);
    expect(sparkOpacity({ ...spark, ageMs: 320 })).toBe(0.75);
    expect(sparkOpacity({ ...spark, ageMs: 900 })).toBe(0.25);
  });
});
