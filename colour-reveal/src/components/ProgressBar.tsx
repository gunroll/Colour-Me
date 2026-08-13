interface ProgressBarProps {
  coloured: number;
  total: number;
  percent: number;
}

export default function ProgressBar({
  coloured,
  total,
  percent,
}: ProgressBarProps) {
  const nearComplete = percent >= 85;

  return (
    <div className="px-4">
      <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium tracking-wider text-neutral-500">
        <span>
          {coloured} / {total} COLOURED
        </span>
        <span className={nearComplete ? "text-neutral-900" : undefined}>
          {percent}% COMPLETE
        </span>
      </div>
      <div className="h-1 w-full overflow-hidden rounded-full bg-neutral-200">
        <div
          className={[
            "h-full rounded-full transition-all duration-500 ease-out",
            nearComplete ? "bg-neutral-900" : "bg-neutral-400",
          ].join(" ")}
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}
