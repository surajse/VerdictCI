#!/usr/bin/env bash
set -euo pipefail

PROJECT="verdictci"
mkdir -p "$PROJECT"/{apps/{site,web,api,worker},packages/{scanner,cli,mcp-server,db},ee,video,docs,.agents/{rules,hooks,skills/continue-engine},.github/workflows}
cd "$PROJECT"

git init -b main
cat << 'EOF' > .gitignore
node_modules/
.env
.env.*
!.env.example
dist/
.next/
.astro/
.wrangler/
coverage/
*.zip
EOF

cat << 'EOF' > .env.example
DATABASE_URL="postgresql://user:pass@ep-xxx.neon.tech/verdictci?sslmode=require"
BETTER_AUTH_SECRET="replace-with-32-byte-random-hex"
BETTER_AUTH_URL="http://localhost:3000"
GITHUB_CLIENT_ID=""
GITHUB_CLIENT_SECRET=""
DODO_PAYMENTS_API_KEY="dodo_test_replace_me"
DODO_PAYMENTS_WEBHOOK_KEY="whsec_replace_me"
DODO_PAYMENTS_ENVIRONMENT="test_mode"
UPSTASH_REDIS_REST_URL=""
UPSTASH_REDIS_REST_TOKEN=""
RESEND_API_KEY=""
POSTHOG_KEY=""
SENTRY_DSN=""
TURNSTILE_SITE_KEY=""
TURNSTILE_SECRET_KEY=""
EOF

touch AGENTS.md STATE.md GUARDRAILS.md DESIGN.md LICENSE ee/LICENSE.enterprise
touch docs/PRD.md docs/TRD.md .agents/mcp_config.json .agents/hooks.json
touch .agents/skills/continue-engine/SKILL.md

cd ..
zip -r "${PROJECT}-blueprint-mvp.zip" "$PROJECT" -x "${PROJECT}/.git/*"
echo "Created ${PROJECT}/ workspace and ${PROJECT}-blueprint-mvp.zip"
