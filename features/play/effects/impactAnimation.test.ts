import { describe, expect, it } from "vitest";
import { seededRandom } from "@/domain/testing/testFixtures";
import {
  advanceImpact,
  checkoutHitStrength,
  createImpact,
  flashOpacity,
  FULL_IMPACT,
  GOLD_IMPACT,
  IMPACT_DURATION_MS,
  isImpactOver,
  shockwave,
  WIN_IMPACT,
  type CardImpact,
} from "./impactAnimation";

const CARD = { x: 20, y: 40, width: 80, height: 24 };
const FRAME_MS = 16;
/** Leeway for sparks that start on the outline and round to the grid. */
const OUTLINE_TOLERANCE = 0.001;

function runFor(impact: CardImpact, durationMs: number): CardImpact {
  let current = impact;
  for (let elapsed = 0; elapsed < durationMs; elapsed += FRAME_MS) {
    current = advanceImpact(current, FRAME_MS);
  }
  return current;
}

const isOnOutline = ({ x, y }: { x: number; y: number }): boolean => {
  const left = CARD.x;
  const right = CARD.x + CARD.width;
  const top = CARD.y;
  const bottom = CARD.y + CARD.height;
  const isWithin = x >= left - OUTLINE_TOLERANCE && x <= right + OUTLINE_TOLERANCE &&
    y >= top - OUTLINE_TOLERANCE && y <= bottom + OUTLINE_TOLERANCE;
  const isOnEdge = [x - left, right - x, y - top, bottom - y].some(
    (distance) => Math.abs(distance) < OUTLINE_TOLERANCE,
  );
  return isWithin && isOnEdge;
};

describe("createImpact", () => {
  const impact = createImpact(CARD, GOLD_IMPACT, FULL_IMPACT, seededRandom());

  it("starts every spark on the card's outline, in gold", () => {
    expect(impact.sparks.length).toBeGreaterThan(0);
    expect(impact.sparks.every(isOnOutline)).toBe(true);
    expect(impact.sparks.every((spark) => GOLD_IMPACT.sparkColors.includes(spark.color))).toBe(true);
  });

  it("flings every spark away from the side it starts on", () => {
    for (const spark of impact.sparks) {
      const isNear = (edge: number, value: number) => Math.abs(value - edge) < OUTLINE_TOLERANCE;
      if (isNear(CARD.y, spark.y)) expect(spark.velocityY).toBeLessThan(0);
      else if (isNear(CARD.y + CARD.height, spark.y)) expect(spark.velocityY).toBeGreaterThan(0);
      else if (isNear(CARD.x, spark.x)) expect(spark.velocityX).toBeLessThan(0);
      else expect(spark.velocityX).toBeGreaterThan(0);
    }
  });

  it("spreads sparks along the whole outline, more for a bigger card", () => {
    const bigCard = { ...CARD, width: CARD.width * 2 };
    const bigImpact = createImpact(bigCard, GOLD_IMPACT, FULL_IMPACT, seededRandom());
    expect(bigImpact.sparks.length).toBeGreaterThan(impact.sparks.length);
  });

  it("takes its colours from the palette", () => {
    const win = createImpact(CARD, WIN_IMPACT, FULL_IMPACT, seededRandom());
    expect(win.sparks.every((spark) => WIN_IMPACT.sparkColors.includes(spark.color))).toBe(true);
    expect(win.palette).toBe(WIN_IMPACT);
  });

  it("sends sparks off all four sides", () => {
    const sides = new Set(
      impact.sparks.map((spark) =>
        Math.abs(spark.velocityX) > Math.abs(spark.velocityY)
          ? Math.sign(spark.velocityX) > 0 ? "right" : "left"
          : Math.sign(spark.velocityY) > 0 ? "down" : "up",
      ),
    );
    expect(sides.size).toBe(4);
  });
});

describe("advanceImpact", () => {
  it("flashes and ripples at first, then both fade", () => {
    const impact = createImpact(CARD, GOLD_IMPACT, FULL_IMPACT, seededRandom());
    expect(flashOpacity(impact)).toBeGreaterThan(0);
    expect(shockwave(impact)).not.toBeNull();

    const later = runFor(impact, IMPACT_DURATION_MS / 2);
    expect(flashOpacity(later)).toBe(0);
    expect(shockwave(later)).toBeNull();
  });

  it("pushes the shockwave further out as it goes", () => {
    const impact = createImpact(CARD, GOLD_IMPACT, FULL_IMPACT, seededRandom());
    const early = shockwave(runFor(impact, FRAME_MS));
    const middle = shockwave(runFor(impact, FRAME_MS * 10));
    expect(middle!.offset).toBeGreaterThan(early!.offset);
  });

  it("is completely over by IMPACT_DURATION_MS", () => {
    const impact = createImpact(CARD, GOLD_IMPACT, FULL_IMPACT, seededRandom());
    expect(isImpactOver(impact)).toBe(false);
    const done = runFor(impact, IMPACT_DURATION_MS);
    expect(isImpactOver(done)).toBe(true);
    expect(done.sparks).toEqual([]);
  });
});

describe("checkout build-up", () => {
  const [setupHit, nextHit, finish] = [3, 2, 1].map(checkoutHitStrength);

  it("hits harder with every dart closer to the finish", () => {
    expect(nextHit.flashOpacity).toBeGreaterThan(setupHit.flashOpacity);
    expect(finish.flashOpacity).toBeGreaterThan(nextHit.flashOpacity);
    expect(nextHit.shockwaveSpread).toBeGreaterThan(setupHit.shockwaveSpread);
    expect(finish.shockwaveSpread).toBeGreaterThan(nextHit.shockwaveSpread);
    expect(nextHit.shakeShare).toBeGreaterThan(setupHit.shakeShare);
  });

  it("throws sparks only on the finishing dart", () => {
    expect(finish).toBe(FULL_IMPACT);
    expect(createImpact(CARD, WIN_IMPACT, setupHit, seededRandom()).sparks).toEqual([]);
    expect(createImpact(CARD, WIN_IMPACT, nextHit, seededRandom()).sparks).toEqual([]);
  });

  it("ripples out further for a stronger hit", () => {
    const light = runFor(createImpact(CARD, WIN_IMPACT, setupHit, seededRandom()), FRAME_MS * 20);
    const full = runFor(createImpact(CARD, WIN_IMPACT, finish, seededRandom()), FRAME_MS * 20);
    expect(shockwave(full)?.offset ?? 0).toBeGreaterThan(shockwave(light)?.offset ?? 0);
  });
});
