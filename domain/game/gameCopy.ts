// Turns a game of any mode into text, handing over to that mode's own copy.
// The words themselves live in `shared/i18n/messages.*.ts`.

import type { EventTone } from "@/domain/core/eventTone";
import {
  killerEventMessage,
  killerEventTone,
  killerIdleStatus,
  killerSummary,
} from "@/domain/killer/killerCopy";
import { eventTone, eventMessage, idleStatus, matchSummary } from "@/domain/x01/x01Copy";
import type { Messages } from "@/shared/i18n/messages";
import type { Game } from "./gameMode";

/** Shown for 1st–3rd place; later places fall back to "4th", "5th", … */
const MEDALS = ["🥇", "🥈", "🥉"];

/** The status line above the keypad: the latest event, or whose throw it is. */
export function gameStatus(game: Game, messages: Messages): { tone: EventTone; text: string } {
  if (game.mode === "killer") {
    const event = game.lastEvent;
    return event
      ? { tone: killerEventTone(event), text: killerEventMessage(event, game.players, messages) }
      : { tone: "neutral", text: killerIdleStatus(game, messages) };
  }
  const event = game.lastEvent;
  return event
    ? { tone: eventTone(event), text: eventMessage(event, game.players, messages) }
    : { tone: "neutral", text: idleStatus(game, messages) };
}

/** One line describing how a game of any mode is played. */
export const gameSummary = (game: Game, messages: Messages): string =>
  game.mode === "killer" ? killerSummary(game.rules, messages) : matchSummary(game, messages);

/** 🥇 🥈 🥉 for the podium (1-based place), then "4th" / "4." and so on. */
export const placeLabel = (place: number, messages: Messages): string =>
  MEDALS[place - 1] ?? messages.ordinal(place);
