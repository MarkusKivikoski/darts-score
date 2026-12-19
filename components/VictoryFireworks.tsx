"use client";

import { useRef } from "react";
import { useFireworksCanvas } from "@/hooks/useFireworksCanvas";

/** Above the pinned keypad; taps go straight through to the buttons underneath. */
const FIREWORKS_OVERLAY_CLASS =
  "pointer-events-none fixed inset-0 z-20 h-full w-full [image-rendering:pixelated]";

/** One pixel-art fireworks show over the whole screen, played once on mount. */
export default function VictoryFireworks() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useFireworksCanvas(canvasRef);
  return <canvas ref={canvasRef} aria-hidden className={FIREWORKS_OVERLAY_CLASS} />;
}
