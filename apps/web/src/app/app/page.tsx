import { AppShell } from "../../components/app-shell";
import { TriageQueue } from "../../components/triage-queue";

export default function RiskInboxPage() {
  return (
    <AppShell title="Risk Inbox">
      <p style={{ marginTop: 0, color: "var(--muted-foreground)", lineHeight: 1.6 }}>
        Connect a repository via the VerdictCI GitHub Action or run <code>verdictci check .</code>{" "}
        locally to populate verified findings and signed CycloneDX 1.6 receipts.
      </p>
      <div
        style={{
          border: "1px solid var(--border)",
          borderRadius: "0.5rem",
          background: "var(--surface)",
          padding: "1.25rem",
          marginTop: "1rem",
        }}
      >
        <TriageQueue items={[]} />
      </div>
    </AppShell>
  );
}
