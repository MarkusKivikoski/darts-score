// Killer game state machine — no React. Like the X01 one, every action returns
// a new state without mutating its input, so undo is "go back one object".
// The per-dart rules live in `killerRules.ts`.

import {
  DARTS_PER_TURN,
  HIGHEST_NUMBER,
  isValidDart,
  normalizeDarts,
  type Dart,
} from "@/domain/core/dart";
import { LEGACY_GAME_ID, type GameIdentity } from "@/domain/core/gameIdentity";
import { withUniqueIds, type PlayerRef } from "@/domain/core/players";
import { asFiniteNumber, asRecord, asString } from "@/shared/lib/parsing";
import {
  applyEffect,
  damageLevel,
  dartEffect,
  DEFAULT_ROUND_LIMIT,
  DEFAULT_STRICT_LIVES,
  maxHealth,
  startingHealth,
  type KillerRules,
} from "./killerRules";

export type KillerConfig = { rules: KillerRules; players: PlayerRef[] };

export type KillerPlayer = {
  id: string;
  name: string;
  sector: number;
  health: number;
  isKiller: boolean;
};

export type KillerTurn = { playerIndex: number; round: number; darts: Dart[] };

/** What the last dart did — drives the status line and haptics. */
export type KillerEvent =
  | { kind: "healed"; playerIndex: number; health: number }
  | { kind: "becameKiller"; playerIndex: number }
  | {
      kind: "hit";
      throwerIndex: number;
      targetIndex: number;
      amount: number;
      hasLostKillerStatus: boolean;
    }
  | { kind: "knockedOut"; throwerIndex: number; targetIndex: number }
  | { kind: "damageUp"; level: number }
  | { kind: "won"; playerIndex: number }
  | { kind: "roundLimitReached" };

export type KillerPhase = "playing" | "finished";

export type KillerGame = {
  mode: "killer";
  id: string;
  /** ISO timestamp. */
  startedAt: string;
  rules: KillerRules;
  players: KillerPlayer[];
  /** 1-based; a round ends once everyone still in has thrown. */
  round: number;
  currentPlayer: number;
  currentDarts: Dart[];
  turns: KillerTurn[];
  phase: KillerPhase;
  /** Player indices in the order they were knocked out. */
  knockoutOrder: number[];
  lastEvent: KillerEvent | null;
};

/** `sectors[index]` is the board number player `index` owns — drawn by the caller. */
export function createKillerGame(
  config: KillerConfig,
  identity: GameIdentity,
  sectors: number[],
): KillerGame {
  const health = startingHealth(config.rules);
  return {
    mode: "killer",
    id: identity.id,
    startedAt: identity.startedAt,
    rules: config.rules,
    players: config.players.map(({ id, name }, index) => ({
      id,
      name,
      sector: sectors[index],
      health,
      isKiller: false,
    })),
    round: 1,
    currentPlayer: 0,
    currentDarts: [],
    turns: [],
    phase: "playing",
    knockoutOrder: [],
    lastEvent: null,
  };
}

/** The game as it was dealt: same players, numbers and rules, no darts thrown — to replay the log on. */
export const dealtCopy = (game: KillerGame): KillerGame =>
  createKillerGame(
    { rules: game.rules, players: game.players.map(({ id, name }) => ({ id, name })) },
    { id: game.id, startedAt: game.startedAt },
    game.players.map((player) => player.sector),
  );

export const isPlayerOut = (player: KillerPlayer): boolean => player.health <= 0;

export const playersStillIn = (game: KillerGame): number[] =>
  game.players.flatMap((player, index) => (isPlayerOut(player) ? [] : [index]));

export const currentDamageLevel = (game: KillerGame): number =>
  damageLevel(game.rules, game.round);

export const killerMaxHealth = (game: KillerGame): number => maxHealth(game.rules);

/** Board number → name of the player still in who owns it, for labelling the keypad. */
export const sectorOwnerNames = (game: KillerGame): Partial<Record<number, string>> =>
  Object.fromEntries(
    game.players
      .filter((player) => !isPlayerOut(player))
      .map((player) => [player.sector, player.name]),
  );

