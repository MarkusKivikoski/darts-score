// Pixel-art victory fireworks — the simulation only, no React and no canvas.
// Rockets climb and burst into sparks (see `pixelSparks.ts`).

import {
  advanceSparks,
  between,
  frameStepMs,
  FULL_TURN,
  MS_PER_SECOND,
  pick,
  type FieldSize,
  type RandomSource,
  type Spark,
  type SparkPhysics,
} from "@/lib/pixelSparks";

/** Climbing towards its burst height; bursts at the top of its arc. */
export type Rocket = { x: number; y: number; velocityY: number; color: string };

/**
 * Rockets keep going up while `isLaunching`; once it's off, whatever is
 * already in the sky plays out and the show is over.
 */
export type FireworksShow = {
  elapsedMs: number;
  isLaunching: boolean;
  nextLaunchAtMs: number;
  rockets: Rocket[];
  sparks: Spark[];
};

/** Nothing launching, nothing in the sky. */
export const IDLE_SHOW: FireworksShow = {
  elapsedMs: 0,
  isLaunching: false,
  nextLaunchAtMs: 0,
  rockets: [],
  sparks: [],
};

/** Bright enough to read on both the light and the dark page. */
export const FIREWORK_COLORS = ["#10b981", "#f59e0b", "#ec4899", "#0ea5e9", "#8b5cf6"];

/** A random pause in this range between one rocket and the next. */
const MIN_LAUNCH_GAP_MS = 220;
const MAX_LAUNCH_GAP_MS = 520;
/** Keep bursts away from the screen edges, as a share of the width. */
const LAUNCH_EDGE_MARGIN = 0.15;
/** Bursts happen in this band, as shares of the height from the top. */
const BURST_HEIGHT_TOP = 0.12;
const BURST_HEIGHT_BOTTOM = 0.45;

/** Field pixels per second². */
const ROCKET_GRAVITY = 380;
const FIREWORK_SPARK_PHYSICS: SparkPhysics = { gravity: 70, drag: 1.6 };

const SPARKS_PER_BURST = 32;
/** Field pixels per second; each spark gets a share of this between the min and 1. */
const BURST_SPEED = 85;
const MIN_BURST_SPEED_SHARE = 0.45;
/** Random wobble on each spark's angle, in radians. */
const BURST_ANGLE_JITTER = 0.15;
const SPARK_MIN_LIFETIME_MS = 900;
const SPARK_LIFETIME_SPREAD_MS = 600;

/** Start (or resume) sending rockets up; the first one goes straight away. */
export const startLaunching = (show: FireworksShow): FireworksShow =>
  show.isLaunching ? show : { ...show, isLaunching: true, nextLaunchAtMs: show.elapsedMs };

/** No more rockets; the ones already up still burst and fade. */
export const stopLaunching = (show: FireworksShow): FireworksShow => ({
  ...show,
  isLaunching: false,
});

/**
 * Launched from the bottom edge at a random spot, fast enough to stop
 * exactly at a random burst height.
 */
function launchRocket(field: FieldSize, random: RandomSource): Rocket {
  const x = Math.round(between(random, LAUNCH_EDGE_MARGIN, 1 - LAUNCH_EDGE_MARGIN) * field.width);
  const burstY = Math.round(between(random, BURST_HEIGHT_TOP, BURST_HEIGHT_BOTTOM) * field.height);
  const climb = Math.max(0, field.height - burstY);
  return {
    x,
    y: field.height,
    velocityY: -Math.sqrt(2 * ROCKET_GRAVITY * climb),
    color: pick(random, FIREWORK_COLORS),
  };
}

/** Every rocket due by `elapsedMs`, and when the one after them is due. */
function dueRockets(
  show: FireworksShow,
  elapsedMs: number,
  field: FieldSize,
  random: RandomSource,
): { launched: Rocket[]; nextLaunchAtMs: number } {
  const launched: Rocket[] = [];
  let nextLaunchAtMs = show.nextLaunchAtMs;
  while (show.isLaunching && nextLaunchAtMs <= elapsedMs) {
    launched.push(launchRocket(field, random));
    nextLaunchAtMs += between(random, MIN_LAUNCH_GAP_MS, MAX_LAUNCH_GAP_MS);
  }
  return { launched, nextLaunchAtMs };
}

function burst(rocket: Rocket, random: RandomSource): Spark[] {
  return Array.from({ length: SPARKS_PER_BURST }, (_, sparkIndex) => {
    const angle =
      (sparkIndex / SPARKS_PER_BURST) * FULL_TURN +
      between(random, -BURST_ANGLE_JITTER, BURST_ANGLE_JITTER);
    const speed = BURST_SPEED * between(random, MIN_BURST_SPEED_SHARE, 1);
    return {
      x: rocket.x,
      y: rocket.y,
      velocityX: Math.cos(angle) * speed,
      velocityY: Math.sin(angle) * speed,
      ageMs: 0,
      lifetimeMs: SPARK_MIN_LIFETIME_MS + random() * SPARK_LIFETIME_SPREAD_MS,
      color: rocket.color,
    };
  });
}

/** The show `deltaMs` later: launches due rockets, bursts those at their peak, ages sparks. */
export function advanceShow(
  show: FireworksShow,
  deltaMs: number,
  field: FieldSize,
  random: RandomSource,
): FireworksShow {
  const stepMs = frameStepMs(deltaMs);
  const seconds = stepMs / MS_PER_SECOND;
  const elapsedMs = show.elapsedMs + stepMs;

  const { launched, nextLaunchAtMs } = dueRockets(show, elapsedMs, field, random);

  const climbingRockets = [...show.rockets, ...launched].map((rocket) => {
    const velocityY = rocket.velocityY + ROCKET_GRAVITY * seconds;
    return { ...rocket, y: rocket.y + velocityY * seconds, velocityY };
  });
  const rockets = climbingRockets.filter((rocket) => rocket.velocityY < 0);
  const newSparks = climbingRockets
    .filter((rocket) => rocket.velocityY >= 0)
    .flatMap((rocket) => burst(rocket, random));

  const sparks = [...advanceSparks(show.sparks, seconds, FIREWORK_SPARK_PHYSICS), ...newSparks];

  return { elapsedMs, isLaunching: show.isLaunching, nextLaunchAtMs, rockets, sparks };
}

/** Launching stopped, every rocket burst, every spark burnt out. */
export const isShowOver = (show: FireworksShow): boolean =>
  !show.isLaunching && show.rockets.length === 0 && show.sparks.length === 0;
