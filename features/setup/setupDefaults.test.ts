import { describe, expect, it } from "vitest";
import { namedPlayers } from "@/domain/testing/testFixtures";
import { DEFAULT_SETUP, gameConfigFrom, normalizeSetupDefaults } from "./setupDefaults";

const PLAYERS = namedPlayers(["Anna", "Ben"]);

describe("normalizeSetupDefaults", () => {
  it("adds the mode and Killer rules to settings saved before modes existed", () => {
    const old = { startScore: 301, outRule: "single", format: { kind: "single" } };
    expect(normalizeSetupDefaults(old)).toEqual({
      ...DEFAULT_SETUP,
      startScore: 301,
      outRule: "single",
    });
  });

  it("keeps saved Killer choices and repairs bad ones", () => {
    const saved = { ...DEFAULT_SETUP, mode: "killer", killer: { variant: "nope", lives: 5 } };
    expect(normalizeSetupDefaults(saved).mode).toBe("killer");
    expect(normalizeSetupDefaults(saved).killer).toEqual({
      ...DEFAULT_SETUP.killer,
      lives: 5,
    });
  });
});

describe("gameConfigFrom", () => {
  it("builds the chosen mode's config from the setup", () => {
    const killerSetup = { ...DEFAULT_SETUP, mode: "killer" as const };
    expect(gameConfigFrom(killerSetup, PLAYERS)).toEqual({
      mode: "killer",
      rules: { variant: "casual", roundLimit: DEFAULT_SETUP.killer.roundLimit },
      players: PLAYERS,
    });
  });
});
