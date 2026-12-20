"use client";

import { useState } from "react";
import type { TriageItem } from "./triage-queue";

export function FindingDrawer({
  item,
  onClose,
}: {
  item: TriageItem | null;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  if (!item) return null;

  async function handleCopy() {
    if (!item) return;
    try {
      await navigator.clipboard.writeText(item.fixPrompt);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  }

  return (
    <aside
      aria-label="Finding details"
      style={{
        position: "fixed",
        top: 0,
        right: 0,
        bottom: 0,
        width: "min(420px, 100vw)",
        background: "var(--surface)",
        borderLeft: "1px solid var(--border)",
        padding: "1.5rem",
        display: "flex",
        flexDirection: "column",
        gap: "1rem",
        zIndex: 50,
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <strong style={{ fontSize: "0.95rem" }}>
          [{item.severity}] {item.ruleId}
        </strong>
        <button
          type="button"
          onClick={onClose}
          style={{
            border: "1px solid var(--border)",
            background: "transparent",
            color: "var(--foreground)",
            borderRadius: "0.375rem",
            padding: "0.25rem 0.625rem",
            cursor: "pointer",
          }}
        >
          Close
        </button>
      </div>
      <div style={{ fontSize: "0.875rem", color: "var(--muted-foreground)" }}>{item.filePath}</div>
      <p style={{ margin: 0, fontSize: "0.9rem", lineHeight: 1.5 }}>{item.summary}</p>
      <div
        style={{
          border: "1px solid var(--border)",
          borderRadius: "0.5rem",
          padding: "0.875rem",
          background: "var(--background)",
        }}
      >
        <div
          style={{
            fontSize: "0.75rem",
            color: "var(--muted-foreground)",
            marginBottom: "0.5rem",
          }}
        >
          Agent Remediation Prompt
        </div>
        <pre
          style={{
            margin: 0,
            whiteSpace: "pre-wrap",
            fontSize: "0.8rem",
            fontFamily: "ui-monospace, monospace",
          }}
        >
          {item.fixPrompt}
        </pre>
      </div>
      <button
        type="button"
        onClick={handleCopy}
        style={{
          border: "none",
          background: "var(--primary)",
          color: "var(--primary-foreground)",
          borderRadius: "0.375rem",
          padding: "0.625rem 1rem",
          fontWeight: 500,
          cursor: "pointer",
        }}
      >
        {copied ? "Copied!" : "Copy Agent Fix Prompt"}
      </button>
    </aside>
  );
}
