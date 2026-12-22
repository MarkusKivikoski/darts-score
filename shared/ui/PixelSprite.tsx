/** Screen pixels per sprite pixel, unless a sprite asks for another. */
const DEFAULT_PIXEL_SCALE = 2;
/** The character for an empty (see-through) pixel in a sprite's rows. */
const EMPTY_PIXEL = ".";

type SpritePixel = { x: number; y: number; key: string };

/**
 * Pixel art drawn as SVG squares with crisp edges. Each string in `rows` is one
 * row of pixels: `.` is empty, any other character picks its fill class from
 * `fills`. Decorative — wrap it in an element that carries the label.
 */
export default function PixelSprite({
  rows,
  fills,
  scale = DEFAULT_PIXEL_SCALE,
  className = "",
}: {
  rows: readonly string[];
  fills: Readonly<Record<string, string>>;
  scale?: number;
  className?: string;
}) {
  const width = rows[0]?.length ?? 0;
  const height = rows.length;
  const pixels: SpritePixel[] = rows.flatMap((row, rowIndex) =>
    [...row].flatMap((key, columnIndex) =>
      key === EMPTY_PIXEL ? [] : [{ x: columnIndex, y: rowIndex, key }],
    ),
  );

  return (
    <svg
      aria-hidden
      viewBox={`0 0 ${width} ${height}`}
      width={width * scale}
      height={height * scale}
      shapeRendering="crispEdges"
      className={`shrink-0 ${className}`}
    >
      {pixels.map((pixel) => (
        <rect
          key={`${pixel.x}-${pixel.y}`}
          x={pixel.x}
          y={pixel.y}
          width={1}
          height={1}
          className={fills[pixel.key]}
        />
      ))}
    </svg>
  );
}
