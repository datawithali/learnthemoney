import { useMemo, useState } from "react";
import { LESSONS, GAPS, type Lesson, type LiteracyGap } from "@/lib/mockData";
import { PlayCircle, Clock, Tag, Filter } from "lucide-react";

const TOPICS: Array<{ key: LiteracyGap | "all"; label: string }> = [
  { key: "all", label: "All" },
  { key: "impulsive_spending", label: "Impulse" },
  { key: "credit_card_interest", label: "Credit" },
  { key: "overdraft_budgeting", label: "Overdrafts" },
  { key: "subscription_creep", label: "Subscriptions" },
  { key: "savings_automation", label: "Savings" },
  { key: "high_cost_borrowing", label: "Borrowing" },
  { key: "late_payment_fees", label: "Fees" },
];

export default function LessonsPage() {
  const [topic, setTopic] = useState<LiteracyGap | "all">("all");
  const [open, setOpen] = useState<string | null>(null);

  const list = useMemo(() => {
    if (topic === "all") return LESSONS;
    return LESSONS.filter((l) => l.topic === topic);
  }, [topic]);

  return (
    <div className="px-4 pt-4 space-y-4" data-testid="page-lessons">
      <header>
        <p className="text-[12px] text-muted-foreground tracking-wide uppercase">
          Content library
        </p>
        <h1 className="text-[22px] font-semibold tracking-tight mt-0.5">
          Micro-lessons
        </h1>
        <p className="mt-1 text-[13px] text-muted-foreground leading-snug">
          30–60 second lessons indexed by topic, trigger type, difficulty, and your
          situation tags. The engine selects from this library when a teachable
          moment crosses your confidence threshold.
        </p>
      </header>

      {/* Topic filters */}
      <div
        className="flex items-center gap-1.5 overflow-x-auto pb-1 -mx-1 px-1"
        data-testid="topic-filter"
      >
        <Filter size={13} className="text-muted-foreground shrink-0 mr-1" />
        {TOPICS.map((t) => {
          const active = topic === t.key;
          return (
            <button
              key={t.key}
              onClick={() => setTopic(t.key)}
              data-testid={`filter-topic-${t.key}`}
              className={[
                "px-3 py-1.5 rounded-full text-[12px] font-medium border whitespace-nowrap transition-colors",
                active
                  ? "bg-primary text-primary-foreground border-primary"
                  : "bg-card text-foreground border-border hover-elevate",
              ].join(" ")}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      <ul className="space-y-2.5">
        {list.map((l) => (
          <LessonCard
            key={l.id}
            lesson={l}
            open={open === l.id}
            onToggle={() => setOpen(open === l.id ? null : l.id)}
          />
        ))}
      </ul>

      <p className="text-[11px] text-muted-foreground leading-snug pt-2">
        Lessons are educational. They are not financial, legal, or mental-health
        advice. Mock content for prototype.
      </p>
    </div>
  );
}

function LessonCard({
  lesson,
  open,
  onToggle,
}: {
  lesson: Lesson;
  open: boolean;
  onToggle: () => void;
}) {
  const meta = GAPS[lesson.topic];
  return (
    <li
      className="rounded-2xl border border-card-border bg-card overflow-hidden"
      data-testid={`card-lesson-${lesson.id}`}
    >
      <button
        onClick={onToggle}
        className="w-full text-left p-4 hover-elevate"
        aria-expanded={open}
      >
        <div className="flex items-start gap-3">
          <span className="size-9 rounded-full bg-primary/12 grid place-items-center text-primary shrink-0 mt-0.5">
            <PlayCircle size={18} />
          </span>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 text-[10.5px] uppercase tracking-wider text-muted-foreground">
              <span>{meta.label}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-0.5">
                <Clock size={10} /> {lesson.durationSec}s
              </span>
              <span>·</span>
              <span>{lesson.difficulty}</span>
            </div>
            <h3 className="mt-1 text-[15px] font-semibold tracking-tight">
              {lesson.title}
            </h3>
            <p className="mt-0.5 text-[13px] text-muted-foreground italic line-clamp-2">
              "{lesson.hook}"
            </p>
          </div>
        </div>
      </button>

      {open && (
        <div className="border-t border-border bg-secondary/30 p-4 space-y-3">
          <ol className="space-y-1.5 text-[13px] leading-snug">
            {lesson.body.map((b, i) => (
              <li key={i} className="flex gap-2">
                <span className="text-muted-foreground tabular shrink-0">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <span>{b}</span>
              </li>
            ))}
          </ol>
          <div className="rounded-lg bg-background border border-border p-3">
            <div className="text-[10.5px] uppercase tracking-wider text-muted-foreground">
              Try this now
            </div>
            <p className="mt-0.5 text-[13px] font-medium">{lesson.oneAction}</p>
          </div>
          <div className="flex items-center gap-1.5 flex-wrap">
            <Tag size={12} className="text-muted-foreground" />
            {lesson.situationTags.map((t) => (
              <span
                key={t}
                className="px-2 py-0.5 rounded-full bg-secondary text-[10.5px] text-foreground/80"
              >
                {t}
              </span>
            ))}
            {lesson.triggerTypes.map((t) => (
              <span
                key={t}
                className="px-2 py-0.5 rounded-full border border-border text-[10.5px] text-muted-foreground"
              >
                trigger: {t.replaceAll("_", " ")}
              </span>
            ))}
          </div>
        </div>
      )}
    </li>
  );
}