function nextPlayerStillIn(game: KillerGame): number {
  const playerCount = game.players.length;
  for (let step = 1; step <= playerCount; step += 1) {
    const candidate = (game.currentPlayer + step) % playerCount;
    if (!isPlayerOut(game.players[candidate])) return candidate;
  }
  return game.currentPlayer;
}

const recordTurn = (game: KillerGame): KillerGame => ({
  ...game,
  turns: [
    ...game.turns,
    { playerIndex: game.currentPlayer, round: game.round, darts: game.currentDarts },
  ],
  currentDarts: [],
});

const finish = (game: KillerGame, lastEvent: KillerEvent): KillerGame => ({
  ...recordTurn(game),
  phase: "finished",
  lastEvent,
});

/** Hand over to the next player still in; wrapping past the end starts a new round. */
function passTurn(game: KillerGame): KillerGame {
  const recorded = recordTurn(game);
  const nextPlayer = nextPlayerStillIn(game);
  const isNewRound = nextPlayer <= game.currentPlayer;
  if (!isNewRound) return { ...recorded, currentPlayer: nextPlayer };

  const round = game.round + 1;
  if (game.rules.variant === "casual" && round > game.rules.roundLimit) {
    return finish(game, { kind: "roundLimitReached" });
  }
  const level = damageLevel(game.rules, round);
  const isDamageUp = level > damageLevel(game.rules, game.round);
  return {
    ...recorded,
    currentPlayer: nextPlayer,
    round,
    lastEvent: isDamageUp && !game.lastEvent ? { kind: "damageUp", level } : game.lastEvent,
  };
}

function eventFor(before: KillerGame, after: KillerPlayer[]): KillerEvent | null {
  const throwerIndex = before.currentPlayer;
  const changedIndex = after.findIndex((player, index) => player !== before.players[index]);
  if (changedIndex < 0) return null;
  const previous = before.players[changedIndex];
  const updated = after[changedIndex];
  if (isPlayerOut(updated)) return { kind: "knockedOut", throwerIndex, targetIndex: changedIndex };
  if (updated.health < previous.health) {
    return {
      kind: "hit",
      throwerIndex,
      targetIndex: changedIndex,
      amount: previous.health - updated.health,
      hasLostKillerStatus: previous.isKiller && !updated.isKiller,
    };
  }
  if (updated.isKiller) return { kind: "becameKiller", playerIndex: throwerIndex };
  return { kind: "healed", playerIndex: throwerIndex, health: updated.health };
}

export function throwKillerDart(game: KillerGame, dart: Dart): KillerGame {
  if (game.phase !== "playing" || !isValidDart(dart)) return game;
  const throwerIndex = game.currentPlayer;
  const effect = dartEffect(game.players, throwerIndex, dart, game.rules, game.round);
  const players = applyEffect(game.players, throwerIndex, effect, game.rules);
  const lastEvent = eventFor(game, players);
  const knockedOutNow = players.flatMap((player, index) =>
    isPlayerOut(player) && !isPlayerOut(game.players[index]) ? [index] : [],
  );
  const thrown: KillerGame = {
    ...game,
    players,
    currentDarts: [...game.currentDarts, dart],
    knockoutOrder: [...game.knockoutOrder, ...knockedOutNow],
    lastEvent,
  };

  // A dart changes at most one player and at least two were in, so someone is always left.
  const survivors = playersStillIn(thrown);
  if (survivors.length === 1) return finish(thrown, { kind: "won", playerIndex: survivors[0] });
  const isTurnOver =
    thrown.currentDarts.length >= DARTS_PER_TURN || isPlayerOut(players[throwerIndex]);
  return isTurnOver ? passTurn(thrown) : thrown;
}

/**
 * Final place for each player (1 = winner), by index. Players still in rank
 * by health, sharing a place on equal health; knocked-out players follow, the
 * last one out first.
 */
