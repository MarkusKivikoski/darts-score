import { describe, expect, it } from "vitest";
import type { Dart, Multiplier } from "@/domain/core/dart";
import { namedPlayers, TEST_GAME_IDENTITY } from "@/domain/testing/testFixtures";
import {
  createKillerGame,
  killerPlaces,
  normalizeStoredKillerGame,
  throwKillerDart,
  type KillerGame,
} from "./killerGame";
import type { KillerRules } from "./killerRules";

const MISS: Dart = { value: 0, multiplier: 1 };
const dart = (value: number, multiplier: Multiplier = 1): Dart => ({ value, multiplier });

// Anna owns 14, Ben 6, Cid 11.
const SECTORS = [14, 6, 11];

const newGame = (rules: KillerRules, names = ["Anna", "Ben", "Cid"]): KillerGame =>
  createKillerGame({ rules, players: namedPlayers(names) }, TEST_GAME_IDENTITY, SECTORS);

const casual = (roundLimit = 20) => newGame({ variant: "casual", roundLimit });

const throwAll = (game: KillerGame, darts: Dart[]) => darts.reduce(throwKillerDart, game);
const missTurn = (game: KillerGame) => throwAll(game, [MISS, MISS, MISS]);
const healths = (game: KillerGame) => game.players.map((player) => player.health);

/** Anna becomes a killer with her first turn (T14 from 2 health). */
const annaIsKiller = () => throwAll(casual(), [dart(14, 3), MISS, MISS]);

describe("throwKillerDart", () => {
  it("starts everyone on 2 health with their own sector", () => {
    const game = casual();
    expect(healths(game)).toEqual([2, 2, 2]);
    expect(game.players.map((player) => player.sector)).toEqual(SECTORS);
  });

  it("makes a player a killer on reaching 5 health and passes the turn after three darts", () => {
    const game = annaIsKiller();
    expect(game.players[0]).toMatchObject({ health: 5, isKiller: true });
    expect(game.currentPlayer).toBe(1);
    expect(game.turns).toEqual([{ playerIndex: 0, round: 1, darts: [dart(14, 3), MISS, MISS] }]);
  });

  it("reports the hit and strips a killer who gets hit", () => {
    const benTurn = throwAll(annaIsKiller(), [dart(6, 3), MISS, MISS]); // Ben → 4, killer
    const cidTurn = missTurn(benTurn);
    const game = throwKillerDart(cidTurn, dart(6, 1)); // Anna hits Ben
    expect(game.players[1]).toMatchObject({ health: 4, isKiller: false });
    expect(game.lastEvent).toEqual({
      kind: "hit",
      throwerIndex: 0,
      targetIndex: 1,
      amount: 1,
      hasLostKillerStatus: true,
    });
  });

  it("counts rounds and steps the damage up every three rounds", () => {
    let game = annaIsKiller();
    game = missTurn(missTurn(game)); // end of round 1
    expect(game.round).toBe(2);
    for (let turn = 0; turn < 6; turn += 1) game = missTurn(game); // rounds 2 and 3
    expect(game.round).toBe(4);
    expect(game.lastEvent).toEqual({ kind: "damageUp", level: 2 });
    game = throwKillerDart(game, dart(11, 1)); // single in round 4 does 2
    expect(game.players[2].health).toBe(0);
  });

  it("drops knocked-out players from the rotation and ends with the last one standing", () => {
    let game = throwAll(annaIsKiller(), [MISS, MISS, MISS, MISS, MISS, MISS]);
    game = throwAll(game, [dart(6, 2)]); // Ben out
    expect(game.lastEvent).toEqual({ kind: "knockedOut", throwerIndex: 0, targetIndex: 1 });
    expect(game.knockoutOrder).toEqual([1]);
    game = throwAll(game, [MISS, MISS]); // Anna's turn ends, Ben is skipped
    expect(game.currentPlayer).toBe(2);
    game = throwAll(game, [MISS, MISS, MISS, dart(11, 2)]);
    expect(game.phase).toBe("finished");
    expect(game.lastEvent).toEqual({ kind: "won", playerIndex: 0 });
    expect(killerPlaces(game)).toEqual([1, 3, 2]);
  });

  it("keeps a strict killer a killer when they get hit", () => {
    const strict = newGame({ variant: "strict", lives: 3 });
    const annaTurn = throwAll(strict, [dart(14, 2), MISS, MISS]); // Anna becomes killer
    const benTurn = throwAll(annaTurn, [dart(6, 2), MISS, MISS]); // Ben becomes killer
    const cidTurn = missTurn(benTurn);
    const game = throwKillerDart(cidTurn, dart(6, 2)); // Anna hits Ben
    expect(game.players[1]).toMatchObject({ health: 2, isKiller: true });
    expect(game.lastEvent).toEqual({
      kind: "hit",
      throwerIndex: 0,
      targetIndex: 1,
      amount: 1,
      hasLostKillerStatus: false,
    });
  });

  it("ends the turn at once when a killer knocks themselves out", () => {
    const strict = newGame({ variant: "strict", lives: 1 });
    let game = throwAll(strict, [dart(14, 2)]); // Anna becomes killer
    game = throwKillerDart(game, dart(14, 2)); // …and hits her own double
    expect(game.players[0].health).toBe(0);
    expect(game.currentPlayer).toBe(1);
    expect(game.phase).toBe("playing");
  });

  it("finishes at the round limit, ranking by health with shared places", () => {
    let game = casual(1);
    game = throwAll(game, [dart(14, 2), MISS, MISS]); // Anna 4
    game = throwAll(game, [dart(6, 2), MISS, MISS]); // Ben 4
    game = missTurn(game); // Cid 2
    expect(game.phase).toBe("finished");
    expect(game.lastEvent).toEqual({ kind: "roundLimitReached" });
    expect(killerPlaces(game)).toEqual([1, 1, 3]);
  });

  it("ignores darts once the game is over", () => {
    const finished = missTurn(missTurn(missTurn(casual(1))));
    expect(throwKillerDart(finished, dart(14))).toBe(finished);
  });
});

describe("normalizeStoredKillerGame", () => {
  it("reads back a saved game without its status line", () => {
    const game = throwAll(annaIsKiller(), [dart(6, 2)]);
    const restored = normalizeStoredKillerGame(JSON.parse(JSON.stringify(game)));
    expect(restored).toEqual({ ...game, lastEvent: null });
  });

  it("rejects games with unknown rules or broken players", () => {
    expect(normalizeStoredKillerGame({ ...casual(), rules: { variant: "chaos" } })).toBeNull();
    const broken = { ...casual(), players: [{ name: "Anna" }] };
    expect(normalizeStoredKillerGame(broken)).toBeNull();
  });
});
