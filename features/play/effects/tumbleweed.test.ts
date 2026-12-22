import { describe, expect, it } from "vitest";
import type { Dart, Multiplier } from "@/domain/core/dart";
import { createKillerGame, throwKillerDart, type KillerGame } from "@/domain/killer/killerGame";
import type { KillerRules } from "@/domain/killer/killerRules";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { createGame, throwDart, type X01Game } from "@/domain/x01/x01Game";
import { latestMissedTurn } from "./tumbleweed";

const MISS: Dart = { value: 0, multiplier: 1 };
const MISSED_TURN = [MISS, MISS, MISS];
const dart = (value: number, multiplier: Multiplier = 1): Dart => ({ value, multiplier });

const newX01 = (): X01Game =>
  createGame(
    {
      startScore: 501,
      outRule: "double",
      format: { kind: "single" },
      players: namedPlayers(["Anna", "Ben"]),
    },
    TEST_GAME_IDENTITY,
  );

// Anna owns 14, Ben 6, Cid 11.
const newKiller = (rules: KillerRules = { variant: "casual", roundLimit: 20 }): KillerGame =>
  createKillerGame(
    { rules, players: namedPlayers(["Anna", "Ben", "Cid"]) },
    TEST_GAME_IDENTITY,
    [14, 6, 11],
  );

const throwX01 = (game: X01Game, darts: Dart[]) => darts.reduce(throwDart, game);
const throwKiller = (game: KillerGame, darts: Dart[]) => darts.reduce(throwKillerDart, game);

/** Anna turns killer with T14 (2 → 5 health); Ben and Cid miss, so it's her throw in round 2. */
const annaIsKiller = () =>
  throwKiller(newKiller(), [dart(14, 3), MISS, MISS, ...MISSED_TURN, ...MISSED_TURN]);
const ANNA_KILLER_TURN_NUMBER = 4;

describe("latestMissedTurn", () => {
  it("is null before anyone has thrown", () => {
    expect(latestMissedTurn(newX01())).toBeNull();
    expect(latestMissedTurn(newKiller())).toBeNull();
  });

  it("ignores darts until the turn is over, and lets the moment pass once the next begins", () => {
    expect(latestMissedTurn(throwX01(newX01(), [MISS, MISS]))).toBeNull();
    expect(latestMissedTurn(throwKiller(newKiller(), [MISS, MISS]))).toBeNull();
    expect(latestMissedTurn(throwX01(newX01(), [...MISSED_TURN, dart(20)]))).toBeNull();
  });

  describe("in X01", () => {
    it("names the turn that just missed the board with all three darts", () => {
      expect(latestMissedTurn(throwX01(newX01(), MISSED_TURN))).toBe(1);
      expect(latestMissedTurn(throwX01(newX01(), [dart(20), MISS, MISS, ...MISSED_TURN]))).toBe(2);
    });

    it("ignores a turn with any dart on the board", () => {
      expect(latestMissedTurn(throwX01(newX01(), [MISS, MISS, dart(1)]))).toBeNull();
    });
  });

  describe("in Killer, before turning killer", () => {
    it("names a turn that never found the thrower's own number", () => {
      expect(latestMissedTurn(throwKiller(newKiller(), MISSED_TURN))).toBe(1);
      // Ben's 6 and Cid's 11 do nothing for a non-killer.
      expect(latestMissedTurn(throwKiller(newKiller(), [dart(6), dart(20, 3), dart(11)]))).toBe(1);
    });

    it("ignores a turn with a dart on the thrower's own number", () => {
      expect(latestMissedTurn(throwKiller(newKiller(), [dart(20), dart(14), MISS]))).toBeNull();
    });

    it("counts any ring of the own number, even where only doubles score", () => {
      const strict = newKiller({ variant: "strict", lives: 3 });
      expect(latestMissedTurn(throwKiller(strict, [MISS, dart(14), MISS]))).toBeNull();
    });
  });

  describe("in Killer, as a killer", () => {
    it("names a turn that hit no player's number", () => {
      const game = throwKiller(annaIsKiller(), [dart(20), dart(25, 2), MISS]);
      expect(latestMissedTurn(game)).toBe(ANNA_KILLER_TURN_NUMBER);
    });

    it("ignores a turn with a dart on another player's number", () => {
      expect(latestMissedTurn(throwKiller(annaIsKiller(), [MISS, dart(6), MISS]))).toBeNull();
    });

    it("ignores a turn with a dart on the killer's own number", () => {
      expect(latestMissedTurn(throwKiller(annaIsKiller(), [dart(14), MISS, MISS]))).toBeNull();
    });

    it("judges the darts on the board as it was, not after a knock-out emptied a number", () => {
      // T11 knocks Cid out; 11 is no one's number after that.
      const game = throwKiller(annaIsKiller(), [dart(11, 3), MISS, MISS]);
      expect(game.players[2].health).toBe(0);
      expect(latestMissedTurn(game)).toBeNull();
    });
  });

  it("stays away once the game is over", () => {
    const lastRound = createKillerGame(
      { rules: { variant: "casual", roundLimit: 1 }, players: namedPlayers(["Anna", "Ben"]) },
      TEST_GAME_IDENTITY,
      [14, 6],
    );
    const finished = throwKiller(lastRound, [...MISSED_TURN, ...MISSED_TURN]);
    expect(finished.phase).toBe("finished");
    expect(latestMissedTurn(finished)).toBeNull();
  });
});
