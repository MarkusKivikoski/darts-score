// Draws the app icon (a 16-bit style pixel-art board corner with one dart in
// the bull) on an exact pixel grid and writes every file the browser and
// phones ask for. Run with `npm run icons` after changing the drawing; the
// outputs are committed, so the build doesn't need this.
//
// Every pixel is decided by geometry, never painted by hand: the board is
// sampled in polar coordinates around a pixel corner (so each ring is
// 8-way symmetric), and the dart lies on the exact 45° diagonal through
// that corner (so its outline is a clean 1:1 staircase and its flight's
// edges come out as straight 0°, 45° and 90° runs).

import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const GRID = 64;

const PALETTE = {
  paper: "#f4f4f5",
  ink: "#18181b",
  inkLight: "#3f3f46",
  steelDark: "#71717a",
  steel: "#a1a1aa",
  steelLight: "#e4e4e7",
  white: "#ffffff",
  cream: "#efe3c2",
  red: "#d42a20",
  redLight: "#f26b4f",
  redDark: "#8c1a14",
  green: "#1f8a3c",
};

/** Board centre, on a pixel corner: low and right, so the board bleeds off the corner. */
const BOARD = { col: 51, row: 52 };
/** Outer radius of each ring, in pixels. */
const RINGS = {
  bull: 2,
  outerBull: 5,
  innerSingle: 16,
  treble: 19,
  outerSingle: 27,
  double: 30,
  frame: 37,
};
const SEGMENT_COUNT = 20;
const SEGMENT_DEGREES = 360 / SEGMENT_COUNT;
const FULL_TURN = 360;
/** The frame catches the light along its top-left rim. */
const RIM_LIGHT = { width: 1, fromDegrees: 280, toDegrees: 350 };

/**
 * The dart lies along the board's up-left diagonal, point in the bull. Each
 * pixel centre gets two integer coordinates: `along` (distance from the bull
 * along the dart, one unit per half diagonal step) and `across` (signed
 * distance from the dart's axis, positive on the upper, lit side).
 */
/** The flight widens one step per step (giving 0° and 90° leading edges), then runs straight. */
const FLIGHT_ROOT = 42;
const FLIGHT_HALF_SPAN = 9;
const DART_PROFILE = [
  { part: "point", from: 2, to: 10, halfWidth: () => 1 },
  { part: "barrel", from: 11, to: 12, halfWidth: () => 2 },
  { part: "barrel", from: 13, to: 14, halfWidth: () => 3 },
  { part: "barrel", from: 15, to: 27, halfWidth: () => 4 },
  { part: "barrel", from: 28, to: 29, halfWidth: () => 3 },
  { part: "collar", from: 30, to: 31, halfWidth: () => 3 },
  { part: "shaft", from: 32, to: 45, halfWidth: () => 2 },
  { part: "flight", from: 44, to: 63, halfWidth: (along) => Math.min(along - FLIGHT_ROOT, FLIGHT_HALF_SPAN) },
];
const BARREL_GROOVES = [17, 20, 23, 26];

/**
 * Android crops installed-app icons into circles, squircles and so on; only
 * the middle 80% is sure to show. Scaling pixel art would break its grid, so
 * the maskable icon slides the same drawing up and left by whole pixels until
 * the bull and the whole dart sit inside that zone.
 */
const MASKABLE_SHIFT = { col: 3, row: 4 };
/** 180 isn't a multiple of the grid: trim this many grid pixels per edge, then scale 3×. */
const APPLE_TRIM = 2;

/** Offsets of a pixel's centre from the board centre. */
function centreOffset(col, row) {
  return { x: col + 0.5 - BOARD.col, y: row + 0.5 - BOARD.row };
}

/** Clockwise from 12 o'clock, like a real board. */
function boardDegrees(x, y) {
  return ((Math.atan2(x, -y) * 180) / Math.PI + FULL_TURN) % FULL_TURN;
}

