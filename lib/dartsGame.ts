// X01 game state machine — no React. Every action takes a X01Game and
// returns the next one without mutating its input, so undo is simply "go back
// to the previous object". The scoring rules themselves live in `lib/darts.ts`.

import { asFiniteNumber, asRecord, asString } from "@/lib/utils";
import { legacyPlayerId, withUniqueIds, type PlayerRef } from "@/lib/players";
import {
  applyDart,
  applyLegWin,
  dartScore,
  DARTS_PER_TURN,
  isValidDart,
  legStarterIndex,
  MAXIMUM,
  type Dart,
  type MatchFormat,
  type Multiplier,
  type OutRule,
} from "@/lib/darts";

export type MatchSettings = {
  startScore: number;
  outRule: OutRule;
  format: MatchFormat;
};

export type X01Config = MatchSettings & { players: PlayerRef[] };

/** Minted by the caller (randomness and clocks stay out of this module). */
export type GameIdentity = { id: string; startedAt: string };

/** The ID given to a game saved before games had IDs — there can only be one such game. */
export const LEGACY_GAME_ID = "legacy-game";

export type GamePlayer = {
  id: string;
  name: string;
  remaining: number;
  legs: number;
  sets: number;
};

export type TurnRecord = {
  playerIndex: number;
  legNumber: number;
  darts: Dart[];
  scored: number; // 0 on a bust
  isBust: boolean;
};

/**
 * playing    — normal play until someone wins the match
 * matchWon   — match decided; waiting on "play on for places" or "end game"
 * placesPlay — playing on until all but one player has checked out
 * finished   — final standings are in
 */
export type GamePhase = "playing" | "matchWon" | "placesPlay" | "finished";

/** What the last action did — drives the status banner and haptics. */
export type GameEvent =
  | { kind: "bust"; playerIndex: number; backTo: number }
  | { kind: "legWon"; playerIndex: number }
  | { kind: "setWon"; playerIndex: number }
  | { kind: "matchWon"; playerIndex: number; canPlayOn: boolean }
  | { kind: "placeDecided"; playerIndex: number; place: number }
  | { kind: "standingsDecided" }
  | { kind: "playingOn" };

export type X01Game = MatchSettings & {
  mode: "x01";
  id: string;
  /** ISO timestamp; null for a game saved before this was recorded. */
  startedAt: string | null;
  initialStarter: number;
  players: GamePlayer[];
  legNumber: number; // legs completed so far (drives starter rotation)
  currentPlayer: number; // index of the player throwing now
  turnStartRemaining: number; // for reverting on a bust
  currentDarts: Dart[]; // darts thrown this turn (max 3)
  turns: TurnRecord[]; // completed turns, oldest first
  phase: GamePhase;
  finishOrder: number[]; // player indices in checkout order (1st, 2nd, …)
  lastEvent: GameEvent | null;
};

export function createGame(config: X01Config, identity: GameIdentity): X01Game {
  return {
    mode: "x01",
    id: identity.id,
    startedAt: identity.startedAt,
    startScore: config.startScore,
    outRule: config.outRule,
    format: config.format,
    initialStarter: 0,
    players: config.players.map(({ id, name }) => ({
      id,
      name,
      remaining: config.startScore,
      legs: 0,
      sets: 0,
    })),
    legNumber: 0,
    currentPlayer: 0,
    turnStartRemaining: config.startScore,
    currentDarts: [],
    turns: [],
    phase: "playing",
    finishOrder: [],
    lastEvent: null,
  };
}

const isAcceptingDartsPhase = (phase: GamePhase): boolean =>
  phase === "playing" || phase === "placesPlay";

export const isAcceptingDarts = (game: X01Game): boolean => isAcceptingDartsPhase(game.phase);

/** A player's most recent completed turn in the current leg, if any. */
export const lastTurnInLeg = (game: X01Game, playerIndex: number): TurnRecord | undefined =>
  game.turns.findLast(
    (turn) => turn.playerIndex === playerIndex && turn.legNumber === game.legNumber,
  );

/** A 180: who threw it, and which turn of the game it was (1-based). */
export type MaximumTurn = { playerIndex: number; turnNumber: number };

/** The 180 the latest dart completed — null once anyone has thrown since. */
export function latestMaximum(game: X01Game): MaximumTurn | null {
  const lastTurn = game.turns.at(-1);
  if (game.currentDarts.length > 0 || lastTurn?.scored !== MAXIMUM) return null;
  return { playerIndex: lastTurn.playerIndex, turnNumber: game.turns.length };
}

