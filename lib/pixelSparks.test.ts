import { describe, expect, it } from "vitest";
import { advanceSparks, frameStepMs, MAX_FRAME_MS, sparkOpacity, type Spark } from "@/lib/pixelSparks";

const SPARK: Spark = {
  x: 0,
  y: 0,
  velocityX: 10,
  velocityY: 0,
  ageMs: 0,
  lifetimeMs: 1000,
  color: "#fff",
};

describe("advanceSparks", () => {
  const physics = { gravity: 100, drag: 0 };

  it("moves sparks along their velocity and pulls them down", () => {
    const [moved] = advanceSparks([SPARK], 0.1, physics);
    expect(moved.x).toBeGreaterThan(SPARK.x);
    expect(moved.velocityY).toBeGreaterThan(0);
    expect(moved.ageMs).toBe(100);
  });

  it("drops sparks that have burnt out", () => {
    expect(advanceSparks([{ ...SPARK, ageMs: 990 }], 0.1, physics)).toEqual([]);
  });
});

describe("frameStepMs", () => {
  it("caps long pauses and ignores clocks running backwards", () => {
    expect(frameStepMs(10_000)).toBe(MAX_FRAME_MS);
    expect(frameStepMs(-5)).toBe(0);
  });
});

describe("sparkOpacity", () => {
  it("starts fully visible and fades in steps", () => {
    expect(sparkOpacity(SPARK)).toBe(1);
    expect(sparkOpacity({ ...SPARK, ageMs: 300 })).toBe(0.75);
    expect(sparkOpacity({ ...SPARK, ageMs: 320 })).toBe(0.75);
    expect(sparkOpacity({ ...SPARK, ageMs: 900 })).toBe(0.25);
  });
});
