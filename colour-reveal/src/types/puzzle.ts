export type PuzzleStyle = "organic" | "geometric" | "abstract" | "poster";
export type Difficulty = "easy" | "medium" | "hard";

export interface PaletteColor {
  number: number;
  name: string;
  hex: string;
}

export interface PuzzleRegion {
  id: string;
  path: string;
  /** the colour number this region must be filled with to be correct */
  number: number;
  /** rough centroid, used for placing the number label */
  cx: number;
  cy: number;
}

export interface Puzzle {
  id: string;
  seed: string;
  width: number;
  height: number;
  /**
   * The hidden phrase. This should never be rendered into the DOM for a
   * puzzle the current user did not create/already solve — see
   * puzzle/spoilerGuard.ts for the helper that enforces this.
   */
  message: string;
  style: PuzzleStyle;
  difficulty: Difficulty;
  palette: PaletteColor[];
  regions: PuzzleRegion[];
}

/** The compact, URL-safe shape used to reproduce a puzzle deterministically. */
export interface PuzzleConfig {
  message: string;
  seed: string;
  style: PuzzleStyle;
  difficulty: Difficulty;
  numColours: number;
}

export interface GeneratorOptions {
  width?: number;
  height?: number;
  style?: PuzzleStyle;
  difficulty?: Difficulty;
  numColours?: number;
  seed?: string;
}
