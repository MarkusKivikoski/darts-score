import { describe, expect, it } from "vitest";
import type { Dart, Multiplier } from "@/domain/core/dart";
import {
  applyEffect,
  damageLevel,
  dartEffect,
  drawSectors,
  type DartEffect,
  type KillerContender,
  type KillerRules,
} from "./killerRules";

const CASUAL: KillerRules = { variant: "casual", roundLimit: 20 };
const STRICT: KillerRules = { variant: "strict", lives: 3 };
const FIRST_ROUND = 1;

const dart = (value: number, multiplier: Multiplier = 1): Dart => ({ value, multiplier });

const contender = (sector: number, health: number, isKiller = false): KillerContender => ({
  sector,
  health,
  isKiller,
});

describe("damageLevel", () => {
  it("goes up every three rounds in casual and never in strict", () => {
    expect([1, 3, 4, 6, 7, 10].map((round) => damageLevel(CASUAL, round))).toEqual([
      1, 1, 2, 2, 3, 4,
    ]);
    expect(damageLevel(STRICT, 10)).toBe(1);
  });
});

describe("drawSectors", () => {
  it("gives every player a different board number", () => {
    const sectors = drawSectors(20);
    expect(new Set(sectors).size).toBe(20);
    expect(sectors.every((sector) => sector >= 1 && sector <= 20)).toBe(true);
  });
});

describe("dartEffect — casual", () => {
  const players = [contender(14, 1), contender(6, 2)];

  it("heals by the multiplier on your own sector, stopping at 5", () => {
    expect(dartEffect(players, 0, dart(14, 2), CASUAL, FIRST_ROUND)).toEqual({
      kind: "heal",
      amount: 2,
    });
    const almostKiller = [contender(14, 4), contender(6, 2)];
    expect(dartEffect(almostKiller, 0, dart(14, 3), CASUAL, FIRST_ROUND)).toEqual({
      kind: "heal",
      amount: 1,
    });
  });

  it("does nothing when a non-killer hits someone else's sector", () => {
    expect(dartEffect(players, 0, dart(6, 3), CASUAL, FIRST_ROUND)).toEqual({ kind: "none" });
  });

  it("lets a killer damage others, multiplied by the ring and the damage level", () => {
    const withKiller = [contender(14, 5, true), contender(6, 2)];
    expect(dartEffect(withKiller, 0, dart(6, 3), CASUAL, 4)).toEqual({
      kind: "damage",
      targetIndex: 1,
      amount: 6,
    });
  });

  it("makes a killer who hits their own sector damage themselves", () => {
    const withKiller = [contender(14, 5, true), contender(6, 2)];
    expect(dartEffect(withKiller, 0, dart(14, 3), CASUAL, FIRST_ROUND)).toEqual({
      kind: "damage",
      targetIndex: 0,
      amount: 3,
    });
  });

  it("ignores the sector of a player who is already out", () => {
    const withKiller = [contender(14, 5, true), contender(6, 0)];
    expect(dartEffect(withKiller, 0, dart(6), CASUAL, FIRST_ROUND)).toEqual({ kind: "none" });
  });
});

describe("dartEffect — strict", () => {
  it("only counts doubles", () => {
    const players = [contender(14, 3), contender(6, 3)];
    expect(dartEffect(players, 0, dart(14, 1), STRICT, FIRST_ROUND)).toEqual({ kind: "none" });
    expect(dartEffect(players, 0, dart(14, 3), STRICT, FIRST_ROUND)).toEqual({ kind: "none" });
    expect(dartEffect(players, 0, dart(14, 2), STRICT, FIRST_ROUND)).toEqual({
      kind: "becomeKiller",
    });
  });

  it("costs exactly one life per hit, whatever the round", () => {
    const players = [contender(14, 3, true), contender(6, 3)];
    expect(dartEffect(players, 0, dart(6, 2), STRICT, 10)).toEqual({
      kind: "damage",
      targetIndex: 1,
      amount: 1,
    });
  });
});

describe("applyEffect", () => {
  it("strips a casual killer's status on any hit and stops health at zero", () => {
    const players = [contender(14, 4, true), contender(6, 2, true)];
    const effect: DartEffect = { kind: "damage", targetIndex: 1, amount: 5 };
    const [, target] = applyEffect(players, 0, effect, CASUAL);
    expect(target).toEqual(contender(6, 0, false));
  });

  it("lets a strict killer keep their status when hit", () => {
    const players = [contender(14, 3, true), contender(6, 3, true)];
    const effect: DartEffect = { kind: "damage", targetIndex: 1, amount: 1 };
    const [, target] = applyEffect(players, 0, effect, STRICT);
    expect(target).toEqual(contender(6, 2, true));
  });

  it("makes a casual player a killer on reaching 5 health", () => {
    const players = [contender(14, 4), contender(6, 2)];
    const [thrower] = applyEffect(players, 0, { kind: "heal", amount: 1 }, CASUAL);
    expect(thrower).toEqual(contender(14, 5, true));
  });
});
