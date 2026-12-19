import { TriageQueue } from "../../components/triage-queue";

export default function RiskInboxPage() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif", maxWidth: "60rem" }}>
      <h1>Risk Inbox</h1>
      <p>
        Connect a repository via the VerdictCI GitHub Action or <code>verdictci check</code> to
        populate real-time findings and signed CycloneDX 1.6 receipts.
      </p>
      <TriageQueue items={[]} />
    </main>
  );
}
