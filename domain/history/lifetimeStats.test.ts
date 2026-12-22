import { describe, expect, it } from "vitest";
import type { Dart, Multiplier } from "@/domain/core/dart";
import type { PlayerRef } from "@/domain/core/players";
import { createKillerGame, throwKillerDart, type KillerGame } from "@/domain/killer/killerGame";
import { namedPlayers } from "@/domain/testing/testFixtures";
import { createGame, finishGame, throwDart, type X01Game } from "@/domain/x01/x01Game";
import type { SavedGame } from "./gameHistory";
import { lifetimeDarts, lifetimeStats } from "./lifetimeStats";

const dart = (value: number, multiplier: Multiplier = 1): Dart => ({ value, multiplier });
const MISS = dart(0);
const MISSED_TURN = [MISS, MISS, MISS];
const T20 = dart(20, 3);
const D20 = dart(20, 2);

const ANNA_AND_BEN = namedPlayers(["Anna", "Ben"]);
const [ANNA] = ANNA_AND_BEN;

const OLDEST = "2026-12-01T19:00:00.000Z";
const MIDDLE = "2026-12-01T20:00:00.000Z";
const NEWER = "2026-12-08T20:00:00.000Z";
const NEWEST = "2026-12-15T20:00:00.000Z";

/** A finished X01 game; `startScore` and the darts decide who checks out. */
function x01Game(id: string, players: PlayerRef[], startScore: number, darts: Dart[]): X01Game {
  const game = createGame(
    { startScore, outRule: "double", format: { kind: "single" }, players },
    { id, startedAt: OLDEST },
  );
  return finishGame(darts.reduce(throwDart, game));
}

/** Anna, Ben and Cid; Anna builds to 5 health and the one-round limit ends it with her ahead. */
function killerGame(annaOpening: Dart[] = [dart(14, 3), MISS, MISS]): KillerGame {
  const game = createKillerGame(
    { rules: { variant: "casual", roundLimit: 1 }, players: namedPlayers(["Anna", "Ben", "Cid"]) },
    { id: "killer", startedAt: OLDEST },
    [14, 6, 11],
  );
  return [...annaOpening, ...MISSED_TURN, ...MISSED_TURN].reduce(throwKillerDart, game);
}

/** Anna checks out 40 with her first dart; Ben never throws. */
const quickWin = x01Game("quick", ANNA_AND_BEN, 40, [D20]);
/** Anna scores 180, 60 and checks out 121 (T20 T11 D14) — nine darts, 361 points. */
const nineDarter = x01Game("nine", ANNA_AND_BEN, 361, [
  T20, T20, T20,
  ...MISSED_TURN,
  dart(20), dart(20), dart(20),
  ...MISSED_TURN,
  T20, dart(11, 3), dart(14, 2),
]);
/** Practice on her own: nobody to beat. */
const solo = x01Game("solo", [ANNA], 40, [D20]);

const HISTORY: SavedGame[] = [
  { game: killerGame(), finishedAt: NEWEST },
  { game: solo, finishedAt: NEWER },
  { game: nineDarter, finishedAt: MIDDLE },
  { game: quickWin, finishedAt: OLDEST },
];

describe("lifetimeStats — players", () => {
  const { players } = lifetimeStats(HISTORY);
  const [anna, ben, cid] = players;

  it("lists everyone once, most games first", () => {
    expect(players.map((player) => [player.player.name, player.gamesPlayed])).toEqual([
      ["Anna", 4],
      ["Ben", 3],
      ["Cid", 1],
    ]);
    expect(anna.killerGames).toBe(1);
  });

  it("counts wins only in games against someone else", () => {
    expect(anna.wins).toEqual({ hits: 3, attempts: 3 });
    expect(ben.wins).toEqual({ hits: 0, attempts: 3 });
    expect(cid.x01).toBeNull();
  });

  it("leaves a shared first place out of everyone's win rate", () => {
    // Nobody hits anything, so all three end the one round level on health.
    const tied = { game: killerGame(MISSED_TURN), finishedAt: NEWEST };
    const [annaAfter, benAfter] = lifetimeStats([tied, ...HISTORY]).players;
    expect(annaAfter.gamesPlayed).toBe(5);
    expect(annaAfter.wins).toEqual(anna.wins);
    expect(benAfter.wins).toEqual(ben.wins);
  });

  it("adds X01 games up, with the average over every dart", () => {
    expect(anna.x01).toMatchObject({
      games: 3,
      dartsThrown: 11,
      pointsScored: 441,
      highestTurn: 180,
      maximums: 1,
      highestCheckout: 121,
      bestLeg: 1,
      legsWon: 3,
      checkout: { hits: 3, attempts: 3 },
    });
    expect(anna.x01?.threeDartAverage).toBeCloseTo((441 / 11) * 3);
  });

  it("takes the best game average only from games long enough", () => {
    expect(anna.x01?.bestGameAverage).toBeCloseTo((361 / 9) * 3);
    expect(ben.x01?.bestGameAverage).toBeNull();
  });

  it("merges the doubles from every double-out game", () => {
    expect(anna.x01?.doubles).toEqual([
      { value: 20, hits: 2, attempts: 2 },
      { value: 14, hits: 1, attempts: 1 },
    ]);
  });

  it("goes by player ID and uses the name from the latest game", () => {
    const renamed = { id: ANNA.id, name: "Anna K." };
    const latest = x01Game("renamed", [renamed], 40, [D20]);
    const [player] = lifetimeStats([{ game: latest, finishedAt: NEWEST }, ...HISTORY]).players;
    expect(player.player).toEqual(renamed);
    expect(player.gamesPlayed).toBe(5);
  });
});

describe("lifetimeStats — overall", () => {
  const { overall } = lifetimeStats(HISTORY);

  it("counts games, days and darts across modes", () => {
    expect(overall).toMatchObject({
      gamesPlayed: 4,
      x01Games: 3,
      killerGames: 1,
      daysPlayed: 3,
      firstGameAt: OLDEST,
      // Anna 11 + Ben 6 in X01, 9 in Killer.
      dartsThrown: 26,
      maximums: 1,
    });
  });

  it("names the record holders", () => {
    expect(overall.records.highestCheckout).toEqual({ value: 121, names: ["Anna"] });
    expect(overall.records.bestLeg).toEqual({ value: 1, names: ["Anna"] });
    expect(overall.records.mostWins).toEqual({ value: 3, names: ["Anna"] });
    expect(overall.records.bestGameAverage?.value).toBeCloseTo((361 / 9) * 3);
  });

  it("shares a tied record", () => {
    const benQuickWin = x01Game("ben", [...ANNA_AND_BEN].reverse(), 40, [D20]);
    const { records } = lifetimeStats([{ game: benQuickWin, finishedAt: NEWEST }, ...HISTORY]).overall;
    expect(records.bestLeg).toEqual({ value: 1, names: ["Anna", "Ben"] });
  });

  it("is empty with no history", () => {
    const empty = lifetimeStats([]);
    expect(empty.players).toEqual([]);
    expect(empty.overall).toMatchObject({ gamesPlayed: 0, firstGameAt: null });
    expect(empty.overall.records).toEqual({
      highestCheckout: null,
      bestGameAverage: null,
      bestLeg: null,
      mostWins: null,
    });
  });
});

describe("lifetimeDarts", () => {
  it("collects a player's X01 darts from every game", () => {
    expect(lifetimeDarts(HISTORY, ANNA.id)).toHaveLength(11);
    expect(lifetimeDarts(HISTORY, "nobody")).toEqual([]);
  });
});
