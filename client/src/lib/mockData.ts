// FinWise — Transaction-Triggered Financial Literacy Intervention prototype.
// All data is mock. No bank account is connected.
// The patent-pending concepts modeled here:
//   1. Bank API integration → normalized transaction stream
//   2. Transaction monitoring engine (logs + classifies)
//   3. AI teachable-moment detection (literacy-gap classification + confidence 0..1)
//   4. Threshold gate (default 0.65, dynamic per user)
//   5. Curated 30–60s micro-lesson library indexed by topic / trigger / difficulty / situation
//   6. Closed-loop behavior tracking over 7/14/30/90-day observation windows

export type LiteracyGap =
  | "overdraft_budgeting"
  | "credit_card_interest"
  | "emergency_savings"
  | "high_cost_borrowing"
  | "subscription_creep"
  | "impulsive_spending"
  | "late_payment_fees"
  | "savings_automation";

export type TxnCategory =
  | "discretionary_spending"
  | "routine_spending"
  | "recurring_bill"
  | "savings_transfer"
  | "debt_payment"
  | "interest_charge"
  | "overdraft_fee"
  | "late_fee"
  | "cash_advance"
  | "high_interest_debt";

export type Transaction = {
  id: string;
  ts: string;            // ISO
  merchant: string;
  amount: number;        // negative = outflow, positive = inflow
  category: TxnCategory;
  account: "Checking" | "Credit Card" | "Savings";
  // AI engine output (mock)
  literacyGap?: LiteracyGap;
  confidence?: number;   // 0..1
  thresholdMet?: boolean;
  lessonId?: string;     // if intervention triggered
};

export type LiteracyGapMeta = {
  key: LiteracyGap;
  label: string;
  oneLiner: string;
  // Educational hypothesis (NOT clinical)
  hypothesis: string;
  // Behavioral driver, framed as educational hypothesis only
  behavioralFraming: string;
};

export const GAPS: Record<LiteracyGap, LiteracyGapMeta> = {
  overdraft_budgeting: {
    key: "overdraft_budgeting",
    label: "Overdraft / budgeting",
    oneLiner: "Repeated overdraft fees suggest a balance-tracking gap.",
    hypothesis:
      "When fees of this kind cluster, it often indicates the user is unfamiliar with cushion-based budgeting or low-balance alerts — a learnable skill, not a personal failing.",
    behavioralFraming:
      "Educational hypothesis: low-friction account access without a visible buffer can quietly erode awareness of running balance.",
  },
  credit_card_interest: {
    key: "credit_card_interest",
    label: "Credit card interest",
    oneLiner: "Minimum-only payments can mask compounding cost.",
    hypothesis:
      "Many users underestimate how minimum-only payments extend repayment time. A 30-second compound-interest visualization closes this gap quickly.",
    behavioralFraming:
      "Educational hypothesis: present bias — the next paycheck feels nearer than the long-tail interest cost — is a well-documented learning target.",
  },
  emergency_savings: {
    key: "emergency_savings",
    label: "Emergency savings",
    oneLiner: "Absence of regular savings transfers suggests a 'pay yourself first' gap.",
    hypothesis:
      "Without an automated transfer, savings depends on willpower at month-end, when most discretionary categories have already been spent.",
    behavioralFraming:
      "Educational hypothesis: default effects — what happens automatically wins. Learnable in one short lesson.",
  },
  high_cost_borrowing: {
    key: "high_cost_borrowing",
    label: "High-cost borrowing",
    oneLiner: "Cash advances or payday-style transactions hint at unfamiliarity with cheaper credit.",
    hypothesis:
      "Users often don't know that a credit-union small-dollar loan or 0% intro card can be a third the cost of a cash advance.",
    behavioralFraming:
      "Educational hypothesis: information cost — users haven't been shown the math.",
  },
  subscription_creep: {
    key: "subscription_creep",
    label: "Subscription creep",
    oneLiner: "Recurring charges accumulating beyond active use.",
    hypothesis:
      "Subscriptions are easy to start and hard to cancel. A short audit lesson typically reveals 1–2 services that can be removed.",
    behavioralFraming:
      "Educational hypothesis: status quo bias — staying subscribed is the path of least resistance.",
  },
  impulsive_spending: {
    key: "impulsive_spending",
    label: "Impulsive discretionary spending",
    oneLiner: "Frequent small purchases without a corresponding budget allocation.",
    hypothesis:
      "Hedonic and reward-seeking patterns are commonly hypothesized drivers — these are educational frames, not diagnoses. A 24-hour-pause lesson reliably reduces frequency.",
    behavioralFraming:
      "Educational hypothesis: frictionless one-tap checkout removes the natural pause that used to prompt reconsideration.",
  },
  late_payment_fees: {
    key: "late_payment_fees",
    label: "Late-payment fees",
    oneLiner: "Recurring bill late fees suggest a calendar/automation gap.",
    hypothesis:
      "A short lesson on autopay-with-guardrails closes this for most users immediately.",
    behavioralFraming:
      "Educational hypothesis: working-memory load — bills compete with everything else for attention.",
  },
  savings_automation: {
    key: "savings_automation",
    label: "Savings automation",
    oneLiner: "Saving happens manually, so it happens rarely.",
    hypothesis:
      "Even a small recurring transfer ($25/wk) outperforms occasional larger ones because consistency compounds.",
    behavioralFraming:
      "Educational hypothesis: automating removes the daily decision cost.",
  },
};

