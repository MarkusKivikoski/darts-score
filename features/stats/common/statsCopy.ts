// Turns stats into rows of text for the stats screen, in the language of the
// messages passed in. The numbers come from `x01Stats.ts`.

import { BULL_VALUE, dartLabel, type Dart } from "@/domain/core/dart";
import { MAX_CHECKOUT, MAXIMUM } from "@/domain/x01/x01Rules";
import {
  FINISH_ZONE,
  TON,
  TON_FORTY,
  type PlayerStats,
  type Ratio,
  type ScoreCount,
} from "@/domain/x01/x01Stats";
import type { Messages } from "@/shared/i18n/messages";

/** Shown for a stat with no value yet. */
export const EMPTY = "—";
const AVERAGE_DECIMALS = 1;

export type StatRow = { label: string; value: string; hint?: string };
export type StatGroup = { title: string; rows: StatRow[] };

export const formatAverage = (value: number | null, messages: Messages) =>
  messages.format.decimal(value, AVERAGE_DECIMALS) ?? EMPTY;
export const formatCount = (value: number | null) => (value === null ? EMPTY : String(value));

export function formatRatio({ hits, attempts }: Ratio, messages: Messages): string {
  const percent = messages.format.percent(hits, attempts);
  return percent ? `${percent} (${hits}/${attempts})` : EMPTY;
}

export function formatDarts(value: number | null, messages: Messages): string {
  if (value === null) return EMPTY;
  const decimals = Number.isInteger(value) ? 0 : AVERAGE_DECIMALS;
  return messages.stats.darts(messages.format.decimal(value, decimals) ?? EMPTY, value);
}

const formatScoreCounts = (scores: ScoreCount[]) =>
  scores.length > 0 ? scores.map(({ score, count }) => `${score} ×${count}`).join(" · ") : EMPTY;

/** "Triple 20", "Single 5", "Bullseye" — darts terms, so the same in every language. */
export function areaName(dart: Dart): string {
  if (dart.value === BULL_VALUE) return dart.multiplier === 2 ? "Bullseye" : "Outer bull";
  const ring = dart.multiplier === 3 ? "Triple" : dart.multiplier === 2 ? "Double" : "Single";
  return `${ring} ${dart.value}`;
}

/** "T20", "S20", "Bull" — compact, and never just a bare number. */
export const areaShortLabel = (dart: Dart): string =>
  dart.multiplier === 1 && dart.value !== BULL_VALUE ? `S${dart.value}` : dartLabel(dart);

export const doubleLabel = (value: number): string =>
  value === BULL_VALUE ? "Bull" : `D${value}`;

export const hitsLabel = (count: number, total: number, messages: Messages): string =>
  messages.stats.hits(count, messages.format.percent(count, total) ?? EMPTY);

export function statTiles(stats: PlayerStats, messages: Messages): StatRow[] {
  const { labels } = messages.stats;
  const { checkout } = stats.finishing;
  return [
    { label: labels.threeDartAverage, value: formatAverage(stats.scoring.threeDartAverage, messages) },
    { label: labels.firstNineAverage, value: formatAverage(stats.scoring.firstNineAverage, messages) },
    { label: labels.checkout, value: messages.format.percent(checkout.hits, checkout.attempts) ?? EMPTY },
    { label: labels.highestCheckout, value: formatCount(stats.finishing.highestCheckout) },
  ];
}

const TREBLE_TWENTY = { label: "T20", bed: 20 };
const TREBLE_NINETEEN = { label: "T19", bed: 19 };

