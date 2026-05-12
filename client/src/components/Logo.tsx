// FinWise mark — a coin/circle with an upward arc, suggesting growth without
// the aggressive spike of a stock chart. Mono-color so it inherits from theme.

export function Logo({ size = 28, className = "" }: { size?: number; className?: string }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      role="img"
      aria-label="FinWise"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <circle cx="16" cy="16" r="13" />
      {/* upward arc inside, "literacy curve" */}
      <path d="M8.5 19.5 C 12 13, 20 13, 23.5 19.5" />
      <circle cx="23.5" cy="19.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <Logo size={22} />
      <span className="font-semibold tracking-tight text-[15px]">FinWise</span>
    </span>
  );
}
