import { describe, expect, it } from "vitest";
import { TREBLE_TWENTY, type Dart } from "@/domain/core/dart";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { createGame, throwDart, type X01Game } from "@/domain/x01/x01Game";
import { latestTrebleTwentyHit } from "./trebleTwentyHit";

const T20 = TREBLE_TWENTY;
const S20: Dart = { value: 20, multiplier: 1 };
const D10: Dart = { value: 10, multiplier: 2 };
const MISS: Dart = { value: 0, multiplier: 1 };

const ANNA = 0;
const BEN = 1;
/** T20 from 70 leaves 10; a second one busts. */
const BUST_START = 70;

const newGame = (startScore = 501): X01Game =>
  createGame(
    { startScore, outRule: "double", format: { kind: "single" }, players: namedPlayers(["Anna", "Ben"]) },
    TEST_GAME_IDENTITY,
  );

const throwAll = (game: X01Game, darts: Dart[]) => darts.reduce(throwDart, game);

describe("latestTrebleTwentyHit", () => {
  it("is null before anything is thrown", () => {
    expect(latestTrebleTwentyHit(newGame())).toBeNull();
  });

  it("names the thrower mid-turn and on the turn-ending dart", () => {
    expect(latestTrebleTwentyHit(throwAll(newGame(), [T20]))).toBe(ANNA);
    expect(latestTrebleTwentyHit(throwAll(newGame(), [MISS, MISS, T20]))).toBe(ANNA);
    expect(latestTrebleTwentyHit(throwAll(newGame(), [MISS, MISS, MISS, T20]))).toBe(BEN);
  });

  it("ignores other darts, even ones worth as much as part of it", () => {
    expect(latestTrebleTwentyHit(throwAll(newGame(), [T20, S20]))).toBeNull();
    expect(latestTrebleTwentyHit(throwAll(newGame(), [D10]))).toBeNull();
  });

  it("ignores a T20 that busts", () => {
    expect(latestTrebleTwentyHit(throwAll(newGame(BUST_START), [T20, T20]))).toBeNull();
  });
});
