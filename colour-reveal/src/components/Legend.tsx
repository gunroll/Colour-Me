import type { PaletteColor } from "../types/puzzle";

interface LegendProps {
  palette: PaletteColor[];
}

export default function Legend({ palette }: LegendProps) {
  return (
    <div
      className="flex gap-4 overflow-x-auto px-4 py-3 no-scrollbar"
      aria-label="Colour legend"
    >
      {palette.map((c) => (
        <div
          key={c.number}
          className="flex shrink-0 items-center gap-2 text-xs tracking-wide text-neutral-600"
        >
          <span className="text-[10px] font-semibold text-neutral-400">
            {c.number}
          </span>
          <span
            className="h-4 w-4 rounded-full ring-1 ring-black/10"
            style={{ backgroundColor: c.hex }}
          />
          <span className="font-medium">{c.name}</span>
        </div>
      ))}
    </div>
  );
}
