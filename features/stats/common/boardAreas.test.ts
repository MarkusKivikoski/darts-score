import { describe, it, expect } from "vitest";
import type { Dart } from "@/domain/core/dart";
import {
  BOARD_AREAS,
  countHits,
  heatStep,
  polarPoint,
  segmentAngle,
  SEGMENT_ORDER,
} from "./boardAreas";

describe("BOARD_AREAS", () => {
  it("has four rings per number plus both bulls", () => {
    expect(BOARD_AREAS).toHaveLength(SEGMENT_ORDER.length * 4 + 2);
    expect(new Set(BOARD_AREAS.map((area) => area.id)).size).toBe(BOARD_AREAS.length);
  });

  it("draws both single beds of a number under one key", () => {
    const singleTwenty = BOARD_AREAS.filter((area) => area.dartKey === "20");
    expect(singleTwenty).toHaveLength(2);
    expect(BOARD_AREAS.filter((area) => area.dartKey === "T20")).toHaveLength(1);
  });

  it("puts 20 at the top and 6 at the right", () => {
    expect(polarPoint(100, 0)).toEqual({ x: 0, y: -100 });
    const sixIndex = SEGMENT_ORDER.indexOf(6);
    expect(polarPoint(100, segmentAngle(sixIndex))).toEqual({ x: 100, y: 0 });
  });
});

describe("countHits", () => {
  it("counts by area and keeps misses apart", () => {
    const darts: Dart[] = [
      { value: 20, multiplier: 3 },
      { value: 20, multiplier: 3 },
      { value: 20, multiplier: 1 },
      { value: 25, multiplier: 2 },
      { value: 0, multiplier: 1 },
    ];
    const hits = countHits(darts);
    expect(hits.byArea.get("T20")).toBe(2);
    expect(hits.byArea.get("20")).toBe(1);
    expect(hits.byArea.get("Bull")).toBe(1);
    expect(hits).toEqual(expect.objectContaining({ misses: 1, total: 5, mostHits: 2 }));
    expect(hits.ranked[0]).toEqual({ dart: { value: 20, multiplier: 3 }, count: 2 });
  });
});

describe("heatStep", () => {
  const STEPS = 5;
  it("maps counts onto equal slices of the busiest area", () => {
    expect(heatStep(0, 10, STEPS)).toBeNull();
    expect(heatStep(1, 10, STEPS)).toBe(0);
    expect(heatStep(5, 10, STEPS)).toBe(2);
    expect(heatStep(10, 10, STEPS)).toBe(4);
  });
});
