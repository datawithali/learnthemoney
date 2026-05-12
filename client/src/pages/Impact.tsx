import { useState } from "react";
import {
  IMPACTS,
  GAPS,
  lessonById,
  USER_THRESHOLD,
  type ImpactWindow,
} from "@/lib/mockData";
import { TrendingDown, TrendingUp, Recycle, Info } from "lucide-react";

const WINDOWS: ImpactWindow[] = ["7d", "14d", "30d", "90d"];

export default function ImpactPage() {
  const [windowChoice, setWindowChoice] = useState<ImpactWindow>("30d");

  const avgOutcome =
    IMPACTS.reduce((a, b) => a + b.outcomeScore, 0) / IMPACTS.length;

  return (
    <div className="px-4 pt-4 space-y-4" data-testid="page-impact">
      <header>
        <p className="text-[12px] text-muted-foreground tracking-wide uppercase">
          Closed-loop tracking
        </p>
        <h1 className="text-[22px] font-semibold tracking-tight mt-0.5">
          Intervention impact
        </h1>
        <p className="mt-1 text-[13px] text-muted-foreground leading-snug">
          Each lesson delivered is monitored over a 7, 14, 30, or 90-day observation
          window. Behavior change is scored and fed back into the detection model so
          future thresholds and lesson selections improve.
        </p>
      </header>

      {/* Loop diagram */}
      <section
        className="rounded-2xl border border-card-border bg-card p-4"
        data-testid="card-loop-diagram"
      >
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
          <Recycle size={13} />
          The feedback loop
        </div>
        <ol className="mt-3 grid grid-cols-2 gap-2 text-[12px]">
          <Step n={1} label="Transaction" detail="Bank API ingests + classifies" />
          <Step n={2} label="AI score" detail="Confidence 0–1 vs. threshold" />
          <Step n={3} label="Lesson" detail="30–60s from library" />
          <Step n={4} label="Behavior" detail="7/14/30/90-day window" />
        </ol>
        <p className="mt-3 text-[11px] text-muted-foreground">
          Threshold currently {USER_THRESHOLD.toFixed(2)} · adapts per user from outcome
          history.
        </p>
      </section>

      {/* Window picker */}
      <section data-testid="section-impact-list">
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-[15px] font-semibold tracking-tight">By lesson</h2>
          <div className="flex items-center gap-1 rounded-full border border-border p-0.5 bg-card">
            {WINDOWS.map((w) => (
              <button
                key={w}
                onClick={() => setWindowChoice(w)}
                data-testid={`window-${w}`}
                className={[
                  "px-2.5 py-1 rounded-full text-[11px] font-medium transition-colors",
                  windowChoice === w
                    ? "bg-primary text-primary-foreground"
                    : "text-muted-foreground hover-elevate",
                ].join(" ")}
              >
                {w}
              </button>
            ))}
          </div>
        </div>

        <ul className="space-y-2.5">
          {IMPACTS.map((i) => (
            <ImpactRow key={i.lessonId} impact={i} window={windowChoice} />
          ))}
        </ul>
      </section>

      {/* Aggregate */}
      <section className="rounded-2xl border border-card-border bg-card p-4">
        <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
          <Info size={13} />
          Model retraining signal
        </div>
        <p className="mt-2 text-[13px] leading-snug">
          Avg outcome score across delivered lessons:{" "}
          <span className="font-semibold tabular text-primary">
            +{avgOutcome.toFixed(2)}
          </span>
          . Lessons with outcome scores above 0.5 will be weighted higher next cycle;
          those below 0.3 are flagged for review.
        </p>
        <p className="mt-2 text-[11px] text-muted-foreground italic">
          Mock data. Educational prototype only.
        </p>
      </section>
    </div>
  );
}

function Step({ n, label, detail }: { n: number; label: string; detail: string }) {
  return (
    <li className="rounded-lg bg-secondary/40 p-2.5">
      <div className="flex items-center gap-1.5">
        <span className="size-5 rounded-full bg-primary/15 text-primary text-[10px] font-bold grid place-items-center">
          {n}
        </span>
        <span className="font-semibold text-[12px]">{label}</span>
      </div>
      <p className="mt-1 text-[11px] text-muted-foreground leading-snug">{detail}</p>
    </li>
  );
}

function ImpactRow({
  impact,
  window: w,
}: {
  impact: (typeof IMPACTS)[number];
  window: ImpactWindow;
}) {
  const lesson = lessonById(impact.lessonId);
  const meta = GAPS[impact.topic];
  const baseline = impact.baselineMonthly;
  const post = impact.postMonthly[w];
  const delta = post - baseline;
  // For some categories (credit_card_interest savings), increase IS positive.
  const positiveDirection =
    impact.topic === "credit_card_interest" ||
    impact.topic === "savings_automation"
      ? delta > 0
      : delta < 0;

  const pctChange = baseline > 0 ? Math.abs(delta / baseline) * 100 : 0;

  return (
    <li
      className="rounded-2xl border border-card-border bg-card p-4"
      data-testid={`row-impact-${impact.lessonId}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
            {meta.label} · {impact.deliveredDaysAgo}d ago
          </p>
          <h3 className="mt-1 text-[14.5px] font-semibold tracking-tight truncate">
            {lesson?.title ?? "Lesson"}
          </h3>
        </div>
        <div className="text-right shrink-0">
          <div
            className={[
              "text-[12px] font-semibold inline-flex items-center gap-0.5 tabular",
              positiveDirection ? "text-primary" : "text-chart-2",
            ].join(" ")}
          >
            {positiveDirection ? <TrendingDown size={12} /> : <TrendingUp size={12} />}
            {pctChange.toFixed(0)}%
          </div>
          <div className="text-[10px] text-muted-foreground mt-0.5">{w} window</div>
        </div>
      </div>

      {/* Pre/post bar visual */}
      <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
        <BarStat label="Pre-baseline" value={baseline} max={Math.max(baseline, post)} muted />
        <BarStat
          label={`Post ${w}`}
          value={post}
          max={Math.max(baseline, post)}
          highlight={positiveDirection}
        />
      </div>

      <div className="mt-3 flex items-center justify-between text-[11px] text-muted-foreground">
        <span>
          Outcome score:{" "}
          <span className="text-foreground font-semibold tabular">
            {impact.outcomeScore >= 0 ? "+" : ""}
            {impact.outcomeScore.toFixed(2)}
          </span>
        </span>
        <span>n = {impact.sampleSize} txns</span>
      </div>
    </li>
  );
}

function BarStat({
  label,
  value,
  max,
  highlight,
  muted,
}: {
  label: string;
  value: number;
  max: number;
  highlight?: boolean;
  muted?: boolean;
}) {
  const pct = max > 0 ? (value / max) * 100 : 0;
  return (
    <div className="rounded-lg bg-secondary/40 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">
        {label}
      </div>
      <div className="text-[15px] font-semibold tabular mt-0.5">
        {value.toLocaleString("en-US", { maximumFractionDigits: 1 })}
      </div>
      <div className="mt-1.5 h-1 rounded-full bg-background overflow-hidden">
        <div
          className={[
            "h-full rounded-full transition-[width] duration-500",
            highlight ? "bg-primary" : muted ? "bg-muted-foreground/40" : "bg-chart-2",
          ].join(" ")}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
