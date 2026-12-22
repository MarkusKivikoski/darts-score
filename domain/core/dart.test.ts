import { describe, expect, it } from "vitest";
import { isValidDart } from "./dart";

describe("isValidDart", () => {
  it("rejects a treble bull and a doubled miss", () => {
    expect(isValidDart({ value: 25, multiplier: 3 })).toBe(false);
    expect(isValidDart({ value: 0, multiplier: 2 })).toBe(false);
    expect(isValidDart({ value: 21, multiplier: 1 })).toBe(false);
    expect(isValidDart({ value: 20, multiplier: 3 })).toBe(true);
  });
});