// ---- Curated 30–60s micro-lesson library ----
export type Lesson = {
  id: string;
  title: string;
  topic: LiteracyGap;
  triggerTypes: TxnCategory[];   // which transaction types this lesson is indexed for
  difficulty: "intro" | "core" | "advanced";
  durationSec: number;            // 30..60
  situationTags: string[];        // e.g. low-income, student, new-credit-user
  hook: string;                    // 1-line pull quote
  body: string[];                  // 3–5 bullet beats — the lesson itself
  oneAction: string;               // immediate "do this now" step
};

export const LESSONS: Lesson[] = [
  {
    id: "L-impulse-pause-01",
    title: "The 24-hour cart pause",
    topic: "impulsive_spending",
    triggerTypes: ["discretionary_spending"],
    difficulty: "intro",
    durationSec: 45,
    situationTags: ["new-budgeter", "frictionless-payments"],
    hook: "The pause used to be built in. One-tap checkout removed it.",
    body: [
      "Online checkout used to take 5 minutes. That gap is where most reconsideration happened.",
      "Saved cards and one-tap collapse that gap to ~3 seconds.",
      "Re-introducing a 24-hour pause restores the natural decision window.",
      "Studies on wishlist behavior show ~30% of items are abandoned after 24 hours.",
    ],
    oneAction: "Move the next non-essential cart to a wishlist. Revisit in 24h.",
  },
  {
    id: "L-cc-compound-01",
    title: "Minimum payments and the long tail",
    topic: "credit_card_interest",
    triggerTypes: ["debt_payment", "interest_charge"],
    difficulty: "core",
    durationSec: 55,
    situationTags: ["carrying-balance"],
    hook: "Paying the minimum on $3,000 at 22% APR takes ~15 years.",
    body: [
      "Minimum payments are designed to be affordable, not efficient.",
      "Interest accrues daily on the carried balance.",
      "Adding even $25/month above the minimum can cut years off the timeline.",
      "The 'avalanche' method targets highest-APR balance first.",
    ],
    oneAction: "Set next month's payment to minimum + $25.",
  },
  {
    id: "L-overdraft-cushion-01",
    title: "The 3-day cushion rule",
    topic: "overdraft_budgeting",
    triggerTypes: ["overdraft_fee", "routine_spending"],
    difficulty: "intro",
    durationSec: 40,
    situationTags: ["frequent-overdrafter"],
    hook: "Most overdrafts happen in the 3 days before payday.",
    body: [
      "A standing cushion of ~3 days of typical spend prevents most overdrafts.",
      "Low-balance alerts at $50 and $20 catch the rest.",
      "Many banks offer overdraft protection that links to savings — usually free.",
    ],
    oneAction: "Turn on the $50 low-balance alert today.",
  },
  {
    id: "L-savings-auto-01",
    title: "Pay yourself first, automatically",
    topic: "savings_automation",
    triggerTypes: ["savings_transfer", "routine_spending"],
    difficulty: "intro",
    durationSec: 35,
    situationTags: ["no-emergency-fund"],
    hook: "Consistency beats size. $25/wk > $400 once.",
    body: [
      "An auto-transfer scheduled for payday + 1 day removes the decision.",
      "Smaller and consistent normalizes the absence of that money.",
      "Even $25/week is $1,300/year before any interest.",
    ],
    oneAction: "Schedule a $25 weekly transfer to savings.",
  },
  {
    id: "L-subs-audit-01",
    title: "The Sunday subscription audit",
    topic: "subscription_creep",
    triggerTypes: ["recurring_bill"],
    difficulty: "intro",
    durationSec: 50,
    situationTags: ["recurring-overlap"],
    hook: "The default is 'keep paying'.",
    body: [
      "List every recurring charge from the last 60 days.",
      "Mark each: used in last 30d? overlapping with another?",
      "Cancel one. Pause one. Renegotiate one.",
      "Set a renewal reminder 3 days before any annual.",
    ],
    oneAction: "Identify one subscription unused in 30+ days. Cancel.",
  },
  {
    id: "L-fees-late-01",
    title: "Autopay-with-guardrails",
    topic: "late_payment_fees",
    triggerTypes: ["late_fee", "recurring_bill"],
    difficulty: "core",
    durationSec: 45,
    situationTags: ["variable-cashflow"],
    hook: "Autopay the minimum. Pay the rest manually.",
    body: [
      "Full autopay protects against late fees but can cause overdrafts.",
      "Minimum-autopay protects credit + avoids both late fees and surprise debits.",
      "You still pay the rest manually — keeping awareness.",
    ],
    oneAction: "Switch one card to minimum-autopay this week.",
  },
  {
    id: "L-borrow-alts-01",
    title: "Cheaper alternatives to cash advances",
    topic: "high_cost_borrowing",
    triggerTypes: ["cash_advance", "high_interest_debt"],
    difficulty: "core",
    durationSec: 55,
    situationTags: ["short-term-cash-need"],
    hook: "A cash advance often costs ~3× a credit-union small-dollar loan.",
    body: [
      "Cash advances start accruing interest on day 1, no grace period.",
      "Credit unions offer Payday Alternative Loans (PALs), capped at 28% APR.",
      "Some employers offer earned-wage access without fees.",
      "0% intro cards can bridge a short gap if used carefully.",
    ],
    oneAction: "Bookmark one alternative before you need it.",
  },
  {
    id: "L-emergency-buffer-01",
    title: "What 'emergency fund' actually means",
    topic: "emergency_savings",
    triggerTypes: ["overdraft_fee", "cash_advance"],
    difficulty: "intro",
    durationSec: 45,
    situationTags: ["no-emergency-fund"],
    hook: "Start with $500. Not 6 months. $500.",
    body: [
      "$500 covers ~70% of common 'emergencies' (car, vet, dentist).",
      "Six months is the goal — but $500 is the threshold that breaks the borrowing cycle.",
      "Keep it in a separate account so it isn't visible day-to-day.",
    ],
    oneAction: "Open a separate sub-account labeled 'Buffer'.",
  },
];

