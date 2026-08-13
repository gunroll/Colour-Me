import type { PaletteColor, PuzzleStyle } from "../types/puzzle";
import type { RNG } from "./prng";

/**
 * Curated named colours per style. Each list is ordered from "message"
 * colours (used inside the letterforms) to "field" colours (used in the
 * background), which generatePuzzle relies on when splitting the palette.
 */
const STYLE_PALETTES: Record<PuzzleStyle, PaletteColor[]> = {
  organic: [
    { number: 0, name: "CLAY", hex: "#C1502E" },
    { number: 0, name: "PLUM", hex: "#5B3A5D" },
    { number: 0, name: "MOSS", hex: "#5C7A4F" },
    { number: 0, name: "SAND", hex: "#E8C88A" },
    { number: 0, name: "BLUSH", hex: "#E8A4A0" },
    { number: 0, name: "TEAL", hex: "#3C6E71" },
    { number: 0, name: "CREAM", hex: "#F3ECD9" },
    { number: 0, name: "INK", hex: "#2B2622" },
  ],
  geometric: [
    { number: 0, name: "RED", hex: "#E63946" },
    { number: 0, name: "BLUE", hex: "#1D4ED8" },
    { number: 0, name: "YELLOW", hex: "#F4C42A" },
    { number: 0, name: "GREEN", hex: "#2A9D5C" },
    { number: 0, name: "BLACK", hex: "#171717" },
    { number: 0, name: "ORANGE", hex: "#EE7A2B" },
    { number: 0, name: "WHITE", hex: "#F5F3EE" },
    { number: 0, name: "PURPLE", hex: "#6D3AA8" },
  ],
  abstract: [
    { number: 0, name: "CORAL", hex: "#E4634C" },
    { number: 0, name: "COBALT", hex: "#2545C7" },
    { number: 0, name: "CHARTREUSE", hex: "#B8D93E" },
    { number: 0, name: "MAGENTA", hex: "#C7267E" },
    { number: 0, name: "SLATE", hex: "#3E4756" },
    { number: 0, name: "GOLD", hex: "#E3B23C" },
    { number: 0, name: "IVORY", hex: "#F1ECDD" },
    { number: 0, name: "PINE", hex: "#28553F" },
  ],
  poster: [
    { number: 0, name: "SCARLET", hex: "#D62828" },
    { number: 0, name: "MIDNIGHT", hex: "#14213D" },
    { number: 0, name: "MUSTARD", hex: "#E5A823" },
    { number: 0, name: "PAPER", hex: "#F2EFE6" },
    { number: 0, name: "FOREST", hex: "#1B4332" },
    { number: 0, name: "SALMON", hex: "#F08A7E" },
  ],
};

export function buildPalette(
  style: PuzzleStyle,
  numColours: number,
  rng: RNG
): PaletteColor[] {
  const base = STYLE_PALETTES[style];
  const count = Math.min(Math.max(numColours, 4), base.length);

  // Deterministically shuffle (Fisher-Yates using the seeded RNG) then trim,
  // so different seeds surface different colour subsets/orderings.
  const shuffled = [...base];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = rng.int(0, i + 1);
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  return shuffled.slice(0, count).map((c, i) => ({ ...c, number: i + 1 }));
}
