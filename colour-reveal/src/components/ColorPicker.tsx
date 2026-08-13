import type { PaletteColor } from "../types/puzzle";

interface ColorPickerProps {
  palette: PaletteColor[];
  selected: number;
  onSelect: (n: number) => void;
}

export default function ColorPicker({
  palette,
  selected,
  onSelect,
}: ColorPickerProps) {
  return (
    <div
      className="flex items-center justify-center gap-3 overflow-x-auto px-4 py-4 no-scrollbar"
      role="radiogroup"
      aria-label="Colour picker"
    >
      {palette.map((c) => {
        const active = c.number === selected;
        return (
          <button
            key={c.number}
            type="button"
            role="radio"
            aria-checked={active}
            aria-label={`Colour ${c.number}, ${c.name}`}
            onClick={() => onSelect(c.number)}
            className={[
              "relative flex shrink-0 items-center justify-center rounded-full transition-all duration-200",
              active ? "h-14 w-14 shadow-lg" : "h-11 w-11 shadow-sm opacity-90",
            ].join(" ")}
            style={{
              backgroundColor: c.hex,
              outline: active ? "2px solid rgba(0,0,0,0.75)" : "none",
              outlineOffset: active ? "3px" : "0",
            }}
          >
            <span
              className={[
                "text-xs font-semibold",
                isLight(c.hex) ? "text-neutral-900/70" : "text-white/90",
              ].join(" ")}
            >
              {c.number}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function isLight(hex: string): boolean {
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.65;
}
