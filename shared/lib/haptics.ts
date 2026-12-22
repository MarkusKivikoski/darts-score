// Short vibrations that confirm what a tap did.

export type HapticKind = "dart" | "toggle" | "undo" | "bust" | "checkout";

/** Vibration patterns in ms — alternating buzz / pause. */
const HAPTIC_PATTERNS: Record<HapticKind, VibratePattern> = {
  dart: 15,
  toggle: 8,
  undo: [20, 70, 20],
  bust: [60, 60, 60],
  checkout: [30, 50, 30, 50, 120],
};

/**
 * Buzz the phone where the browser allows it. Android browsers support the
 * Vibration API; iOS Safari doesn't, so this is a silent no-op on iPhones.
 */
export function triggerHaptic(kind: HapticKind): void {
  if (typeof navigator === "undefined" || typeof navigator.vibrate !== "function") return;
  navigator.vibrate(HAPTIC_PATTERNS[kind]);
}
