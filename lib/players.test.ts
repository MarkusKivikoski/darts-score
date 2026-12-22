import { describe, it, expect } from "vitest";
import { hasPlayerNamed, legacyPlayerId, normalizeRoster, withUniqueIds } from "@/lib/players";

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

describe("withUniqueIds", () => {
  it("leaves distinct IDs alone and suffixes repeats in order", () => {
    const players = [
      { id: "name:anna", name: "Anna" },
      { id: "b1", name: "Ben" },
      { id: "name:anna", name: "anna" },
      { id: "name:anna", name: "ANNA" },
    ];
    expect(withUniqueIds(players).map((player) => player.id)).toEqual([
      "name:anna",
      "b1",
      "name:anna#2",
      "name:anna#3",
    ]);
  });

  it("skips a suffix that is already taken", () => {
    const players = [
      { id: "x", name: "First" },
      { id: "x#2", name: "Second" },
      { id: "x", name: "Third" },
    ];
    expect(withUniqueIds(players).map((player) => player.id)).toEqual(["x", "x#2", "x#3"]);
  });
});

describe("hasPlayerNamed", () => {
  it("matches names case-insensitively", () => {
    expect(hasPlayerNamed([{ id: "a1", name: "Anna" }], " ANNA ")).toBe(true);
    expect(hasPlayerNamed([{ id: "a1", name: "Anna" }], "Ann")).toBe(false);
  });
});
