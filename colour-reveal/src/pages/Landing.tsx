import { useMemo } from "react";
import { Link } from "react-router-dom";
import Header from "../components/Header";
import { generatePuzzle } from "../generator/generatePuzzle";

export default function Landing() {
  // A fixed demo puzzle so the landing page always shows the same nice
  // example artwork. Its message is intentionally not printed anywhere.
  const demo = useMemo(
    () =>
      generatePuzzle("HELLO THERE", {
        seed: "landing-demo",
        style: "abstract",
        difficulty: "medium",
        numColours: 5,
      }),
    []
  );

  const colourByNumber = useMemo(() => {
    const map = new Map<number, string>();
    demo.palette.forEach((c) => map.set(c.number, c.hex));
    return map;
  }, [demo.palette]);

  return (
    <div className="flex min-h-dvh flex-col bg-[#fbfaf6]">
      <Header />

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center gap-8 px-6 py-10 text-center">
        <div>
          <h1 className="font-display text-4xl font-bold tracking-tight text-neutral-900 sm:text-5xl">
            COLOUR REVEAL
          </h1>
          <p className="mt-3 text-sm tracking-wide text-neutral-500">
            Colour it. Find the message.
          </p>
        </div>

        <div className="aspect-square w-full max-w-xs overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm">
          <svg viewBox={`0 0 ${demo.width} ${demo.height}`} className="h-full w-full">
            <rect width={demo.width} height={demo.height} fill="#fbfaf6" />
            {demo.regions.map((r) => (
              <path
                key={r.id}
                d={r.path}
                fill={colourByNumber.get(r.number)}
                stroke="#ffffff"
                strokeWidth={0.6}
              />
            ))}
          </svg>
        </div>

        <div className="flex w-full flex-col gap-2.5">
          <Link
            to="/create"
            className="rounded-full bg-neutral-900 px-6 py-3.5 text-sm font-semibold tracking-wide text-white transition hover:bg-neutral-800"
          >
            CREATE A PUZZLE
          </Link>
          <Link
            to={`/p/${demo.id}`}
            className="rounded-full border border-neutral-200 px-6 py-3.5 text-sm font-medium tracking-wide text-neutral-700 transition hover:bg-neutral-50"
          >
            PLAY A PUZZLE
          </Link>
        </div>
      </div>
    </div>
  );
}
