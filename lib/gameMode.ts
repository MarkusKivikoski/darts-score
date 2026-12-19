// The game modes side by side: one `Game` type for whatever is being played,
// and the handful of operations every mode supports, each handed to that
// mode's own state machine (`lib/dartsGame.ts` for X01, `lib/killerGame.ts`).

import type { Dart } from "@/lib/darts";
import {
  createGame,
  isAcceptingDarts,
  normalizeMatchSettings,
  normalizeStoredX01Game,
  throwDart,
  type GameIdentity,
  type MatchSettings,
  type X01Config,
  type X01Game,
} from "@/lib/dartsGame";
import { KILLER_VARIANTS, MAX_KILLER_PLAYERS, MIN_KILLER_PLAYERS } from "@/lib/killer";
import {
  createKillerGame,
  normalizeStoredKillerGame,
  throwKillerDart,
  type KillerConfig,
  type KillerGame,
} from "@/lib/killerGame";
import type { PlayerRef } from "@/lib/players";
import { DEFAULT_KILLER_SETUP, toKillerRules, type KillerSetup } from "@/lib/setupDraft";
import { DEFAULT_MATCH_SETTINGS } from "@/lib/constants";
import { asFiniteNumber, asRecord } from "@/lib/utils";

export type GameMode = "x01" | "killer";

export const GAME_MODES: GameMode[] = ["x01", "killer"];

export type Game = X01Game | KillerGame;

export type GameConfig = ({ mode: "x01" } & X01Config) | ({ mode: "killer" } & KillerConfig);

/** Everything the setup screen remembers between games. */
export type SetupDefaults = MatchSettings & { mode: GameMode; killer: KillerSetup };

export const DEFAULT_SETUP: SetupDefaults = {
  ...DEFAULT_MATCH_SETTINGS,
  mode: "x01",
  killer: DEFAULT_KILLER_SETUP,
};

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

export function gameConfigFrom(setup: SetupDefaults, players: PlayerRef[]): GameConfig {
  if (setup.mode === "killer") {
    return { mode: "killer", rules: toKillerRules(setup.killer), players };
  }
  const { startScore, outRule, format } = setup;
  return { mode: "x01", startScore, outRule, format, players };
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

const isGameMode = (value: unknown): value is GameMode =>
  GAME_MODES.some((mode) => mode === value);

const MIN_SETUP_COUNT = 1;

const asSetupCount = (value: unknown, fallback: number): number =>
  Math.max(MIN_SETUP_COUNT, Math.round(asFiniteNumber(value, fallback)));

function normalizeKillerSetup(stored: unknown): KillerSetup {
  const record = asRecord(stored);
  if (!record) return DEFAULT_KILLER_SETUP;
  return {
    variant: KILLER_VARIANTS.find((variant) => variant === record.variant) ?? DEFAULT_KILLER_SETUP.variant,
    lives: asSetupCount(record.lives, DEFAULT_KILLER_SETUP.lives),
    roundLimit: asSetupCount(record.roundLimit, DEFAULT_KILLER_SETUP.roundLimit),
  };
}

/** Saved setup defaults; settings saved before game modes existed get X01 and default Killer rules. */
export function normalizeSetupDefaults(stored: unknown): SetupDefaults {
  const record = asRecord(stored);
  if (!record) return DEFAULT_SETUP;
  return {
    ...normalizeMatchSettings(record, DEFAULT_MATCH_SETTINGS),
    mode: isGameMode(record.mode) ? record.mode : DEFAULT_SETUP.mode,
    killer: normalizeKillerSetup(record.killer),
  };
}
