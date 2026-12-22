// An impact around a player's card — simulation only, no React and no
// canvas. A flash on the card, a pixel shockwave rippling out from its
// outline, and sparks flung off its edges in every direction (see
// `pixelSparks.ts`). Gold for a 180, the cards' emerald for a win, muzzle-flash
// orange for a Killer shot.

import {
  advanceSparks,
  between,
  frameStepMs,
  MS_PER_SECOND,
  pick,
  type RandomSource,
  type Spark,
  type SparkPhysics,
} from "@/lib/pixelSparks";

/** Where the card sits on the drawing grid, in field pixels. */
export type FieldRect = { x: number; y: number; width: number; height: number };

export type ImpactPalette = {
  sparkColors: string[];
  /** The flash and the shockwave. */
  glowColor: string;
};

/** A 180: pale cream to deep amber, so it reads as gold on light and dark pages. */
export const GOLD_IMPACT: ImpactPalette = {
  sparkColors: ["#fef3c7", "#fde047", "#facc15", "#fbbf24", "#f59e0b"],
  glowColor: "#facc15",
};

/**
 * A win: the emerald that outlines the player cards (emerald-500, and
 * emerald-600 as on dark cards), with lighter emeralds for sparkle.
 */
export const WIN_IMPACT: ImpactPalette = {
  sparkColors: ["#a7f3d0", "#34d399", "#10b981", "#10b981", "#059669"],
  glowColor: "#10b981",
};

/**
 * A killer's shot landing on a player: muzzle-flash orange (orange-500), the
 * same on light and dark pages. Shots don't throw sparks; the colours are
 * only a fallback.
 */
export const SHOT_IMPACT: ImpactPalette = {
  sparkColors: ["#fdba74", "#f97316", "#ea580c"],
  glowColor: "#f97316",
};

/** How hard an impact hits. */
export type ImpactStrength = {
  /** Peak opacity of the flash over the card. */
  flashOpacity: number;
  /** How far the shockwave travels out from the card, in field pixels. */
  shockwaveSpread: number;
  /** Share of the full spark burst — 0 for none. */
  sparkShare: number;
  /** Share of the full card shake. */
  shakeShare: number;
};

/** A 180, a win, a checkout's finishing dart. */
export const FULL_IMPACT: ImpactStrength = {
  flashOpacity: 0.45,
  shockwaveSpread: 14,
  sparkShare: 1,
  shakeShare: 1,
};

/** A killer's shot: a hard flash, ripple and jolt, but no sparks. */
export const SHOT_STRENGTH: ImpactStrength = {
  flashOpacity: 0.4,
  shockwaveSpread: 10,
  sparkShare: 0,
  shakeShare: 0.8,
};

/**
 * A checkout building to its finish, by how many darts the route still
 * needed when the dart hit: the setup darts flash, ripple and shake, harder
 * each time but without sparks; the finishing dart hits in full.
 */
const CHECKOUT_TWO_TO_GO: ImpactStrength = {
  flashOpacity: 0.3,
  shockwaveSpread: 9,
  sparkShare: 0,
  shakeShare: 0.65,
};
const CHECKOUT_THREE_TO_GO: ImpactStrength = {
  flashOpacity: 0.18,
  shockwaveSpread: 5,
  sparkShare: 0,
  shakeShare: 0.35,
};
const CHECKOUT_BUILD_UP: ImpactStrength[] = [FULL_IMPACT, CHECKOUT_TWO_TO_GO, CHECKOUT_THREE_TO_GO];

/** A treble 20 while scoring hits like a checkout setup dart with two to go — no sparks. */
export const TREBLE_TWENTY_STRENGTH: ImpactStrength = CHECKOUT_TWO_TO_GO;

/** The strength for a dart that hit its route with `dartsToFinish` darts to go (itself included). */
export const checkoutHitStrength = (dartsToFinish: number): ImpactStrength =>
  CHECKOUT_BUILD_UP[dartsToFinish - 1] ?? CHECKOUT_BUILD_UP[CHECKOUT_BUILD_UP.length - 1];

/** An impact to play around one player's card; a new `id` plays it afresh. */
export type ImpactCue = {
  playerIndex: number;
  palette: ImpactPalette;
  strength: ImpactStrength;
  id: string;
};

export type CardImpact = {
  card: FieldRect;
  palette: ImpactPalette;
  strength: ImpactStrength;
  elapsedMs: number;
  sparks: Spark[];
};

/** Everything — flash, shockwave, every spark — is gone by then. */
export const IMPACT_DURATION_MS = 1000;

/** Sparks per field pixel of the card's outline, so a big card gets a big burst. */
const SPARKS_PER_OUTLINE_PIXEL = 0.6;
const MIN_SPARK_COUNT = 60;
/** How far either side of straight out a spark may fly, in radians (about 65°). */
const SPARK_SPREAD = 1.15;
/** Field pixels per second at launch. */
const MIN_SPARK_SPEED = 45;
const MAX_SPARK_SPEED = 150;
const SPARK_MIN_LIFETIME_MS = 550;
const SPARK_MAX_LIFETIME_MS = 950;
const IMPACT_SPARK_PHYSICS: SparkPhysics = { gravity: 45, drag: 2 };

