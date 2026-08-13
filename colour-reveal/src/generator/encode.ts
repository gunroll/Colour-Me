import type { PuzzleConfig } from "../types/puzzle";

/**
 * Puzzles are reproduced client-side from a small config, not stored on a
 * server. We pack {message, seed, style, difficulty, numColours} into a
 * base64url string so a link like /p/<id> is enough to regenerate the exact
 * same artwork deterministically. This is compact, not encryption — it
 * keeps the phrase out of the visible UI, which is all the brief asks for.
 */

const STYLE_CODES = ["organic", "geometric", "abstract", "poster"] as const;
const DIFFICULTY_CODES = ["easy", "medium", "hard"] as const;

function toBase64Url(str: string): string {
  const b64 = btoa(unescape(encodeURIComponent(str)));
  return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function fromBase64Url(str: string): string {
  const b64 = str.replace(/-/g, "+").replace(/_/g, "/");
  const padded = b64 + "=".repeat((4 - (b64.length % 4)) % 4);
  return decodeURIComponent(escape(atob(padded)));
}

export function encodePuzzleConfig(config: PuzzleConfig): string {
  const payload = {
    m: config.message,
    s: config.seed,
    st: STYLE_CODES.indexOf(config.style),
    d: DIFFICULTY_CODES.indexOf(config.difficulty),
    n: config.numColours,
  };
  return toBase64Url(JSON.stringify(payload));
}

export function decodePuzzleConfig(id: string): PuzzleConfig | null {
  try {
    const raw = fromBase64Url(id);
    const payload = JSON.parse(raw);
    const style = STYLE_CODES[payload.st];
    const difficulty = DIFFICULTY_CODES[payload.d];
    if (
      typeof payload.m !== "string" ||
      typeof payload.s !== "string" ||
      !style ||
      !difficulty ||
      typeof payload.n !== "number"
    ) {
      return null;
    }
    if (payload.m.length < 1 || payload.m.length > 40) return null;
    return {
      message: payload.m,
      seed: payload.s,
      style,
      difficulty,
      numColours: payload.n,
    };
  } catch {
    return null;
  }
}
