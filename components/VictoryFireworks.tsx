"use client";

import { useRef } from "react";
import { PIXEL_OVERLAY_CLASS } from "@/lib/constants";
import { useFireworksCanvas } from "@/hooks/useFireworksCanvas";

/**
 * Pixel-art fireworks over the whole screen. They start when `isCelebrating`
 * turns on and keep going until a button is pressed (or it turns off);
 * rockets already in the air then finish on their own.
 */
export default function VictoryFireworks({ isCelebrating }: { isCelebrating: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useFireworksCanvas(canvasRef, isCelebrating);
  return <canvas ref={canvasRef} aria-hidden className={PIXEL_OVERLAY_CLASS} />;
}