// ---- Mock transaction stream (simulating bank API + monitoring engine output) ----
function iso(daysAgo: number, hour = 14, minute = 0) {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  d.setHours(hour, minute, 0, 0);
  return d.toISOString();
}

export const TRANSACTIONS: Transaction[] = [
  // Recent — high confidence intervention candidates
  { id: "t1", ts: iso(0, 21, 12), merchant: "Amazon.com", amount: -38.42, category: "discretionary_spending", account: "Credit Card",
    literacyGap: "impulsive_spending", confidence: 0.82, thresholdMet: true, lessonId: "L-impulse-pause-01" },
  { id: "t2", ts: iso(0, 22, 47), merchant: "DoorDash", amount: -24.18, category: "discretionary_spending", account: "Credit Card",
    literacyGap: "impulsive_spending", confidence: 0.61, thresholdMet: false },
  { id: "t3", ts: iso(1, 9, 5), merchant: "Chase Card · Min Payment", amount: -45.00, category: "debt_payment", account: "Checking",
    literacyGap: "credit_card_interest", confidence: 0.78, thresholdMet: true, lessonId: "L-cc-compound-01" },
  { id: "t4", ts: iso(1, 19, 30), merchant: "Spotify", amount: -10.99, category: "recurring_bill", account: "Credit Card",
    literacyGap: "subscription_creep", confidence: 0.42, thresholdMet: false },
  { id: "t5", ts: iso(2, 23, 3), merchant: "Etsy", amount: -29.50, category: "discretionary_spending", account: "Credit Card",
    literacyGap: "impulsive_spending", confidence: 0.71, thresholdMet: true, lessonId: "L-impulse-pause-01" },
  { id: "t6", ts: iso(3, 8, 12), merchant: "Bank of America · Overdraft Fee", amount: -35.00, category: "overdraft_fee", account: "Checking",
    literacyGap: "overdraft_budgeting", confidence: 0.88, thresholdMet: true, lessonId: "L-overdraft-cushion-01" },
  { id: "t7", ts: iso(4, 14, 0), merchant: "Whole Foods", amount: -78.20, category: "routine_spending", account: "Credit Card",
    confidence: 0.18, thresholdMet: false },
  { id: "t8", ts: iso(5, 17, 30), merchant: "Adobe Creative Cloud", amount: -54.99, category: "recurring_bill", account: "Credit Card",
    literacyGap: "subscription_creep", confidence: 0.66, thresholdMet: true, lessonId: "L-subs-audit-01" },
  { id: "t9", ts: iso(6, 11, 11), merchant: "ATM Cash Advance", amount: -120.00, category: "cash_advance", account: "Credit Card",
    literacyGap: "high_cost_borrowing", confidence: 0.79, thresholdMet: true, lessonId: "L-borrow-alts-01" },
  { id: "t10", ts: iso(7, 20, 14), merchant: "Amazon.com", amount: -16.40, category: "discretionary_spending", account: "Credit Card",
    literacyGap: "impulsive_spending", confidence: 0.54, thresholdMet: false },
  { id: "t11", ts: iso(8, 9, 0), merchant: "Citi Card · Late Fee", amount: -29.00, category: "late_fee", account: "Credit Card",
    literacyGap: "late_payment_fees", confidence: 0.74, thresholdMet: true, lessonId: "L-fees-late-01" },
  { id: "t12", ts: iso(10, 12, 0), merchant: "Trader Joe's", amount: -42.10, category: "routine_spending", account: "Credit Card",
    confidence: 0.12, thresholdMet: false },
];

