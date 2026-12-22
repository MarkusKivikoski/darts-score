// The game modes side by side: one `Game` type for whatever is being played,
// and the handful of operations every mode supports, each handed to that
// mode's own state machine (`x01Game.ts` or `killerGame.ts`).

import type { Dart } from "@/domain/core/dart";
import type { GameIdentity } from "@/domain/core/gameIdentity";
import {
  createKillerGame,
  normalizeStoredKillerGame,
  throwKillerDart,
  type KillerConfig,
  type KillerGame,
} from "@/domain/killer/killerGame";
import { MAX_KILLER_PLAYERS, MIN_KILLER_PLAYERS } from "@/domain/killer/killerRules";
import {
  createGame,
  isAcceptingDarts,
  normalizeStoredX01Game,
  throwDart,
  type X01Config,
  type X01Game,
} from "@/domain/x01/x01Game";
import { asRecord } from "@/shared/lib/parsing";

export type GameMode = "x01" | "killer";

export const GAME_MODES: GameMode[] = ["x01", "killer"];

export type Game = X01Game | KillerGame;

export type GameConfig = ({ mode: "x01" } & X01Config) | ({ mode: "killer" } & KillerConfig);

/** `sectors` is only used by Killer: one distinct board number per player. */
export const createAnyGame = (
  config: GameConfig,
  identity: GameIdentity,
  sectors: number[],
): Game =>
  config.mode === "killer"
    ? createKillerGame(config, identity, sectors)
    : createGame(config, identity);

export const throwDartInGame = (game: Game, dart: Dart): Game =>
  game.mode === "killer" ? throwKillerDart(game, dart) : throwDart(game, dart);

export const isGameAcceptingDarts = (game: Game): boolean =>
  game.mode === "killer" ? game.phase === "playing" : isAcceptingDarts(game);

/** Every dart of the game so far — goes up with each throw and back down with an undo. */
export const dartsThrown = (game: Game): number =>
  game.turns.reduce((total, turn) => total + turn.darts.length, 0) + game.currentDarts.length;

/** Who won the whole game with the last action, if that's what it just did. */
export function justWonBy(game: Game): number | null {
  const event = game.lastEvent;
  if (game.mode === "killer") return event?.kind === "won" ? event.playerIndex : null;
  return event?.kind === "matchWon" ? event.playerIndex : null;
}

/** The last action won the whole game — the cue for the victory fireworks. */
export const isVictoryEvent = (game: Game): boolean => justWonBy(game) !== null;

/** Wrap an X01-only transition (play on, stop playing on) so other modes pass through untouched. */
export const forX01 =
  (transition: (game: X01Game) => X01Game) =>
  (game: Game): Game =>
    game.mode === "x01" ? transition(game) : game;

/** Same players, same rules — a fresh game. */
export function rematchConfig(game: Game): GameConfig {
  const players = game.players.map(({ id, name }) => ({ id, name }));
  if (game.mode === "killer") return { mode: "killer", rules: game.rules, players };
  return {
    mode: "x01",
    startScore: game.startScore,
    outRule: game.outRule,
    format: game.format,
    players,
  };
}

/** Whether this many players can play the mode. */
export const canStartWith = (mode: GameMode, playerCount: number): boolean =>
  mode === "killer"
    ? playerCount >= MIN_KILLER_PLAYERS && playerCount <= MAX_KILLER_PLAYERS
    : playerCount > 0;

/** A saved game of any mode; games saved before modes existed are X01. */
export function normalizeStoredGame(stored: unknown): Game | null {
  return asRecord(stored)?.mode === "killer"
    ? normalizeStoredKillerGame(stored)
    : normalizeStoredX01Game(stored);
}
