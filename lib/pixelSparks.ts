// Shared pieces of the pixel-art effects (victory fireworks, 180 impact):
// sparks that fly, slow down, fall and fade in hard steps. Everything is
// measured in "field pixels" — a low-resolution grid the browser scales up
// with crisp edges, so each one shows as a chunky block.

/** A number in [0, 1), like `Math.random` — passed in so tests can fix it. */
export type RandomSource = () => number;

/** The size of a low-resolution drawing grid, in field pixels. */
export type FieldSize = { width: number; height: number };

export type Spark = {
  x: number;
  y: number;
  velocityX: number;
  velocityY: number;
  ageMs: number;
  lifetimeMs: number;
  color: string;
};

/** How a kind of spark moves. */
export type SparkPhysics = {
  /** Field pixels per second², downwards. */
  gravity: number;
  /** Share of a spark's speed lost per second. */
  drag: number;
};

/** How many CSS pixels one field pixel covers — bigger is blockier. */
export const FIELD_PIXEL_SIZE = 4;

/** A long pause (tab hidden, slow phone) moves an effect on at most this much. */
export const MAX_FRAME_MS = 50;

export const MS_PER_SECOND = 1000;
export const FULL_TURN = 2 * Math.PI;

/** Fades go in visible steps rather than smoothly, to keep the 8-bit look. */
const FADE_STEPS = 4;
const PIXEL = 1;

export const between = (random: RandomSource, low: number, high: number): number =>
  low + random() * (high - low);

export const pick = <Item>(random: RandomSource, items: Item[]): Item =>
  items[Math.floor(random() * items.length)];

/** A frame's time step, never negative and never more than `MAX_FRAME_MS`. */
export const frameStepMs = (deltaMs: number): number =>
  Math.min(Math.max(0, deltaMs), MAX_FRAME_MS);

function moveSpark(spark: Spark, seconds: number, physics: SparkPhysics): Spark {
  const slowdown = Math.max(0, 1 - physics.drag * seconds);
  const velocityX = spark.velocityX * slowdown;
  const velocityY = spark.velocityY * slowdown + physics.gravity * seconds;
  return {
    ...spark,
    x: spark.x + velocityX * seconds,
    y: spark.y + velocityY * seconds,
    velocityX,
    velocityY,
    ageMs: spark.ageMs + seconds * MS_PER_SECOND,
  };
}

/** Every spark `seconds` later, minus the ones that have burnt out. */
export const advanceSparks = (sparks: Spark[], seconds: number, physics: SparkPhysics): Spark[] =>
  sparks
    .map((spark) => moveSpark(spark, seconds, physics))
    .filter((spark) => spark.ageMs < spark.lifetimeMs);

/** How visible a spark is, from 1 down towards 0 in a few hard steps. */
export function sparkOpacity(spark: Spark): number {
  const remaining = 1 - spark.ageMs / spark.lifetimeMs;
  return Math.max(0, Math.ceil(remaining * FADE_STEPS) / FADE_STEPS);
}

/** One field pixel per spark, at its stepped opacity. Leaves the context fully opaque. */
export function drawSparks(context: CanvasRenderingContext2D, sparks: Spark[]): void {
  for (const spark of sparks) {
    context.globalAlpha = sparkOpacity(spark);
    context.fillStyle = spark.color;
    context.fillRect(Math.round(spark.x), Math.round(spark.y), PIXEL, PIXEL);
  }
  context.globalAlpha = 1;
}
