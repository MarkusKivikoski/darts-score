// The match-format choice while it's being edited on the setup screen. Every
// count is kept, so switching between formats doesn't lose what was typed.

import type { MatchFormat } from "@/lib/darts";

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

export function toMatchFormat(draft: FormatDraft): MatchFormat {
  if (draft.kind === "legs") return { kind: "legs", legsToWin: draft.legsToWin };
  if (draft.kind === "sets") {
    return { kind: "sets", legsPerSet: draft.legsPerSet, setsToWin: draft.setsToWin };
  }
  return { kind: "single" };
}
