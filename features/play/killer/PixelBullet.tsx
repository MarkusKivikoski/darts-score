import PixelSprite from "@/shared/ui/PixelSprite";

// An upright cartridge: `t` copper tip, `s` tip shine, `c` brass case,
// `h` case highlight, `r` rim.
const BULLET_ROWS = [
  ".t.",
  "tst",
  "ttt",
  "chc",
  "chc",
  "chc",
  "ccc",
  "rrr",
];

const BULLET_FILLS = {
  t: "fill-orange-700",
  s: "fill-orange-400",
  c: "fill-amber-400",
  h: "fill-amber-200",
  r: "fill-amber-600",
};

/** One dart left this turn, drawn as a pixel-art bullet. Spent ones keep their space. */
export default function PixelBullet({ isSpent }: { isSpent: boolean }) {
  return (
    <PixelSprite
      rows={BULLET_ROWS}
      fills={BULLET_FILLS}
      className={isSpent ? "invisible" : undefined}
    />
  );
}
