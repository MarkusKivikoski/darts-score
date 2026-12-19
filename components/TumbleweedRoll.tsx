import { TUMBLEWEED_DURATION_MS } from "@/lib/constants";
import PixelTumbleweed from "./PixelTumbleweed";

/** Hops it makes on the way across. */
const HOP_COUNT = 4;
/** Full turns it makes on the way across. */
const SPIN_TURNS = 6;
/** Quarter turns: each frame is the sprite on its side, so the pixels stay crisp. */
const SPIN_FRAMES_PER_TURN = 4;

// Keyframes live in app/globals.css; the timing is set here so it follows TUMBLEWEED_DURATION_MS.
const ACROSS_ANIMATION = `tumbleweed-across ${TUMBLEWEED_DURATION_MS}ms linear both`;
const HOP_ANIMATION = `tumbleweed-hop ${TUMBLEWEED_DURATION_MS / HOP_COUNT}ms ${HOP_COUNT}`;
const SPIN_ANIMATION = `tumbleweed-spin ${TUMBLEWEED_DURATION_MS / SPIN_TURNS}ms steps(${SPIN_FRAMES_PER_TURN}) ${SPIN_TURNS}`;

/**
 * A strip along the top edge of the pinned keypad panel, where a tumbleweed
 * rolls across the whole screen. Taps go straight through it, and it stays
 * still for anyone who asked for reduced motion.
 */
export default function TumbleweedRoll() {
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-0 bottom-full h-20 overflow-hidden motion-reduce:hidden"
    >
      <div className="absolute bottom-1 left-0 flex flex-col items-center" style={{ animation: ACROSS_ANIMATION }}>
        <div style={{ animation: HOP_ANIMATION }}>
          <div className="flex" style={{ animation: SPIN_ANIMATION }}>
            <PixelTumbleweed />
          </div>
        </div>
        {/* Its shadow stays on the ground while it hops. */}
        <div className="h-1 w-8 rounded-full bg-zinc-900/15 dark:bg-black/40" />
      </div>
    </div>
  );
}