const FLASH_DURATION_MS = 160;
const SHOCKWAVE_DURATION_MS = 420;
/** The shockwave outline starts just outside the card, in field pixels. */
const SHOCKWAVE_START_OFFSET = 1;
/** Opacity drops in this many visible steps. */
const FADE_STEPS = 4;

/** Screen angles (y points down) straight out of each side. */
const OUTWARD_UP = -Math.PI / 2;
const OUTWARD_RIGHT = 0;
const OUTWARD_DOWN = Math.PI / 2;
const OUTWARD_LEFT = Math.PI;

type OutlinePoint = { x: number; y: number; outwardAngle: number };

const outlineLength = (card: FieldRect): number => 2 * (card.width + card.height);

/** The point `distance` along the outline, clockwise from the top-left corner. */
function pointOnOutline(card: FieldRect, distance: number): OutlinePoint {
  const right = card.x + card.width;
  const bottom = card.y + card.height;
  if (distance < card.width) {
    return { x: card.x + distance, y: card.y, outwardAngle: OUTWARD_UP };
  }
  const alongRight = distance - card.width;
  if (alongRight < card.height) {
    return { x: right, y: card.y + alongRight, outwardAngle: OUTWARD_RIGHT };
  }
  const alongBottom = alongRight - card.height;
  if (alongBottom < card.width) {
    return { x: right - alongBottom, y: bottom, outwardAngle: OUTWARD_DOWN };
  }
  const alongLeft = alongBottom - card.width;
  return { x: card.x, y: bottom - alongLeft, outwardAngle: OUTWARD_LEFT };
}

/** Somewhere on the outline, flying off it — roughly straight out, give or take. */
function impactSpark(card: FieldRect, palette: ImpactPalette, random: RandomSource): Spark {
  const start = pointOnOutline(card, random() * outlineLength(card));
  const angle = start.outwardAngle + between(random, -SPARK_SPREAD, SPARK_SPREAD);
  const speed = between(random, MIN_SPARK_SPEED, MAX_SPARK_SPEED);
  return {
    x: start.x,
    y: start.y,
    velocityX: Math.cos(angle) * speed,
    velocityY: Math.sin(angle) * speed,
    ageMs: 0,
    lifetimeMs: between(random, SPARK_MIN_LIFETIME_MS, SPARK_MAX_LIFETIME_MS),
    color: pick(random, palette.sparkColors),
  };
}

/** The moment of impact: every spark on the card's outline, about to fly. */
export function createImpact(
  card: FieldRect,
  palette: ImpactPalette,
  strength: ImpactStrength,
  random: RandomSource,
): CardImpact {
  const fullCount = Math.max(
    MIN_SPARK_COUNT,
    Math.round(outlineLength(card) * SPARKS_PER_OUTLINE_PIXEL),
  );
  const count = Math.round(fullCount * strength.sparkShare);
  const sparks = Array.from({ length: count }, () => impactSpark(card, palette, random));
  return { card, palette, strength, elapsedMs: 0, sparks };
}

export function advanceImpact(impact: CardImpact, deltaMs: number): CardImpact {
  const stepMs = frameStepMs(deltaMs);
  return {
    ...impact,
    elapsedMs: impact.elapsedMs + stepMs,
    sparks: advanceSparks(impact.sparks, stepMs / MS_PER_SECOND, IMPACT_SPARK_PHYSICS),
  };
}

/** Sparks live at most `SPARK_MAX_LIFETIME_MS`, so the whole thing is over on the clock. */
export const isImpactOver = (impact: CardImpact): boolean =>
  impact.elapsedMs >= IMPACT_DURATION_MS;

/** 1 → 0 over `durationMs`, in hard steps; 0 once it's done. */
function steppedFade(elapsedMs: number, durationMs: number): number {
  const remaining = 1 - elapsedMs / durationMs;
  return Math.max(0, Math.ceil(remaining * FADE_STEPS) / FADE_STEPS);
}

/** The wash of colour over the card right at the hit; 0 once it's gone. */
export const flashOpacity = (impact: CardImpact): number =>
  impact.strength.flashOpacity * steppedFade(impact.elapsedMs, FLASH_DURATION_MS);

/**
 * The ripple: an outline this many field pixels outside the card, at this
 * opacity — or null once it has faded.
 */
export function shockwave(impact: CardImpact): { offset: number; opacity: number } | null {
  const opacity = steppedFade(impact.elapsedMs, SHOCKWAVE_DURATION_MS);
  if (opacity === 0) return null;
  const progress = impact.elapsedMs / SHOCKWAVE_DURATION_MS;
  const spread = impact.strength.shockwaveSpread;
  return { offset: Math.round(SHOCKWAVE_START_OFFSET + progress * spread), opacity };
}
