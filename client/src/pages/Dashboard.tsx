import { useMemo, useState } from "react";
import { Link } from "wouter";
import {
  TRENDS,
  GAPS,
  IMPACTS,
  TRANSACTIONS,
  USER_THRESHOLD,
  computeDisciplineScore,
  activeInterventions,
  lessonById,
  type LiteracyGap,
  type Trend,
} from "@/lib/mockData";
import { Sparkline } from "@/components/Sparkline";
import { ConfidenceMeter } from "@/components/ConfidenceMeter";
import {
  ArrowUpRight,
  ArrowDownRight,
  Sparkles,
  PlayCircle,
  CheckCircle2,
  Info,
  Zap,
  Calendar,
} from "lucide-react";

const fmt = (n: number) =>
  n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0, maximumFractionDigits: 0 });

export default function Dashboard() {
  const [selectedTrendId, setSelectedTrendId] = useState<string>(TRENDS[0].id);
  const [completedChallenge, setCompletedChallenge] = useState(false);
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set());

  const interventions = activeInterventions(USER_THRESHOLD);
  const topIntervention = interventions[0];
  const topLesson = lessonById(topIntervention?.lessonId);
  const topGap = topIntervention?.literacyGap;

  const avgOutcome = useMemo(
    () => IMPACTS.reduce((a, b) => a + b.outcomeScore, 0) / IMPACTS.length,
    []
  );
  const score = computeDisciplineScore({
    interventionsTriggered: interventions.length,
    lessonsCompleted: completedLessons.size,
    avgOutcome,
  });

  const selectedTrend = TRENDS.find((t) => t.id === selectedTrendId)!;
  const selectedGap = GAPS[selectedTrend.primaryGap];

  // Today's micro-action derived from the highest-confidence trend or topIntervention
  const todayChallenge = useMemo(() => {
    const lesson = topLesson ?? lessonById(TRENDS[0].id);
    return {
      title: topLesson?.oneAction ?? "Pause the next non-essential cart for 24 hours.",
      gap: topGap ?? "impulsive_spending",
      lessonTitle: topLesson?.title,
    };
  }, [topLesson, topGap]);

  return (
    <div className="px-4 pt-4 space-y-5" data-testid="page-dashboard">
      {/* Greeting + disclaimer pill */}
      <section>
        <div className="flex items-baseline justify-between gap-3">
          <div>
            <p className="text-[12px] text-muted-foreground tracking-wide uppercase">
              {new Date().toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}
            </p>
            <h1 className="text-[22px] font-semibold tracking-tight mt-0.5" data-testid="text-greeting">
              Good evening, Sam.
            </h1>
          </div>
        </div>
        <p className="mt-1 text-[13px] text-muted-foreground leading-snug">
          {interventions.length} teachable {interventions.length === 1 ? "moment" : "moments"} detected this week.
        </p>
      </section>

      {/* Discipline score */}
      <section
        className="relative overflow-hidden rounded-2xl border border-card-border bg-card p-5"
        data-testid="card-discipline-score"
      >
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Discipline score
            </p>
            <div className="mt-1 flex items-baseline gap-2">
              <span className="text-[40px] font-semibold tabular leading-none" data-testid="text-score">
                {score.score}
              </span>
              <span className="text-sm text-muted-foreground">/ 100</span>
            </div>
            <div className="mt-2 inline-flex items-center gap-1.5 text-[12px]">
              <span
                className={
                  "px-2 py-0.5 rounded-full font-medium " +
                  (score.band === "Strong"
                    ? "bg-primary/12 text-primary"
                    : score.band === "Steady"
                    ? "bg-chart-3/15 text-chart-3"
                    : "bg-chart-2/15 text-chart-2")
                }
              >
                {score.band}
              </span>
              <span className="text-muted-foreground">
                {score.delta >= 0 ? "+" : ""}
                {score.delta} vs last week
              </span>
            </div>
          </div>

          {/* Score ring */}
          <ScoreRing value={score.score} />
        </div>

        {/* Score breakdown bars */}
        <dl className="mt-4 grid grid-cols-3 gap-3 text-[11px]">
          <Stat label="Detections" value={interventions.length} hint="≥ threshold" />
          <Stat
            label="Lessons done"
            value={`${completedLessons.size}/${interventions.length}`}
            hint="this cycle"
          />
          <Stat
            label="Avg outcome"
            value={`+${avgOutcome.toFixed(2)}`}
            hint="closed-loop"
          />
        </dl>
        <p className="mt-3 text-[11px] text-muted-foreground leading-snug">
          Educational composite. Not a credit score.
        </p>
      </section>

      {/* Teachable moment / intervention card — the patent's centerpiece */}
      {topIntervention && topLesson && topGap && (
        <section
          className="rounded-2xl border border-primary/30 bg-card p-5 relative overflow-hidden"
          data-testid="card-teachable-moment"
        >
          <div className="absolute inset-x-0 top-0 h-1 bg-primary" />
          <div className="flex items-center gap-2 text-[11px] font-medium text-primary uppercase tracking-wider">
            <Zap size={13} strokeWidth={2.4} />
            Teachable moment detected
          </div>

          <div className="mt-3 flex items-start justify-between gap-3">
            <div>
              <p className="text-[12px] text-muted-foreground">
                Triggered by <span className="text-foreground font-medium">{topIntervention.merchant}</span>{" "}
                · {fmt(Math.abs(topIntervention.amount))} ·{" "}
                {new Date(topIntervention.ts).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
              </p>
              <h2 className="mt-1 text-[17px] font-semibold tracking-tight">
                Likely literacy gap: {GAPS[topGap].label}
              </h2>
              <p className="mt-1 text-[13px] text-muted-foreground leading-snug">
                {GAPS[topGap].oneLiner}
              </p>
            </div>
          </div>

          <div className="mt-4">
            <ConfidenceMeter value={topIntervention.confidence ?? 0} threshold={USER_THRESHOLD} />
          </div>

          {/* Selected micro-lesson */}
          <div className="mt-4 rounded-xl border border-border bg-secondary/40 p-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="size-7 rounded-full bg-primary/12 grid place-items-center text-primary">
                  <PlayCircle size={16} />
                </span>
                <span className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  Selected lesson · {topLesson.durationSec}s
                </span>
              </div>
              <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                {topLesson.difficulty}
              </span>
            </div>
            <h3 className="mt-2 font-semibold text-[15px]">{topLesson.title}</h3>
            <p className="mt-1 text-[13px] text-muted-foreground italic">"{topLesson.hook}"</p>

            <div className="mt-3 flex items-center gap-2">
              <button
                onClick={() =>
                  setCompletedLessons((s) => {
                    const next = new Set(s);
                    if (next.has(topLesson.id)) next.delete(topLesson.id);
                    else next.add(topLesson.id);
                    return next;
                  })
                }
                data-testid="button-mark-lesson-done"
                className={
                  "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[12px] font-medium border transition-colors " +
                  (completedLessons.has(topLesson.id)
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-background text-foreground border-border hover-elevate")
                }
              >
                {completedLessons.has(topLesson.id) ? (
                  <>
                    <CheckCircle2 size={14} /> Completed
                  </>
                ) : (
                  <>Mark complete</>
                )}
              </button>
              <Link
                href="/lessons"
                data-testid="link-view-lesson"
                className="text-[12px] font-medium text-primary"
              >
                View lesson →
              </Link>
            </div>
          </div>

          <div className="mt-3 rounded-lg bg-background border border-border p-3">
            <div className="text-[11px] uppercase tracking-wider text-muted-foreground">
              Immediate action
            </div>
            <p className="mt-1 text-[13px] font-medium" data-testid="text-immediate-action">
              {topLesson.oneAction}
            </p>
          </div>
        </section>
      )}

      {/* Detected trends — confidence scored */}
      <section data-testid="section-trends">
        <header className="flex items-baseline justify-between mb-2">
          <h2 className="text-[15px] font-semibold tracking-tight">Detected patterns</h2>
          <span className="text-[11px] text-muted-foreground">tap to focus</span>
        </header>
        <ul className="space-y-2.5">
          {TRENDS.map((t) => (
            <TrendRow
              key={t.id}
              trend={t}
              selected={selectedTrendId === t.id}
              onSelect={() => setSelectedTrendId(t.id)}
            />
          ))}
        </ul>

        {/* Reactive insight panel */}
        <div
          className="mt-3 rounded-xl border border-border bg-card p-4"
          data-testid="card-trend-insight"
        >
          <div className="flex items-center gap-2 text-[11px] uppercase tracking-wider text-muted-foreground">
            <Info size={12} />
            Insight · {selectedTrend.label}
          </div>
          <h3 className="mt-1 text-[15px] font-semibold tracking-tight">
            {selectedGap.label}
          </h3>
          <p className="mt-1.5 text-[13px] text-muted-foreground leading-snug">
            {selectedGap.behavioralFraming}
          </p>
          <p className="mt-2 text-[13px] leading-snug">
            <span className="font-medium">Hypothesis:</span> {selectedGap.hypothesis}
          </p>
          <p className="mt-2 text-[11px] text-muted-foreground italic">
            Educational hypothesis — not a clinical diagnosis.
          </p>
        </div>
      </section>

      {/* Weekly challenge */}
      <section
        className="rounded-2xl border border-card-border bg-card p-5"
        data-testid="card-weekly-challenge"
      >
        <div className="flex items-center gap-2 text-[11px] font-medium text-chart-2 uppercase tracking-wider">
          <Calendar size={13} />
          This week's micro-challenge
        </div>
        <h3 className="mt-2 text-[16px] font-semibold tracking-tight">
          {todayChallenge.title}
        </h3>
        {todayChallenge.lessonTitle && (
          <p className="mt-1 text-[12px] text-muted-foreground">
            From your lesson: <span className="text-foreground">{todayChallenge.lessonTitle}</span>
          </p>
        )}
        <button
          onClick={() => setCompletedChallenge((c) => !c)}
          data-testid="button-toggle-challenge"
          className={
            "mt-3 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-[13px] font-medium border transition-colors " +
            (completedChallenge
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-background text-foreground border-border hover-elevate")
          }
        >
          {completedChallenge ? (
            <>
              <CheckCircle2 size={14} /> Done this week
            </>
          ) : (
            <>Mark done</>
          )}
        </button>
      </section>

      {/* Quick coach CTA */}
      <Link
        href="/coach"
        data-testid="link-open-coach"
        className="block rounded-2xl border border-card-border bg-card p-4 hover-elevate"
      >
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-full bg-primary/10 grid place-items-center text-primary">
            <Sparkles size={18} />
          </div>
          <div className="flex-1">
            <p className="font-medium text-[14px]">Ask the coach</p>
            <p className="text-[12px] text-muted-foreground">
              Walk through any pattern in plain language.
            </p>
          </div>
          <ArrowUpRight size={16} className="text-muted-foreground" />
        </div>
      </Link>

      {/* Disclaimer */}
      <p className="text-[11px] text-muted-foreground leading-snug px-1 pt-2">
        Patent-pending technology. Mock data for prototype only — no real bank account is
        connected. Insights are educational hypotheses derived from spending patterns, not
        financial, legal, or mental-health advice.
      </p>
    </div>
  );
}

function Stat({ label, value, hint }: { label: string; value: React.ReactNode; hint?: string }) {
  return (
    <div className="rounded-lg bg-secondary/50 px-3 py-2">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="text-[15px] font-semibold tabular mt-0.5">{value}</div>
      {hint && <div className="text-[10px] text-muted-foreground">{hint}</div>}
    </div>
  );
}

function ScoreRing({ value }: { value: number }) {
  const r = 28;
  const c = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  const dash = c * pct;
  return (
    <svg width="76" height="76" viewBox="0 0 76 76" className="text-primary">
      <circle cx="38" cy="38" r={r} fill="none" stroke="currentColor" strokeOpacity="0.12" strokeWidth="6" />
      <circle
        cx="38"
        cy="38"
        r={r}
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={`${dash} ${c}`}
        transform="rotate(-90 38 38)"
        style={{ transition: "stroke-dasharray 600ms cubic-bezier(.22,1,.36,1)" }}
      />
    </svg>
  );
}

function TrendRow({
  trend,
  selected,
  onSelect,
}: {
  trend: Trend;
  selected: boolean;
  onSelect: () => void;
}) {
  const meta = GAPS[trend.primaryGap];
  const up = trend.monthChangePct >= 0;
  const conf = trend.patternConfidence;
  const passed = conf >= USER_THRESHOLD;

  return (
    <li>
      <button
        onClick={onSelect}
        data-testid={`button-trend-${trend.id}`}
        className={[
          "w-full text-left rounded-xl border p-3.5 transition-colors hover-elevate",
          selected ? "border-primary bg-primary/5" : "border-card-border bg-card",
        ].join(" ")}
        aria-pressed={selected}
      >
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="text-[14px] font-semibold tracking-tight truncate">
                {trend.label}
              </span>
              {passed && (
                <span className="text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/12 text-primary font-semibold">
                  Flagged
                </span>
              )}
            </div>
            <p className="text-[11.5px] text-muted-foreground truncate mt-0.5">
              {trend.txnCount} txns · {meta.label.toLowerCase()}
            </p>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <Sparkline values={trend.weekly} className={passed ? "text-primary" : "text-muted-foreground/60"} />
            <div className="text-right">
              <div className="text-[14px] font-semibold tabular">
                {fmt(trend.monthSpend)}
              </div>
              <div
                className={[
                  "text-[11px] tabular flex items-center justify-end gap-0.5",
                  up ? "text-chart-2" : "text-chart-3",
                ].join(" ")}
              >
                {up ? <ArrowUpRight size={11} /> : <ArrowDownRight size={11} />}
                {Math.abs(trend.monthChangePct)}%
              </div>
            </div>
          </div>
        </div>

        {/* mini confidence bar */}
        <div className="mt-3">
          <ConfidenceMeter value={conf} threshold={USER_THRESHOLD} size="sm" showLabel={false} />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[10.5px] text-muted-foreground">
          <span>AI confidence: {(conf * 100).toFixed(0)}%</span>
          <span>{passed ? "Above gate" : "Below gate"}</span>
        </div>
      </button>
    </li>
  );
}
