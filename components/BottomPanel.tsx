import type { ReactNode, Ref } from "react";

/**
 * Fixed (not sticky) to the bottom of the screen, so the keys never shift
 * under a thumb when the player list grows or shrinks; a spacer of the same
 * height keeps the last card scrollable above it.
 */
const BOTTOM_PANEL_CLASS =
  "fixed inset-x-0 bottom-0 z-10 border-t border-zinc-200/70 bg-zinc-50/90 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-2 backdrop-blur dark:border-zinc-800/70 dark:bg-zinc-950/90";

/** Lines the panel's contents up with the page column above it. */
const BOTTOM_PANEL_CONTENT_CLASS = "mx-auto w-full max-w-4xl px-4 sm:px-6";

/** The pinned status line + keypad area, and the spacer that keeps content clear of it. */
export default function BottomPanel({
  panelRef,
  height,
  children,
}: {
  panelRef: Ref<HTMLDivElement>;
  /** The panel's measured height, for the spacer. */
  height: number;
  children: ReactNode;
}) {
  return (
    <>
      <div aria-hidden style={{ height }} />
      <div ref={panelRef} className={BOTTOM_PANEL_CLASS}>
        <div className={BOTTOM_PANEL_CONTENT_CLASS}>{children}</div>
      </div>
    </>
  );
}
