// Turns lifetime stats into rows of text for the lifetime stats screen, in
// the language of the messages passed in. The numbers come from
// `lifetimeStats.ts`; the formatting matches the single-game stats screen.

import {
  MIN_DARTS_FOR_GAME_AVERAGE,
  type OverallLifetime,
  type PlayerLifetime,
  type RecordHolders,
  type X01Lifetime,
} from "@/domain/history/lifetimeStats";
import { MAXIMUM } from "@/domain/x01/x01Rules";
import { TON, TON_FORTY } from "@/domain/x01/x01Stats";
import type { Messages } from "@/shared/i18n/messages";
import {
  EMPTY,
  formatAverage,
  formatCount,
  formatDarts,
  formatRatio,
  type StatGroup,
  type StatRow,
} from "@/features/stats/common/statsCopy";

const RECORD_NAME_SEPARATOR = ", ";
const TREBLE_TWENTY_LABEL = "T20";
const TWENTY_BED = 20;

/** A record's value, with whoever holds it as the row's second line. */
function recordRow(
  label: string,
  record: RecordHolders | null,
  format: (value: number) => string,
): StatRow {
  return record
    ? { label, value: format(record.value), hint: record.names.join(RECORD_NAME_SEPARATOR) }
    : { label, value: EMPTY };
}

export function overallTiles(overall: OverallLifetime, messages: Messages): StatRow[] {
  const { labels } = messages.lifetime;
  return [
    { label: labels.games, value: String(overall.gamesPlayed) },
    { label: labels.daysPlayed, value: String(overall.daysPlayed) },
    // Every mode — a Killer dart is still a dart thrown.
    { label: labels.dartsThrown, value: String(overall.dartsThrown) },
    { label: String(MAXIMUM), value: String(overall.maximums) },
  ];
}

export function overallGroups(
  overall: OverallLifetime,
  playerCount: number,
  messages: Messages,
): StatGroup[] {
  const { groups, labels } = messages.lifetime;
  const { records } = overall;
  return [
    {
      title: groups.games,
      rows: [
        { label: labels.x01Games, value: String(overall.x01Games) },
        { label: labels.killerGames, value: String(overall.killerGames) },
        { label: labels.players, value: String(playerCount) },
        {
          label: labels.firstGame,
          value: overall.firstGameAt ? messages.format.day(overall.firstGameAt) : EMPTY,
        },
      ],
    },
    {
      title: groups.records,
      rows: [
        recordRow(messages.stats.labels.highestCheckout, records.highestCheckout, String),
        recordRow(labels.bestGameAverage, records.bestGameAverage, (value) =>
          formatAverage(value, messages),
        ),
        recordRow(messages.stats.labels.bestLeg, records.bestLeg, (value) =>
          formatDarts(value, messages),
        ),
        recordRow(labels.mostWins, records.mostWins, String),
      ],
    },
  ];
}

export function playerTiles(lifetime: PlayerLifetime, messages: Messages): StatRow[] {
  const { wins, x01 } = lifetime;
  return [
    { label: messages.lifetime.labels.games, value: String(lifetime.gamesPlayed) },
    {
      label: messages.lifetime.labels.winRate,
      value: messages.format.percent(wins.hits, wins.attempts) ?? EMPTY,
    },
    {
      label: messages.stats.labels.threeDartAverage,
      value: formatAverage(x01?.threeDartAverage ?? null, messages),
    },
    {
      label: messages.stats.labels.highestCheckout,
      value: formatCount(x01?.highestCheckout ?? null),
    },
  ];
}

function gamesGroup(lifetime: PlayerLifetime, messages: Messages): StatGroup {
  const { groups, labels, hints } = messages.lifetime;
  return {
    title: groups.games,
    // The total is the first tile above, so the card only splits it up.
    rows: [
      { label: labels.x01Games, value: String(lifetime.x01?.games ?? 0) },
      { label: labels.killerGames, value: String(lifetime.killerGames) },
      { label: labels.wins, value: formatRatio(lifetime.wins, messages), hint: hints.wins },
    ],
  };
}

function x01Groups(x01: X01Lifetime, messages: Messages): StatGroup[] {
  const { labels, hints } = messages.stats;
  const lifetime = messages.lifetime;
  const average = (value: number | null) => formatAverage(value, messages);
  const ratio = (value: X01Lifetime["checkout"]) => formatRatio(value, messages);
  return [
    {
      title: lifetime.groups.x01Scoring,
      rows: [
        { label: labels.threeDartAverage, value: average(x01.threeDartAverage), hint: hints.bustsCountAsZero },
        {
          label: lifetime.labels.bestGameAverage,
          value: average(x01.bestGameAverage),
          hint: lifetime.hints.bestGameAverage(MIN_DARTS_FOR_GAME_AVERAGE),
        },
        { label: labels.highestTurn, value: formatCount(x01.highestTurn) },
        { label: String(MAXIMUM), value: String(x01.maximums) },
        { label: `${TON_FORTY}+`, value: String(x01.tonForties), hint: `${TON_FORTY}–${MAXIMUM - 1}` },
        { label: `${TON}+`, value: String(x01.tons), hint: `${TON}–${TON_FORTY - 1}` },
        { label: labels.trebles, value: ratio(x01.trebles), hint: hints.shareOfAllDarts },
        {
          label: labels.bedRate(TREBLE_TWENTY_LABEL),
          value: ratio(x01.t20),
          hint: hints.ofDartsInBed(TWENTY_BED),
        },
      ],
    },
    {
      title: lifetime.groups.x01Finishing,
      rows: [
        { label: labels.checkout, value: ratio(x01.checkout), hint: hints.checkout },
        { label: labels.highestCheckout, value: formatCount(x01.highestCheckout) },
        { label: labels.bestLeg, value: formatDarts(x01.bestLeg, messages) },
        { label: labels.legsWon, value: String(x01.legsWon) },
        { label: labels.busts, value: String(x01.busts) },
      ],
    },
  ];
}

/** The games card, then — once the player has finished an X01 game — scoring and finishing. */
export const playerGroups = (lifetime: PlayerLifetime, messages: Messages): StatGroup[] => [
  gamesGroup(lifetime, messages),
  ...(lifetime.x01 ? x01Groups(lifetime.x01, messages) : []),
];

export type LeaderboardRow = { id: string; name: string; games: string; wins: string; average: string };

/** One row per player for the "all players" table on the overall tab. */
export const leaderboardRows = (players: PlayerLifetime[], messages: Messages): LeaderboardRow[] =>
  players.map((lifetime) => ({
    id: lifetime.player.id,
    name: lifetime.player.name,
    games: String(lifetime.gamesPlayed),
    wins: formatRatio(lifetime.wins, messages),
    average: formatAverage(lifetime.x01?.threeDartAverage ?? null, messages),
  }));
