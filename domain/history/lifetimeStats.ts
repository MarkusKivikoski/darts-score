// Lifetime numbers, derived from the saved history of finished games: one
// set per player (matched by player ID, so a player is the same person in
// every game) and one for everything together. Nothing here is stored —
// delete a game from history and it drops out of every total.

import type { Dart } from "@/domain/core/dart";
import type { PlayerRef } from "@/domain/core/players";
import { dartsThrown } from "@/domain/game/gameMode";
import {
  byMostAttempted,
  matchStats,
  playerDarts,
  threeDartAverage,
  type DoubleTally,
  type PlayerStats,
  type Ratio,
} from "@/domain/x01/x01Stats";
import { localDayKey, soleWinnerIndex, type SavedGame } from "./gameHistory";

/** Fewer darts than this (a one-dart checkout, say) is too short a game to set an average record. */
export const MIN_DARTS_FOR_GAME_AVERAGE = 9;

export type X01Lifetime = {
  games: number;
  dartsThrown: number;
  pointsScored: number;
  threeDartAverage: number | null;
  /** The best single-game average from at least MIN_DARTS_FOR_GAME_AVERAGE darts. */
  bestGameAverage: number | null;
  highestTurn: number | null;
  maximums: number;
  tonForties: number;
  tons: number;
  trebles: Ratio;
  t20: Ratio;
  checkout: Ratio;
  highestCheckout: number | null;
  legsWon: number;
  bestLeg: number | null;
  busts: number;
  /** Every finishing double tried in double-out games; empty if there were none. */
  doubles: DoubleTally[];
};

export type PlayerLifetime = {
  player: PlayerRef;
  gamesPlayed: number;
  killerGames: number;
  /** Only games against someone else with an outright winner count — not solo games or shared firsts. */
  wins: Ratio;
  /** Null until the player has finished an X01 game. */
  x01: X01Lifetime | null;
};

/** Everyone who shares the best value, so a tie isn't settled by list order. */
export type RecordHolders = { value: number; names: string[] };

export type OverallLifetime = {
  gamesPlayed: number;
  x01Games: number;
  killerGames: number;
  daysPlayed: number;
  /** When the oldest game in history finished; null with no history. */
  firstGameAt: string | null;
  /** Darts in every mode. */
  dartsThrown: number;
  maximums: number;
  records: {
    highestCheckout: RecordHolders | null;
    bestGameAverage: RecordHolders | null;
    bestLeg: RecordHolders | null;
    mostWins: RecordHolders | null;
  };
};

export type LifetimeStats = { overall: OverallLifetime; players: PlayerLifetime[] };

const NO_RATIO: Ratio = { hits: 0, attempts: 0 };

const EMPTY_X01: X01Lifetime = {
  games: 0,
  dartsThrown: 0,
  pointsScored: 0,
  threeDartAverage: null,
  bestGameAverage: null,
  highestTurn: null,
  maximums: 0,
  tonForties: 0,
  tons: 0,
  trebles: NO_RATIO,
  t20: NO_RATIO,
  checkout: NO_RATIO,
  highestCheckout: null,
  legsWon: 0,
  bestLeg: null,
  busts: 0,
  doubles: [],
};

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const addRatios = (first: Ratio, second: Ratio): Ratio => ({
  hits: first.hits + second.hits,
  attempts: first.attempts + second.attempts,
});

/** The better of two values that may be missing; `isLowerBetter` for "fewest darts" records. */
function better(first: number | null, second: number | null, isLowerBetter = false): number | null {
  if (first === null) return second;
  if (second === null) return first;
  return isLowerBetter ? Math.min(first, second) : Math.max(first, second);
}

function mergeDoubles(lifetime: DoubleTally[], game: DoubleTally[] | null): DoubleTally[] {
  if (!game || game.length === 0) return lifetime;
  const byValue = new Map(lifetime.map((tally) => [tally.value, tally]));
  for (const tally of game) {
    const known = byValue.get(tally.value);
    byValue.set(tally.value, known ? { ...addRatios(known, tally), value: tally.value } : tally);
  }
  return [...byValue.values()].sort(byMostAttempted);
}

