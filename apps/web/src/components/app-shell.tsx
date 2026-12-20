import Link from "next/link";
import type { ReactNode } from "react";

const NAV_ITEMS = [
  { href: "/app", label: "Risk Inbox" },
  { href: "/app/billing", label: "Billing & Usage" },
  { href: "/v/demo", label: "Receipt Viewer" },
] as const;

export function AppShell({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "220px 1fr",
        minHeight: "100vh",
        background: "var(--background)",
        color: "var(--foreground)",
        fontFamily: "system-ui, -apple-system, sans-serif",
      }}
    >
      <aside
        style={{
          borderRight: "1px solid var(--border)",
          background: "var(--surface)",
          padding: "1.25rem 1rem",
          display: "flex",
          flexDirection: "column",
          gap: "1.5rem",
        }}
      >
        <div>
          <Link
            href="/"
            style={{
              fontWeight: 600,
              fontSize: "0.95rem",
              letterSpacing: "-0.01em",
              color: "var(--foreground)",
              textDecoration: "none",
            }}
          >
            VerdictCI
          </Link>
          <p
            style={{ margin: "0.25rem 0 0", fontSize: "0.75rem", color: "var(--muted-foreground)" }}
          >
            Proof Before Merge
          </p>
        </div>
        <nav aria-label="Dashboard navigation" style={{ display: "grid", gap: "0.25rem" }}>
          {NAV_ITEMS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              style={{
                padding: "0.5rem 0.625rem",
                borderRadius: "0.375rem",
                fontSize: "0.875rem",
                color: "var(--foreground)",
                textDecoration: "none",
              }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </aside>
      <main style={{ padding: "2rem", maxWidth: "64rem" }}>
        <header
          style={{
            borderBottom: "1px solid var(--border)",
            paddingBottom: "1rem",
            marginBottom: "1.5rem",
          }}
        >
          <h1 style={{ margin: 0, fontSize: "1.5rem", fontWeight: 600, letterSpacing: "-0.02em" }}>
            {title}
          </h1>
        </header>
        {children}
      </main>
    </div>
  );
}
