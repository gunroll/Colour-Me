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

function luminance(hex: string): number {
  const r = parseInt(hex.slice(1, 3), 16) / 255;
  const g = parseInt(hex.slice(3, 5), 16) / 255;
  const b = parseInt(hex.slice(5, 7), 16) / 255;
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function buildPalette(
  style: PuzzleStyle,
  numColours: number,
  rng: RNG
): PaletteColor[] {
  const base = STYLE_PALETTES[style];
  const count = Math.min(Math.max(numColours, 4), base.length);

  // Pick a spread of colours across the light-to-dark range (stratified by
  // luminance) rather than a pure random subset. A random subset can, by
  // chance, land on colours that are all similar lightness, which makes it
  // impossible for the generator to later carve out a high-contrast "message
  // vs field" split — this guarantees every generated palette has real
  // light/dark range to work with.
  const byLuminance = [...base].sort((a, b) => luminance(a.hex) - luminance(b.hex));
  const pickedIndices = new Set<number>();
  for (let i = 0; i < count; i++) {
    const t = count === 1 ? 0 : i / (count - 1);
    let idx = Math.round(t * (byLuminance.length - 1));
    while (pickedIndices.has(idx) && idx < byLuminance.length - 1) idx++;
    pickedIndices.add(idx);
  }
  const picked = Array.from(pickedIndices).map((i) => byLuminance[i]);

  // Shuffle the picked set (seeded) purely for legend/number ordering
  // variety — this doesn't affect the light/dark spread above.
  for (let i = picked.length - 1; i > 0; i--) {
    const j = rng.int(0, i + 1);
    [picked[i], picked[j]] = [picked[j], picked[i]];
  }

  return picked.map((c, i) => ({ ...c, number: i + 1 }));
}
