import {
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
} from "drizzle-orm/pg-core";

// Better Auth core tables (user, session, account, verification, organization, member)
// are generated via `npx auth@latest generate --output packages/db/src/auth-schema.ts`
// and include `dodoCustomerId` added automatically by `@dodopayments/better-auth`.

export const repositories = pgTable(
  "repositories",
  {
    id: text("id").primaryKey(), // ulid
    organizationId: text("organization_id").notNull(),
    provider: text("provider").notNull().default("github"), // github | gitlab | bitbucket | local
    fullName: text("full_name").notNull(), // e.g., "acme/payments-api"
    isPrivate: boolean("is_private").notNull().default(true),
    defaultBranch: text("default_branch").notNull().default("main"),
    craClassification: text("cra_classification").notNull().default("default"), // default | class_1 | class_2 | critical
    policyJson: jsonb("policy_json").notNull().default({}),
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [uniqueIndex("repos_org_fullname_idx").on(t.organizationId, t.fullName)],
);

export const scanRuns = pgTable(
  "scan_runs",
  {
    id: text("id").primaryKey(), // ulid -> also powers public /v/[id] when isPublicReceipt=true
    organizationId: text("organization_id").notNull(),
    repositoryId: text("repository_id")
      .references(() => repositories.id, { onDelete: "cascade" })
      .notNull(),
    commitSha: text("commit_sha").notNull(),
    prNumber: integer("pr_number"),
    verdict: text("verdict").notNull(), // PASS_WITH_EVIDENCE | WARN | BLOCK
    readinessScore: integer("readiness_score").notNull(), // 0..100 deterministic
    criticalCount: integer("critical_count").notNull().default(0),
    highCount: integer("high_count").notNull().default(0),
    mediumCount: integer("medium_count").notNull().default(0),
    rulesVersion: text("rules_version").notNull(),
    durationMs: integer("duration_ms").notNull(),
    isPublicReceipt: boolean("is_public_receipt").notNull().default(false),
    dsseEnvelopeJson: jsonb("dsse_envelope_json"), // Ed25519 signed receipt payload
    sbomStorageKey: text("sbom_storage_key"), // Cloudflare R2 key for CycloneDX 1.6 JSON
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("scans_org_created_idx").on(t.organizationId, t.createdAt),
    index("scans_repo_sha_idx").on(t.repositoryId, t.commitSha),
  ],
);

export const findings = pgTable(
  "findings",
  {
    id: text("id").primaryKey(),
    scanRunId: text("scan_run_id")
      .references(() => scanRuns.id, { onDelete: "cascade" })
      .notNull(),
    organizationId: text("organization_id").notNull(),
    ruleId: text("rule_id").notNull(), // e.g., VCI-DEP-001, VCI-ASI-004
    category: text("category").notNull(), // slopsquat | auth | secret | mcp_poison | cra_sbom
    severity: text("severity").notNull(), // CRITICAL | HIGH | MEDIUM | LOW
    evidenceLevel: text("evidence_level").notNull(), // L0_PATTERN | L1_AST | L2_REGISTRY
    filePath: text("file_path").notNull(),
    lineNumber: integer("line_number"),
    redactedMessage: text("redacted_message").notNull(),
    fixPrompt: text("fix_prompt").notNull(), // Copyable Antigravity/Claude remediation prompt
    cweId: text("cwe_id"),
    owaspAsiId: text("owasp_asi_id"), // ASI01..ASI10
    status: text("status").notNull().default("open"), // open | suppressed | resolved
    createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [index("findings_scan_sev_idx").on(t.scanRunId, t.severity)],
);

export const sbomComponents = pgTable(
  "sbom_components",
  {
    id: text("id").primaryKey(),
    organizationId: text("organization_id").notNull(),
    repositoryId: text("repository_id")
      .references(() => repositories.id, { onDelete: "cascade" })
      .notNull(),
    releaseTag: text("release_tag").notNull(),
    purl: text("purl").notNull(), // pkg:npm/next@16.5.3
    componentType: text("component_type").notNull(), // library | ai_sdk | mcp_server | agent_skill
    licenseSpdx: text("license_spdx"),
    sha256: text("sha256"),
    activeKevCve: text("active_kev_cve"), // Populated by 24h CRA Watchtower
    vexStatus: text("vex_status").default("under_investigation"), // affected | not_affected | fixed
    recordedAt: timestamp("recorded_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (t) => [
    index("sbom_purl_idx").on(t.purl), // Sub-second reverse-CVE lookup across historical releases
    index("sbom_org_repo_idx").on(t.organizationId, t.repositoryId),
  ],
);

export const orgSubscriptions = pgTable("org_subscriptions", {
  organizationId: text("organization_id").primaryKey(),
  dodoCustomerId: text("dodo_customer_id").notNull(),
  dodoSubscriptionId: text("dodo_subscription_id").unique(),
  planTier: text("plan_tier").notNull().default("community"), // community | pro | team | enterprise
  status: text("status").notNull().default("active"), // active | past_due | on_hold | paused | cancelled
  pastDueEndsAt: timestamp("past_due_ends_at", { withTimezone: true }),
  includedScansPerCycle: integer("included_scans_per_cycle").notNull().default(500),
  scansUsedThisCycle: integer("scans_used_this_cycle").notNull().default(0),
  eeLicenseKeyHash: text("ee_license_key_hash"), // For self-hosted /ee/ validation
  updatedAt: timestamp("updated_at", { withTimezone: true }).defaultNow().notNull(),
});

export const dodoWebhookEvents = pgTable("dodo_webhook_events", {
  webhookId: text("webhook_id").primaryKey(), // Idempotency key from Dodo `webhook-id` header
  eventType: text("event_type").notNull(),
  processedAt: timestamp("processed_at", { withTimezone: true }).defaultNow().notNull(),
});

export const apiKeys = pgTable("api_keys", {
  id: text("id").primaryKey(),
  organizationId: text("organization_id").notNull(),
  keyPrefix: text("key_prefix").notNull(), // vci_live_xxxx
  keyHash: text("key_hash").notNull().unique(), // SHA-256 hash; raw key shown once
  scopes: jsonb("scopes").notNull(), // ["scans:write", "sbom:read", "mcp:verify"]
  expiresAt: timestamp("expires_at", { withTimezone: true }),
  lastUsedAt: timestamp("last_used_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});
