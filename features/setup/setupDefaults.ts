// What the setup screen remembers between games, and the game it starts.

import type { PlayerRef } from "@/domain/core/players";
import { GAME_MODES, type GameMode, type GameConfig } from "@/domain/game/gameMode";
import { KILLER_VARIANTS } from "@/domain/killer/killerRules";
import {
  normalizeMatchSettings,
  DEFAULT_MATCH_SETTINGS,
  type MatchSettings,
} from "@/domain/x01/x01Game";
import { asFiniteNumber, asRecord } from "@/shared/lib/parsing";
import { DEFAULT_KILLER_SETUP, toKillerRules, type KillerSetup } from "./setupDraft";

/** Everything the setup screen remembers between games. */
export type SetupDefaults = MatchSettings & { mode: GameMode; killer: KillerSetup };

export const DEFAULT_SETUP: SetupDefaults = {
  ...DEFAULT_MATCH_SETTINGS,
  mode: "x01",
  killer: DEFAULT_KILLER_SETUP,
};

export function gameConfigFrom(setup: SetupDefaults, players: PlayerRef[]): GameConfig {
  if (setup.mode === "killer") {
    return { mode: "killer", rules: toKillerRules(setup.killer), players };
  }
  const { startScore, outRule, format } = setup;
  return { mode: "x01", startScore, outRule, format, players };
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
