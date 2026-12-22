import { useCallback, useEffect, useState } from "react";

/**
 * The "are you sure?" step of a two-tap destructive action. `requestConfirm`
 * arms it; it disarms itself after `timeoutMs`, so a stray first tap left
 * on screen can't be confirmed much later by accident.
 */
export function useConfirmStep(timeoutMs: number): {
  isConfirming: boolean;
  requestConfirm: () => void;
  cancel: () => void;
} {
  const [isConfirming, setIsConfirming] = useState(false);

  useEffect(() => {
    if (!isConfirming) return;
    const timer = setTimeout(() => setIsConfirming(false), timeoutMs);
    return () => clearTimeout(timer);
  }, [isConfirming, timeoutMs]);

  const requestConfirm = useCallback(() => setIsConfirming(true), []);
  const cancel = useCallback(() => setIsConfirming(false), []);

  return { isConfirming, requestConfirm, cancel };
}
