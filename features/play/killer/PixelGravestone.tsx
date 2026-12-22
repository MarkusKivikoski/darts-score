import { useMessages } from "@/shared/i18n/useMessages";
import PixelSprite from "@/shared/ui/PixelSprite";

// "R.I.P" in a 3×5 pixel font: `#` is carved, `.` is bare stone.
const EPITAPH_ROWS = [
  "##....#...##.",
  "#.#...#...#.#",
  "##....#...##.",
  "#.#...#...#..",
  "#.#.#.#.#.#..",
];

const carve = (row: string): string => row.replaceAll(".", "g").replaceAll("#", "t");

// `e` the stone's edge, `g` stone, `t` carved letters, `d` grass at its foot.
// The epitaph sits two pixels in from each edge, under an arched top.
const EPITAPH_MARGIN = "gg";
const STONE_WIDTH = EPITAPH_ROWS[0].length + 2 * (EPITAPH_MARGIN.length + 1);
/** The arch, top row first: how far in from each side it starts, and how thick its edge is. */
const ARCH = [
  { inset: 5, edge: 0 },
  { inset: 3, edge: 2 },
  { inset: 2, edge: 1 },
  { inset: 1, edge: 1 },
];
const STONE_ROWS_ABOVE_EPITAPH = 2;
const STONE_ROWS_BELOW_EPITAPH = 4;

/** One row of the stone, `inset` pixels in from each side; an `edge` of 0 is solid edge. */
function stoneRow(inset: number, edge: number): string {
  const space = ".".repeat(inset);
  const width = STONE_WIDTH - 2 * inset;
  if (edge === 0) return `${space}${"e".repeat(width)}${space}`;
  const side = "e".repeat(edge);
  return `${space}${side}${"g".repeat(width - 2 * edge)}${side}${space}`;
}

const STONE_ROW = stoneRow(0, 1);
const GRAVESTONE_ROWS = [
  ...ARCH.map(({ inset, edge }) => stoneRow(inset, edge)),
  ...Array<string>(STONE_ROWS_ABOVE_EPITAPH).fill(STONE_ROW),
  ...EPITAPH_ROWS.map((row) => `e${EPITAPH_MARGIN}${carve(row)}${EPITAPH_MARGIN}e`),
  ...Array<string>(STONE_ROWS_BELOW_EPITAPH).fill(STONE_ROW),
  "d".repeat(STONE_WIDTH),
];

const GRAVESTONE_FILLS = {
  e: "fill-zinc-500 dark:fill-zinc-300",
  g: "fill-zinc-300 dark:fill-zinc-500",
  t: "fill-zinc-600 dark:fill-zinc-800",
  d: "fill-emerald-600 dark:fill-emerald-700",
};

/** Marks a knocked-out player: a pixel-art gravestone reading "R.I.P". */
export default function PixelGravestone() {
  const messages = useMessages();
  return (
    <span role="img" aria-label={messages.killer.out} className="flex shrink-0">
      <PixelSprite rows={GRAVESTONE_ROWS} fills={GRAVESTONE_FILLS} />
    </span>
  );
}
