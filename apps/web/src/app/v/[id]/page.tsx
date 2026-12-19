export default async function PublicReceiptPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif", maxWidth: "48rem" }}>
      <h1>VerdictCI Cryptographic Receipt</h1>
      <p>
        Receipt ID: <code>{id}</code>
      </p>
      <p>
        Signed with Ed25519 over RFC 8785 canonical JSON and backed by a CycloneDX 1.6 SBOM/AIBOM.
      </p>
    </main>
  );
}
