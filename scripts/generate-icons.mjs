// Draws the app icon (a stencil-style board corner with three darts) from
// exact geometry and writes every file the browser and phones ask for.
// Run with `npm run icons` after changing the drawing; the outputs are
// committed, so the build doesn't need this.

import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const CANVAS = 512;
const CENTER = CANVAS / 2;
const PAPER = "#f4f4f5"; // zinc-100
const INK = "#18181b"; // zinc-900

/** Board centre: low and right, so the board bleeds off the corner. */
const BOARD = { x: 408, y: 414 };
const RINGS = {
  bull: 15,
  outerBull: [24, 40],
  innerSingle: [48, 128],
  treble: [136, 156],
  outerSingle: [164, 222],
  double: [230, 248],
  frame: [262, 300],
};
const SEGMENT_COUNT = 20;
const SEGMENT_DEGREES = 360 / SEGMENT_COUNT;
/** Stencil bridges: the paper-coloured gap around every inked piece. */
const BRIDGE_WIDTH = 6;
const DART_HALO_WIDTH = 14;
const DART_SCALE = 1.32;
/** Each dart's point (relative to the board centre) and the direction its tail points, in SVG degrees. */
const DART_PLACEMENTS = [
  { offsetX: 4, offsetY: -16, angle: 263 },
  { offsetX: -10, offsetY: -10, angle: 229 },
  { offsetX: -16, offsetY: 4, angle: 195 },
];

/**
 * Android crops installed-app icons into circles, squircles and so on; only
 * the middle 80% is sure to show. The maskable icon shrinks the drawing into
 * that zone while the board still bleeds off the edges.
 */
const MASKABLE_SCALE = 0.78;

/** One dart along +x with its point at the origin. */
const DART = {
  point: "M0,-1.8 L50,-3.4 L50,3.4 L0,1.8 Z",
  barrel:
    "M48,-6 C54,-11.5 61,-12.5 70,-12.5 L114,-12.5 C121,-12.5 125,-9.5 127,-6 L127,6 C125,9.5 121,12.5 114,12.5 L70,12.5 C61,12.5 54,11.5 48,6 Z",
  collar: "M125,-7.5 L137,-7.5 L137,7.5 L125,7.5 Z",
  shaft: "M135,-4.5 L204,-4.5 L204,4.5 L135,4.5 Z",
  flight:
    "M192,-3 L226,-33 Q230,-37 236,-37 L272,-37 Q276,-37 275,-33 L268,-4 L268,4 L275,33 Q276,37 272,37 L236,37 Q230,37 226,33 L192,3 Z",
  grooveXs: [80, 92, 104],
  grooveHalfLength: 14,
  grooveWidth: 4,
  slit: "M210,0 L266,0",
  slitWidth: 5,
};

const PRECISION = 100;
const round = (value) => Math.round(value * PRECISION) / PRECISION;

/** A point on the board; angles run clockwise from 12 o'clock, like a real board. */
function boardPoint(radius, degrees) {
  const radians = (degrees * Math.PI) / 180;
  return [round(BOARD.x + radius * Math.sin(radians)), round(BOARD.y - radius * Math.cos(radians))];
}

function ringSlice([inner, outer], fromDegrees, toDegrees) {
  const [outerStartX, outerStartY] = boardPoint(outer, fromDegrees);
  const [outerEndX, outerEndY] = boardPoint(outer, toDegrees);
  const [innerEndX, innerEndY] = boardPoint(inner, toDegrees);
  const [innerStartX, innerStartY] = boardPoint(inner, fromDegrees);
  return [
    `M${outerStartX},${outerStartY}`,
    `A${outer},${outer} 0 0 1 ${outerEndX},${outerEndY}`,
    `L${innerEndX},${innerEndY}`,
    `A${inner},${inner} 0 0 0 ${innerStartX},${innerStartY}`,
    "Z",
  ].join(" ");
}

function ringBand([inner, outer], color) {
  return `<circle cx="${BOARD.x}" cy="${BOARD.y}" r="${(inner + outer) / 2}" fill="none" stroke="${color}" stroke-width="${outer - inner}"/>`;
}