export function statGroups(stats: PlayerStats, isMultiLeg: boolean, messages: Messages): StatGroup[] {
  const { scoring, finishing, legs, fun } = stats;
  const { groups, labels, hints } = messages.stats;
  const average = (value: number | null) => formatAverage(value, messages);
  const ratio = (value: Ratio) => formatRatio(value, messages);
  const darts = (value: number | null) => formatDarts(value, messages);

  const legWinRows: StatRow[] = isMultiLeg
    ? [
        { label: labels.legWinsThrowingFirst, value: ratio(legs.whenThrowingFirst) },
        { label: labels.legWinsNotThrowingFirst, value: ratio(legs.whenNotThrowingFirst) },
      ]
    : [];
  const doubleOneRows: StatRow[] =
    fun.dartsOnDoubleOne === null
      ? []
      : [{ label: labels.dartsAtDoubleOne, value: String(fun.dartsOnDoubleOne), hint: hints.stuckOnTwo }];

  return [
    {
      title: groups.scoring,
      rows: [
        { label: labels.threeDartAverage, value: average(scoring.threeDartAverage), hint: hints.bustsCountAsZero },
        { label: labels.firstNineAverage, value: average(scoring.firstNineAverage), hint: hints.firstThreeTurns },
        { label: labels.scoringAverage, value: average(scoring.scoringAverage), hint: hints.turnsStartedAbove(FINISH_ZONE) },
        { label: labels.highestTurn, value: formatCount(scoring.highestTurn) },
        { label: String(MAXIMUM), value: String(scoring.maximums) },
        { label: `${TON_FORTY}+`, value: String(scoring.tonForties), hint: `${TON_FORTY}–${MAXIMUM - 1}` },
        { label: `${TON}+`, value: String(scoring.tons), hint: `${TON}–${TON_FORTY - 1}` },
        { label: labels.trebles, value: ratio(scoring.trebles), hint: hints.shareOfAllDarts },
        { label: labels.bedRate(TREBLE_TWENTY.label), value: ratio(scoring.t20), hint: hints.ofDartsInBed(TREBLE_TWENTY.bed) },
        { label: labels.bedRate(TREBLE_NINETEEN.label), value: ratio(scoring.t19), hint: hints.ofDartsInBed(TREBLE_NINETEEN.bed) },
        {
          label: labels.consistency,
          value: scoring.consistency === null ? EMPTY : `± ${average(scoring.consistency)}`,
          hint: hints.consistency(MAX_CHECKOUT),
        },
      ],
    },
    {
      title: groups.finishing,
      rows: [
        { label: labels.checkout, value: ratio(finishing.checkout), hint: hints.checkout },
        { label: labels.highestCheckout, value: formatCount(finishing.highestCheckout) },
        { label: labels.dartsToFinish, value: darts(finishing.dartsToFinish), hint: hints.dartsToFinish(FINISH_ZONE) },
        { label: labels.missedFinishes, value: formatScoreCounts(finishing.missedFinishes), hint: hints.missedFinishes(FINISH_ZONE) },
        { label: labels.busts, value: String(finishing.busts) },
      ],
    },
    {
      title: groups.legs,
      rows: [
        { label: labels.legsWon, value: String(legs.legsWon) },
        { label: labels.bestLeg, value: darts(legs.bestLeg) },
        { label: labels.averageLeg, value: darts(legs.averageLeg), hint: hints.averageLeg },
        ...legWinRows,
      ],
    },
    {
      title: groups.fun,
      rows: [
        {
          label: labels.mostCommonTurn,
          value: fun.mostCommonTurn ? formatScoreCounts([fun.mostCommonTurn]) : EMPTY,
        },
        ...doubleOneRows,
        { label: labels.misses, value: String(fun.misses) },
      ],
    },
  ];
}

export type ComparisonRow = {
  label: string;
  values: string[];
  /** Players holding the best value, when it isn't a tie between everyone. */
  leaderIndexes: number[];
};

type ComparisonMetric = {
  label: (messages: Messages) => string;
  pick: (stats: PlayerStats) => number | null;
  format: (value: number | null, messages: Messages) => string;
  isLowerBetter?: boolean;
};

const checkoutShare = (stats: PlayerStats): number | null => {
  const { hits, attempts } = stats.finishing.checkout;
  return attempts > 0 ? hits / attempts : null;
};

const WHOLE = 1;

const COMPARISON_METRICS: ComparisonMetric[] = [
  {
    label: (messages) => messages.stats.comparison.threeDartAverage,
    pick: (stats) => stats.scoring.threeDartAverage,
    format: formatAverage,
  },
  {
    label: (messages) => messages.stats.comparison.firstNine,
    pick: (stats) => stats.scoring.firstNineAverage,
    format: formatAverage,
  },
  {
    label: (messages) => messages.stats.comparison.checkout,
    pick: checkoutShare,
    format: (value, messages) =>
      value === null ? EMPTY : (messages.format.percent(value, WHOLE) ?? EMPTY),
  },
  {
    label: (messages) => messages.stats.comparison.highFinish,
    pick: (stats) => stats.finishing.highestCheckout,
    format: formatCount,
  },
  { label: () => String(MAXIMUM), pick: (stats) => stats.scoring.maximums, format: formatCount },
  {
    label: (messages) => messages.stats.comparison.bestLeg,
    pick: (stats) => stats.legs.bestLeg,
    format: formatCount,
    isLowerBetter: true,
  },
];

function leaders(values: (number | null)[], isLowerBetter: boolean): number[] {
  const present = values.filter((value): value is number => value !== null);
  if (present.length === 0) return [];
  const best = isLowerBetter ? Math.min(...present) : Math.max(...present);
  const leaderIndexes = values.flatMap((value, index) => (value === best ? [index] : []));
  return leaderIndexes.length === values.length ? [] : leaderIndexes;
}

export function comparisonRows(allStats: PlayerStats[], messages: Messages): ComparisonRow[] {
  return COMPARISON_METRICS.map((metric) => {
    const values = allStats.map(metric.pick);
    return {
      label: metric.label(messages),
      values: values.map((value) => metric.format(value, messages)),
      leaderIndexes: leaders(values, metric.isLowerBetter ?? false),
    };
  });
}
