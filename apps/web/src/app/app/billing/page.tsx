const PLANS = [
  {
    name: "Community",
    price: "$0 / mo",
    quota: "500 scans / cycle",
    overage: "No overage billing",
  },
  {
    name: "Pro",
    price: "$29 / mo",
    quota: "5,000 scans / cycle",
    overage: "$0.01 / extra scan",
  },
  {
    name: "Team",
    price: "$149 / mo",
    quota: "50,000 scans / cycle",
    overage: "$0.008 / extra scan",
  },
] as const;

export default function BillingPage() {
  return (
    <main style={{ padding: "2rem", fontFamily: "system-ui, sans-serif", maxWidth: "60rem" }}>
      <h1>Billing &amp; Plan Management</h1>
      <p>
        Subscriptions are managed directly through Dodo Payments (20-year subscription period) and
        the hosted Dodo Customer Portal.
      </p>
      <div
        style={{
          display: "grid",
          gap: "1rem",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
        }}
      >
        {PLANS.map((plan) => (
          <article
            key={plan.name}
            style={{ border: "1px solid currentColor", borderRadius: "0.5rem", padding: "1rem" }}
          >
            <h2>{plan.name}</h2>
            <p>
              <strong>{plan.price}</strong>
            </p>
            <p>{plan.quota}</p>
            <p>{plan.overage}</p>
          </article>
        ))}
      </div>
      <p style={{ marginTop: "1.5rem" }}>
        Spend caps and invoice history are available in the Dodo Customer Portal once connected to
        your live organization account.
      </p>
    </main>
  );
}
