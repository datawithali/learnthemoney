import { Link, useLocation } from "wouter";
import { Wordmark } from "./Logo";
import { Home, Sparkles, BookOpen, MessageCircle, Sun, Moon } from "lucide-react";
import { useTheme } from "@/lib/ThemeProvider";

const NAV = [
  { href: "/", label: "Home", icon: Home, testid: "nav-home" },
  { href: "/lessons", label: "Lessons", icon: BookOpen, testid: "nav-lessons" },
  { href: "/coach", label: "Coach", icon: MessageCircle, testid: "nav-coach" },
  { href: "/impact", label: "Impact", icon: Sparkles, testid: "nav-impact" },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const [loc] = useLocation();
  const { theme, toggle } = useTheme();
  const path = loc === "" ? "/" : loc;

  return (
    <div className="app-shell flex flex-col">
      {/* Header */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between px-4 py-3
                   bg-background/85 backdrop-blur-md border-b border-border"
      >
        <Link href="/" data-testid="link-home" className="flex items-center">
          <Wordmark />
        </Link>
        <button
          onClick={toggle}
          aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
          data-testid="button-theme-toggle"
          className="size-9 rounded-full grid place-items-center text-muted-foreground hover-elevate"
        >
          {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
        </button>
      </header>

      <main className="flex-1 pb-24 relative z-10" data-testid="main-content">
        {children}
      </main>

      {/* Bottom nav — mobile-app pattern */}
      <nav
        className="fixed bottom-0 inset-x-0 z-30 mx-auto max-w-[440px]
                   bg-background/95 backdrop-blur-md border-t border-border"
        aria-label="Primary"
      >
        <ul className="grid grid-cols-4">
          {NAV.map((n) => {
            const active = path === n.href || (n.href !== "/" && path.startsWith(n.href));
            const Icon = n.icon;
            return (
              <li key={n.href}>
                <Link
                  href={n.href}
                  data-testid={n.testid}
                  className={[
                    "flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium",
                    active ? "text-primary" : "text-muted-foreground",
                  ].join(" ")}
                >
                  <span
                    className={[
                      "size-8 rounded-full grid place-items-center transition-colors",
                      active ? "bg-primary/10" : "",
                    ].join(" ")}
                  >
                    <Icon size={17} strokeWidth={active ? 2.4 : 2} />
                  </span>
                  {n.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="h-[max(env(safe-area-inset-bottom),0px)]" />
      </nav>
    </div>
  );
}
