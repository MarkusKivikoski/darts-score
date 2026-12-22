// Thin wrappers around browser APIs, safe to import during prerender.

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/** The person asked their system to keep animation to a minimum. */
export const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;

/** Long enough for the browser to start the download before the URL is released (Safari needs a moment). */
const DOWNLOAD_URL_LIFETIME_MS = 1000;

/** Save text as a file through the browser's download flow. Call from an event handler. */
export function downloadTextFile(filename: string, text: string, mimeType: string): void {
  const url = URL.createObjectURL(new Blob([text], { type: mimeType }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), DOWNLOAD_URL_LIFETIME_MS);
}

/**
 * Ask the browser not to clear this site's storage on its own. Chrome decides
 * silently; Firefox may ask the user once. Safe to call repeatedly.
 */
export function requestPersistentStorage(): void {
  if (typeof navigator === "undefined" || !navigator.storage?.persist) return;
  navigator.storage.persist().catch(() => {
    /* not granted — storage just stays "best effort" */
  });
}
