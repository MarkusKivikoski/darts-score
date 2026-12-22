import { useRef, type PointerEvent } from "react";
import { dartLabel, type Dart } from "@/domain/core/dart";
import { useClickOutside } from "@/shared/hooks/useClickOutside";
import { useMessages } from "@/shared/i18n/useMessages";
import BoardAreaShape from "./BoardAreaShape";
import {
  BOARD_AREAS,
  BOARD_RADIUS,
  BOARD_VIEW_RADIUS,
  heatStep,
  polarPoint,
  SEGMENT_ORDER,
  segmentAngle,
  type BoardArea,
  type HitCounts,
} from "./boardAreas";
import { HEAT_STEP_CLASSES, UNHIT_AREA_CLASS } from "./heatStyles";
import { areaName } from "./statsCopy";

const VIEW_BOX = `${-BOARD_VIEW_RADIUS} ${-BOARD_VIEW_RADIUS} ${BOARD_VIEW_RADIUS * 2} ${BOARD_VIEW_RADIUS * 2}`;
/** A surface-coloured gap between areas, in board millimetres. */
const AREA_GAP_WIDTH = 1.5;
const SELECTED_OUTLINE_WIDTH = 3;
const NUMBER_FONT_SIZE = 18;
const AREA_GAP_CLASS = "stroke-white dark:stroke-zinc-900";
const SELECTED_OUTLINE_CLASS = "fill-none stroke-zinc-900 dark:stroke-white";

/**
 * A regulation-proportioned board, each area shaded by how often it was hit.
 * Tapping (or hovering with a mouse) selects an area; both single beds of a
 * number share one key, so they light up together. A tap anywhere off the
 * scoring areas — the number ring or elsewhere on the page — clears it.
 */
export default function Dartboard({
  hits,
  selectedDart,
  onSelect,
}: {
  hits: HitCounts;
  selectedDart: Dart | null;
  onSelect: (dart: Dart | null) => void;
}) {
  const messages = useMessages();
  const areasRef = useRef<SVGGElement>(null);
  const selectedKey = selectedDart ? dartLabel(selectedDart) : null;
  useClickOutside(areasRef, () => onSelect(null), selectedDart !== null);

  function areaClass(area: BoardArea): string {
    const step = heatStep(
      hits.byArea.get(area.dartKey) ?? 0,
      hits.mostHits,
      HEAT_STEP_CLASSES.length,
    );
    return `${step === null ? UNHIT_AREA_CLASS : HEAT_STEP_CLASSES[step]} ${AREA_GAP_CLASS} cursor-pointer`;
  }

  function handlePointerEnter(event: PointerEvent, dart: Dart) {
    if (event.pointerType === "mouse") onSelect(dart);
  }

  return (
    <svg
      viewBox={VIEW_BOX}
      role="group"
      aria-label={messages.stats.boardLabel}
      className="mx-auto w-full max-w-sm select-none"
    >
      <g ref={areasRef}>
        {BOARD_AREAS.map((area) => (
          <g
            key={area.id}
            onClick={() => onSelect(area.dart)}
            onPointerEnter={(event) => handlePointerEnter(event, area.dart)}
            aria-label={`${areaName(area.dart)}: ${hits.byArea.get(area.dartKey) ?? 0}`}
          >
            <BoardAreaShape
              area={area}
              className={areaClass(area)}
              strokeWidth={AREA_GAP_WIDTH}
            />
          </g>
        ))}
      </g>
      {BOARD_AREAS.filter((area) => area.dartKey === selectedKey).map(
        (area) => (
          <BoardAreaShape
            key={area.id}
            area={area}
            className={`${SELECTED_OUTLINE_CLASS} pointer-events-none`}
            strokeWidth={SELECTED_OUTLINE_WIDTH}
          />
        ),
      )}
      {SEGMENT_ORDER.map((value, segmentIndex) => {
        const position = polarPoint(
          BOARD_RADIUS.numbers,
          segmentAngle(segmentIndex),
        );
        return (
          <text
            key={value}
            x={position.x}
            y={position.y}
            textAnchor="middle"
            dominantBaseline="central"
            fontSize={NUMBER_FONT_SIZE}
            className="fill-zinc-500 font-semibold"
          >
            {value}
          </text>
        );
      })}
    </svg>
  );
}
