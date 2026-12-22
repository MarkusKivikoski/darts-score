// Saved history of finished games: validation of what's read back, the list
// operations, a row summary for the history screen, and backup files.

import { normalizeStoredGame, type Game } from "@/domain/game/gameMode";
import { killerPlaces, type KillerGame } from "@/domain/killer/killerGame";
import type { X01Game } from "@/domain/x01/x01Game";
import { matchStats } from "@/domain/x01/x01Stats";
import { asRecord, asString } from "@/shared/lib/parsing";

/** A finished game; `game.id` identifies it. */
export type SavedGame = { game: Game; finishedAt: string };

export const EMPTY_HISTORY: SavedGame[] = [];

const BACKUP_FORMAT = "darts-score-history";
const BACKUP_VERSION = 1;

const byNewestFirst = (first: SavedGame, second: SavedGame) =>
  second.finishedAt.localeCompare(first.finishedAt);

function normalizeSavedGame(stored: unknown): SavedGame | null {
  const record = asRecord(stored);
  const game = normalizeStoredGame(record?.game);
  const finishedAt = asString(record?.finishedAt, "");
  if (!game || game.phase !== "finished" || Number.isNaN(Date.parse(finishedAt))) return null;
  return { game, finishedAt };
}

/** Saved history (or a backup's games): finished games only, one per ID, newest first. */
export function normalizeHistory(stored: unknown): SavedGame[] {
  if (!Array.isArray(stored)) return EMPTY_HISTORY;
  const seenIds = new Set<string>();
  const history: SavedGame[] = [];
  for (const entry of stored) {
    const saved = normalizeSavedGame(entry);
    if (!saved || seenIds.has(saved.game.id)) continue;
    seenIds.add(saved.game.id);
    history.push(saved);
  }
  return history.sort(byNewestFirst);
}

/** Add a finished game, replacing an earlier save of the same game (e.g. after an undo). */
export const saveGame = (history: SavedGame[], game: Game, finishedAt: string): SavedGame[] =>
  [{ game, finishedAt }, ...history.filter((saved) => saved.game.id !== game.id)].sort(
    byNewestFirst,
  );

export const removeGame = (history: SavedGame[], gameId: string): SavedGame[] =>
  history.filter((saved) => saved.game.id !== gameId);

/** Add games from a backup that aren't saved yet; games already here are kept as they are. */
export function mergeHistory(
  current: SavedGame[],
  incoming: SavedGame[],
): { history: SavedGame[]; addedCount: number } {
  const knownIds = new Set(current.map((saved) => saved.game.id));
  const added = incoming.filter((saved) => !knownIds.has(saved.game.id));
  return { history: [...current, ...added].sort(byNewestFirst), addedCount: added.length };
}

export const createBackup = (history: SavedGame[], exportedAt: string): string =>
  JSON.stringify({ format: BACKUP_FORMAT, version: BACKUP_VERSION, exportedAt, games: history });

/** The games in a backup file, or null if the text isn't one. */
export function parseBackup(text: string): SavedGame[] | null {
  try {
    const record = asRecord(JSON.parse(text));
    if (record?.format !== BACKUP_FORMAT || !Array.isArray(record.games)) return null;
    return normalizeHistory(record.games);
  } catch {
    return null;
  }
}

/** `place` is null for players whose place wasn't decided (the game was stopped early). */
export type Placing = { playerId: string; name: string; place: number | null };

export type GameSummary = {
  placings: Placing[];
  winnerName: string | null;
  winnerAverage: number | null;
};

/** Final places for one row of the history list, plus the winner's average for X01. */
export const summarizeGame = ({ game }: SavedGame): GameSummary =>
  game.mode === "killer" ? summarizeKillerGame(game) : summarizeX01Game(game);

/**
 * The index of the one player who won a finished game, or null when nobody
 * did outright — a Killer game can end with first place shared.
 */
export function soleWinnerIndex(game: Game): number | null {
  if (game.mode === "x01") return game.finishOrder.at(0) ?? null;
  const places = killerPlaces(game);
  const winnerIndexes = places.flatMap((place, playerIndex) => (place === 1 ? [playerIndex] : []));
  return winnerIndexes.length === 1 ? winnerIndexes[0] : null;
}

/** Killer places can be shared (equal health at the round limit), so they're listed best first. */
function summarizeKillerGame(game: KillerGame): GameSummary {
  const places = killerPlaces(game);
  const placings = game.players
    .map((player, playerIndex) => ({
      playerId: player.id,
      name: player.name,
      place: places[playerIndex],
    }))
    .sort((first, second) => first.place - second.place);
  const winnerIndex = soleWinnerIndex(game);
  return {
    placings,
    winnerName: winnerIndex === null ? null : game.players[winnerIndex].name,
    winnerAverage: null,
  };
}

function summarizeX01Game(game: X01Game): GameSummary {
  const placings: Placing[] = [
    ...game.finishOrder.map((playerIndex, position) => ({
      playerId: game.players[playerIndex].id,
      name: game.players[playerIndex].name,
      place: position + 1,
    })),
    ...game.players
      .filter((_, playerIndex) => !game.finishOrder.includes(playerIndex))
      .map((player) => ({ playerId: player.id, name: player.name, place: null })),
  ];
  const winnerIndex = soleWinnerIndex(game);
  return {
    placings,
    winnerName: winnerIndex === null ? null : game.players[winnerIndex].name,
    winnerAverage:
      winnerIndex === null ? null : matchStats(game)[winnerIndex].scoring.threeDartAverage,
  };
}

const DATE_PART_DIGITS = 2;
const pad = (value: number) => String(value).padStart(DATE_PART_DIGITS, "0");

/** The local calendar day of a timestamp, "YYYY-MM-DD". */
export function localDayKey(isoTimestamp: string): string {
  const date = new Date(isoTimestamp);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export type HistoryDay = { dayKey: string; games: SavedGame[] };

/** Consecutive games from the same local day, keeping the newest-first order. */
export function groupByDay(history: SavedGame[]): HistoryDay[] {
  const days: HistoryDay[] = [];
  for (const saved of history) {
    const dayKey = localDayKey(saved.finishedAt);
    const lastDay = days.at(-1);
    if (lastDay?.dayKey === dayKey) lastDay.games.push(saved);
    else days.push({ dayKey, games: [saved] });
  }
  return days;
}