/** One more X01 game's stats added to a player's lifetime totals. */
export function addX01Game(lifetime: X01Lifetime | null, game: PlayerStats): X01Lifetime {
  const totals = lifetime ?? EMPTY_X01;
  const { scoring, finishing, legs } = game;
  const darts = totals.dartsThrown + game.dartsThrown;
  const points = totals.pointsScored + game.pointsScored;
  const gameAverage =
    game.dartsThrown >= MIN_DARTS_FOR_GAME_AVERAGE ? scoring.threeDartAverage : null;
  return {
    games: totals.games + 1,
    dartsThrown: darts,
    pointsScored: points,
    threeDartAverage: threeDartAverage(points, darts),
    bestGameAverage: better(totals.bestGameAverage, gameAverage),
    highestTurn: better(totals.highestTurn, scoring.highestTurn),
    maximums: totals.maximums + scoring.maximums,
    tonForties: totals.tonForties + scoring.tonForties,
    tons: totals.tons + scoring.tons,
    trebles: addRatios(totals.trebles, scoring.trebles),
    t20: addRatios(totals.t20, scoring.t20),
    checkout: addRatios(totals.checkout, finishing.checkout),
    highestCheckout: better(totals.highestCheckout, finishing.highestCheckout),
    legsWon: totals.legsWon + legs.legsWon,
    bestLeg: better(totals.bestLeg, legs.bestLeg, true),
    busts: totals.busts + finishing.busts,
    doubles: mergeDoubles(totals.doubles, finishing.doubles),
  };
}

const emptyPlayerLifetime = ({ id, name }: PlayerRef): PlayerLifetime => ({
  player: { id, name },
  gamesPlayed: 0,
  killerGames: 0,
  wins: NO_RATIO,
  x01: null,
});

/** Most games first, then by name. */
const byMostGames = (first: PlayerLifetime, second: PlayerLifetime): number =>
  second.gamesPlayed - first.gamesPlayed || first.player.name.localeCompare(second.player.name);

/**
 * Every player in history with their lifetime totals. History is newest
 * first, so a player's name is the one they had in their latest game.
 */
function playerLifetimes(history: SavedGame[]): PlayerLifetime[] {
  const byPlayerId = new Map<string, PlayerLifetime>();
  for (const { game } of history) {
    const winnerIndex = soleWinnerIndex(game);
    // A solo game has nobody to beat, and a shared first place (Killer) is
    // nobody's win and nobody's loss — neither counts towards the win rate.
    const isContest = game.players.length > 1 && winnerIndex !== null;
    const x01Stats = game.mode === "x01" ? matchStats(game) : null;
    game.players.forEach((player, playerIndex) => {
      const lifetime = byPlayerId.get(player.id) ?? emptyPlayerLifetime(player);
      const gameWin: Ratio = { hits: playerIndex === winnerIndex ? 1 : 0, attempts: 1 };
      byPlayerId.set(player.id, {
        ...lifetime,
        gamesPlayed: lifetime.gamesPlayed + 1,
        killerGames: lifetime.killerGames + (game.mode === "killer" ? 1 : 0),
        wins: isContest ? addRatios(lifetime.wins, gameWin) : lifetime.wins,
        x01: x01Stats ? addX01Game(lifetime.x01, x01Stats[playerIndex]) : lifetime.x01,
      });
    });
  }
  return [...byPlayerId.values()].sort(byMostGames);
}

function recordHolders(
  players: PlayerLifetime[],
  pick: (player: PlayerLifetime) => number | null,
  isLowerBetter = false,
): RecordHolders | null {
  const entries = players.flatMap((player) => {
    const value = pick(player);
    return value === null ? [] : [{ name: player.player.name, value }];
  });
  const best = entries.reduce<number | null>(
    (current, entry) => better(current, entry.value, isLowerBetter),
    null,
  );
  if (best === null) return null;
  return { value: best, names: entries.filter((entry) => entry.value === best).map((entry) => entry.name) };
}

function overallLifetime(history: SavedGame[], players: PlayerLifetime[]): OverallLifetime {
  const finishTimes = history.map((saved) => saved.finishedAt).sort();
  const x01Games = history.filter((saved) => saved.game.mode === "x01").length;
  return {
    gamesPlayed: history.length,
    x01Games,
    killerGames: history.length - x01Games,
    daysPlayed: new Set(finishTimes.map(localDayKey)).size,
    firstGameAt: finishTimes.at(0) ?? null,
    dartsThrown: sum(history.map((saved) => dartsThrown(saved.game))),
    maximums: sum(players.map((player) => player.x01?.maximums ?? 0)),
    records: {
      highestCheckout: recordHolders(players, (player) => player.x01?.highestCheckout ?? null),
      bestGameAverage: recordHolders(players, (player) => player.x01?.bestGameAverage ?? null),
      bestLeg: recordHolders(players, (player) => player.x01?.bestLeg ?? null, true),
      mostWins: recordHolders(players, (player) => player.wins.hits || null),
    },
  };
}

/** Lifetime totals for every player in history and for all games together. */
export function lifetimeStats(history: SavedGame[]): LifetimeStats {
  const players = playerLifetimes(history);
  return { overall: overallLifetime(history, players), players };
}

/** Every X01 dart a player has thrown in saved games, for the lifetime hot-zone board. */
export const lifetimeDarts = (history: SavedGame[], playerId: string): Dart[] =>
  history.flatMap(({ game }) => {
    if (game.mode !== "x01") return [];
    const playerIndex = game.players.findIndex((player) => player.id === playerId);
    return playerIndex < 0 ? [] : playerDarts(game, playerIndex);
  });
