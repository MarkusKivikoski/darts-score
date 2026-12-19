import { describe, it, expect } from "vitest";
import { hasPlayerNamed, legacyPlayerId, normalizeRoster } from "@/lib/players";

describe("normalizeRoster", () => {
  it("upgrades an old roster of names, deriving IDs from the names", () => {
    expect(normalizeRoster(["Anna", " Ben "])).toEqual([
      { id: legacyPlayerId("Anna"), name: "Anna" },
      { id: legacyPlayerId("Ben"), name: "Ben" },
    ]);
  });

  it("keeps stored IDs, drops junk and duplicates", () => {
    expect(
      normalizeRoster([
        { id: "a1", name: "Anna" },
        { id: "a1", name: "Anna again" },
        { name: "" },
        42,
        { name: "Cara" },
      ]),
    ).toEqual([
      { id: "a1", name: "Anna" },
      { id: legacyPlayerId("Cara"), name: "Cara" },
    ]);
    expect(normalizeRoster("nope")).toEqual([]);
  });

  it("gives the same ID to the same name whatever its case", () => {
    expect(legacyPlayerId("Anna")).toBe(legacyPlayerId(" anna"));
  });
});

describe("hasPlayerNamed", () => {
  it("matches names case-insensitively", () => {
    expect(hasPlayerNamed([{ id: "a1", name: "Anna" }], " ANNA ")).toBe(true);
    expect(hasPlayerNamed([{ id: "a1", name: "Anna" }], "Ann")).toBe(false);
  });
});
