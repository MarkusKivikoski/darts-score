import { useEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@/shared/lib/browser";
import {
  advanceShow,
  IDLE_SHOW,
  isShowOver,
  startLaunching,
  stopLaunching,
  type FireworksShow,
} from "./fireworks";
import { drawSparks, FIELD_PIXEL_SIZE, type FieldSize } from "./pixelSparks";

/** Rockets are drawn as a bright head with a dimmer tail pixel below it. */
const ROCKET_TAIL_OPACITY = 0.5;
const PIXEL = 1;

/**
 * Clicks anywhere, seen before the page's own handlers; only one on a button
 * (Rematch, New game, Undo, …) ends the show — taps on the page don't.
 * Keyboard presses on a button arrive as clicks too.
 */
const CLICK_EVENT = "click";
const CLICK_LISTENER_OPTIONS = { capture: true } as const;

const isButtonClick = (event: Event): boolean =>
  event.target instanceof Element && event.target.closest("button") !== null;

function drawShow(context: CanvasRenderingContext2D, show: FireworksShow, field: FieldSize): void {
  context.clearRect(0, 0, field.width, field.height);
  drawSparks(context, show.sparks);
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

type FireworksPlayer = {
  /** Keep rockets going up until `stop` or the next button press. */
  start: () => void;
  /** No new rockets; the ones already up play out. */
  stop: () => void;
  dispose: () => void;
};

function createFireworksPlayer(
  canvas: HTMLCanvasElement,
  context: CanvasRenderingContext2D,
): FireworksPlayer {
  let show = IDLE_SHOW;
  let field: FieldSize = { width: 0, height: 0 };
  let frameId: number | null = null;
  let previousTime: number | null = null;

  const handleFrame = (time: number) => {
    const deltaMs = previousTime === null ? 0 : time - previousTime;
    previousTime = time;
    show = advanceShow(show, deltaMs, field, Math.random);
    drawShow(context, show, field);
    if (isShowOver(show)) {
      frameId = null;
      previousTime = null;
      return;
    }
    frameId = requestAnimationFrame(handleFrame);
  };

  /** Low resolution on purpose, so the browser scales it up into chunky pixels. */
  const fitToViewport = () => {
    field = {
      width: Math.ceil(window.innerWidth / FIELD_PIXEL_SIZE),
      height: Math.ceil(window.innerHeight / FIELD_PIXEL_SIZE),
    };
    canvas.width = field.width;
    canvas.height = field.height;
  };

  const stop = () => {
    show = stopLaunching(show);
    window.removeEventListener(CLICK_EVENT, handleClick, CLICK_LISTENER_OPTIONS);
  };

  const handleClick = (event: Event) => {
    if (isButtonClick(event)) stop();
  };

  const start = () => {
    if (prefersReducedMotion()) return;
    window.addEventListener(CLICK_EVENT, handleClick, CLICK_LISTENER_OPTIONS);
    show = startLaunching(show);
    if (frameId !== null) return;
    fitToViewport();
    frameId = requestAnimationFrame(handleFrame);
  };

  const dispose = () => {
    stop();
    if (frameId !== null) cancelAnimationFrame(frameId);
  };

  return { start, stop, dispose };
}

/**
 * Pixel-art fireworks on the canvas: rockets keep going up while
 * `isLaunching` is on and no button has been pressed since it came on. Stopping never
 * clears the sky — rockets already up still burst and fade. Skipped for
 * people who ask the system for reduced motion.
 */
export function useFireworksCanvas(
  canvasRef: RefObject<HTMLCanvasElement | null>,
  isLaunching: boolean,
): void {
  const playerRef = useRef<FireworksPlayer | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !context) return;
    const player = createFireworksPlayer(canvas, context);
    playerRef.current = player;
    return () => {
      player.dispose();
      playerRef.current = null;
    };
  }, [canvasRef]);

  useEffect(() => {
    if (isLaunching) playerRef.current?.start();
    else playerRef.current?.stop();
  }, [isLaunching]);
}
