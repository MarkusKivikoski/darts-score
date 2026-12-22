import { describe, expect, it } from "vitest";
import type { Dart } from "@/domain/core/dart";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { createGame, throwDart, type X01Game } from "@/domain/x01/x01Game";
import { latestCheckoutHit } from "./checkoutHit";

const TREBLE = 3;
const DOUBLE = 2;
const SINGLE = 1;
const dart = (value: number, multiplier: Dart["multiplier"] = SINGLE): Dart => ({ value, multiplier });

const T20 = dart(20, TREBLE);
const T19 = dart(19, TREBLE);
const D12 = dart(12, DOUBLE);
const D20 = dart(20, DOUBLE);
const SINGLE_ONE = dart(1);
const MISS = dart(0);

/** 141 is T20 T19 D12; 100 is T20 D20 (double out). */
const THREE_DART_FINISH = 141;
const TWO_DART_FINISH = 100;
/** Too far out for any checkout. */
const NO_CHECKOUT_START = 501;

const newGame = (startScore: number): X01Game =>
  createGame(
    {
      startScore,
      outRule: "double",
      format: { kind: "legs", legsToWin: 2 },
      players: namedPlayers(["Anna", "Ben"]),
    },
    TEST_GAME_IDENTITY,
  );

const throwAll = (game: X01Game, darts: Dart[]) => darts.reduce(throwDart, game);

describe("latestCheckoutHit", () => {
  it("is null before anything is thrown", () => {
    expect(latestCheckoutHit(newGame(THREE_DART_FINISH))).toBeNull();
  });

  it("builds up dart by dart along a three-dart checkout", () => {
    const afterFirst = throwAll(newGame(THREE_DART_FINISH), [T20]);
    expect(latestCheckoutHit(afterFirst)).toEqual({ playerIndex: 0, dartsToFinish: 3 });

    const afterSecond = throwDart(afterFirst, T19);
    expect(latestCheckoutHit(afterSecond)).toEqual({ playerIndex: 0, dartsToFinish: 2 });

    const finished = throwDart(afterSecond, D12);
    expect(finished.legNumber).toBe(1);
    expect(latestCheckoutHit(finished)).toEqual({ playerIndex: 0, dartsToFinish: 1 });
  });

  it("counts a dart that wins the match as the finish", () => {
    const oneLegUp = throwAll(newGame(TWO_DART_FINISH), [T20, D20]);
    // Ben throws first in leg two; Anna's second checkout wins the match.
    const benMisses = throwAll(oneLegUp, [MISS, MISS, MISS]);
    const won = throwAll(benMisses, [T20, D20]);
    expect(won.phase).not.toBe("playing");
    expect(latestCheckoutHit(won)).toEqual({ playerIndex: 0, dartsToFinish: 1 });
  });

  it("follows the route the hint shows after a missed dart", () => {
    // Missing the first dart of 100 leaves 2 darts: T20 D20 is still on.
    const missed = throwAll(newGame(TWO_DART_FINISH), [MISS]);
    expect(latestCheckoutHit(missed)).toBeNull();
    expect(latestCheckoutHit(throwDart(missed, T20))).toEqual({ playerIndex: 0, dartsToFinish: 2 });
  });

  it("ignores darts off the suggested targets", () => {
    expect(latestCheckoutHit(throwAll(newGame(TWO_DART_FINISH), [SINGLE_ONE]))).toBeNull();
  });

  it("ignores a turn that passes without finishing, and a bust", () => {
    const passed = throwAll(newGame(THREE_DART_FINISH), [T20, MISS, MISS]);
    expect(passed.currentPlayer).toBe(1);
    expect(latestCheckoutHit(passed)).toBeNull();

    const bust = throwAll(newGame(TWO_DART_FINISH), [T20, T20]);
    expect(latestCheckoutHit(bust)).toBeNull();
  });

  it("ignores scoring darts when no checkout is on", () => {
    expect(latestCheckoutHit(throwAll(newGame(NO_CHECKOUT_START), [T20]))).toBeNull();
  });
});
