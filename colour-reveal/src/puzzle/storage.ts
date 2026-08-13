const PROGRESS_PREFIX = "colour-reveal:progress:";
const CREATED_KEY = "colour-reveal:created";
const COMPLETED_KEY = "colour-reveal:completed";

/** regionId -> colour number the player placed there */
export type ProgressMap = Record<string, number>;

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function loadProgress(puzzleId: string): ProgressMap {
  if (typeof window === "undefined") return {};
  return safeParse<ProgressMap>(
    window.localStorage.getItem(PROGRESS_PREFIX + puzzleId),
    {}
  );
}

export function saveProgress(puzzleId: string, progress: ProgressMap): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(
      PROGRESS_PREFIX + puzzleId,
      JSON.stringify(progress)
    );
  } catch {
    // localStorage can throw in private-browsing/quota-exceeded cases;
    // progress just won't persist, which is a safe degradation.
  }
}

export function clearProgress(puzzleId: string): void {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(PROGRESS_PREFIX + puzzleId);
}

export interface CreatedPuzzleRecord {
  id: string;
  createdAt: number;
}

export function recordCreatedPuzzle(id: string): void {
  if (typeof window === "undefined") return;
  const list = safeParse<CreatedPuzzleRecord[]>(
    window.localStorage.getItem(CREATED_KEY),
    []
  );
  if (list.some((p) => p.id === id)) return;
  list.unshift({ id, createdAt: Date.now() });
  window.localStorage.setItem(CREATED_KEY, JSON.stringify(list.slice(0, 50)));
}

export function getCreatedPuzzles(): CreatedPuzzleRecord[] {
  if (typeof window === "undefined") return [];
  return safeParse<CreatedPuzzleRecord[]>(
    window.localStorage.getItem(CREATED_KEY),
    []
  );
}

export function recordCompletedPuzzle(id: string): void {
  if (typeof window === "undefined") return;
  const list = safeParse<string[]>(window.localStorage.getItem(COMPLETED_KEY), []);
  if (list.includes(id)) return;
  list.unshift(id);
  window.localStorage.setItem(COMPLETED_KEY, JSON.stringify(list.slice(0, 100)));
}

export function isPuzzleCompleted(id: string): boolean {
  if (typeof window === "undefined") return false;
  const list = safeParse<string[]>(window.localStorage.getItem(COMPLETED_KEY), []);
  return list.includes(id);
}
