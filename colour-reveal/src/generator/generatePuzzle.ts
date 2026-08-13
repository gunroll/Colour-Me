import type { GeneratorOptions, Puzzle } from "../types/puzzle";
import { decodePuzzleConfig, encodePuzzleConfig } from "./encode";
import { buildPalette } from "./palette";
import { createRNG, randomSeed } from "./prng";
import { buildRegions } from "./regions";
import { buildTextMask } from "./textMask";

const MAX_MESSAGE_LENGTH = 40;

export function sanitizeMessage(raw: string): string {
  return raw
    .replace(/[^a-zA-Z0-9 '!?.,-]/g, "")
    .trim()
    .slice(0, MAX_MESSAGE_LENGTH);
}

/**
 * Deterministically generates a colour-by-numbers puzzle whose completed
 * state reveals `message`. Same message + same options (including seed)
 * always produces the same puzzle, which is what makes /p/:id links work
 * without a backend.
 */
export function generatePuzzle(
  message: string,
  options: GeneratorOptions = {}
): Puzzle {
  const clean = sanitizeMessage(message);
  if (!clean) {
    throw new Error("Message must contain at least one letter or number.");
  }

  const width = options.width ?? 800;
  const height = options.height ?? 800;
  const style = options.style ?? "abstract";
  const difficulty = options.difficulty ?? "medium";
  const numColours = options.numColours ?? 5;
  const seed = options.seed ?? randomSeed();

  const rng = createRNG(`${seed}:${clean}:${style}:${difficulty}:${numColours}`);
  const palette = buildPalette(style, numColours, rng);
  const mask = buildTextMask(clean, width, height);
  const regions = buildRegions({
    seed,
    width,
    height,
    style,
    difficulty,
    palette,
    mask,
    rng,
  });

  const config = { message: clean, seed, style, difficulty, numColours };

  return {
    id: encodePuzzleConfig(config),
    seed,
    width,
    height,
    message: clean,
    style,
    difficulty,
    palette,
    regions,
  };
}

export function generatePuzzleFromId(id: string): Puzzle | null {
  const config = decodePuzzleConfig(id);
  if (!config) return null;
  return generatePuzzle(config.message, {
    seed: config.seed,
    style: config.style,
    difficulty: config.difficulty,
    numColours: config.numColours,
  });
}
