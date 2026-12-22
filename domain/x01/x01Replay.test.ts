import { describe, it, expect } from "vitest";
import type { Dart } from "@/domain/core/dart";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { createGame, throwDart, type X01Game } from "./x01Game";
import { completedLegs, replayTurns } from "./x01Replay";
import { isOneDartFinish } from "./x01Rules";

const single = (value: number): Dart => ({ value, multiplier: 1 });
const double = (value: number): Dart => ({ value, multiplier: 2 });
const treble = (value: number): Dart => ({ value, multiplier: 3 });
const MISS: Dart = { value: 0, multiplier: 1 };

const throwAll = (game: X01Game, darts: Dart[]) => darts.reduce(throwDart, game);

const twoLegGame = (startScore: number) =>
  createGame({
    startScore,
    outRule: "double",
    format: { kind: "legs", legsToWin: 2 },
    players: namedPlayers(["Anna", "Ben"]),
  }, TEST_GAME_IDENTITY);

describe("isOneDartFinish", () => {
  it("follows the out rule", () => {
    expect(isOneDartFinish(32, "double")).toBe(true);
    expect(isOneDartFinish(50, "double")).toBe(true);
    expect(isOneDartFinish(33, "double")).toBe(false);
    expect(isOneDartFinish(57, "master")).toBe(true);
    expect(isOneDartFinish(57, "double")).toBe(false);
    expect(isOneDartFinish(19, "single")).toBe(true);
    expect(isOneDartFinish(61, "single")).toBe(false);
  });
});

describe("replayTurns", () => {
  it("tracks the score left before every dart", () => {
    const game = throwAll(twoLegGame(101), [treble(20), single(1), double(20)]);
    const [turn] = replayTurns(game);
    expect(turn.darts.map((dart) => dart.remainingBefore)).toEqual([101, 41, 40]);
    expect(turn.isCheckout).toBe(true);
    expect(turn.isLegWin).toBe(true);
  });

  it("keeps a bust's starting score for the next turn", () => {
    const game = throwAll(twoLegGame(40), [
      single(20),
      single(20), // 40 → 0 on a single: bust
      MISS, MISS, MISS, // Ben
      double(20), // Anna checks out from 40 again
    ]);
    const turns = replayTurns(game);
    expect(turns[0]).toEqual(expect.objectContaining({ isBust: true, startRemaining: 40 }));
    expect(turns[2]).toEqual(
      expect.objectContaining({ playerIndex: 0, turnInLeg: 1, startRemaining: 40, isLegWin: true }),
    );
  });

  it("restarts the count in a new leg and records who threw first", () => {
    const afterFirstLeg = throwAll(twoLegGame(40), [double(20)]); // Anna wins leg 0
    const game = throwAll(afterFirstLeg, [double(20)]); // Ben starts leg 1 and wins it
    const turns = replayTurns(game);
    expect(turns[1]).toEqual(
      expect.objectContaining({ playerIndex: 1, legNumber: 1, turnInLeg: 0, startRemaining: 40 }),
    );
    expect(completedLegs(game, turns)).toEqual([
      { legNumber: 0, starterIndex: 0, winnerIndex: 0 },
      { legNumber: 1, starterIndex: 1, winnerIndex: 1 },
    ]);
  });
});
