// Per-player statistics for one game, derived entirely from the logged turns
// (via `replayTurns`). Nothing here is stored, so undo needs no special care.

import { BULL_VALUE, MISS_VALUE, type Dart } from "@/domain/core/dart";
import type { X01Game } from "./x01Game";
import { completedLegs, replayTurns, type CompletedLeg, type ReplayedTurn } from "./x01Replay";
import { isOneDartFinish, MAX_CHECKOUT, MAXIMUM } from "./x01Rules";

/** Averages are quoted per three darts (one full turn). */
const DARTS_PER_AVERAGE = 3;
/** A player's first three turns of a leg are the "first nine" darts. */
const FIRST_NINE_TURNS = 3;
export const TON = 100;
export const TON_FORTY = 140;
/** At or below this many points left, a player is finishing rather than scoring. */
export const FINISH_ZONE = 100;
/** Double out on 2 left: only D1 finishes. */
const DOUBLE_ONE_REMAINING = 2;
const BULLSEYE_SCORE = 50;
const LOWEST_FINISHABLE = 2;
/** A turn score must come up at least this often to be called "most common". */
const MIN_COMMON_TURN_REPEATS = 2;
export const MISSED_FINISH_LIMIT = 3;
const FAVOURITE_TREBLES = { t20: 20, t19: 19 } as const;

export type Ratio = { hits: number; attempts: number };
export type ScoreCount = { score: number; count: number };
/** `value` is the double's number: 1–20, or 25 for the bullseye. */
export type DoubleTally = { value: number; hits: number; attempts: number };

export type PlayerStats = {
  dartsThrown: number;
  /** Busts count as 0 — what the three-dart average is worked out from. */
  pointsScored: number;
  scoring: {
    threeDartAverage: number | null;
    firstNineAverage: number | null;
    /** Average for turns started above FINISH_ZONE. */
    scoringAverage: number | null;
    highestTurn: number | null;
    /** Exclusive bands, as darts scoreboards count them: 100–139, 140–179, 180. */
    tons: number;
    tonForties: number;
    maximums: number;
    trebles: Ratio;
    t20: Ratio;
    t19: Ratio;
    /** Standard deviation of full turns started above MAX_CHECKOUT. */
    consistency: number | null;
  };
  finishing: {
    /** Checkouts ÷ darts thrown when one dart could finish. */
    checkout: Ratio;
    highestCheckout: number | null;
    /** Average darts from first reaching FINISH_ZONE to the checkout. */
    dartsToFinish: number | null;
    /** Double out only — the out rule decides what counts as a target. */
    doubles: DoubleTally[] | null;
    missedFinishes: ScoreCount[];
    busts: number;
  };
  legs: {
    legsWon: number;
    bestLeg: number | null;
    averageLeg: number | null;
    whenThrowingFirst: Ratio;
    whenNotThrowingFirst: Ratio;
  };
  fun: {
    mostCommonTurn: ScoreCount | null;
    /** Double out only. */
    dartsOnDoubleOne: number | null;
    misses: number;
  };
};

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);
const mean = (values: number[]): number | null =>
  values.length > 0 ? sum(values) / values.length : null;
const highest = (values: number[]): number | null =>
  values.length > 0 ? Math.max(...values) : null;
const lowest = (values: number[]): number | null =>
  values.length > 0 ? Math.min(...values) : null;

function standardDeviation(values: number[]): number | null {
  const average = mean(values);
  if (average === null || values.length < 2) return null;
  return Math.sqrt(mean(values.map((value) => (value - average) ** 2)) ?? 0);
}

/** Points per three darts, or null when no darts were thrown. */
export const threeDartAverage = (points: number, dartCount: number): number | null =>
  dartCount > 0 ? (points / dartCount) * DARTS_PER_AVERAGE : null;

const pointsScored = (turns: ReplayedTurn[]): number => sum(turns.map((turn) => turn.scored));

