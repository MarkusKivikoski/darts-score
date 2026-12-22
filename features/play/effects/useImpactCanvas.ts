import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/shared/lib/browser";
import {
  advanceImpact,
  createImpact,
  flashOpacity,
  isImpactOver,
  shockwave,
  type CardImpact,
  type FieldRect,
  type ImpactPalette,
  type ImpactStrength,
} from "./impactAnimation";
import { drawSparks, FIELD_PIXEL_SIZE, type FieldSize } from "./pixelSparks";

const PIXEL = 1;

/**
 * A short jolt of the card, as if hit: offsets in CSS pixels at full
 * strength. Moved with `left`/`top`, so the card's slot needs
 * `position: relative`.
 */
const FULL_SHAKE_OFFSETS: { x: number; y: number }[] = [
  { x: 0, y: 0 },
  { x: -5, y: 2 },
  { x: 4, y: -2 },
  { x: -3, y: 1 },
  { x: 2, y: -1 },
  { x: 0, y: 0 },
];
const SHAKE_DURATION_MS = 320;

const shakeKeyframes = (share: number): Keyframe[] =>
  FULL_SHAKE_OFFSETS.map((offset) => ({
    left: `${offset.x * share}px`,
    top: `${offset.y * share}px`,
  }));

/** The element's box on the drawing grid. */
function toFieldRect(element: Element): FieldRect {
  const box = element.getBoundingClientRect();
  return {
    x: Math.round(box.left / FIELD_PIXEL_SIZE),
    y: Math.round(box.top / FIELD_PIXEL_SIZE),
    width: Math.round(box.width / FIELD_PIXEL_SIZE),
    height: Math.round(box.height / FIELD_PIXEL_SIZE),
  };
}

/** A one-pixel outline `offset` pixels outside the card. */
function drawOutline(context: CanvasRenderingContext2D, card: FieldRect, offset: number): void {
  const left = card.x - offset;
  const top = card.y - offset;
  const width = card.width + 2 * offset;
  const height = card.height + 2 * offset;
  context.fillRect(left, top, width, PIXEL);
  context.fillRect(left, top + height - PIXEL, width, PIXEL);
  context.fillRect(left, top, PIXEL, height);
  context.fillRect(left + width - PIXEL, top, PIXEL, height);
}

function drawImpact(context: CanvasRenderingContext2D, impact: CardImpact, field: FieldSize) {
  context.clearRect(0, 0, field.width, field.height);
  const { card } = impact;
  context.fillStyle = impact.palette.glowColor;
  context.globalAlpha = flashOpacity(impact);
  context.fillRect(card.x, card.y, card.width, card.height);
  const ripple = shockwave(impact);
  if (ripple) {
    context.globalAlpha = ripple.opacity;
    drawOutline(context, card, ripple.offset);
  }
  context.globalAlpha = 1;
  drawSparks(context, impact.sparks);
}

/**
 * Play an impact once, on mount, around the canvas's parent element (the
 * card's slot): it shakes, flashes and throws pixel sparks off its edges onto
 * a full-screen canvas, in the palette's colours and as hard as `strength`
 * says. Pass the module-level palettes and strengths from `impactAnimation.ts`, so
 * they stay the same objects. Skipped for people who ask the system for
 * reduced motion.
 */
export function useImpactCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  palette: ImpactPalette,
  strength: ImpactStrength,
): void {
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    const card = canvas?.parentElement;
    if (!canvas || !context || !card || prefersReducedMotion()) return;

    const field: FieldSize = {
      width: Math.ceil(window.innerWidth / FIELD_PIXEL_SIZE),
      height: Math.ceil(window.innerHeight / FIELD_PIXEL_SIZE),
    };
    canvas.width = field.width;
    canvas.height = field.height;

    const shake = card.animate(shakeKeyframes(strength.shakeShare), {
      duration: SHAKE_DURATION_MS,
    });
    let impact = createImpact(toFieldRect(card), palette, strength, Math.random);
    let previousTime: number | null = null;
    let frameId = 0;

    const handleFrame = (time: number) => {
      impact = advanceImpact(impact, previousTime === null ? 0 : time - previousTime);
      previousTime = time;
      drawImpact(context, impact, field);
      if (isImpactOver(impact)) {
        context.clearRect(0, 0, field.width, field.height);
        return;
      }
      frameId = requestAnimationFrame(handleFrame);
    };
    frameId = requestAnimationFrame(handleFrame);

    return () => {
      cancelAnimationFrame(frameId);
      shake.cancel();
    };
  }, [canvasRef, palette, strength]);
}
