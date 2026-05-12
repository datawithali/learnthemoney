import { useEffect, useRef, useState } from "react";
import { coachReply, SUGGESTED_PROMPTS, type CoachReply } from "@/lib/coach";
import { TRENDS, GAPS, lessonById, type LiteracyGap } from "@/lib/mockData";
import { Send, Sparkles } from "lucide-react";
import { Logo } from "@/components/Logo";

type Msg =
  | { id: string; role: "user"; text: string }
  | { id: string; role: "coach"; text: string; lessonId?: string; trendId?: string };

const intro: Msg = {
  id: "m0",
  role: "coach",
  text:
    "Hi — I'm your FinWise coach. I share educational hypotheses based on your transaction patterns. I'm not a financial advisor or therapist. Ask about a recent purchase, a fee, or a category, or tap a suggestion below.",
};

export default function CoachPage() {
  const [messages, setMessages] = useState<Msg[]>([intro]);
  const [input, setInput] = useState("");
  const [focusedGap, setFocusedGap] = useState<LiteracyGap | undefined>();
  const [thinking, setThinking] = useState(false);
  const scrollerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollerRef.current?.scrollTo({ top: 9e9, behavior: "smooth" });
  }, [messages, thinking]);

  const send = (text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;
    const userMsg: Msg = { id: `u${Date.now()}`, role: "user", text: trimmed };
    setMessages((m) => [...m, userMsg]);
    setInput("");
    setThinking(true);
    // simulated latency for trust feel — deterministic local reply
    setTimeout(() => {
      const reply: CoachReply = coachReply(trimmed, focusedGap);
      const m: Msg = {
        id: `c${Date.now()}`,
        role: "coach",
        text: reply.text,
        lessonId: reply.lessonId,
        trendId: reply.trendId,
      };
      setMessages((mm) => [...mm, m]);
      setThinking(false);
    }, 480);
  };

  return (
    <div className="flex flex-col h-[calc(100dvh-128px)]" data-testid="page-coach">
      {/* Focus selector — tying coach context to a trend */}
      <div className="px-4 pt-4 pb-2 border-b border-border">
        <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
          Focus context
        </p>
        <div className="flex items-center gap-1.5 overflow-x-auto -mx-1 px-1 pb-1">
          <FocusChip
            active={!focusedGap}
            label="No focus"
            onClick={() => setFocusedGap(undefined)}
            testId="chip-focus-none"
          />
          {TRENDS.map((t) => (
            <FocusChip
              key={t.id}
              active={focusedGap === t.primaryGap}
              label={t.label}
              onClick={() => setFocusedGap(t.primaryGap)}
              testId={`chip-focus-${t.id}`}
            />
          ))}
        </div>
        {focusedGap && (
          <p className="text-[11px] text-muted-foreground mt-1">
            Coach context: {GAPS[focusedGap].label} — replies will reference this gap.
          </p>
        )}
      </div>

      {/* Messages */}
      <div
        ref={scrollerRef}
        className="flex-1 overflow-y-auto px-4 py-4 space-y-3"
        data-testid="chat-scroller"
      >
        {messages.map((m) => (
          <Bubble key={m.id} msg={m} />
        ))}
        {thinking && (
          <div className="flex items-center gap-2 text-muted-foreground text-[12px] pl-9">
            <span className="size-1.5 rounded-full bg-current animate-pulse" />
            <span className="size-1.5 rounded-full bg-current animate-pulse [animation-delay:120ms]" />
            <span className="size-1.5 rounded-full bg-current animate-pulse [animation-delay:240ms]" />
            <span className="ml-1">Coach is thinking</span>
          </div>
        )}
      </div>

      {/* Suggested prompts */}
      {messages.length <= 1 && (
        <div className="px-4 pb-2">
          <p className="text-[11px] uppercase tracking-wider text-muted-foreground mb-1.5">
            Try
          </p>
          <div className="flex flex-wrap gap-1.5">
            {SUGGESTED_PROMPTS.map((p) => (
              <button
                key={p}
                onClick={() => send(p)}
                data-testid={`suggested-${p.slice(0, 12)}`}
                className="px-3 py-1.5 rounded-full text-[12px] font-medium border border-border bg-card hover-elevate"
              >
                {p}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Composer */}
      <form
        className="px-4 pb-3 pt-2 border-t border-border bg-background/95 backdrop-blur-md"
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        data-testid="form-coach-input"
      >
        <div className="flex items-center gap-2 rounded-full border border-border bg-card px-4 py-2.5">
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask the coach…"
            data-testid="input-coach-message"
            className="flex-1 bg-transparent outline-none text-[14px] placeholder:text-muted-foreground"
          />
          <button
            type="submit"
            data-testid="button-coach-send"
            aria-label="Send"
            className={
              "size-8 rounded-full grid place-items-center transition-colors " +
              (input.trim()
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-muted-foreground")
            }
          >
            <Send size={14} />
          </button>
        </div>
        <p className="mt-2 text-[10.5px] text-muted-foreground text-center">
          Replies are deterministic, generated locally. Educational only — not advice or
          a diagnosis.
        </p>
      </form>
    </div>
  );
}

function FocusChip({
  active,
  label,
  onClick,
  testId,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
  testId: string;
}) {
  return (
    <button
      onClick={onClick}
      data-testid={testId}
      className={[
        "px-3 py-1.5 rounded-full text-[12px] font-medium border whitespace-nowrap transition-colors",
        active
          ? "bg-primary text-primary-foreground border-primary"
          : "bg-card text-foreground border-border hover-elevate",
      ].join(" ")}
    >
      {label}
    </button>
  );
}

function Bubble({ msg }: { msg: Msg }) {
  if (msg.role === "user") {
    return (
      <div className="flex justify-end" data-testid="msg-user">
        <div className="max-w-[80%] rounded-2xl rounded-br-md bg-primary text-primary-foreground px-3.5 py-2 text-[13.5px] leading-snug">
          {msg.text}
        </div>
      </div>
    );
  }
  const lesson = lessonById(msg.lessonId);
  return (
    <div className="flex gap-2" data-testid="msg-coach">
      <span className="size-7 rounded-full bg-primary/12 text-primary grid place-items-center shrink-0 mt-1">
        <Logo size={14} />
      </span>
      <div className="max-w-[82%] space-y-2">
        <div className="rounded-2xl rounded-tl-md bg-card border border-card-border px-3.5 py-2.5 text-[13.5px] leading-snug whitespace-pre-line">
          {msg.text}
        </div>
        {lesson && (
          <div className="rounded-xl border border-primary/30 bg-primary/5 p-3">
            <div className="flex items-center gap-1.5 text-[10.5px] uppercase tracking-wider text-primary font-semibold">
              <Sparkles size={11} /> Suggested lesson · {lesson.durationSec}s
            </div>
            <div className="mt-1 text-[13px] font-semibold">{lesson.title}</div>
            <div className="mt-0.5 text-[12px] text-muted-foreground italic">
              "{lesson.hook}"
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