const averagePerTurn = (turns: ReplayedTurn[]): number | null =>
  threeDartAverage(pointsScored(turns), sum(turns.map((turn) => turn.darts.length)));

const countWhere = <Item>(items: Item[], predicate: (item: Item) => boolean): number =>
  items.filter(predicate).length;

function segmentTrebles(darts: Dart[], value: number): Ratio {
  const inSegment = darts.filter((dart) => dart.value === value);
  return { hits: countWhere(inSegment, (dart) => dart.multiplier === 3), attempts: inSegment.length };
}

/** Most frequent first, then the higher score. */
function rankCounts(scores: number[]): ScoreCount[] {
  const counts = new Map<number, number>();
  scores.forEach((score) => counts.set(score, (counts.get(score) ?? 0) + 1));
  return [...counts.entries()]
    .map(([score, count]) => ({ score, count }))
    .sort((first, second) => second.count - first.count || second.score - first.score);
}

const doubleTarget = (remaining: number): number =>
  remaining === BULLSEYE_SCORE ? BULL_VALUE : remaining / 2;

function doublesTally(turns: ReplayedTurn[]): DoubleTally[] {
  const tallies = new Map<number, DoubleTally>();
  for (const { dart, remainingBefore } of turns.flatMap((turn) => turn.darts)) {
    if (!isOneDartFinish(remainingBefore, "double")) continue;
    const value = doubleTarget(remainingBefore);
    const tally = tallies.get(value) ?? { value, hits: 0, attempts: 0 };
    tally.attempts += 1;
    if (dart.value === value && dart.multiplier === 2) tally.hits += 1;
    tallies.set(value, tally);
  }
  return [...tallies.values()].sort(byMostAttempted);
}

/** The doubles aimed at most first, then the higher double. */
export const byMostAttempted = (first: DoubleTally, second: DoubleTally): number =>
  second.attempts - first.attempts || second.value - first.value;

/** Each leg the player checked out, as the list of their darts in that leg. */
function checkedOutLegs(turns: ReplayedTurn[]): ReplayedTurn[][] {
  const finishedLegNumbers = turns.filter((turn) => turn.isCheckout).map((turn) => turn.legNumber);
  return finishedLegNumbers.map((legNumber) => turns.filter((turn) => turn.legNumber === legNumber));
}

function dartsFromFinishZone(legTurns: ReplayedTurn[]): number {
  const legDarts = legTurns.flatMap((turn) => turn.darts);
  const firstInZone = legDarts.findIndex((dart) => dart.remainingBefore <= FINISH_ZONE);
  return firstInZone < 0 ? 0 : legDarts.length - firstInZone;
}

function legWinRatio(legs: CompletedLeg[], playerIndex: number): Ratio {
  return { hits: countWhere(legs, (leg) => leg.winnerIndex === playerIndex), attempts: legs.length };
}

