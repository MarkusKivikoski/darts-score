import { describe, expect, it } from "vitest";
import { createGame } from "@/lib/dartsGame";
import {
  canStartWith,
  DEFAULT_SETUP,
  gameConfigFrom,
  isVictoryEvent,
  justWonBy,
  normalizeSetupDefaults,
  normalizeStoredGame,
  rematchConfig,
} from "@/lib/gameMode";
import { createKillerGame } from "@/lib/killerGame";
import { summarizeGame } from "@/lib/gameHistory";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/lib/testFixtures";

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

describe("game configs", () => {
  it("builds the chosen mode's config from the setup", () => {
    const killerSetup = { ...DEFAULT_SETUP, mode: "killer" as const };
    expect(gameConfigFrom(killerSetup, PLAYERS)).toEqual({
      mode: "killer",
      rules: { variant: "casual", roundLimit: DEFAULT_SETUP.killer.roundLimit },
      players: PLAYERS,
    });
  });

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

describe("summarizeGame for Killer", () => {
  it("lists shared places best first with no single winner", () => {
    const game = createKillerGame(
      { rules: { variant: "casual", roundLimit: 1 }, players: namedPlayers(["Anna", "Ben", "Cid"]) },
      TEST_GAME_IDENTITY,
      [1, 2, 3],
    );
    const finished = {
      ...game,
      phase: "finished" as const,
      players: game.players.map((player, index) => ({ ...player, health: [2, 3, 3][index] })),
    };
    const summary = summarizeGame({ game: finished, finishedAt: "2026-12-19T20:00:00.000Z" });
    expect(summary.placings.map((placing) => [placing.name, placing.place])).toEqual([
      ["Ben", 1],
      ["Cid", 1],
      ["Anna", 3],
    ]);
    expect(summary.winnerName).toBeNull();
    expect(summary.winnerAverage).toBeNull();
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
