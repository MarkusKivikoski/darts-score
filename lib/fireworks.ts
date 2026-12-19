// Pixel-art victory fireworks — the simulation only, no React and no canvas.
// Everything is measured in "field pixels": the low-resolution grid the
// fireworks are drawn on, which the browser scales up with crisp edges.

/** A number in [0, 1), like `Math.random` — passed in so tests can fix it. */
export type RandomSource = () => number;

/** The size of the low-resolution drawing grid, in field pixels. */
export type FieldSize = { width: number; height: number };

/** A rocket waiting for its turn to leave the ground. */
type Launch = { atMs: number; x: number; burstY: number; color: string };

/** Climbing towards its burst height; bursts at the top of its arc. */
export type Rocket = { x: number; y: number; velocityY: number; color: string };

export type Spark = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  ageMs: number;
  lifetimeMs: number;
  color: string;
};

export type FireworksShow = {
  elapsedMs: number;
  /** Not launched yet, soonest first. */
  pendingLaunches: Launch[];
  rockets: Rocket[];
  sparks: Spark[];
};

/** How many CSS pixels one field pixel covers — bigger is blockier. */
export const FIELD_PIXEL_SIZE = 4;

/** Bright enough to read on both the light and the dark page. */
export const FIREWORK_COLORS = ["#10b981", "#f59e0b", "#ec4899", "#0ea5e9", "#8b5cf6"];

const LAUNCH_COUNT = 7;
/** Rockets go up one after another across this window. */
const LAUNCH_WINDOW_MS = 2000;
/** Keep bursts away from the screen edges, as a share of the width. */
const LAUNCH_EDGE_MARGIN = 0.15;
/** Bursts happen in this band, as shares of the height from the top. */
const BURST_HEIGHT_TOP = 0.12;
const BURST_HEIGHT_BOTTOM = 0.45;

/** Field pixels per second², for rockets and sparks alike. */
const ROCKET_GRAVITY = 380;
const SPARK_GRAVITY = 70;
/** Share of a spark's speed lost per second. */
const SPARK_DRAG = 1.6;

const SPARKS_PER_BURST = 32;
/** Field pixels per second; each spark gets a share of this between the min and 1. */
const BURST_SPEED = 85;
const MIN_BURST_SPEED_SHARE = 0.45;
/** Random wobble on each spark's angle, in radians. */
const BURST_ANGLE_JITTER = 0.15;
const SPARK_MIN_LIFETIME_MS = 900;
const SPARK_LIFETIME_SPREAD_MS = 600;

/** Fades go in visible steps rather than smoothly, to keep the 8-bit look. */
const FADE_STEPS = 4;

/** A long pause (tab hidden, slow phone) moves the show on at most this much. */
export const MAX_FRAME_MS = 50;

const MS_PER_SECOND = 1000;
const FULL_TURN = 2 * Math.PI;

const between = (random: RandomSource, low: number, high: number): number =>
  low + random() * (high - low);

const pick = <Item>(random: RandomSource, items: Item[]): Item =>
  items[Math.floor(random() * items.length)];

/** A fresh show for a field of this size: rockets queued, nothing in the sky yet. */
export function createShow(field: FieldSize, random: RandomSource): FireworksShow {
  const launchGapMs = LAUNCH_WINDOW_MS / LAUNCH_COUNT;
  const pendingLaunches = Array.from({ length: LAUNCH_COUNT }, (_, launchIndex) => ({
    atMs: launchIndex * launchGapMs,
    x: Math.round(between(random, LAUNCH_EDGE_MARGIN, 1 - LAUNCH_EDGE_MARGIN) * field.width),
    burstY: Math.round(between(random, BURST_HEIGHT_TOP, BURST_HEIGHT_BOTTOM) * field.height),
    color: pick(random, FIREWORK_COLORS),
  }));
  return { elapsedMs: 0, pendingLaunches, rockets: [], sparks: [] };
}

/** Launched from the bottom edge, fast enough to stop exactly at its burst height. */
function launchRocket(launch: Launch, field: FieldSize): Rocket {
  const climb = Math.max(0, field.height - launch.burstY);
  return {
    x: launch.x,
    y: field.height,
    velocityY: -Math.sqrt(2 * ROCKET_GRAVITY * climb),
    color: launch.color,
  };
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

function moveSpark(spark: Spark, seconds: number): Spark {
  const slowdown = Math.max(0, 1 - SPARK_DRAG * seconds);
  const velocityX = spark.velocityX * slowdown;
  const velocityY = spark.velocityY * slowdown + SPARK_GRAVITY * seconds;
  return {
    ...spark,
    x: spark.x + velocityX * seconds,
    y: spark.y + velocityY * seconds,
    velocityX,
    velocityY,
    ageMs: spark.ageMs + seconds * MS_PER_SECOND,
  };
}

/** The show `deltaMs` later: launches due rockets, bursts those at their peak, ages sparks. */
export function advanceShow(
  show: FireworksShow,
  deltaMs: number,
  field: FieldSize,
  random: RandomSource,
): FireworksShow {
  const stepMs = Math.min(Math.max(0, deltaMs), MAX_FRAME_MS);
  const seconds = stepMs / MS_PER_SECOND;
  const elapsedMs = show.elapsedMs + stepMs;

  const dueLaunches = show.pendingLaunches.filter((launch) => launch.atMs <= elapsedMs);
  const pendingLaunches = show.pendingLaunches.filter((launch) => launch.atMs > elapsedMs);

  const climbingRockets = [
    ...show.rockets,
    ...dueLaunches.map((launch) => launchRocket(launch, field)),
  ].map((rocket) => {
    const velocityY = rocket.velocityY + ROCKET_GRAVITY * seconds;
    return { ...rocket, y: rocket.y + velocityY * seconds, velocityY };
  });
  const rockets = climbingRockets.filter((rocket) => rocket.velocityY < 0);
  const newSparks = climbingRockets
    .filter((rocket) => rocket.velocityY >= 0)
    .flatMap((rocket) => burst(rocket, random));

  const sparks = [
    ...show.sparks.map((spark) => moveSpark(spark, seconds)),
    ...newSparks,
  ].filter((spark) => spark.ageMs < spark.lifetimeMs);

  return { elapsedMs, pendingLaunches, rockets, sparks };
}

/** Every rocket launched and burst, every spark burnt out. */
export const isShowOver = (show: FireworksShow): boolean =>
  show.pendingLaunches.length === 0 && show.rockets.length === 0 && show.sparks.length === 0;

/** How visible a spark is, from 1 down towards 0 in a few hard steps. */
export function sparkOpacity(spark: Spark): number {
  const remaining = 1 - spark.ageMs / spark.lifetimeMs;
  return Math.max(0, Math.ceil(remaining * FADE_STEPS) / FADE_STEPS);
}
