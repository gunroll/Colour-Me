/**
 * Renders the hidden phrase onto an offscreen canvas and exposes a sampler
 * that answers "is this point inside a letterform?". The mask is only ever
 * used to decide which colour a region gets — the region geometry itself is
 * generated independently (see regions.ts), so the uncoloured puzzle never
 * traces the outline of the letters.
 */

export interface TextMask {
  isInside: (x: number, y: number) => boolean;
  /** fraction of canvas covered by the text, used to tune region density */
  coverage: number;
}

function fitFontSize(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxHeight: number,
  fontWeight: string,
  fontFamily: string
): { fontSize: number; lines: string[] } {
  // Try a single line first, shrinking until it fits maxWidth.
  let fontSize = maxHeight * 0.8;
  const minFontSize = 18;

  const measure = (size: number, line: string) => {
    ctx.font = `${fontWeight} ${size}px ${fontFamily}`;
    return ctx.measureText(line).width;
  };

  // Decide whether we need to wrap onto two lines (long phrases).
  let lines = [text];
  if (text.length > 10) {
    const words = text.split(" ");
    if (words.length > 1) {
      const mid = Math.ceil(words.length / 2);
      lines = [words.slice(0, mid).join(" "), words.slice(mid).join(" ")];
    }
  }

  fontSize = lines.length > 1 ? maxHeight * 0.38 : maxHeight * 0.7;

  let widest = Math.max(...lines.map((l) => measure(fontSize, l)));
  while (widest > maxWidth && fontSize > minFontSize) {
    fontSize -= 2;
    widest = Math.max(...lines.map((l) => measure(fontSize, l)));
  }

  return { fontSize, lines };
}

export function buildTextMask(
  message: string,
  width: number,
  height: number
): TextMask {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });

  if (!ctx) {
    // Should never happen in a browser; fall back to "nothing is text" so
    // the generator degrades to a plain abstract puzzle instead of crashing.
    return { isInside: () => false, coverage: 0 };
  }

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  const maxWidth = width * 0.86;
  const maxHeight = height * 0.6;
  const fontFamily =
    '"Arial Black", "Helvetica Neue", Helvetica, Arial, sans-serif';
  const { fontSize, lines } = fitFontSize(
    ctx,
    message.toUpperCase(),
    maxWidth,
    maxHeight,
    "900",
    fontFamily
  );

  ctx.font = `900 ${fontSize}px ${fontFamily}`;
  const lineHeight = fontSize * 1.15;
  const totalHeight = lineHeight * lines.length;
  const startY = height / 2 - totalHeight / 2 + lineHeight / 2;

  lines.forEach((line, i) => {
    ctx.fillText(line.toUpperCase(), width / 2, startY + i * lineHeight);
  });

  const { data } = ctx.getImageData(0, 0, width, height);
  let litPixels = 0;

  const isInside = (x: number, y: number): boolean => {
    const px = Math.min(width - 1, Math.max(0, Math.round(x)));
    const py = Math.min(height - 1, Math.max(0, Math.round(y)));
    const alpha = data[(py * width + px) * 4 + 3];
    return alpha > 90;
  };

  for (let i = 3; i < data.length; i += 4) {
    if (data[i] > 90) litPixels++;
  }

  return { isInside, coverage: litPixels / (width * height) };
}
