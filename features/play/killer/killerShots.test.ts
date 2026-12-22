import { describe, expect, it } from "vitest";
import type { Dart, Multiplier } from "@/domain/core/dart";
import { createKillerGame, throwKillerDart, type KillerGame } from "@/domain/killer/killerGame";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import { currentTurnShots, holesOn, shotTarget } from "./killerShots";

const MISS: Dart = { value: 0, multiplier: 1 };
const TREBLE: Multiplier = 3;
const dart = (value: number, multiplier: Multiplier = 1): Dart => ({ value, multiplier });

// Anna owns 14, Ben 6, Cid 11.
const SECTORS = [14, 6, 11];
const ANNA = 0;
const BEN = 1;
const CID = 2;

const casual = (): KillerGame =>
  createKillerGame(
    { rules: { variant: "casual", roundLimit: 20 }, players: namedPlayers(["Anna", "Ben", "Cid"]) },
    TEST_GAME_IDENTITY,
    SECTORS,
  );

const throwAll = (game: KillerGame, darts: Dart[]) => darts.reduce(throwKillerDart, game);

/** Anna is a killer after round 1; Ben and Cid have built up a little. */
const annaToThrowAsKiller = () =>
  throwAll(casual(), [
    dart(14, TREBLE), MISS, MISS,
    dart(6), MISS, MISS,
    dart(11), MISS, MISS,
  ]);

const targets = (game: KillerGame) => currentTurnShots(game).map((shot) => shot.targetIndex);

describe("currentTurnShots", () => {
  it("has none before the turn's first dart", () => {
    expect(currentTurnShots(annaToThrowAsKiller())).toEqual([]);
  });

  it("lists each player a killer hits this turn, in order", () => {
    const game = throwAll(annaToThrowAsKiller(), [dart(6), dart(11)]);
    expect(targets(game)).toEqual([BEN, CID]);
  });

  it("skips misses and a killer's own number", () => {
    const game = throwAll(annaToThrowAsKiller(), [MISS, dart(14)]);
    expect(targets(game)).toEqual([]);
  });

  it("ignores a non-killer hitting someone else's number", () => {
    const game = throwAll(casual(), [dart(6)]);
    expect(targets(game)).toEqual([]);
  });

  it("clears once the turn passes", () => {
    const game = throwAll(annaToThrowAsKiller(), [dart(6), dart(11), MISS]);
    expect(game.currentPlayer).toBe(BEN);
    expect(currentTurnShots(game)).toEqual([]);
  });

  it("puts each hole in the same spot every time, inside the card", () => {
    const game = throwAll(annaToThrowAsKiller(), [dart(6), dart(6)]);
    const holes = holesOn(currentTurnShots(game), BEN);
    expect(holes).toHaveLength(2);
    expect(holesOn(currentTurnShots(game), BEN)).toEqual(holes);
    expect(holes[0]).not.toEqual(holes[1]);
    holes.forEach((hole) => {
      expect(hole.leftPercent).toBeGreaterThan(0);
      expect(hole.leftPercent).toBeLessThan(100);
      expect(hole.topPercent).toBeGreaterThan(0);
      expect(hole.topPercent).toBeLessThan(100);
    });
    expect(holesOn(currentTurnShots(game), ANNA)).toEqual([]);
  });
});

describe("shotTarget", () => {
  it("is the target of a hit or knock-out on someone else, and null otherwise", () => {
    expect(shotTarget({ kind: "hit", throwerIndex: ANNA, targetIndex: BEN, amount: 1, hasLostKillerStatus: false })).toBe(BEN);
    expect(shotTarget({ kind: "knockedOut", throwerIndex: ANNA, targetIndex: CID })).toBe(CID);
    expect(shotTarget({ kind: "knockedOut", throwerIndex: ANNA, targetIndex: ANNA })).toBeNull();
    expect(shotTarget({ kind: "becameKiller", playerIndex: ANNA })).toBeNull();
    expect(shotTarget(null)).toBeNull();
  });
});
