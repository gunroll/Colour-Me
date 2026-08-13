import type {
  Difficulty,
  PaletteColor,
  PuzzleRegion,
  PuzzleStyle,
} from "../types/puzzle";
import { hashToUnit, type RNG } from "./prng";
import type { TextMask } from "./textMask";

interface Point {
  x: number;
  y: number;
}

const GRID_COLS_BY_DIFFICULTY: Record<Difficulty, number> = {
  easy: 9,
  medium: 13,
  hard: 17,
};

const JITTER_FACTOR: Record<PuzzleStyle, number> = {
  organic: 0.34,
  geometric: 0.07,
  abstract: 0.2,
  poster: 0.04,
};

function polygonPath(points: Point[]): string {
  const [first, ...rest] = points;
  const cmds = rest.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`);
  return `M ${first.x.toFixed(1)} ${first.y.toFixed(1)} ${cmds.join(" ")} Z`;
}

/** Rounds a closed polygon into an organic blob by curving through each
 * edge's midpoint, using the original corner as the curve's control point. */
function blobPath(points: Point[]): string {
  const mids: Point[] = points.map((p, i) => {
    const next = points[(i + 1) % points.length];
    return { x: (p.x + next.x) / 2, y: (p.y + next.y) / 2 };
  });

  let d = `M ${mids[0].x.toFixed(1)} ${mids[0].y.toFixed(1)} `;
  for (let i = 0; i < points.length; i++) {
    const corner = points[i];
    const mid = mids[(i + 1) % mids.length];
    d += `Q ${corner.x.toFixed(1)} ${corner.y.toFixed(1)} ${mid.x.toFixed(
      1
    )} ${mid.y.toFixed(1)} `;
  }
  return d + "Z";
}

function centroid(points: Point[]): Point {
  const x = points.reduce((s, p) => s + p.x, 0) / points.length;
  const y = points.reduce((s, p) => s + p.y, 0) / points.length;
  return { x, y };
}

interface BuildRegionsParams {
  seed: string;
  width: number;
  height: number;
  style: PuzzleStyle;
  difficulty: Difficulty;
  palette: PaletteColor[];
  mask: TextMask;
  rng: RNG;
}

export function buildRegions({
  seed,
  width,
  height,
  style,
  difficulty,
  palette,
  mask,
  rng,
}: BuildRegionsParams): PuzzleRegion[] {
  const baseCols = GRID_COLS_BY_DIFFICULTY[difficulty];
  const cols = style === "poster" ? Math.round(baseCols * 0.65) : baseCols;
  const cellSize = width / cols;
  const rows = Math.round(height / cellSize);

  const jitter = cellSize * JITTER_FACTOR[style];

  // Build a shared vertex grid so adjacent cells always meet at the same
  // jittered corner points (no gaps between regions).
  const verts: Point[][] = [];
  for (let r = 0; r <= rows; r++) {
    const row: Point[] = [];
    for (let c = 0; c <= cols; c++) {
      const onBorder = r === 0 || c === 0 || r === rows || c === cols;
      const jx = onBorder ? 0 : rng.range(-jitter, jitter);
      const jy = onBorder ? 0 : rng.range(-jitter, jitter);
      const rawX = c === cols ? width : c * cellSize + jx;
      const rawY = r === rows ? height : r * cellSize + jy;
      row.push({
        x: Math.min(width, Math.max(0, rawX)),
        y: Math.min(height, Math.max(0, rawY)),
      });
    }
    verts.push(row);
  }

  // Split the palette into "message" colours (favoured inside the
  // letterforms) and "field" colours (favoured in the background). Multiple
  // colours on each side keep the composition textured rather than flat.
  const textCount = Math.max(1, Math.min(palette.length - 1, Math.ceil(palette.length / 2) - (palette.length > 5 ? 1 : 0)));
  const textColours = palette.slice(0, Math.max(1, textCount));
  const fieldColours = palette.slice(textColours.length).length
    ? palette.slice(textColours.length)
    : [palette[palette.length - 1]];

  const blockSize = cellSize * (style === "organic" ? 3 : 2.2);

  function pickColour(isText: boolean, cx: number, cy: number, salt: string) {
    const subset = isText ? textColours : fieldColours;
    if (subset.length === 1) return subset[0];
    const blockKey = `${seed}:${salt}:${Math.floor(cx / blockSize)}:${Math.floor(
      cy / blockSize
    )}`;
    const u = hashToUnit(blockKey);
    return subset[Math.floor(u * subset.length) % subset.length];
  }

  const regions: PuzzleRegion[] = [];
  let idx = 0;

  const emit = (points: Point[], organic: boolean, salt: string) => {
    const c = centroid(points);
    // Sample a few points across the shape (not just the centroid) so a
    // region that straddles a letter edge is classified by majority cover.
    const samplePoints = [c, ...points];
    const insideVotes = samplePoints.filter((p) =>
      mask.isInside(p.x, p.y)
    ).length;
    const isText = insideVotes / samplePoints.length > 0.4;
    const colour = pickColour(isText, c.x, c.y, salt);
    regions.push({
      id: `region-${String(idx++).padStart(4, "0")}`,
      path: organic ? blobPath(points) : polygonPath(points),
      number: colour.number,
      cx: c.x,
      cy: c.y,
    });
  };

  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const quad = [
        verts[r][c],
        verts[r][c + 1],
        verts[r + 1][c + 1],
        verts[r + 1][c],
      ];

      if (style === "geometric" || (style === "abstract" && rng.chance(0.35))) {
        // Split into two triangles along a randomised diagonal for an
        // angular, faceted look.
        const useMainDiagonal = rng.chance(0.5);
        if (useMainDiagonal) {
          emit([quad[0], quad[1], quad[2]], false, "a");
          emit([quad[0], quad[2], quad[3]], false, "b");
        } else {
          emit([quad[0], quad[1], quad[3]], false, "a");
          emit([quad[1], quad[2], quad[3]], false, "b");
        }
      } else {
        const organic = style === "organic" || style === "abstract";
        emit(quad, organic, "q");
      }
    }
  }

  return regions;
}