// User's confidence threshold (per-patent: dynamically adjustable)
export const USER_THRESHOLD = 0.65;

// ---- Aggregated trends (still useful for dashboard storytelling) ----
export type Trend = {
  id: string;
  label: string;
  monthSpend: number;
  monthChangePct: number;
  txnCount: number;
  weekly: number[];      // 8-week sparkline
  topMerchants: string[];
  primaryGap: LiteracyGap;
  // AI engine summary at trend-level
  patternConfidence: number; // 0..1
  topMerchantsLabel?: string;
};

export const TRENDS: Trend[] = [
  {
    id: "online_shopping",
    label: "Online shopping",
    monthSpend: 412.78,
    monthChangePct: 28,
    txnCount: 17,
    weekly: [42, 58, 71, 64, 89, 78, 96, 110],
    topMerchants: ["Amazon", "Etsy", "Shein", "Target.com"],
    primaryGap: "impulsive_spending",
    patternConfidence: 0.82,
  },
  {
    id: "subscriptions",
    label: "Subscriptions",
    monthSpend: 142.96,
    monthChangePct: 6,
    txnCount: 9,
    weekly: [35, 0, 0, 35, 0, 36, 0, 36],
    topMerchants: ["Netflix", "Spotify", "Adobe CC", "Notion", "iCloud+"],
    primaryGap: "subscription_creep",
    patternConfidence: 0.66,
  },
  {
    id: "convenience",
    label: "Convenience purchases",
    monthSpend: 168.22,
    monthChangePct: 18,
    txnCount: 22,
    weekly: [22, 28, 19, 26, 30, 24, 31, 28],
    topMerchants: ["DoorDash", "7-Eleven", "Uber", "CVS"],
    primaryGap: "impulsive_spending",
    patternConfidence: 0.58,
  },
  {
    id: "fees",
    label: "Bank & card fees",
    monthSpend: 64.0,
    monthChangePct: 100,
    txnCount: 2,
    weekly: [0, 0, 0, 0, 0, 35, 0, 29],
    topMerchants: ["Bank of America", "Citi"],
    primaryGap: "overdraft_budgeting",
    patternConfidence: 0.88,
  },
  {
    id: "high_cost_borrowing",
    label: "High-cost borrowing",
    monthSpend: 120.0,
    monthChangePct: 100,
    txnCount: 1,
    weekly: [0, 0, 0, 0, 0, 0, 120, 0],
    topMerchants: ["ATM Cash Advance"],
    primaryGap: "high_cost_borrowing",
    patternConfidence: 0.79,
  },
];

