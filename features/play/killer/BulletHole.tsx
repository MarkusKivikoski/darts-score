import PixelSprite from "@/shared/ui/PixelSprite";
import type { BulletHole as BulletHoleSpot } from "./killerShots";

// `k` the hole itself, `r` its scorched rim, `c` cracks flicking outward.
const HOLE_ROWS = [
  "c...c...c",
  ".c..r..c.",
  "...rrr...",
  "..rkkkr..",
  "crrkkkrrc",
  "..rkkkr..",
  "...rrr...",
  ".c..r..c.",
  "c...c...c",
];

const HOLE_FILLS = {
  k: "fill-zinc-900 dark:fill-black",
  r: "fill-zinc-500 dark:fill-zinc-400",
  c: "fill-zinc-300 dark:fill-zinc-600",
};

/** One pixel-art bullet hole, centred on its spot on the card. */
export default function BulletHole({ hole }: { hole: BulletHoleSpot }) {
  return (
    <span
      className="absolute -translate-x-1/2 -translate-y-1/2"
      style={{ left: `${hole.leftPercent}%`, top: `${hole.topPercent}%` }}
    >
      <PixelSprite rows={HOLE_ROWS} fills={HOLE_FILLS} />
    </span>
  );
}
