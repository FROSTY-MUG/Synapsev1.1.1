# Skills System

Synapse OS includes a built-in **Skills Studio** (`components/apps/SkillsApp.tsx`) backed by `lib/skills.ts`.

## Built-in Skills
1. **Ledger Anomaly Audit (`/audit`)** — Scans inflows/outflows for anomalies
2. **90-Day Cashflow & Runway (`/forecast`)** — Models cash scenarios
3. **Multi-State Tax Nexus Check (`/tax-check`)** — Evaluates tax classifications
4. **SaaS Renewal Brief (`/vendor-brief`)** — Prepares vendor negotiation briefs
5. **Hybrid Knowledge Synthesis (`/research`)** — Vector RAG + PII masking
6. **Executive Inbox Triage (`/triage`)** — Prioritizes unread mail

## Creating Custom Skills
1. Open **Skills** from the Dock or App Drawer.
2. Click **New Skill**, enter a name, slash command, description, and prompt template.
3. Click **Run Skill in Velyra** or **Export .md** to share as `SKILL.md`.
