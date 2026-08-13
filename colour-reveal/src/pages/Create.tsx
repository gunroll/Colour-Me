import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "../components/Header";
import PuzzlePlayer from "../components/PuzzlePlayer";
import { generatePuzzle, sanitizeMessage } from "../generator/generatePuzzle";
import { randomSeed } from "../generator/prng";
import { recordCreatedPuzzle } from "../puzzle/storage";
import type { Difficulty, Puzzle, PuzzleStyle } from "../types/puzzle";

const STYLES: { value: PuzzleStyle; label: string; blurb: string }[] = [
  { value: "organic", label: "Organic", blurb: "Fluid, irregular blobs" },
  { value: "geometric", label: "Geometric", blurb: "Angular, faceted shapes" },
  { value: "abstract", label: "Abstract", blurb: "A mix of both" },
  { value: "poster", label: "Poster", blurb: "Bold, editorial graphics" },
];

const DIFFICULTIES: { value: Difficulty; label: string }[] = [
  { value: "easy", label: "Easy" },
  { value: "medium", label: "Medium" },
  { value: "hard", label: "Hard" },
];

const COLOUR_COUNTS = [4, 5, 6, 8];

type Step = "form" | "preview" | "share";

export default function Create() {
  const navigate = useNavigate();
  const [step, setStep] = useState<Step>("form");
  const [message, setMessage] = useState("");
  const [style, setStyle] = useState<PuzzleStyle>("abstract");
  const [difficulty, setDifficulty] = useState<Difficulty>("medium");
  const [numColours, setNumColours] = useState(5);
  const [seed, setSeed] = useState(() => randomSeed());
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const puzzle: Puzzle | null = useMemo(() => {
    if (step === "form") return null;
    const clean = sanitizeMessage(message);
    if (!clean) return null;
    try {
      return generatePuzzle(clean, { style, difficulty, numColours, seed });
    } catch {
      return null;
    }
  }, [step, message, style, difficulty, numColours, seed]);

  const shareUrl = puzzle
    ? `${window.location.origin}/p/${puzzle.id}`
    : "";

  const handleGenerate = () => {
    const clean = sanitizeMessage(message);
    if (!clean) {
      setError("Enter a short message first.");
      return;
    }
    setError(null);
    setSeed(randomSeed());
    setStep("preview");
  };

  const handleRegenerate = () => setSeed(randomSeed());

  const handleConfirmShare = () => {
    if (!puzzle) return;
    recordCreatedPuzzle(puzzle.id);
    setStep("share");
  };

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard may be unavailable — the link is still shown on screen
    }
  };

  const handleWebShare = async () => {
    if (!puzzle) return;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Colour Reveal",
          text: "I made you a puzzle — colour it in to find the message.",
          url: shareUrl,
        });
        return;
      } catch {
        // fall through to clipboard copy
      }
    }
    handleCopyLink();
  };

  if (step === "form") {
    return (
      <div className="flex min-h-dvh flex-col bg-[#fbfaf6]">
        <Header />
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col gap-8 px-6 py-8">
          <div>
            <h1 className="font-display text-2xl font-bold tracking-tight text-neutral-900">
              Create a puzzle
            </h1>
            <p className="mt-1 text-sm text-neutral-500">
              Hide a message inside an abstract artwork.
            </p>
          </div>

          <label className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-neutral-500">
              HIDDEN MESSAGE
            </span>
            <input
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="I'M SORRY"
              maxLength={40}
              className="rounded-xl border border-neutral-200 bg-white px-4 py-3 text-base tracking-wide text-neutral-900 outline-none focus:border-neutral-400"
            />
            {error && <span className="text-xs text-red-500">{error}</span>}
          </label>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-neutral-500">
              STYLE
            </span>
            <div className="grid grid-cols-2 gap-2">
              {STYLES.map((s) => (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => setStyle(s.value)}
                  className={[
                    "rounded-xl border px-3 py-3 text-left transition",
                    style === s.value
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300",
                  ].join(" ")}
                >
                  <div className="text-sm font-medium">{s.label}</div>
                  <div
                    className={[
                      "mt-0.5 text-[11px]",
                      style === s.value ? "text-white/70" : "text-neutral-400",
                    ].join(" ")}
                  >
                    {s.blurb}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-neutral-500">
              DIFFICULTY
            </span>
            <div className="flex gap-2">
              {DIFFICULTIES.map((d) => (
                <button
                  key={d.value}
                  type="button"
                  onClick={() => setDifficulty(d.value)}
                  className={[
                    "flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                    difficulty === d.value
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300",
                  ].join(" ")}
                >
                  {d.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-xs font-semibold tracking-wide text-neutral-500">
              NUMBER OF COLOURS
            </span>
            <div className="flex gap-2">
              {COLOUR_COUNTS.map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setNumColours(n)}
                  className={[
                    "flex-1 rounded-xl border px-3 py-2.5 text-sm font-medium transition",
                    numColours === n
                      ? "border-neutral-900 bg-neutral-900 text-white"
                      : "border-neutral-200 bg-white text-neutral-700 hover:border-neutral-300",
                  ].join(" ")}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={handleGenerate}
            className="mt-2 rounded-full bg-neutral-900 px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-neutral-800"
          >
            GENERATE PUZZLE
          </button>
        </div>
      </div>
    );
  }

  if (step === "preview" && puzzle) {
    return (
      <div className="flex h-dvh flex-col">
        <Header
          right={
            <button
              type="button"
              onClick={() => setStep("form")}
              className="text-xs font-medium tracking-wide text-neutral-500 hover:text-neutral-900"
            >
              EDIT
            </button>
          }
        />
        <div className="mx-auto w-full max-w-xl px-4 pt-2">
          <p className="text-center text-[11px] font-medium tracking-wider text-neutral-400">
            PREVIEW — try it yourself before sharing
          </p>
        </div>
        <div className="flex-1 overflow-hidden">
          <PuzzlePlayerPreview puzzle={puzzle} onDone={handleConfirmShare} />
        </div>
        <div className="flex justify-center gap-3 border-t border-neutral-100 bg-white px-4 py-3">
          <button
            type="button"
            onClick={handleRegenerate}
            className="rounded-full border border-neutral-200 px-5 py-2.5 text-sm font-medium text-neutral-700 hover:bg-neutral-50"
          >
            REGENERATE
          </button>
          <button
            type="button"
            onClick={handleConfirmShare}
            className="rounded-full bg-neutral-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-neutral-800"
          >
            USE THIS PUZZLE
          </button>
        </div>
      </div>
    );
  }

  if (step === "share" && puzzle) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-[#fbfaf6] px-6 text-center">
        <p className="text-[11px] font-semibold tracking-[0.2em] text-neutral-400">
          YOUR PUZZLE IS READY
        </p>
        <div className="w-full max-w-xs rounded-2xl border border-neutral-200 bg-white px-4 py-3 text-xs text-neutral-500">
          <p className="truncate">{shareUrl}</p>
        </div>
        <div className="flex w-full max-w-xs flex-col gap-2.5">
          <button
            type="button"
            onClick={handleWebShare}
            className="rounded-full bg-neutral-900 px-6 py-3 text-sm font-medium tracking-wide text-white hover:bg-neutral-800"
          >
            SHARE
          </button>
          <button
            type="button"
            onClick={handleCopyLink}
            className="rounded-full border border-neutral-200 px-6 py-3 text-sm font-medium tracking-wide text-neutral-700 hover:bg-neutral-50"
          >
            {copied ? "LINK COPIED" : "COPY LINK"}
          </button>
          <div className="mt-2 flex gap-2.5">
            <button
              type="button"
              onClick={() => navigate(`/p/${puzzle.id}`)}
              className="flex-1 px-4 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900"
            >
              PLAY YOURSELF
            </button>
            <button
              type="button"
              onClick={() => {
                setMessage("");
                setStep("form");
              }}
              className="flex-1 px-4 py-2 text-sm font-medium text-neutral-500 hover:text-neutral-900"
            >
              CREATE ANOTHER
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}

/** A lightweight wrapper so the preview step reuses PuzzlePlayer without
 * pulling in the full share/complete flow — completing the preview just
 * nudges the creator toward confirming and sharing it. */
function PuzzlePlayerPreview({
  puzzle,
  onDone,
}: {
  puzzle: Puzzle;
  onDone: () => void;
}) {
  return (
    <PuzzlePlayer
      puzzle={puzzle}
      onShare={onDone}
      onPlayAgain={onDone}
      onCreateOwn={onDone}
      shareLabel="LOOKS GOOD — SHARE IT"
    />
  );
}