export function killerPlaces(game: KillerGame): number[] {
  const places = game.players.map(() => 0);
  const standing = playersStillIn(game);
  standing.forEach((playerIndex) => {
    const healthier = standing.filter(
      (otherIndex) => game.players[otherIndex].health > game.players[playerIndex].health,
    );
    places[playerIndex] = healthier.length + 1;
  });
  [...game.knockoutOrder].reverse().forEach((playerIndex, position) => {
    places[playerIndex] = standing.length + position + 1;
  });
  return places;
}

// ---------------------------------------------------------------------------
// Validation of anything read back from localStorage
// ---------------------------------------------------------------------------

const MIN_RULE_COUNT = 1;

const asPositiveCount = (value: unknown, fallback: number): number =>
  Math.max(MIN_RULE_COUNT, Math.round(asFiniteNumber(value, fallback)));

export function normalizeKillerRules(stored: unknown): KillerRules | null {
  const record = asRecord(stored);
  if (record?.variant === "casual") {
    return { variant: "casual", roundLimit: asPositiveCount(record.roundLimit, DEFAULT_ROUND_LIMIT) };
  }
  if (record?.variant === "strict") {
    return { variant: "strict", lives: asPositiveCount(record.lives, DEFAULT_STRICT_LIVES) };
  }
  return null;
}

function normalizeKillerPlayer(stored: unknown): KillerPlayer | null {
  const record = asRecord(stored);
  const name = asString(record?.name, "").trim();
  const id = asString(record?.id, "");
  const sector = asFiniteNumber(record?.sector, 0);
  if (!record || !name || !id || sector < 1 || sector > HIGHEST_NUMBER) return null;
  return {
    id,
    name,
    sector,
    health: Math.max(0, asFiniteNumber(record.health, 0)),
    isKiller: record.isKiller === true,
  };
}

const isPlayerIndex = (value: unknown, playerCount: number): value is number =>
  typeof value === "number" && Number.isInteger(value) && value >= 0 && value < playerCount;

function normalizeKillerTurns(stored: unknown, playerCount: number): KillerTurn[] {
  if (!Array.isArray(stored)) return [];
  return stored.flatMap((entry): KillerTurn[] => {
    const record = asRecord(entry);
    if (!record || !isPlayerIndex(record.playerIndex, playerCount)) return [];
    return [
      {
        playerIndex: record.playerIndex,
        round: asPositiveCount(record.round, MIN_RULE_COUNT),
        darts: normalizeDarts(record.darts),
      },
    ];
  });
}

/** A saved Killer game, or null if it's unusable. The status line isn't restored. */
export function normalizeStoredKillerGame(stored: unknown): KillerGame | null {
  const record = asRecord(stored);
  const rules = normalizeKillerRules(record?.rules);
  if (!record || !rules) return null;
  const storedPlayers: unknown[] = Array.isArray(record.players) ? record.players : [];
  const players = withUniqueIds(
    storedPlayers
      .map(normalizeKillerPlayer)
      .filter((player): player is KillerPlayer => player !== null),
  );
  // Turns point at players by index — a dropped player would shift them all.
  if (players.length === 0 || players.length !== storedPlayers.length) return null;
  const phase: KillerPhase = record.phase === "finished" ? "finished" : "playing";
  const knockoutOrder = Array.isArray(record.knockoutOrder)
    ? [...new Set(record.knockoutOrder.filter((index) => isPlayerIndex(index, players.length)))]
    : [];
  return {
    mode: "killer",
    id: asString(record.id, "") || LEGACY_GAME_ID,
    startedAt: asString(record.startedAt, ""),
    rules,
    players,
    round: asPositiveCount(record.round, MIN_RULE_COUNT),
    currentPlayer: isPlayerIndex(record.currentPlayer, players.length) ? record.currentPlayer : 0,
    currentDarts: phase === "playing" ? normalizeDarts(record.currentDarts) : [],
    turns: normalizeKillerTurns(record.turns, players.length),
    phase,
    knockoutOrder,
    lastEvent: null,
  };
}
