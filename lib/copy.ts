// Turns game state into text, in whichever language's messages are passed in.
// The words themselves live in `lib/i18n/messages.*.ts`.

import { OUT_RULE_LABELS, type MatchFormat } from "@/lib/darts";
import type { GameEvent, GamePlayer, X01Game } from "@/lib/dartsGame";
import { MEDALS } from "@/lib/constants";
import type { Messages } from "@/lib/i18n/messages";
import type { Game } from "@/lib/gameMode";
import {
  killerEventMessage,
  killerEventTone,
  killerIdleStatus,
  killerSummary,
} from "@/lib/killerCopy";

export type EventTone = "bust" | "success" | "neutral";

export const EVENT_TONE_CLASSES: Record<EventTone, string> = {
  bust: "border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/60 dark:text-amber-300",
  success:
    "border-emerald-300 bg-emerald-50 text-emerald-800 dark:border-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300",
  neutral:
    "border-zinc-200 bg-white text-zinc-700 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-200",
};

export function eventTone(event: GameEvent): EventTone {
  if (event.kind === "bust") return "bust";
  return event.kind === "playingOn" ? "neutral" : "success";
}

export function eventMessage(event: GameEvent, players: GamePlayer[], messages: Messages): string {
  const { events } = messages;
  switch (event.kind) {
    case "bust":
      return events.bust(players[event.playerIndex].name, event.backTo);
    case "legWon":
      return events.legWon(players[event.playerIndex].name);
    case "setWon":
      return events.setWon(players[event.playerIndex].name);
    case "matchWon":
      return event.canPlayOn
        ? events.matchWonPlayOn(players[event.playerIndex].name)
        : events.matchWon(players[event.playerIndex].name);
    case "placeDecided":
      return events.placeDecided(players[event.playerIndex].name, event.place);
    case "standingsDecided":
      return events.standingsDecided;
    case "playingOn":
      return events.playingOn;
  }
}

/** Status line when no event is showing, e.g. right after a reload. */
export function idleStatus(game: X01Game, messages: Messages): string {
  switch (game.phase) {
    case "playing":
    case "placesPlay":
      return messages.events.toThrow(game.players[game.currentPlayer].name);
    case "matchWon":
      return messages.events.matchWonPlayOn(game.players[game.finishOrder[0]].name);
    case "finished":
      return messages.game.finalStandings;
  }
}

export function formatLabel(format: MatchFormat, messages: Messages): string {
  if (format.kind === "single") return messages.formats.singleLeg;
  if (format.kind === "legs") return messages.formats.firstToLegs(format.legsToWin);
  return messages.formats.sets(format.legsPerSet, format.setsToWin);
}

/** "501 · Double out · First to 3 legs" — out rules are darts terms, the same in every language. */
export const matchSummary = (game: X01Game, messages: Messages): string =>
  [game.startScore, OUT_RULE_LABELS[game.outRule], formatLabel(game.format, messages)].join(" · ");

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
