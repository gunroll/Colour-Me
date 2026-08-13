import { useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import Header from "../components/Header";
import PuzzlePlayer from "../components/PuzzlePlayer";
import { generatePuzzleFromId } from "../generator/generatePuzzle";
import { clearProgress } from "../puzzle/storage";

export default function SharedPuzzle() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [copied, setCopied] = useState(false);

  const puzzle = useMemo(() => {
    if (!id) return null;
    try {
      return generatePuzzleFromId(id);
    } catch {
      return null;
    }
  }, [id]);

  if (!id || !puzzle) {
    return (
      <div className="flex h-dvh flex-col">
        <Header />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 px-6 text-center">
          <p className="text-sm font-medium tracking-wide text-neutral-400">
            PUZZLE NOT FOUND
          </p>
          <p className="max-w-xs text-sm text-neutral-500">
            This link looks broken or incomplete. Ask for a fresh link, or
            create your own puzzle.
          </p>
          <button
            type="button"
            onClick={() => navigate("/create")}
            className="mt-2 rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white"
          >
            CREATE A PUZZLE
          </button>
        </div>
      </div>
    );
  }

  const shareUrl =
    typeof window !== "undefined" ? window.location.href : "";

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Colour Reveal",
          text: "I coloured a puzzle for you — can you find the message?",
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled or share failed — fall through to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore — nothing more we can do without clipboard access
    }
  };

  return (
    <div className="flex h-dvh flex-col overscroll-none">
      <Header
        right={
          <button
            type="button"
            onClick={handleShare}
            className="text-xs font-medium tracking-wide text-neutral-500 hover:text-neutral-900"
          >
            {copied ? "LINK COPIED" : "SHARE"}
          </button>
        }
      />
      <PuzzlePlayer
        puzzle={puzzle}
        onShare={handleShare}
        onPlayAgain={() => {
          clearProgress(puzzle.id);
          navigate(0);
        }}
        onCreateOwn={() => navigate("/create")}
        shareLabel={copied ? "LINK COPIED" : "SHARE RESULT"}
      />
    </div>
  );
}
