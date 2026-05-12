// Visual representation of the AI engine's confidence score (0..1) with the
// threshold gate marker — central to the patent narrative.

export function ConfidenceMeter({
  value,
  threshold = 0.65,
  size = "md",
  showLabel = true,
}: {
  value: number;
  threshold?: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
}) {
  const pct = Math.max(0, Math.min(1, value)) * 100;
  const thresholdPct = threshold * 100;
  const passed = value >= threshold;

  const heightCls = size === "sm" ? "h-1.5" : size === "lg" ? "h-3" : "h-2";

  return (
    <div className="w-full">
      {showLabel && (
        <div className="flex items-center justify-between mb-1.5 text-[11px]">
          <span className="text-muted-foreground tracking-wide uppercase">
            Confidence
          </span>
          <span
            className={`tabular font-semibold ${
              passed ? "text-primary" : "text-muted-foreground"
            }`}
          >
            {value.toFixed(2)}
            <span className="text-muted-foreground font-normal"> / 1.00</span>
          </span>
        </div>
      )}
      <div
        className={`relative w-full ${heightCls} rounded-full bg-secondary overflow-hidden`}
        role="progressbar"
        aria-valuenow={value}
        aria-valuemin={0}
        aria-valuemax={1}
      >
        <div
          className={`h-full rounded-full transition-[width] duration-500 ease-out ${
            passed ? "bg-primary" : "bg-muted-foreground/45"
          }`}
          style={{ width: `${pct}%` }}
        />
        {/* threshold marker */}
        <div
          className="absolute top-[-3px] bottom-[-3px] w-px bg-foreground/70"
          style={{ left: `${thresholdPct}%` }}
          aria-hidden
        />
        <div
          className="absolute -top-[18px] -translate-x-1/2 text-[9px] font-medium text-foreground/65 whitespace-nowrap"
          style={{ left: `${thresholdPct}%` }}
          aria-hidden
        >
          gate ▾
        </div>
      </div>
      {showLabel && (
        <div className="mt-1.5 text-[11px] text-muted-foreground">
          {passed ? (
            <>Above threshold — intervention triggered</>
          ) : (
            <>Below threshold — logging only</>
          )}
        </div>
      )}
    </div>
  );
}
