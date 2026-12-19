import type { BoardArea } from "@/lib/dartboard";

/** One dartboard area — a ring slice or a bull circle — as an SVG shape. */
export default function BoardAreaShape({
  area,
  className,
  strokeWidth,
}: {
  area: BoardArea;
  className: string;
  strokeWidth: number;
}) {
  return area.shape.kind === "circle" ? (
    <circle r={area.shape.radius} className={className} strokeWidth={strokeWidth} />
  ) : (
    <path d={area.shape.path} className={className} strokeWidth={strokeWidth} />
  );
}