/**
 * The game as it looked a moment before the last turn passed on: that player
 * still at the oche with all three darts in. For display only — e.g. keeping
 * a 180 thrower's card up while it's celebrated. Unchanged if that turn did
 * more than end the turn (won a leg, bust) or the next player has thrown.
 */
export function reopenLastTurn(game: X01Game): X01Game {
  const lastTurn = game.turns.at(-1);
  const hasTurnJustPassed =
    lastTurn !== undefined &&
    !lastTurn.isBust &&
    lastTurn.legNumber === game.legNumber &&
    game.lastEvent === null &&
    game.currentDarts.length === 0 &&
    isAcceptingDarts(game);
  if (!hasTurnJustPassed) return game;
  return {
    ...game,
    currentPlayer: lastTurn.playerIndex,
    currentDarts: lastTurn.darts,
    turnStartRemaining: game.players[lastTurn.playerIndex].remaining + lastTurn.scored,
    turns: game.turns.slice(0, -1),
  };
}

/** Players still throwing — everyone not yet in the finishing order. */
export const unfinishedPlayers = (game: X01Game): number[] =>
  game.players
    .map((_, index) => index)
    .filter((index) => !game.finishOrder.includes(index));

function nextActivePlayer(game: X01Game, from: number): number {
  const playerCount = game.players.length;
  for (let step = 1; step <= playerCount; step += 1) {
    const candidate = (from + step) % playerCount;
    if (!game.finishOrder.includes(candidate)) return candidate;
  }
  return from;
}

const withRemaining = (game: X01Game, playerIndex: number, remaining: number): X01Game => ({
  ...game,
  players: game.players.map((player, index) =>
    index === playerIndex ? { ...player, remaining } : player,
  ),
});

function recordTurn(game: X01Game, isBust: boolean): X01Game {
  const scored = isBust
    ? 0
    : game.currentDarts.reduce((total, dart) => total + dartScore(dart), 0);
  const turn: TurnRecord = {
    playerIndex: game.currentPlayer,
    legNumber: game.legNumber,
    darts: game.currentDarts,
    scored,
    isBust,
  };
  return { ...game, turns: [...game.turns, turn] };
}

/** Hand the throw to the next player who hasn't finished. */
function passTurn(game: X01Game): X01Game {
  const nextPlayer = nextActivePlayer(game, game.currentPlayer);
  return {
    ...game,
    currentPlayer: nextPlayer,
    currentDarts: [],
    turnStartRemaining: game.players[nextPlayer].remaining,
  };
}

/** Called once at most one player is left: their place is decided too. */
const closeStandings = (game: X01Game): X01Game => ({
  ...game,
  finishOrder: [...game.finishOrder, ...unfinishedPlayers(game)],
  phase: "finished",
  currentDarts: [],
});

function recordPlace(game: X01Game): X01Game {
  const placed = { ...game, finishOrder: [...game.finishOrder, game.currentPlayer] };
  if (unfinishedPlayers(placed).length <= 1) {
    return { ...closeStandings(placed), lastEvent: { kind: "standingsDecided" } };
  }
  return {
    ...passTurn(placed),
    lastEvent: {
      kind: "placeDecided",
      playerIndex: game.currentPlayer,
      place: placed.finishOrder.length,
    },
  };
}

function winLeg(game: X01Game): X01Game {
  const winnerIndex = game.currentPlayer;
  const standings = game.players.map(({ legs, sets }) => ({ legs, sets }));
  const result = applyLegWin(standings, winnerIndex, game.format);
  const players = game.players.map((player, index) => ({
    ...player,
    ...result.standings[index],
  }));

  if (result.isMatchOver) {
    const decided: X01Game = {
      ...game,
      players,
      finishOrder: [winnerIndex],
      currentDarts: [],
    };
    const canPlayOn = unfinishedPlayers(decided).length > 1;
    const next: X01Game = canPlayOn
      ? { ...decided, phase: "matchWon" }
      : closeStandings(decided);
    return { ...next, lastEvent: { kind: "matchWon", playerIndex: winnerIndex, canPlayOn } };
  }

  const legNumber = game.legNumber + 1;
  return {
    ...game,
    players: players.map((player) => ({ ...player, remaining: game.startScore })),
    legNumber,
    currentPlayer: legStarterIndex(game.initialStarter, legNumber, game.players.length),
    currentDarts: [],
    turnStartRemaining: game.startScore,
    lastEvent: {
      kind: result.isSetWon ? "setWon" : "legWon",
      playerIndex: winnerIndex,
    },
  };
}

