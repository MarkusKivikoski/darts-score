import { describe, it, expect } from "vitest";
import type { Dart } from "@/domain/core/dart";
import { createKillerGame } from "@/domain/killer/killerGame";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { createGame, finishGame, throwDart, type X01Game } from "@/domain/x01/x01Game";
import {
  createBackup,
  EMPTY_HISTORY,
  groupByDay,
  mergeHistory,
  normalizeHistory,
  parseBackup,
  removeGame,
  saveGame,
  summarizeGame,
} from "./gameHistory";

const CHECKOUT: Dart = { value: 20, multiplier: 2 };

/** Anna checks out 40 with one dart; Ben and Cara never get a place. */
function finishedGame(id: string): X01Game {
  const game = createGame(
    {
      startScore: 40,
      outRule: "double",
      format: { kind: "single" },
      players: namedPlayers(["Anna", "Ben", "Cara"]),
    },
    { id, startedAt: "2026-12-19T18:00:00.000Z" },
  );
  return finishGame(throwDart(game, CHECKOUT));
}

const EARLIER = "2026-12-18T20:00:00.000Z";
const LATER = "2026-12-19T20:00:00.000Z";

describe("saveGame / removeGame", () => {
  it("keeps newest first and replaces a re-saved game", () => {
    const first = saveGame(EMPTY_HISTORY, finishedGame("a"), EARLIER);
    const second = saveGame(first, finishedGame("b"), LATER);
    expect(second.map((saved) => saved.game.id)).toEqual(["b", "a"]);

    const resaved = saveGame(second, finishedGame("a"), LATER);
    expect(resaved).toHaveLength(2);
    expect(removeGame(resaved, "a").map((saved) => saved.game.id)).toEqual(["b"]);
  });
});

describe("normalizeHistory", () => {
  it("keeps finished games only, once each", () => {
    const inProgress = { ...finishedGame("c"), phase: "playing" };
    const stored = JSON.parse(
      JSON.stringify([
        { game: finishedGame("a"), finishedAt: LATER },
        { game: finishedGame("a"), finishedAt: EARLIER },
        { game: inProgress, finishedAt: LATER },
        { game: finishedGame("d"), finishedAt: "not a date" },
        "junk",
      ]),
    );
    expect(normalizeHistory(stored).map((saved) => saved.game.id)).toEqual(["a"]);
    expect(normalizeHistory({})).toBe(EMPTY_HISTORY);
  });
});

describe("backups", () => {
  it("round-trips and merges without duplicates", () => {
    const history = saveGame(EMPTY_HISTORY, finishedGame("a"), EARLIER);
    const backup = parseBackup(createBackup(saveGame(history, finishedGame("b"), LATER), LATER));
    expect(backup?.map((saved) => saved.game.id)).toEqual(["b", "a"]);

    const merged = mergeHistory(history, backup ?? []);
    expect(merged.addedCount).toBe(1);
    expect(merged.history.map((saved) => saved.game.id)).toEqual(["b", "a"]);
  });

  it("rejects files that aren't a backup", () => {
    expect(parseBackup("{ not json")).toBeNull();
    expect(parseBackup(JSON.stringify({ games: [] }))).toBeNull();
  });
});

describe("summarizeGame", () => {
  it("lists placed players first and the winner's average", () => {
    const summary = summarizeGame({ game: finishedGame("a"), finishedAt: LATER });
    expect(summary.placings.map((placing) => [placing.name, placing.place])).toEqual([
      ["Anna", 1],
      ["Ben", null],
      ["Cara", null],
    ]);
    expect(summary.winnerName).toBe("Anna");
    expect(summary.winnerAverage).toBe(120); // 40 points with one dart
  });
});

describe("groupByDay", () => {
  it("groups games by local day, newest day first", () => {
    const history = [
      { game: finishedGame("c"), finishedAt: "2026-12-19T21:00:00" },
      { game: finishedGame("b"), finishedAt: "2026-12-19T20:00:00" },
      { game: finishedGame("a"), finishedAt: "2026-12-18T20:00:00" },
    ];
    expect(
      groupByDay(history).map((day) => [day.dayKey, day.games.map((saved) => saved.game.id)]),
    ).toEqual([
      ["2026-12-19", ["c", "b"]],
      ["2026-12-18", ["a"]],
    ]);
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
