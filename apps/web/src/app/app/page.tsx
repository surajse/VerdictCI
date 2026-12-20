import { AppShell } from "../../components/app-shell";
import { TriageQueue } from "../../components/triage-queue";
import { fetchRepositories } from "../../lib/api-client";

export const dynamic = "force-dynamic";

export default async function RiskInboxPage() {
  const reposResult = await fetchRepositories();

  return (
    <AppShell title="Risk Inbox">
      <p style={{ marginTop: 0, color: "var(--muted-foreground)", lineHeight: 1.6 }}>
        Connect a repository via the VerdictCI GitHub Action or run <code>verdictci check .</code>{" "}
        locally to populate verified findings and signed CycloneDX 1.6 receipts.
      </p>

      {reposResult.status === "unconfigured" && (
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.9rem" }}>
          Set <code>NEXT_PUBLIC_API_URL</code> to connect this dashboard to your deployed VerdictCI
          API.
        </p>
      )}
      {reposResult.status === "unauthorized" && (
        <p style={{ color: "var(--muted-foreground)", fontSize: "0.9rem" }}>
          Sign in with GitHub via <code>/api/auth/*</code> to view your organization&apos;s
          repositories and findings.
        </p>
      )}
      {reposResult.status === "error" && (
        <p style={{ color: "#f87171", fontSize: "0.9rem" }}>
          Unable to load repositories: {reposResult.error}
        </p>
      )}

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
