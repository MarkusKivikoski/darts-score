// Setup-screen choices while they are being edited. Every count is kept, so
// switching between formats or Killer variants does not lose what was picked.

import {
  DEFAULT_ROUND_LIMIT,
  DEFAULT_STRICT_LIVES,
  type KillerRules,
  type KillerVariant,
} from "@/domain/killer/killerRules";
import type { MatchSettings } from "@/domain/x01/x01Game";
import type { MatchFormat, OutRule } from "@/domain/x01/x01Rules";

export type FormatDraft = {
  kind: MatchFormat["kind"];
  legsToWin: number;
  legsPerSet: number;
  setsToWin: number;
};

/** Used for any count the saved format doesn't carry. */
const DEFAULT_FORMAT_COUNT = 3;
export const MIN_FORMAT_COUNT = 1;

export function formatDraftFrom(format: MatchFormat): FormatDraft {
  return {
    kind: format.kind,
    legsToWin: format.kind === "legs" ? format.legsToWin : DEFAULT_FORMAT_COUNT,
    legsPerSet: format.kind === "sets" ? format.legsPerSet : DEFAULT_FORMAT_COUNT,
    setsToWin: format.kind === "sets" ? format.setsToWin : DEFAULT_FORMAT_COUNT,
  };
}

/** X01 choices while editing: the format is kept as a draft so its counts survive switching. */
export type X01Draft = { startScore: number; outRule: OutRule; formatDraft: FormatDraft };

export const x01DraftFrom = ({ startScore, outRule, format }: MatchSettings): X01Draft => ({
  startScore,
  outRule,
  formatDraft: formatDraftFrom(format),
});

export const toMatchSettings = ({ startScore, outRule, formatDraft }: X01Draft): MatchSettings => ({
  startScore,
  outRule,
  format: toMatchFormat(formatDraft),
});

/** Killer choices while editing; both variants' numbers are kept, like the format counts. */
export type KillerSetup = { variant: KillerVariant; lives: number; roundLimit: number };

export const DEFAULT_KILLER_SETUP: KillerSetup = {
  variant: "casual",
  lives: DEFAULT_STRICT_LIVES,
  roundLimit: DEFAULT_ROUND_LIMIT,
};

export const toKillerRules = (setup: KillerSetup): KillerRules =>
  setup.variant === "casual"
    ? { variant: "casual", roundLimit: setup.roundLimit }
    : { variant: "strict", lives: setup.lives };

export function toMatchFormat(draft: FormatDraft): MatchFormat {
  if (draft.kind === "legs") return { kind: "legs", legsToWin: draft.legsToWin };
  if (draft.kind === "sets") {
    return { kind: "sets", legsPerSet: draft.legsPerSet, setsToWin: draft.setsToWin };
  }
  return { kind: "single" };
}