/** Singles on even segments, trebles and doubles on odd ones: the board's checker pattern in one ink. */
function board() {
  const pieces = [];
  for (let segment = 0; segment < SEGMENT_COUNT; segment += 1) {
    const from = (segment - 0.5) * SEGMENT_DEGREES;
    const to = (segment + 0.5) * SEGMENT_DEGREES;
    const rings = segment % 2 === 0 ? [RINGS.innerSingle, RINGS.outerSingle] : [RINGS.treble, RINGS.double];
    for (const ring of rings) pieces.push(`<path d="${ringSlice(ring, from, to)}"/>`);
  }
  return [
    ringBand(RINGS.frame, INK),
    `<g fill="${INK}" stroke="${PAPER}" stroke-width="${BRIDGE_WIDTH}" stroke-linejoin="round">${pieces.join("")}</g>`,
    ringBand(RINGS.outerBull, INK),
    `<circle cx="${BOARD.x}" cy="${BOARD.y}" r="${RINGS.bull}" fill="${INK}"/>`,
  ].join("");
}

function dart({ offsetX, offsetY, angle }) {
  const transform = `translate(${BOARD.x + offsetX} ${BOARD.y + offsetY}) rotate(${angle}) scale(${DART_SCALE})`;
  const outlineParts = [DART.point, DART.shaft, DART.collar, DART.barrel, DART.flight];
  const halo = `<g fill="${PAPER}" stroke="${PAPER}" stroke-width="${DART_HALO_WIDTH}" stroke-linejoin="round">${outlineParts
    .map((part) => `<path d="${part}"/>`)
    .join("")}</g>`;
  const body = `<g fill="${INK}">${outlineParts.map((part) => `<path d="${part}"/>`).join("")}</g>`;
  const grooves = DART.grooveXs
    .map(
      (grooveX) =>
        `<path d="M${grooveX},${-DART.grooveHalfLength} L${grooveX},${DART.grooveHalfLength}" stroke="${PAPER}" stroke-width="${DART.grooveWidth}"/>`,
    )
    .join("");
  const slit = `<path d="${DART.slit}" stroke="${PAPER}" stroke-width="${DART.slitWidth}" stroke-linecap="round"/>`;
  return `<g transform="${transform}">${halo}${body}${grooves}${slit}</g>`;
}

function iconSvg({ scale = 1 } = {}) {
  const artwork = board() + DART_PLACEMENTS.map(dart).join("");
  const scaled =
    scale === 1
      ? artwork
      : `<g transform="translate(${CENTER} ${CENTER}) scale(${scale}) translate(${-CENTER} ${-CENTER})">${artwork}</g>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${CANVAS} ${CANVAS}"><rect width="${CANVAS}" height="${CANVAS}" fill="${PAPER}"/>${scaled}</svg>\n`;
}

/** Rasterise at a density that lands exactly on `size`, so small sizes stay crisp. */
const BASE_DENSITY = 72;
const renderPng = (svg, size) =>
  sharp(Buffer.from(svg), { density: (BASE_DENSITY * size) / CANVAS })
    .resize(size, size)
    .png()
    .toBuffer();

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

const regular = iconSvg();
const maskable = iconSvg({ scale: MASKABLE_SCALE });

await mkdir("public/icons", { recursive: true });
await writeFile("app/icon.svg", regular);
await writeFile(
  "app/favicon.ico",
  icoFromPngs(
    await Promise.all(FAVICON_SIZES.map(async (size) => ({ size, png: await renderPng(regular, size) }))),
  ),
);
await writeFile("app/apple-icon.png", await renderPng(regular, APPLE_ICON_SIZE));
for (const size of MANIFEST_ICON_SIZES) {
  await writeFile(`public/icons/icon-${size}.png`, await renderPng(regular, size));
  await writeFile(`public/icons/icon-maskable-${size}.png`, await renderPng(maskable, size));
}
console.log("Icons written to app/ and public/icons/.");
