import { describe, expect, it } from "vitest";
import { seededRandom } from "@/domain/testing/testFixtures";
import {
  advanceShow,
  IDLE_SHOW,
  isShowOver,
  startLaunching,
  stopLaunching,
  type FireworksShow,
} from "./fireworks";
import { MAX_FRAME_MS } from "./pixelSparks";

const FIELD = { width: 100, height: 200 };
const FRAME_MS = 16;
/** Long enough for anything in the sky to burst and burn out. */
const BURN_OUT_MS = 10_000;
/** Long enough for several rockets to go up. */
const SEVERAL_ROCKETS_MS = 3000;

function runFor(show: FireworksShow, durationMs: number, random = seededRandom()): FireworksShow {
  let current = show;
  for (let elapsed = 0; elapsed < durationMs; elapsed += FRAME_MS) {
    current = advanceShow(current, FRAME_MS, FIELD, random);
  }
  return current;
}

describe("startLaunching", () => {
  it("sends the first rocket up from the bottom edge straight away", () => {
    const show = advanceShow(startLaunching(IDLE_SHOW), FRAME_MS, FIELD, seededRandom());
    expect(show.rockets).toHaveLength(1);
    expect(show.rockets[0].y).toBeLessThan(FIELD.height);
    expect(show.rockets[0].velocityY).toBeLessThan(0);
  });

  it("keeps launching for as long as it isn't stopped", () => {
    const show = runFor(startLaunching(IDLE_SHOW), BURN_OUT_MS);
    expect(isShowOver(show)).toBe(false);
    expect(show.rockets.length + show.sparks.length).toBeGreaterThan(0);
  });

  it("leaves a show that is already launching alone", () => {
    const launching = runFor(startLaunching(IDLE_SHOW), SEVERAL_ROCKETS_MS);
    expect(startLaunching(launching)).toBe(launching);
  });
});

describe("stopLaunching", () => {
  it("lets what is already in the sky finish", () => {
    const stopped = stopLaunching(runFor(startLaunching(IDLE_SHOW), SEVERAL_ROCKETS_MS));
    expect(stopped.rockets.length + stopped.sparks.length).toBeGreaterThan(0);
    expect(isShowOver(stopped)).toBe(false);

    const afterwards = runFor(stopped, BURN_OUT_MS);
    expect(isShowOver(afterwards)).toBe(true);
  });

  it("launches nothing new once stopped", () => {
    const stopped = stopLaunching(runFor(startLaunching(IDLE_SHOW), SEVERAL_ROCKETS_MS));
    const next = advanceShow(stopped, FRAME_MS, FIELD, seededRandom());
    expect(next.rockets.length).toBeLessThanOrEqual(stopped.rockets.length);
  });
});

describe("advanceShow", () => {
  it("bursts a rocket into sparks high up in the field, in its own colour", () => {
    const random = seededRandom();
    let show = startLaunching(IDLE_SHOW);
    show = advanceShow(show, FRAME_MS, FIELD, random);
    const rocketColor = show.rockets[0].color;
    while (show.sparks.length === 0) show = advanceShow(show, FRAME_MS, FIELD, random);
    expect(show.sparks[0].y).toBeLessThan(FIELD.height / 2);
    expect(show.sparks.every((spark) => spark.color === rocketColor)).toBe(true);
  });

  it("is over when idle", () => {
    expect(isShowOver(IDLE_SHOW)).toBe(true);
  });

  it("moves on at most one capped frame after a long pause", () => {
    const show = advanceShow(startLaunching(IDLE_SHOW), BURN_OUT_MS, FIELD, seededRandom());
    expect(show.elapsedMs).toBe(MAX_FRAME_MS);
  });
});
