// Turns Killer game state into text, in whichever language's messages are
// passed in. The words themselves live in `shared/i18n/messages.*.ts`.

import type { EventTone } from "@/domain/core/eventTone";
import type { Messages } from "@/shared/i18n/messages";
import type { KillerEvent, KillerGame, KillerPlayer } from "./killerGame";
import type { KillerRules } from "./killerRules";

const KILLER_EVENT_TONES: Record<KillerEvent["kind"], EventTone> = {
  healed: "neutral",
  damageUp: "bust",
  becameKiller: "success",
  hit: "bust",
  knockedOut: "bust",
  won: "success",
  roundLimitReached: "success",
};

export const killerEventTone = (event: KillerEvent): EventTone => KILLER_EVENT_TONES[event.kind];

export function killerEventMessage(
  event: KillerEvent,
  players: KillerPlayer[],
  messages: Messages,
): string {
  const { events } = messages.killer;
  const nameOf = (playerIndex: number) => players[playerIndex].name;
  switch (event.kind) {
    case "healed":
      return events.healed(nameOf(event.playerIndex), event.health);
    case "becameKiller":
      return events.becameKiller(nameOf(event.playerIndex));
    case "hit": {
      const target = nameOf(event.targetIndex);
      const hit =
        event.throwerIndex === event.targetIndex
          ? events.selfHit(target, event.amount)
          : events.hit(nameOf(event.throwerIndex), target, event.amount);
      return event.hasLostKillerStatus ? `${hit} · ${events.lostKiller(target)}` : hit;
    }
    case "knockedOut":
      return event.throwerIndex === event.targetIndex
        ? events.selfKnockedOut(nameOf(event.targetIndex))
        : events.knockedOut(nameOf(event.throwerIndex), nameOf(event.targetIndex));
    case "damageUp":
      return events.damageUp(event.level);
    case "won":
      return events.won(nameOf(event.playerIndex));
    case "roundLimitReached":
      return events.roundLimitReached;
  }
}

/** What a player should be throwing at: their own number (strict: its double), or everyone else's. */
export function aimHint(game: KillerGame, playerIndex: number, messages: Messages): string {
  const player = game.players[playerIndex];
  if (player.isKiller) return messages.killer.aimAtOthers;
  const target = game.rules.variant === "strict" ? `D${player.sector}` : String(player.sector);
  return messages.killer.aimFor(target);
}

/** Status line when no event is showing, e.g. right after a reload. */
export function killerIdleStatus(game: KillerGame, messages: Messages): string {
  if (game.phase === "finished") return messages.game.finalStandings;
  const thrower = game.players[game.currentPlayer];
  return `${messages.events.toThrow(thrower.name)} · ${aimHint(game, game.currentPlayer, messages)}`;
}

/** "Killer · Casual · 20 rounds" / "Killer · Strict · 3 lives". */
export const killerSummary = (rules: KillerRules, messages: Messages): string =>
  rules.variant === "casual"
    ? messages.killer.casualSummary(rules.roundLimit)
    : messages.killer.strictSummary(rules.lives);

/** "Round 5/20" — strict games have no limit. */
export const roundLabel = (game: KillerGame, messages: Messages): string =>
  game.rules.variant === "casual"
    ? messages.killer.roundOf(game.round, game.rules.roundLimit)
    : messages.killer.round(game.round);
