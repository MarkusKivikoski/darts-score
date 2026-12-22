import { useEffect, useEffectEvent, type RefObject } from "react";

/**
 * Calls `onOutside` when a press (mouse, touch or pen) starts outside
 * `ref`'s element. Listens only while `isActive`, e.g. while something is
 * selected.
 */
export function useClickOutside(
  ref: RefObject<Element | null>,
  onOutside: () => void,
  isActive: boolean,
): void {
  const handleOutside = useEffectEvent(onOutside);

  useEffect(() => {
    if (!isActive) return;
    function handlePointerDown(event: PointerEvent) {
      const element = ref.current;
      if (element && event.target instanceof Node && !element.contains(event.target)) {
        handleOutside();
      }
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [ref, isActive]);
}