function playerStats(
  turns: ReplayedTurn[],
  legs: CompletedLeg[],
  game: X01Game,
  playerIndex: number,
): PlayerStats {
  const darts = turns.flatMap((turn) => turn.darts);
  const plainDarts = darts.map((replayed) => replayed.dart);
  const fullTurns = turns.filter((turn) => !turn.isBust && turn.darts.length === DARTS_PER_AVERAGE);
  const finishedLegs = checkedOutLegs(turns);
  const legLengths = finishedLegs.map((legTurns) => sum(legTurns.map((turn) => turn.darts.length)));
  const isDoubleOut = game.outRule === "double";
  const commonTurn = rankCounts(fullTurns.map((turn) => turn.scored))[0];

  return {
    dartsThrown: darts.length,
    pointsScored: pointsScored(turns),
    scoring: {
      threeDartAverage: averagePerTurn(turns),
      firstNineAverage: averagePerTurn(turns.filter((turn) => turn.turnInLeg < FIRST_NINE_TURNS)),
      scoringAverage: averagePerTurn(turns.filter((turn) => turn.startRemaining > FINISH_ZONE)),
      highestTurn: highest(turns.map((turn) => turn.scored)),
      tons: countWhere(turns, (turn) => turn.scored >= TON && turn.scored < TON_FORTY),
      tonForties: countWhere(turns, (turn) => turn.scored >= TON_FORTY && turn.scored < MAXIMUM),
      maximums: countWhere(turns, (turn) => turn.scored === MAXIMUM),
      trebles: { hits: countWhere(plainDarts, (dart) => dart.multiplier === 3), attempts: darts.length },
      t20: segmentTrebles(plainDarts, FAVOURITE_TREBLES.t20),
      t19: segmentTrebles(plainDarts, FAVOURITE_TREBLES.t19),
      consistency: standardDeviation(
        fullTurns.filter((turn) => turn.startRemaining > MAX_CHECKOUT).map((turn) => turn.scored),
      ),
    },
    finishing: {
      checkout: {
        hits: countWhere(turns, (turn) => turn.isCheckout),
        attempts: countWhere(darts, (dart) => isOneDartFinish(dart.remainingBefore, game.outRule)),
      },
      highestCheckout: highest(turns.filter((turn) => turn.isCheckout).map((turn) => turn.startRemaining)),
      dartsToFinish: mean(finishedLegs.map(dartsFromFinishZone)),
      doubles: isDoubleOut ? doublesTally(turns) : null,
      missedFinishes: rankCounts(
        turns
          .filter(
            (turn) =>
              !turn.isCheckout &&
              turn.startRemaining <= FINISH_ZONE &&
              turn.startRemaining >= LOWEST_FINISHABLE,
          )
          .map((turn) => turn.startRemaining),
      ).slice(0, MISSED_FINISH_LIMIT),
      busts: countWhere(turns, (turn) => turn.isBust),
    },
    legs: {
      legsWon: countWhere(turns, (turn) => turn.isLegWin),
      bestLeg: lowest(legLengths),
      averageLeg: mean(legLengths),
      whenThrowingFirst: legWinRatio(
        legs.filter((leg) => leg.starterIndex === playerIndex),
        playerIndex,
      ),
      whenNotThrowingFirst: legWinRatio(
        legs.filter((leg) => leg.starterIndex !== playerIndex),
        playerIndex,
      ),
    },
    fun: {
      mostCommonTurn:
        commonTurn && commonTurn.count >= MIN_COMMON_TURN_REPEATS ? commonTurn : null,
      dartsOnDoubleOne: isDoubleOut
        ? countWhere(darts, (dart) => dart.remainingBefore === DOUBLE_ONE_REMAINING)
        : null,
      misses: countWhere(plainDarts, (dart) => dart.value === MISS_VALUE),
    },
  };
}

/** Stats for every player, in player order — replays the game once. */
export function matchStats(game: X01Game): PlayerStats[] {
  const turns = replayTurns(game);
  const legs = completedLegs(game, turns);
  return game.players.map((_, playerIndex) =>
    playerStats(
      turns.filter((turn) => turn.playerIndex === playerIndex),
      legs,
      game,
      playerIndex,
    ),
  );
}

/** Every dart a player has thrown this game, for the hot-zone board. */
export const playerDarts = (game: X01Game, playerIndex: number): Dart[] =>
  game.turns
    .filter((turn) => turn.playerIndex === playerIndex)
    .flatMap((turn) => turn.darts);

/** The double hit most often (ties go to the better hit rate), or null if none was hit. */
export function favouriteDouble(doubles: DoubleTally[]): number | null {
  const hitDoubles = doubles.filter((tally) => tally.hits > 0);
  const [favourite] = [...hitDoubles].sort(
    (first, second) =>
      second.hits - first.hits || second.hits / second.attempts - first.hits / first.attempts,
  );
  return favourite?.value ?? null;
}
