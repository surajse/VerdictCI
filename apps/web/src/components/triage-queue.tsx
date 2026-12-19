"use client";

import { useState } from "react";

export interface TriageItem {
  id: string;
  ruleId: string;
  severity: "CRITICAL" | "HIGH" | "MEDIUM" | "LOW";
  filePath: string;
  summary: string;
  fixPrompt: string;
}

export function TriageQueue({ items }: { items: TriageItem[] }) {
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const topThree = items.slice(0, 3);

  async function copyPrompt(item: TriageItem) {
    try {
      await navigator.clipboard.writeText(item.fixPrompt);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setCopiedId(null);
    }
  }

  return (
    <section aria-label="Top-3 Fix-First Triage Queue">
      <h2>Top-3 Fix-First Triage Queue</h2>
      {topThree.length === 0 ? (
        <p>No open findings. Repository is passing with cryptographic evidence.</p>
      ) : (
        <ol style={{ display: "grid", gap: "0.75rem", paddingLeft: "1.25rem" }}>
          {topThree.map((item) => (
            <li
              key={item.id}
              style={{
                border: "1px solid currentColor",
                borderRadius: "0.5rem",
                padding: "0.875rem",
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: "0.75rem" }}>
                <strong>
                  [{item.severity}] {item.ruleId} — {item.filePath}
                </strong>
                <button type="button" onClick={() => copyPrompt(item)}>
                  {copiedId === item.id ? "Copied" : "Copy Fix Prompt for Antigravity"}
                </button>
              </div>
              <p style={{ margin: "0.5rem 0 0" }}>{item.summary}</p>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
