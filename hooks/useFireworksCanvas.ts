import { useEffect, type RefObject } from "react";
import {
  advanceShow,
  createShow,
  FIELD_PIXEL_SIZE,
  isShowOver,
  sparkOpacity,
  type FieldSize,
  type FireworksShow,
} from "@/lib/fireworks";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** Rockets are drawn as a bright head with a dimmer tail pixel below it. */
const ROCKET_TAIL_OPACITY = 0.5;
const PIXEL = 1;

function drawShow(context: CanvasRenderingContext2D, show: FireworksShow, field: FieldSize): void {
  context.clearRect(0, 0, field.width, field.height);
  for (const spark of show.sparks) {
    context.globalAlpha = sparkOpacity(spark);
    context.fillStyle = spark.color;
    context.fillRect(Math.round(spark.x), Math.round(spark.y), PIXEL, PIXEL);
  }
  for (const rocket of show.rockets) {
    const x = Math.round(rocket.x);
    const y = Math.round(rocket.y);
    context.fillStyle = rocket.color;
    context.globalAlpha = ROCKET_TAIL_OPACITY;
    context.fillRect(x, y + PIXEL, PIXEL, PIXEL);
    context.globalAlpha = 1;
    context.fillRect(x, y, PIXEL, PIXEL);
  }
  context.globalAlpha = 1;
}

/**
 * Play one fireworks show on the canvas, sized to the viewport at a low
 * resolution so it reads as pixel art. Skipped for people who ask the
 * system for reduced motion.
 */
export function useFireworksCanvas(canvasRef: RefObject<HTMLCanvasElement | null>): void {
  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    if (window.matchMedia(REDUCED_MOTION_QUERY).matches) return;

    const field: FieldSize = {
      width: Math.ceil(window.innerWidth / FIELD_PIXEL_SIZE),
      height: Math.ceil(window.innerHeight / FIELD_PIXEL_SIZE),
    };
    canvas.width = field.width;
    canvas.height = field.height;

    let show = createShow(field, Math.random);
    let frameId = 0;
    let previousTime: number | null = null;

    const handleFrame = (time: number) => {
      const deltaMs = previousTime === null ? 0 : time - previousTime;
      previousTime = time;
      show = advanceShow(show, deltaMs, field, Math.random);
      drawShow(context, show, field);
      if (!isShowOver(show)) frameId = requestAnimationFrame(handleFrame);
    };

    frameId = requestAnimationFrame(handleFrame);
    return () => cancelAnimationFrame(frameId);
  }, [canvasRef]);
}