// ---- Closed-loop impact data ----
// Synthesized pre/post intervention behavior over observation windows.
export type ImpactWindow = "7d" | "14d" | "30d" | "90d";
export type Impact = {
  lessonId: string;
  topic: LiteracyGap;
  deliveredDaysAgo: number;
  baselineMonthly: number;     // pre-intervention
  postMonthly: Record<ImpactWindow, number>; // observed post-intervention monthly-rate
  outcomeScore: number;         // -1..+1, how much this lesson moved behavior for this user
  sampleSize: number;            // related transactions observed
};

export const IMPACTS: Impact[] = [
  {
    lessonId: "L-overdraft-cushion-01",
    topic: "overdraft_budgeting",
    deliveredDaysAgo: 28,
    baselineMonthly: 3.2,
    postMonthly: { "7d": 1.0, "14d": 1.2, "30d": 0.7, "90d": 0.6 },
    outcomeScore: 0.82,
    sampleSize: 14,
  },
  {
    lessonId: "L-impulse-pause-01",
    topic: "impulsive_spending",
    deliveredDaysAgo: 14,
    baselineMonthly: 22,
    postMonthly: { "7d": 18, "14d": 16, "30d": 16, "90d": 16 },
    outcomeScore: 0.41,
    sampleSize: 31,
  },
  {
    lessonId: "L-cc-compound-01",
    topic: "credit_card_interest",
    deliveredDaysAgo: 35,
    baselineMonthly: 45,
    postMonthly: { "7d": 45, "14d": 70, "30d": 95, "90d": 110 },
    outcomeScore: 0.74, // larger above-min payments = positive
    sampleSize: 4,
  },
  {
    lessonId: "L-subs-audit-01",
    topic: "subscription_creep",
    deliveredDaysAgo: 22,
    baselineMonthly: 152,
    postMonthly: { "7d": 152, "14d": 138, "30d": 124, "90d": 124 },
    outcomeScore: 0.55,
    sampleSize: 9,
  },
];

// ---- Discipline / habit score ----
// Educational composite — derived from intervention engagement, threshold-gated
// detection rate, and closed-loop outcome scores. Not a credit score.
export function computeDisciplineScore(args: {
  interventionsTriggered: number;
  lessonsCompleted: number;
  avgOutcome: number;       // -1..+1
}): { score: number; band: "Building" | "Steady" | "Strong"; delta: number } {
  const { interventionsTriggered, lessonsCompleted, avgOutcome } = args;
  const completionRate = interventionsTriggered
    ? lessonsCompleted / interventionsTriggered
    : 0;
  // 60 baseline + completion (max +20) + outcome (max +20)
  const raw = 60 + completionRate * 20 + avgOutcome * 20;
  const score = Math.max(20, Math.min(96, Math.round(raw)));
  const band: "Building" | "Steady" | "Strong" =
    score < 55 ? "Building" : score < 75 ? "Steady" : "Strong";
  const delta = Math.round(completionRate * 8 + avgOutcome * 6 - 2);
  return { score, band, delta };
}

// ---- Helpers used by Dashboard ----
export function activeInterventions(threshold = USER_THRESHOLD) {
  return TRANSACTIONS
    .filter((t) => t.confidence !== undefined && t.confidence >= threshold && t.lessonId)
    .sort((a, b) => (b.confidence ?? 0) - (a.confidence ?? 0));
}

export function lessonById(id?: string) {
  if (!id) return undefined;
  return LESSONS.find((l) => l.id === id);
}
