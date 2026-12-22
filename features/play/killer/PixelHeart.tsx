import PixelSprite from "@/shared/ui/PixelSprite";

// `#` body, `o` highlight.
const HEART_ROWS = [
  ".##.##.",
  "#o#####",
  "#######",
  ".#####.",
  "..###..",
  "...#...",
];

const FULL_HEART_FILLS = {
  "#": "fill-red-500",
  o: "fill-red-200 dark:fill-red-300",
};
const LOST_HEART_FILLS = {
  "#": "fill-zinc-300 dark:fill-zinc-700",
  o: "fill-zinc-300 dark:fill-zinc-700",
};

/** One life: a red pixel-art heart, or a grey one once it's lost. */
export default function PixelHeart({ isFilled }: { isFilled: boolean }) {
  return <PixelSprite rows={HEART_ROWS} fills={isFilled ? FULL_HEART_FILLS : LOST_HEART_FILLS} />;
}
