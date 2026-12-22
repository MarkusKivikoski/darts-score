// Pure Killer rules — no React, no turn handling. Every player owns one board
// number ("sector"); hitting it heals you or, once you're a killer, lets you
// damage everyone else. The turn-by-turn state machine lives in `killerGame.ts`.
//
// Casual: any part of a sector counts, doubles/triples multiply, health builds
//   from 2 to 5 and reaching 5 makes you a killer; damage escalates every few rounds.
//   Any hit drops you below 5, so it also strips your killer status.
// Strict (classic pub Killer): only doubles count, everyone starts with a fixed
//   number of lives, hitting your own double makes you a killer for good.
// Both: a killer who hits their own number hurts themselves, and a non-killer
//   hitting someone else does nothing.

import { HIGHEST_NUMBER, type Dart } from "@/domain/core/dart";
import { shuffled } from "@/shared/lib/arrays";

export type KillerVariant = "casual" | "strict";

export type KillerRules =
  | { variant: "casual"; roundLimit: number }
  | { variant: "strict"; lives: number };

export const KILLER_VARIANTS: KillerVariant[] = ["casual", "strict"];

export const CASUAL_START_HEALTH = 2;
/** Reaching this much health makes a casual player a killer; healing stops here. */
export const CASUAL_MAX_HEALTH = 5;
/** Casual damage goes up by one step after every this many rounds. */
export const ROUNDS_PER_DAMAGE_STEP = 3;
export const ROUND_LIMIT_CHOICES = [10, 15, 20, 30];
export const DEFAULT_ROUND_LIMIT = 20;
export const STRICT_LIVES_CHOICES = [3, 5];
export const DEFAULT_STRICT_LIVES = 3;
/** Strict Killer only counts the double ring. */
const STRICT_SCORING_MULTIPLIER = 2;
/** A strict hit always costs exactly one life. */
const STRICT_DAMAGE = 1;
export const MIN_KILLER_PLAYERS = 2;
/** One sector each, and the board has twenty. */
export const MAX_KILLER_PLAYERS = HIGHEST_NUMBER;

const SECTORS = Array.from({ length: HIGHEST_NUMBER }, (_, index) => index + 1);

/** A distinct random sector for each player. */
export const drawSectors = (playerCount: number): number[] =>
  shuffled(SECTORS).slice(0, playerCount);

export const startingHealth = (rules: KillerRules): number =>
  rules.variant === "casual" ? CASUAL_START_HEALTH : rules.lives;

/** The most health a player can have — what the health pips count up to. */
export const maxHealth = (rules: KillerRules): number =>
  rules.variant === "casual" ? CASUAL_MAX_HEALTH : rules.lives;

/** Casual damage multiplier for a 1-based round: ×1 in rounds 1–3, ×2 in 4–6, … Strict never escalates. */
export const damageLevel = (rules: KillerRules, round: number): number =>
  rules.variant === "casual" ? 1 + Math.floor((round - 1) / ROUNDS_PER_DAMAGE_STEP) : 1;

export type KillerContender = { sector: number; health: number; isKiller: boolean };

/** What one dart does, before it's applied. Indices point into the contenders array. */
export type DartEffect =
  | { kind: "none" }
  | { kind: "heal"; amount: number }
  | { kind: "becomeKiller" }
  | { kind: "damage"; targetIndex: number; amount: number };

const isOut = (contender: KillerContender) => contender.health <= 0;

/** Who owns the sector a dart landed in, among players still in — or -1. */
function sectorOwner(contenders: KillerContender[], dart: Dart): number {
  return contenders.findIndex(
    (contender) => !isOut(contender) && contender.sector === dart.value,
  );
}

export function dartEffect(
  contenders: KillerContender[],
  throwerIndex: number,
  dart: Dart,
  rules: KillerRules,
  round: number,
): DartEffect {
  if (rules.variant === "strict" && dart.multiplier !== STRICT_SCORING_MULTIPLIER) {
    return { kind: "none" };
  }
  const ownerIndex = sectorOwner(contenders, dart);
  if (ownerIndex < 0) return { kind: "none" };
  const thrower = contenders[throwerIndex];
  const damage =
    rules.variant === "casual" ? dart.multiplier * damageLevel(rules, round) : STRICT_DAMAGE;

  if (thrower.isKiller) return { kind: "damage", targetIndex: ownerIndex, amount: damage };
  if (ownerIndex !== throwerIndex) return { kind: "none" };
  if (rules.variant === "strict") return { kind: "becomeKiller" };
  const amount = Math.min(dart.multiplier, CASUAL_MAX_HEALTH - thrower.health);
  return amount > 0 ? { kind: "heal", amount } : { kind: "none" };
}

/**
 * A dart that got the thrower nowhere: a killer's dart on no number a player
 * still in owns, or a non-killer's dart off their own number. Only the number
 * counts, not the ring — a strict non-killer's single on their own number was
 * still on target. A miss is wasted for everyone.
 */
export function isWastedDart(
  contenders: KillerContender[],
  throwerIndex: number,
  dart: Dart,
): boolean {
  const ownerIndex = sectorOwner(contenders, dart);
  return contenders[throwerIndex].isKiller ? ownerIndex < 0 : ownerIndex !== throwerIndex;
}

/** Casual killers need full health, so a hit costs them the status; strict killers keep it. */
const keepsKillerStatusWhenHit = (rules: KillerRules): boolean => rules.variant === "strict";

/** Apply an effect: health is clamped at 0, and in casual any damage strips killer status. */
export function applyEffect<Contender extends KillerContender>(
  contenders: Contender[],
  throwerIndex: number,
  effect: DartEffect,
  rules: KillerRules,
): Contender[] {
  return contenders.map((contender, index) => {
    if (effect.kind === "damage" && index === effect.targetIndex) {
      return {
        ...contender,
        health: Math.max(0, contender.health - effect.amount),
        isKiller: contender.isKiller && keepsKillerStatusWhenHit(rules),
      };
    }
    if (index !== throwerIndex) return contender;
    if (effect.kind === "becomeKiller") return { ...contender, isKiller: true };
    if (effect.kind === "heal") {
      const health = contender.health + effect.amount;
      return { ...contender, health, isKiller: health >= CASUAL_MAX_HEALTH };
    }
    return contender;
  });
}
