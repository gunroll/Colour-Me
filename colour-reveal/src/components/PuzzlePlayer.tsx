import type { Puzzle } from "../types/puzzle";
import { usePuzzleState } from "../puzzle/usePuzzleState";
import Legend from "./Legend";
import PuzzleCanvas from "./PuzzleCanvas";
import ColorPicker from "./ColorPicker";
import ProgressBar from "./ProgressBar";
import CompletionOverlay from "./CompletionOverlay";

interface PuzzlePlayerProps {
  puzzle: Puzzle;
  onShare: () => void;
  onPlayAgain: () => void;
  onCreateOwn: () => void;
  shareLabel?: string;
}

export default function PuzzlePlayer({
  puzzle,
  onShare,
  onPlayAgain,
  onCreateOwn,
  shareLabel,
}: PuzzlePlayerProps) {
  const state = usePuzzleState(puzzle);

  return (
    <div className="flex h-full flex-col">
      <Legend palette={puzzle.palette} />

      <ProgressBar
        coloured={state.colouredCount}
        total={state.totalCount}
        percent={state.percentComplete}
      />

      <div className="mx-auto flex w-full max-w-xl flex-1 items-center justify-center overflow-hidden p-4">
        <div className="aspect-square w-full max-h-full">
          <PuzzleCanvas
            puzzle={puzzle}
            progress={state.progress}
            errorRegionId={state.errorRegionId}
            isComplete={state.isComplete}
            onRegionClick={state.attemptColour}
          />
        </div>
      </div>

      <div className="sticky bottom-0 border-t border-neutral-100 bg-white/90 backdrop-blur">
        <ColorPicker
          palette={puzzle.palette}
          selected={state.selectedColour}
          onSelect={state.setSelectedColour}
        />
      </div>

      {state.isComplete && (
        <CompletionOverlay
          message={puzzle.message}
          onShare={onShare}
          onPlayAgain={() => {
            state.resetAll();
            onPlayAgain();
          }}
          onCreateOwn={onCreateOwn}
          shareLabel={shareLabel}
        />
      )}
    </div>
  );
}
