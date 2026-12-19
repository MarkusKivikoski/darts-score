// Labels, explanations and formatting for the stats screen. The numbers
// themselves come from `dartsStats.ts`; this file only decides how they read.

import { BULL_VALUE, dartLabel, MAX_CHECKOUT, type Dart } from "@/lib/darts";
import {
  FINISH_ZONE,
  MAXIMUM,
  TON,
  TON_FORTY,
  type PlayerStats,
  type Ratio,
  type ScoreCount,
} from "@/lib/dartsStats";
import { formatDecimal, formatPercent } from "@/lib/utils";

export const STATS_COPY = {
  openStats: "📊 Stats",
  matchStats: "📊 Match stats",
  title: "Match stats",
  back: "← Back to game",
  atAGlance: "At a glance",
  noDarts: "No darts thrown yet — stats appear after the first full turn.",
  doubles: "Doubles",
  doublesHint: "Darts thrown at each finishing double, and how many went in.",
  favourite: "Favourite",
  hotZones: "Hot zones",
  hotZonesHint: "Where the darts landed — tap an area for its count.",
  singleBedsNote: "Inner and outer singles aren't told apart, so they share a colour.",
  fewer: "Fewer",
  more: "More",
  misses: "Misses",
  mostHit: "Most hit",
};

const EMPTY = "—";
const AVERAGE_DECIMALS = 1;

export type StatRow = { label: string; value: string; hint?: string };
export type StatGroup = { title: string; rows: StatRow[] };

const formatAverage = (value: number | null) => formatDecimal(value, AVERAGE_DECIMALS) ?? EMPTY;
const formatCount = (value: number | null) => (value === null ? EMPTY : String(value));

function formatRatio({ hits, attempts }: Ratio): string {
  const percent = formatPercent(hits, attempts);
  return percent ? `${percent} (${hits}/${attempts})` : EMPTY;
}

const formatDarts = (value: number | null) =>
  value === null ? EMPTY : `${formatDecimal(value, Number.isInteger(value) ? 0 : AVERAGE_DECIMALS)} darts`;

const formatScoreCounts = (scores: ScoreCount[]) =>
  scores.length > 0 ? scores.map(({ score, count }) => `${score} ×${count}`).join(" · ") : EMPTY;

/** "Treble 20", "Single 5", "Bullseye" — for the hot-zone readout. */
export function areaName(dart: Dart): string {
  if (dart.value === BULL_VALUE) return dart.multiplier === 2 ? "Bullseye" : "Outer bull";
  const ring = dart.multiplier === 3 ? "Treble" : dart.multiplier === 2 ? "Double" : "Single";
  return `${ring} ${dart.value}`;
}

/** "T20", "S20", "Bull" — compact, and never just a bare number. */
export const areaShortLabel = (dart: Dart): string =>
  dart.multiplier === 1 && dart.value !== BULL_VALUE ? `S${dart.value}` : dartLabel(dart);

export const doubleLabel = (value: number): string =>
  value === BULL_VALUE ? "Bull" : `D${value}`;

export const hitsLabel = (count: number, total: number): string =>
  `${count} ${count === 1 ? "hit" : "hits"} (${formatPercent(count, total) ?? EMPTY} of darts)`;

export function statTiles(stats: PlayerStats): StatRow[] {
  return [
    { label: "3-dart average", value: formatAverage(stats.scoring.threeDartAverage) },
    { label: "First 9 average", value: formatAverage(stats.scoring.firstNineAverage) },
    {
      label: "Checkout",
      value:
        formatPercent(stats.finishing.checkout.hits, stats.finishing.checkout.attempts) ?? EMPTY,
    },
    { label: "Highest checkout", value: formatCount(stats.finishing.highestCheckout) },
  ];
}

