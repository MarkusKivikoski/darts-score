import PixelSprite from "@/shared/ui/PixelSprite";

/** Screen pixels per sprite pixel — big enough to read as a tumbleweed at a glance. */
const TUMBLEWEED_PIXEL_SCALE = 3;

// A loose ball of dry twigs, see-through between the stems, with twig tips
// poking out of its outline: `d` the darker outer tangle, `m` stems, `l`
// sun-bleached twigs.
const TUMBLEWEED_ROWS = [
  ".......d..d.......",
  "....d.dmddmd.d....",
  "...dmd..l...dmd...",
  "..d..l.m..l.m..d..",
  ".dm.l...ml...l.md.",
  "..d..m.l..l.m..d..",
  ".d.l..l....m..l.d.",
  "dm..m..ml.l..m..md",
  ".d.l..l...ml...l..",
  ".d..ml..mm..l..md.",
  "dm.l...l..l..ml.d.",
  ".d..m.l....m.l..d.",
  "..d..l..ml..l..dm.",
  ".dm.l..m...l.m.d..",
  "..d..ml..l.m..d...",
  "...dmd..lm..dmd...",
  "....d.dmddmd.d....",
  ".......d..d.......",
];

// Dull straw and dry-wood browns, a step lighter on a dark background.
const TUMBLEWEED_FILLS = {
  d: "fill-amber-900 dark:fill-yellow-800",
  m: "fill-yellow-800 dark:fill-yellow-700",
  l: "fill-stone-400 dark:fill-stone-400",
};

/** A pixel-art tumbleweed. Decorative: it rolls by, it doesn't say anything. */
export default function PixelTumbleweed() {
  return (
    <PixelSprite rows={TUMBLEWEED_ROWS} fills={TUMBLEWEED_FILLS} scale={TUMBLEWEED_PIXEL_SCALE} />
  );
}
