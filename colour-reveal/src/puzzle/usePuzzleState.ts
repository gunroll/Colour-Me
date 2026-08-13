import { useCallback, useEffect, useMemo, useState } from "react";
import type { Puzzle } from "../types/puzzle";
import {
  loadProgress,
  recordCompletedPuzzle,
  saveProgress,
  type ProgressMap,
} from "./storage";

export interface PuzzleStateApi {
  progress: ProgressMap;
  selectedColour: number;
  setSelectedColour: (n: number) => void;
  colouredCount: number;
  totalCount: number;
  percentComplete: number;
  isComplete: boolean;
  /** region id that most recently received a wrong-colour attempt, briefly
   * set so the UI can trigger a shake animation, then cleared */
  errorRegionId: string | null;
  attemptColour: (regionId: string, correctNumber: number) => void;
  resetRegion: (regionId: string) => void;
  resetAll: () => void;
}

export function usePuzzleState(puzzle: Puzzle): PuzzleStateApi {
  const [progress, setProgress] = useState<ProgressMap>(() =>
    loadProgress(puzzle.id)
  );
  const [selectedColour, setSelectedColour] = useState<number>(
    puzzle.palette[0]?.number ?? 1
  );
  const [errorRegionId, setErrorRegionId] = useState<string | null>(null);

  // Puzzle changed (e.g. navigated to a different /p/:id) — reload progress.
  useEffect(() => {
    setProgress(loadProgress(puzzle.id));
    setSelectedColour(puzzle.palette[0]?.number ?? 1);
  }, [puzzle.id]);

  useEffect(() => {
    saveProgress(puzzle.id, progress);
  }, [puzzle.id, progress]);

  const totalCount = puzzle.regions.length;
  const colouredCount = Object.keys(progress).length;
  const percentComplete =
    totalCount === 0 ? 0 : Math.round((colouredCount / totalCount) * 100);
  const isComplete = totalCount > 0 && colouredCount === totalCount;

  useEffect(() => {
    if (isComplete) recordCompletedPuzzle(puzzle.id);
  }, [isComplete, puzzle.id]);

  const attemptColour = useCallback(
    (regionId: string, correctNumber: number) => {
      if (progress[regionId] !== undefined) return;
      if (selectedColour === correctNumber) {
        setProgress((prev) => ({ ...prev, [regionId]: correctNumber }));
      } else {
        setErrorRegionId(regionId);
        window.setTimeout(() => {
          setErrorRegionId((current) =>
            current === regionId ? null : current
          );
        }, 380);
      }
    },
    [progress, selectedColour]
  );

  const resetRegion = useCallback((regionId: string) => {
    setProgress((prev) => {
      const next = { ...prev };
      delete next[regionId];
      return next;
    });
  }, []);

  const resetAll = useCallback(() => setProgress({}), []);

  return useMemo(
    () => ({
      progress,
      selectedColour,
      setSelectedColour,
      colouredCount,
      totalCount,
      percentComplete,
      isComplete,
      errorRegionId,
      attemptColour,
      resetRegion,
      resetAll,
    }),
    [
      progress,
      selectedColour,
      colouredCount,
      totalCount,
      percentComplete,
      isComplete,
      errorRegionId,
      attemptColour,
      resetRegion,
      resetAll,
    ]
  );
}
