import { describe, expect, it } from "vitest";
import { createKillerGame } from "@/domain/killer/killerGame";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { createGame } from "@/domain/x01/x01Game";
import {
  canStartWith,
  isVictoryEvent,
  justWonBy,
  normalizeStoredGame,
  rematchConfig,
} from "./gameMode";

const PLAYERS = namedPlayers(["Anna", "Ben"]);

describe("normalizeStoredGame", () => {
  it("reads games saved before modes existed as X01", () => {
    const x01 = createGame(
      { startScore: 501, outRule: "double", format: { kind: "single" }, players: PLAYERS },
      TEST_GAME_IDENTITY,
    );
    const stored = JSON.parse(JSON.stringify(x01));
    delete stored.mode;
    expect(normalizeStoredGame(stored)).toEqual(x01);
  });

  it("reads Killer games as Killer", () => {
    const killer = createKillerGame(
      { rules: { variant: "strict", lives: 3 }, players: PLAYERS },
      TEST_GAME_IDENTITY,
      [7, 13],
    );
    expect(normalizeStoredGame(JSON.parse(JSON.stringify(killer)))).toEqual(killer);
  });
});

describe("game configs", () => {
  it("rematches with the same rules", () => {
    const rules = { variant: "casual" as const, roundLimit: 10 };
    const game = createKillerGame({ rules, players: PLAYERS }, TEST_GAME_IDENTITY, [1, 2]);
    expect(rematchConfig(game)).toEqual({ mode: "killer", rules, players: PLAYERS });
  });

  it("needs at least two players for Killer", () => {
    expect(canStartWith("killer", 1)).toBe(false);
    expect(canStartWith("killer", 2)).toBe(true);
    expect(canStartWith("x01", 1)).toBe(true);
  });
});

describe("isVictoryEvent", () => {
  const x01 = createGame(
    { startScore: 501, outRule: "double", format: { kind: "single" }, players: PLAYERS },
    TEST_GAME_IDENTITY,
  );
  const killer = createKillerGame(
    { rules: { variant: "strict", lives: 3 }, players: PLAYERS },
    TEST_GAME_IDENTITY,
    [7, 13],
  );

  it("fires on an X01 match win only", () => {
    expect(isVictoryEvent(x01)).toBe(false);
    expect(isVictoryEvent({ ...x01, lastEvent: { kind: "legWon", playerIndex: 0 } })).toBe(false);
    expect(
      isVictoryEvent({ ...x01, lastEvent: { kind: "matchWon", playerIndex: 0, canPlayOn: false } }),
    ).toBe(true);
  });

  it("fires on a Killer win, not when the round limit ends it", () => {
    expect(isVictoryEvent(killer)).toBe(false);
    expect(isVictoryEvent({ ...killer, lastEvent: { kind: "roundLimitReached" } })).toBe(false);
    expect(isVictoryEvent({ ...killer, lastEvent: { kind: "won", playerIndex: 1 } })).toBe(true);
  });

  it("justWonBy names the winner in either mode", () => {
    expect(justWonBy(x01)).toBeNull();
    expect(
      justWonBy({ ...x01, lastEvent: { kind: "matchWon", playerIndex: 1, canPlayOn: true } }),
    ).toBe(1);
    expect(justWonBy({ ...killer, lastEvent: { kind: "won", playerIndex: 0 } })).toBe(0);
    expect(justWonBy({ ...killer, lastEvent: { kind: "roundLimitReached" } })).toBeNull();
  });
});
