import { describe, it, expect } from "vitest";
import type { Dart } from "@/domain/core/dart";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { createGame, throwDart, type X01Game } from "./x01Game";
import type { MatchFormat, OutRule } from "./x01Rules";
import { matchStats } from "./x01Stats";

const single = (value: number): Dart => ({ value, multiplier: 1 });
const double = (value: number): Dart => ({ value, multiplier: 2 });
const treble = (value: number): Dart => ({ value, multiplier: 3 });
const MISS: Dart = { value: 0, multiplier: 1 };
const MISSED_TURN = [MISS, MISS, MISS];

const throwAll = (game: X01Game, darts: Dart[]) => darts.reduce(throwDart, game);

const newGame = (
  startScore: number,
  format: MatchFormat = { kind: "single" },
  outRule: OutRule = "double",
) => createGame({ startScore, outRule, format, players: namedPlayers(["Anna", "Ben"]) }, TEST_GAME_IDENTITY);

describe("matchStats — scoring", () => {
  // Anna scores 180, 100, 77 and 60; Ben misses everything.
  const game = throwAll(newGame(501), [
    treble(20), treble(20), treble(20), // Anna 180 → 321
    ...MISSED_TURN, // Ben
    treble(20), single(20), single(20), // Anna 100 → 221
    ...MISSED_TURN, // Ben
    treble(19), single(19), single(1), // Anna 77 → 144
    ...MISSED_TURN, // Ben
    single(20), single(20), single(20), // Anna 60, no longer first nine
  ]);
  const [anna, ben] = matchStats(game);

  it("averages per three darts and splits out the first nine", () => {
    expect(anna.dartsThrown).toBe(12);
    expect(anna.scoring.threeDartAverage).toBeCloseTo((180 + 100 + 77 + 60) / 4);
    expect(anna.scoring.firstNineAverage).toBeCloseTo((180 + 100 + 77) / 3);
    expect(ben.scoring.threeDartAverage).toBe(0);
    expect(ben.fun.misses).toBe(9);
  });

  it("counts score bands and treble shares", () => {
    expect(anna.scoring).toEqual(
      expect.objectContaining({ highestTurn: 180, tons: 1, tonForties: 0, maximums: 1 }),
    );
    expect(anna.scoring.t20).toEqual({ hits: 4, attempts: 9 });
    expect(anna.scoring.t19).toEqual({ hits: 1, attempts: 2 });
    expect(anna.scoring.trebles).toEqual({ hits: 5, attempts: 12 });
  });

  it("measures consistency only on turns started above 170", () => {
    // Anna's turns from 501, 321 and 221 qualify (180, 100, 77); 144 doesn't.
    const average = (180 + 100 + 77) / 3;
    const spread = Math.sqrt(
      ((180 - average) ** 2 + (100 - average) ** 2 + (77 - average) ** 2) / 3,
    );
    expect(anna.scoring.consistency).toBeCloseTo(spread);
  });
});

describe("matchStats — finishing", () => {
  it("counts darts at a double, per double, and the checkout", () => {
    const game = throwAll(newGame(40), [
      single(20), double(5), single(5), // Anna: 40 → 20 → 10 → 5
    ]);
    // 40, 20 and 10 left are each one-dart finishes (D20, D10, D5); 5 is odd.
    const [anna] = matchStats(game);
    expect(anna.finishing.checkout).toEqual({ hits: 0, attempts: 3 });
    expect(anna.finishing.doubles).toEqual([
      { value: 20, hits: 0, attempts: 1 },
      { value: 10, hits: 0, attempts: 1 },
      { value: 5, hits: 0, attempts: 1 },
    ]);
    expect(anna.finishing.missedFinishes).toEqual([{ score: 40, count: 1 }]);
  });

  it("records the highest checkout, darts to finish and busts", () => {
    const game = throwAll(newGame(141), [
      treble(20), treble(20), single(20), // Anna bust: 141 → 81 → 21 → 1 is a bust
      ...MISSED_TURN, // Ben
      treble(20), treble(19), double(12), // Anna checks out 141
    ]);
    const [anna] = matchStats(game);
    expect(anna.finishing.busts).toBe(1);
    expect(anna.finishing.highestCheckout).toBe(141);
    expect(anna.finishing.checkout).toEqual({ hits: 1, attempts: 1 });
    // The bust turn already reached 81, so the zone count starts there:
    // 81, 21 (bust turn) and 141, 81, 24 (checkout turn) = 5 darts.
    expect(anna.finishing.dartsToFinish).toBe(5);
    expect(anna.legs).toEqual(
      expect.objectContaining({ legsWon: 1, bestLeg: 6, averageLeg: 6 }),
    );
  });

  it("leaves double-only stats out under other out rules", () => {
    const [anna] = matchStats(throwAll(newGame(40, { kind: "single" }, "master"), [single(1)]));
    expect(anna.finishing.doubles).toBeNull();
    expect(anna.fun.dartsOnDoubleOne).toBeNull();
  });

  it("counts darts thrown on double one", () => {
    const [anna] = matchStats(throwAll(newGame(2), [single(1), ...MISSED_TURN, double(1)]));
    // First dart from 2 left busts (leaves 1); the next turn's D1 checks out.
    expect(anna.fun.dartsOnDoubleOne).toBe(2);
  });
});

describe("matchStats — legs and fun", () => {
  it("splits leg wins by who threw first", () => {
    const legsGame = newGame(40, { kind: "legs", legsToWin: 3 });
    const game = throwAll(legsGame, [
      double(20), // leg 0: Anna starts and wins
      double(20), // leg 1: Ben starts and wins
      ...MISSED_TURN, // leg 2: Anna starts…
      double(20), // …and Ben wins
    ]);
    const [anna, ben] = matchStats(game);
    expect(anna.legs.whenThrowingFirst).toEqual({ hits: 1, attempts: 2 });
    expect(anna.legs.whenNotThrowingFirst).toEqual({ hits: 0, attempts: 1 });
    expect(ben.legs.whenNotThrowingFirst).toEqual({ hits: 1, attempts: 2 });
  });

  it("finds a turn score that keeps coming up", () => {
    const bedAndBreakfast = [single(20), single(1), single(5)];
    const game = throwAll(newGame(501), [
      ...bedAndBreakfast,
      ...MISSED_TURN,
      ...bedAndBreakfast,
    ]);
    const [anna, ben] = matchStats(game);
    expect(anna.fun.mostCommonTurn).toEqual({ score: 26, count: 2 });
    expect(ben.fun.mostCommonTurn).toBeNull(); // a single 0 isn't a pattern
  });
});