/** Singles alternate black and cream; trebles and doubles alternate red and green, with 20 (at the top) black and red. */
function boardColor(col, row) {
  const { x, y } = centreOffset(col, row);
  const radius = Math.hypot(x, y);
  const degrees = boardDegrees(x, y);
  if (radius < RINGS.bull) return "red";
  if (radius < RINGS.outerBull) return "green";
  if (radius >= RINGS.frame) return "paper";
  if (radius >= RINGS.double) {
    const isLit =
      radius >= RINGS.frame - RIM_LIGHT.width && degrees >= RIM_LIGHT.fromDegrees && degrees <= RIM_LIGHT.toDegrees;
    return isLit ? "inkLight" : "ink";
  }
  const segment = Math.floor((degrees + SEGMENT_DEGREES / 2) / SEGMENT_DEGREES) % SEGMENT_COUNT;
  const isDarkSegment = segment % 2 === 0;
  const isScoringRing = (radius >= RINGS.innerSingle && radius < RINGS.treble) || radius >= RINGS.outerSingle;
  if (isScoringRing) return isDarkSegment ? "red" : "green";
  return isDarkSegment ? "ink" : "cream";
}

function dartCoordinates(col, row) {
  const { x, y } = centreOffset(col, row);
  return { along: -(x + y), across: x - y };
}

/** The topmost profile piece covering this pixel, or null. */
function dartPiece(col, row) {
  const { along, across } = dartCoordinates(col, row);
  let found = null;
  for (const piece of DART_PROFILE) {
    if (along < piece.from || along > piece.to) continue;
    const halfWidth = piece.halfWidth(along);
    if (Math.abs(across) <= halfWidth) found = { part: piece.part, halfWidth, along, across };
  }
  return found;
}

const isDart = (col, row) => dartPiece(col, row) !== null;

/** True where a 4-neighbour is off the dart: these pixels carry the black outline. */
function isDartEdge(col, row) {
  return [
    [col - 1, row],
    [col + 1, row],
    [col, row - 1],
    [col, row + 1],
  ].some(([neighbourCol, neighbourRow]) => !isDart(neighbourCol, neighbourRow));
}

function pointColor(across) {
  if (across > 0) return "white";
  if (across === 0) return "steelLight";
  return "steel";
}

function barrelColor(along, across) {
  const isGroove = BARREL_GROOVES.includes(along);
  if (across >= 2) return isGroove ? "steel" : "white";
  if (across >= 0) return isGroove ? "steelDark" : "steelLight";
  if (across >= -2) return isGroove ? "inkLight" : "steel";
  return isGroove ? "inkLight" : "steelDark";
}

/** A dark fold down the middle; the top edge catches the light, the bottom edge falls into shade. */
function flightColor(across, halfWidth) {
  if (across === 0) return "redDark";
  const isOuterEdge = halfWidth === FLIGHT_HALF_SPAN && Math.abs(across) === halfWidth - 1;
  if (!isOuterEdge) return "red";
  return across > 0 ? "redLight" : "redDark";
}

function shaftColor(across) {
  if (across > 0) return "steel";
  return across === 0 ? "steelDark" : "inkLight";
}

function dartColor(col, row) {
  const piece = dartPiece(col, row);
  if (!piece) return null;
  const { part, along, across, halfWidth } = piece;
  if (part === "point") return pointColor(across);
  if (isDartEdge(col, row)) return "ink";
  if (part === "barrel") return barrelColor(along, across);
  if (part === "collar") return across > 0 ? "steelLight" : "steelDark";
  if (part === "shaft") return shaftColor(across);
  return flightColor(across, halfWidth);
}

const sceneColor = (col, row) => dartColor(col, row) ?? boardColor(col, row);

/** A GRID × GRID array of palette keys, read from the scene with an optional whole-pixel shift. */
function drawGrid({ shift = { col: 0, row: 0 } } = {}) {
  return Array.from({ length: GRID }, (_, row) =>
    Array.from({ length: GRID }, (_, col) => sceneColor(col + shift.col, row + shift.row)),
  );
}

/** One path per colour, each a run of same-coloured pixels on a row. */
function gridSvg(grid) {
  const runsByColor = new Map();
  grid.forEach((cells, row) => {
    let start = 0;
    for (let col = 1; col <= cells.length; col += 1) {
      if (col < cells.length && cells[col] === cells[start]) continue;
      const color = cells[start];
      const runs = runsByColor.get(color) ?? [];
      runs.push(`M${start} ${row}h${col - start}v1h-${col - start}z`);
      runsByColor.set(color, runs);
      start = col;
    }
  });
  const paths = [...runsByColor]
    .map(([color, runs]) => `<path fill="${PALETTE[color]}" d="${runs.join("")}"/>`)
    .join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRID} ${GRID}" shape-rendering="crispEdges">${paths}</svg>\n`;
}

