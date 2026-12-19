export default async function RepoScanHistoryPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif", maxWidth: "60rem" }}>
      <h1>Repository Scan History</h1>
      <p>
        Repository ID: <code>{id}</code>
      </p>
      <p>Scan runs and signed Ed25519 receipts appear here once pushed from CI.</p>
    </main>
  );
}
