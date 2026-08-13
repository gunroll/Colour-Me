import { useMemo } from "react";
import type { Puzzle } from "../types/puzzle";
import type { ProgressMap } from "../puzzle/storage";

interface PuzzleCanvasProps {
  puzzle: Puzzle;
  progress: ProgressMap;
  errorRegionId: string | null;
  isComplete: boolean;
  onRegionClick: (regionId: string, correctNumber: number) => void;
}

const NEUTRAL_FILL = "#f4f2ec";
const STROKE = "#ffffff";

export default function PuzzleCanvas({
  puzzle,
  progress,
  errorRegionId,
  isComplete,
  onRegionClick,
}: PuzzleCanvasProps) {
  const colourByNumber = useMemo(() => {
    const map = new Map<number, string>();
    puzzle.palette.forEach((c) => map.set(c.number, c.hex));
    return map;
  }, [puzzle.palette]);

  return (
    <svg
      viewBox={`0 0 ${puzzle.width} ${puzzle.height}`}
      className="h-full w-full select-none touch-none"
      role="img"
      aria-label="Colour-by-numbers puzzle. Colour every region to reveal what's hidden inside."
    >
      <rect
        x={0}
        y={0}
        width={puzzle.width}
        height={puzzle.height}
        fill="#fbfaf6"
      />
      {puzzle.regions.map((region) => {
        const filled = progress[region.id] !== undefined;
        const fill = filled
          ? colourByNumber.get(region.number) ?? NEUTRAL_FILL
          : NEUTRAL_FILL;
        const isError = errorRegionId === region.id;

        return (
          <g
            key={region.id}
            className={isError ? "animate-shake" : filled ? "animate-pop" : ""}
          >
            <path
              d={region.path}
              fill={fill}
              stroke={STROKE}
              strokeWidth={isComplete ? 0.6 : 1.4}
              style={{
                transition:
                  "fill 280ms ease, stroke-width 400ms ease, opacity 400ms ease",
                cursor: filled ? "default" : "pointer",
              }}
              onClick={() => {
                if (!filled) onRegionClick(region.id, region.number);
              }}
            />
            {!filled && (
              <text
                x={region.cx}
                y={region.cy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={Math.max(9, puzzle.width / 55)}
                fontWeight={600}
                fill="#8c887e"
                style={{ pointerEvents: "none", userSelect: "none" }}
              >
                {region.number}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
}
