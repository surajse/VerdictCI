import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "VerdictCI — AI Code Verification & EU CRA Control Plane",
  description:
    "Apache 2.0 AI Code Verification, Agent Supply-Chain Firewall, and CycloneDX 1.6 AIBOM Attestation.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