export function throwDart(game: X01Game, dart: Dart): X01Game {
  if (!isAcceptingDarts(game) || !isValidDart(dart)) return game;
  const thrower = game.currentPlayer;
  const result = applyDart(game.players[thrower].remaining, dart, game.outRule);
  const thrown: X01Game = {
    ...game,
    currentDarts: [...game.currentDarts, dart],
    lastEvent: null,
  };

  if (result.kind === "bust") {
    const reverted = withRemaining(thrown, thrower, game.turnStartRemaining);
    return {
      ...passTurn(recordTurn(reverted, true)),
      lastEvent: { kind: "bust", playerIndex: thrower, backTo: game.turnStartRemaining },
    };
  }

  const scored = withRemaining(thrown, thrower, result.remaining);
  if (result.kind === "win") {
    const checkedOut = recordTurn(scored, false);
    return game.phase === "placesPlay" ? recordPlace(checkedOut) : winLeg(checkedOut);
  }
  return scored.currentDarts.length >= DARTS_PER_TURN
    ? passTurn(recordTurn(scored, false))
    : scored;
}

/** After the match is won, keep going to decide 2nd, 3rd, … places. */
export function playOnForPlaces(game: X01Game): X01Game {
  if (game.phase !== "matchWon") return game;
  const fromWinner: X01Game = { ...game, currentPlayer: game.finishOrder[0] };
  return {
    ...passTurn(fromWinner),
    phase: "placesPlay",
    lastEvent: { kind: "playingOn" },
  };
}

/** Stop after the match is won and show the standings as they are. */
export function finishGame(game: X01Game): X01Game {
  if (game.phase !== "matchWon" && game.phase !== "placesPlay") return game;
  return { ...game, phase: "finished", currentDarts: [], lastEvent: null };
}

// ---------------------------------------------------------------------------
// Validation of anything read back from localStorage
// ---------------------------------------------------------------------------

const OUT_RULES: OutRule[] = ["double", "single", "master"];
const GAME_PHASES: GamePhase[] = ["playing", "matchWon", "placesPlay", "finished"];
const MIN_FORMAT_COUNT = 1;

const isOutRule = (value: unknown): value is OutRule =>
  OUT_RULES.some((outRule) => outRule === value);

const isGamePhase = (value: unknown): value is GamePhase =>
  GAME_PHASES.some((phase) => phase === value);

const isMultiplier = (value: unknown): value is Multiplier =>
  value === 1 || value === 2 || value === 3;

const asCount = (value: unknown, fallback: number): number =>
  Math.max(MIN_FORMAT_COUNT, Math.round(asFiniteNumber(value, fallback)));

function normalizeFormat(stored: unknown): MatchFormat | null {
  const record = asRecord(stored);
  if (record?.kind === "single") return { kind: "single" };
  if (record?.kind === "legs") {
    return { kind: "legs", legsToWin: asCount(record.legsToWin, MIN_FORMAT_COUNT) };
  }
  if (record?.kind === "sets") {
    return {
      kind: "sets",
      legsPerSet: asCount(record.legsPerSet, MIN_FORMAT_COUNT),
      setsToWin: asCount(record.setsToWin, MIN_FORMAT_COUNT),
    };
  }
  return null;
}

/** Saved setup defaults (start score, out rule, format), or `fallback`. */
export function normalizeMatchSettings(stored: unknown, fallback: MatchSettings): MatchSettings {
  const record = asRecord(stored);
  if (!record) return fallback;
  const startScore = asFiniteNumber(record.startScore, 0);
  return {
    startScore: startScore > 0 ? startScore : fallback.startScore,
    outRule: isOutRule(record.outRule) ? record.outRule : fallback.outRule,
    format: normalizeFormat(record.format) ?? fallback.format,
  };
}

export function normalizeDarts(stored: unknown): Dart[] {
  if (!Array.isArray(stored)) return [];
  return stored.flatMap((entry): Dart[] => {
    const record = asRecord(entry);
    const multiplier = record?.multiplier ?? record?.mult; // v1 called it `mult`
    if (typeof record?.value !== "number" || !isMultiplier(multiplier)) return [];
    const dart: Dart = { value: record.value, multiplier };
    return isValidDart(dart) ? [dart] : [];
  });
}

