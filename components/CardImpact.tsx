"use client";

import { useRef } from "react";
import type { ImpactPalette, ImpactStrength } from "@/lib/cardImpact";
import { PIXEL_OVERLAY_CLASS } from "@/lib/constants";
import { useImpactCanvas } from "@/hooks/useImpactCanvas";

/**
 * A hit around a player's card (a 180, a win, a checkout dart): plays once
 * when mounted, around its parent element — put it inside a `relative`
 * wrapper around the card.
 */
export default function CardImpact({
  palette,
  strength,
}: {
  palette: ImpactPalette;
  strength: ImpactStrength;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useImpactCanvas(canvasRef, palette, strength);
  return <canvas ref={canvasRef} aria-hidden className={PIXEL_OVERLAY_CLASS} />;
}
