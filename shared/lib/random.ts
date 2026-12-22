const FNV_OFFSET_BASIS = 2166136261;
const FNV_PRIME = 16777619;

/** Mulberry32 constants. */
const MULBERRY_INCREMENT = 0x6d2b79f5;
const MULBERRY_SHIFT_A = 15;
const MULBERRY_SHIFT_B = 7;
const MULBERRY_SHIFT_C = 14;
const MULBERRY_MIX_BITS = 61;
const UINT32_RANGE = 2 ** 32;

/** FNV-1a: a 32-bit unsigned hash of `text`. */
function hashText(text: string): number {
  let hash = FNV_OFFSET_BASIS;
  for (const character of text) {
    hash ^= character.codePointAt(0) ?? 0;
    hash = Math.imul(hash, FNV_PRIME);
  }
  return hash >>> 0;
}

/**
 * Like `Math.random`, but the same sequence every time for the same `seed` —
 * for "random" looks that must not move on re-render or reload.
 */
export function randomFromSeed(seed: string): () => number {
  let state = hashText(seed);
  return () => {
    state = (state + MULBERRY_INCREMENT) >>> 0;
    let mixed = state;
    mixed = Math.imul(mixed ^ (mixed >>> MULBERRY_SHIFT_A), mixed | 1);
    mixed ^= mixed + Math.imul(mixed ^ (mixed >>> MULBERRY_SHIFT_B), mixed | MULBERRY_MIX_BITS);
    return ((mixed ^ (mixed >>> MULBERRY_SHIFT_C)) >>> 0) / UINT32_RANGE;
  };
}