function normalizePlayer(stored: unknown, startScore: number): GamePlayer | null {
  const record = asRecord(stored);
  const name = asString(record?.name, "").trim();
  if (!record || !name) return null;
  return {
    id: asString(record.id, "") || legacyPlayerId(name),
    name,
    remaining: asFiniteNumber(record.remaining, startScore),
    legs: asFiniteNumber(record.legs, 0),
    sets: asFiniteNumber(record.sets, 0),
  };
}

function normalizeTurns(stored: unknown, playerCount: number): TurnRecord[] {
  if (!Array.isArray(stored)) return [];
  return stored.flatMap((entry): TurnRecord[] => {
    const record = asRecord(entry);
    if (!record) return [];
    // v1 saves used `player`, `leg` and `bust`.
    const playerIndex = asFiniteNumber(record.playerIndex ?? record.player, -1);
    if (playerIndex < 0 || playerIndex >= playerCount) return [];
    return [
      {
        playerIndex,
        legNumber: asFiniteNumber(record.legNumber ?? record.leg, 0),
        darts: normalizeDarts(record.darts),
        scored: asFiniteNumber(record.scored, 0),
        isBust: (record.isBust ?? record.bust) === true,
      },
    ];
  });
}

/** v1 saves tracked the phase as `winner` / `placesMode` / `placesEnded`. */
function normalizePhase(record: Record<string, unknown>): GamePhase {
  if (isGamePhase(record.phase)) return record.phase;
  const hasWinner = typeof record.winner === "number";
  const isEnded = typeof record.placesEnded === "boolean" ? record.placesEnded : hasWinner;
  if (isEnded) return "finished";
  if (!hasWinner) return "playing";
  return record.placesMode === true ? "placesPlay" : "matchWon";
}

function normalizeFinishOrder(record: Record<string, unknown>, playerCount: number): number[] {
  const stored = Array.isArray(record.finishOrder)
    ? record.finishOrder
    : typeof record.winner === "number"
      ? [record.winner]
      : [];
  const valid = stored.filter(
    (index): index is number =>
      typeof index === "number" && Number.isInteger(index) && index >= 0 && index < playerCount,
  );
  return [...new Set(valid)];
}

/**
 * Validate a saved game (current v2 shape or the older v1 shape). The game key
 * stores `null` between games, so anything unusable comes back as `null`.
 * The transient status banner isn't restored after a reload.
 */
export function normalizeStoredX01Game(stored: unknown): X01Game | null {
  const record = asRecord(stored);
  const format = normalizeFormat(record?.format);
  const startScore = asFiniteNumber(record?.startScore, 0);
  if (!record || !format || !isOutRule(record.outRule) || startScore <= 0) return null;
  const storedPlayers: unknown[] = Array.isArray(record.players) ? record.players : [];
  const players = withUniqueIds(
    storedPlayers
      .map((player) => normalizePlayer(player, startScore))
      .filter((player): player is GamePlayer => player !== null),
  );
  // Turns and places point at players by index — a dropped player would shift them all.
  if (players.length === 0 || players.length !== storedPlayers.length) return null;

  const storedCurrent = asFiniteNumber(record.currentPlayer ?? record.current, 0);
  const currentPlayer = storedCurrent >= 0 && storedCurrent < players.length ? storedCurrent : 0;
  const phase = normalizePhase(record);
  return {
    mode: "x01",
    id: asString(record.id, "") || LEGACY_GAME_ID,
    startedAt: typeof record.startedAt === "string" ? record.startedAt : null,
    startScore,
    outRule: record.outRule,
    format,
    initialStarter: asFiniteNumber(record.initialStarter, 0) % players.length,
    players,
    legNumber: asFiniteNumber(record.legNumber, 0),
    currentPlayer,
    turnStartRemaining: asFiniteNumber(
      record.turnStartRemaining,
      players[currentPlayer].remaining,
    ),
    currentDarts: isAcceptingDartsPhase(phase) ? normalizeDarts(record.currentDarts) : [],
    turns: normalizeTurns(record.turns, players.length),
    phase,
    finishOrder: normalizeFinishOrder(record, players.length),
    lastEvent: null,
  };
}
