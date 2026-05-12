// Local, deterministic "AI coach" — no external API.
// Pure function from intent → response. The coach is framed as an educational guide,
// not a clinical advisor.

import { GAPS, LESSONS, IMPACTS, TRENDS, type LiteracyGap, lessonById } from "./mockData";

export type CoachReply = {
  text: string;
  // Optional structured attachments the chat UI can render.
  lessonId?: string;
  trendId?: string;
};

const KW: Array<{ match: RegExp; gap: LiteracyGap }> = [
  { match: /amazon|online|shopping|cart|impulse|temptation|browse/i, gap: "impulsive_spending" },
  { match: /credit card|interest|minimum|apr|carrying balance/i, gap: "credit_card_interest" },
  { match: /overdraft|nsf|negative balance|insufficient/i, gap: "overdraft_budgeting" },
  { match: /save|saving|emergency fund|buffer/i, gap: "emergency_savings" },
  { match: /subscription|netflix|spotify|recurring/i, gap: "subscription_creep" },
  { match: /payday|cash advance|loan|borrow/i, gap: "high_cost_borrowing" },
  { match: /late fee|missed.*payment|due date/i, gap: "late_payment_fees" },
  { match: /automate|auto.transfer|payday.*plus/i, gap: "savings_automation" },
];

export function coachReply(input: string, focusedGap?: LiteracyGap): CoachReply {
  const q = input.trim();
  if (!q) {
    return {
      text:
        "Tell me what's on your mind — a recent purchase, a fee you saw, or a category you're worried about. I'll surface the matching teachable moment.",
    };
  }

  if (/^(hi|hey|hello)\b/i.test(q)) {
    return {
      text:
        "Hi — I'm your FinWise coach. I'm not a financial advisor or therapist; I share educational hypotheses based on your transaction patterns. Try: 'Why am I shopping on Amazon so much?' or 'Explain my overdraft fee.'",
    };
  }

  if (/disclaimer|advice|diagnos/i.test(q)) {
    return {
      text:
        "Important: FinWise is an educational tool. Insights are hypotheses derived from your spending patterns — not financial advice, legal advice, or a mental-health diagnosis. For decisions with real consequences, consult a licensed professional.",
    };
  }

  if (/threshold|confidence|how.*work|patent/i.test(q)) {
    return {
      text:
        "Each transaction is scored 0–1 for whether it suggests a financial-literacy gap. When the score crosses your personal threshold (default 0.65), the system selects a 30–60s micro-lesson and we track whether it changes behavior. That outcome retrains the detector. The whole loop is patent-pending technology.",
    };
  }

  if (/score|discipline|habit/i.test(q)) {
    return {
      text:
        "Your discipline score blends three things: how often the engine flagged a teachable moment, how many lessons you actually completed, and whether the post-lesson 7/14/30/90-day windows showed measurable behavior change. It's an educational composite — not a credit score.",
    };
  }

  // Match an explicit gap from text or fall back to the focused trend
  const matched = KW.find((k) => k.match.test(q))?.gap ?? focusedGap;
  if (matched) {
    const meta = GAPS[matched];
    const lesson = LESSONS.find((l) => l.topic === matched);
    const impact = IMPACTS.find((i) => i.topic === matched);
    const trend = TRENDS.find((t) => t.primaryGap === matched);

    // The behavioralFraming already begins with "Educational hypothesis:" — strip it to avoid doubling.
    const framing = meta.behavioralFraming.replace(/^Educational hypothesis:\s*/i, "");
    const parts = [
      `Looking at "${meta.label.toLowerCase()}": ${meta.oneLiner}`,
      "",
      `Educational hypothesis: ${framing}`,
    ];
    if (trend) {
      parts.push(
        `In your data, the engine has ${(trend.patternConfidence * 100).toFixed(0)}% confidence this pattern is real (${trend.txnCount} related transactions, ${trend.monthChangePct >= 0 ? "+" : ""}${trend.monthChangePct}% MoM).`
      );
    }
    if (lesson) {
      parts.push("", `Suggested lesson (${lesson.durationSec}s): "${lesson.title}". Try this now: ${lesson.oneAction}`);
    }
    if (impact) {
      parts.push(
        "",
        `Closed-loop note: when this lesson was delivered to similar users, the 30-day window showed an outcome score of ${impact.outcomeScore.toFixed(2)} (${impact.outcomeScore >= 0.5 ? "strong" : "modest"} behavior change).`
      );
    }
    return { text: parts.join("\n"), lessonId: lesson?.id, trendId: trend?.id };
  }

  // Fallback
  return {
    text:
      "I don't have a strong match for that yet. Try one of: 'Why am I overspending on Amazon?', 'Explain compound interest on my card', 'How does the threshold work?', or tap a trend on the dashboard for a context-aware reply.",
  };
}

export const SUGGESTED_PROMPTS = [
  "Why am I shopping on Amazon so much?",
  "Explain my overdraft fee",
  "How does the confidence threshold work?",
  "What does my discipline score mean?",
];

export function lessonFor(gap: LiteracyGap) {
  return LESSONS.find((l) => l.topic === gap);
}

export { lessonById };