const RGBA_CHANNELS = 4;
const OPAQUE = 255;
const HEX_RADIX = 16;
const rgb = (hex) => [1, 3, 5].map((offset) => Number.parseInt(hex.slice(offset, offset + 2), HEX_RADIX));

const greatestCommonDivisor = (first, second) => (second === 0 ? first : greatestCommonDivisor(second, first % second));

/**
 * Renders the grid at `size` with no resampling blur: blow every grid pixel up
 * by a whole factor, then average whole blocks down to the target. Exact
 * multiples (192, 512) stay perfectly sharp; favicons get a clean box filter.
 */
function renderPng(grid, size) {
  const gridSize = grid.length;
  const upscale = size / greatestCommonDivisor(gridSize, size);
  const block = (gridSize * upscale) / size;
  const pixels = Buffer.alloc(size * size * RGBA_CHANNELS);
  const colors = new Map(Object.entries(PALETTE).map(([key, hex]) => [key, rgb(hex)]));
  for (let row = 0; row < size; row += 1) {
    for (let col = 0; col < size; col += 1) {
      const sum = [0, 0, 0];
      for (let blockRow = 0; blockRow < block; blockRow += 1) {
        for (let blockCol = 0; blockCol < block; blockCol += 1) {
          const sourceRow = Math.floor((row * block + blockRow) / upscale);
          const sourceCol = Math.floor((col * block + blockCol) / upscale);
          colors.get(grid[sourceRow][sourceCol]).forEach((channel, index) => (sum[index] += channel));
        }
      }
      const offset = (row * size + col) * RGBA_CHANNELS;
      sum.forEach((channel, index) => (pixels[offset + index] = Math.round(channel / (block * block))));
      pixels[offset + RGBA_CHANNELS - 1] = OPAQUE;
    }
  }
  return sharp(pixels, { raw: { width: size, height: size, channels: RGBA_CHANNELS } })
    .png()
    .toBuffer();
}

const trimGrid = (grid, margin) => grid.slice(margin, -margin).map((cells) => cells.slice(margin, -margin));

/** An .ico holding PNG images (supported by every current browser). */
function icoFromPngs(images) {
  const HEADER_BYTES = 6;
  const ENTRY_BYTES = 16;
  const ICON_TYPE = 1;
  const COLOR_PLANES = 1;
  const BITS_PER_PIXEL = 32;
  const MAX_BYTE_SIZE = 256;
  const header = Buffer.alloc(HEADER_BYTES);
  header.writeUInt16LE(0, 0);
  header.writeUInt16LE(ICON_TYPE, 2);
  header.writeUInt16LE(images.length, 4);
  let offset = HEADER_BYTES + ENTRY_BYTES * images.length;
  const entries = images.map(({ size, png }) => {
    const entry = Buffer.alloc(ENTRY_BYTES);
    entry.writeUInt8(size >= MAX_BYTE_SIZE ? 0 : size, 0);
    entry.writeUInt8(size >= MAX_BYTE_SIZE ? 0 : size, 1);
    entry.writeUInt16LE(COLOR_PLANES, 4);
    entry.writeUInt16LE(BITS_PER_PIXEL, 6);
    entry.writeUInt32LE(png.length, 8);
    entry.writeUInt32LE(offset, 12);
    offset += png.length;
    return entry;
  });
  return Buffer.concat([header, ...entries, ...images.map((image) => image.png)]);
}

const FAVICON_SIZES = [16, 32, 48];
const APPLE_ICON_SIZE = 180;
const MANIFEST_ICON_SIZES = [192, 512];

const regular = drawGrid();
const maskable = drawGrid({ shift: MASKABLE_SHIFT });

await mkdir("public/icons", { recursive: true });
await writeFile("app/icon.svg", gridSvg(regular));
await writeFile(
  "app/favicon.ico",
  icoFromPngs(await Promise.all(FAVICON_SIZES.map(async (size) => ({ size, png: await renderPng(regular, size) })))),
);
await writeFile("app/apple-icon.png", await renderPng(trimGrid(regular, APPLE_TRIM), APPLE_ICON_SIZE));
for (const size of MANIFEST_ICON_SIZES) {
  await writeFile(`public/icons/icon-${size}.png`, await renderPng(regular, size));
  await writeFile(`public/icons/icon-maskable-${size}.png`, await renderPng(maskable, size));
}
console.log("Icons written to app/ and public/icons/.");
