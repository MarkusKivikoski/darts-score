import { useEffect, useState } from "react";

type Fresh<Moment> = { moment: Moment; dartCount: number };

/**
 * `moment` for `durationMs` after a new dart made it happen, and null the
 * rest of the time. Only a throw counts — `dartCount` going up — so an undo
 * never replays an earlier moment, and nor does a reload or coming back from
 * another screen. Throwing the same dart again after an undo does.
 */
export function useFreshMoment<Moment>(
  dartCount: number,
  moment: Moment | null,
  durationMs: number,
): Moment | null {
  const [seenDartCount, setSeenDartCount] = useState(dartCount);
  const [fresh, setFresh] = useState<Fresh<Moment> | null>(null);

  // Adjust state during render rather than in an effect.
  if (dartCount !== seenDartCount) {
    setSeenDartCount(dartCount);
    setFresh(dartCount > seenDartCount && moment !== null ? { moment, dartCount } : null);
  }

  useEffect(() => {
    if (!fresh) return;
    const timer = setTimeout(() => setFresh(null), durationMs);
    return () => clearTimeout(timer);
  }, [fresh, durationMs]);

  return fresh?.dartCount === dartCount ? fresh.moment : null;
}