export function statGroups(stats: PlayerStats, isMultiLeg: boolean): StatGroup[] {
  const { scoring, finishing, legs, fun } = stats;
  const legWinRows: StatRow[] = isMultiLeg
    ? [
        { label: "Leg wins throwing first", value: formatRatio(legs.whenThrowingFirst) },
        { label: "Leg wins not throwing first", value: formatRatio(legs.whenNotThrowingFirst) },
      ]
    : [];
  const doubleOneRows: StatRow[] =
    fun.dartsOnDoubleOne === null
      ? []
      : [{ label: "Darts at D1", value: String(fun.dartsOnDoubleOne), hint: "Stuck on 2 left" }];

  return [
    {
      title: "Scoring",
      rows: [
        { label: "3-dart average", value: formatAverage(scoring.threeDartAverage), hint: "Busts count as 0" },
        { label: "First 9 average", value: formatAverage(scoring.firstNineAverage), hint: "First three turns of each leg" },
        { label: "Scoring average", value: formatAverage(scoring.scoringAverage), hint: `Turns started above ${FINISH_ZONE} left` },
        { label: "Highest turn", value: formatCount(scoring.highestTurn) },
        { label: String(MAXIMUM), value: String(scoring.maximums) },
        { label: `${TON_FORTY}+`, value: String(scoring.tonForties), hint: `${TON_FORTY}–${MAXIMUM - 1}` },
        { label: `${TON}+`, value: String(scoring.tons), hint: `${TON}–${TON_FORTY - 1}` },
        { label: "Trebles", value: formatRatio(scoring.trebles), hint: "Share of all darts" },
        { label: "T20 rate", value: formatRatio(scoring.t20), hint: "Of darts in the 20 bed" },
        { label: "T19 rate", value: formatRatio(scoring.t19), hint: "Of darts in the 19 bed" },
        {
          label: "Consistency",
          value: scoring.consistency === null ? EMPTY : `± ${formatAverage(scoring.consistency)}`,
          hint: `How much full turns swing, above ${MAX_CHECKOUT} left — lower is steadier`,
        },
      ],
    },
    {
      title: "Finishing",
      rows: [
        { label: "Checkout", value: formatRatio(finishing.checkout), hint: "Checkouts ÷ darts thrown with a one-dart finish on" },
        { label: "Highest checkout", value: formatCount(finishing.highestCheckout) },
        { label: "Darts to finish", value: formatDarts(finishing.dartsToFinish), hint: `From first reaching ${FINISH_ZONE} or less` },
        { label: "Missed finishes", value: formatScoreCounts(finishing.missedFinishes), hint: `Scores of ${FINISH_ZONE} or less you didn't finish from` },
        { label: "Busts", value: String(finishing.busts) },
      ],
    },
    {
      title: "Legs",
      rows: [
        { label: "Legs won", value: String(legs.legsWon) },
        { label: "Best leg", value: formatDarts(legs.bestLeg) },
        { label: "Average leg", value: formatDarts(legs.averageLeg), hint: "Legs you finished" },
        ...legWinRows,
      ],
    },
    {
      title: "Fun",
      rows: [
        {
          label: "Most common turn",
          value: fun.mostCommonTurn ? formatScoreCounts([fun.mostCommonTurn]) : EMPTY,
        },
        ...doubleOneRows,
        { label: "Misses", value: String(fun.misses) },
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
  label: string;
  pick: (stats: PlayerStats) => number | null;
  format: (value: number | null) => string;
  isLowerBetter?: boolean;
};

const checkoutShare = (stats: PlayerStats): number | null => {
  const { hits, attempts } = stats.finishing.checkout;
  return attempts > 0 ? hits / attempts : null;
};

const COMPARISON_METRICS: ComparisonMetric[] = [
  { label: "3-dart avg", pick: (stats) => stats.scoring.threeDartAverage, format: formatAverage },
  { label: "First 9", pick: (stats) => stats.scoring.firstNineAverage, format: formatAverage },
  {
    label: "Checkout",
    pick: checkoutShare,
    format: (value) => (value === null ? EMPTY : (formatPercent(value, 1) ?? EMPTY)),
  },
  { label: "High finish", pick: (stats) => stats.finishing.highestCheckout, format: formatCount },
  { label: String(MAXIMUM), pick: (stats) => stats.scoring.maximums, format: formatCount },
  { label: "Best leg", pick: (stats) => stats.legs.bestLeg, format: formatCount, isLowerBetter: true },
];

function leaders(values: (number | null)[], isLowerBetter: boolean): number[] {
  const present = values.filter((value): value is number => value !== null);
  if (present.length === 0) return [];
  const best = isLowerBetter ? Math.min(...present) : Math.max(...present);
  const leaderIndexes = values.flatMap((value, index) => (value === best ? [index] : []));
  return leaderIndexes.length === values.length ? [] : leaderIndexes;
}

export function comparisonRows(allStats: PlayerStats[]): ComparisonRow[] {
  return COMPARISON_METRICS.map((metric) => {
    const values = allStats.map(metric.pick);
    return {
      label: metric.label,
      values: values.map(metric.format),
      leaderIndexes: leaders(values, metric.isLowerBetter ?? false),
    };
  });
}
