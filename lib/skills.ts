export type SkillCategory = 'Finance' | 'Operations' | 'Research' | 'Custom';

export interface SynapseSkill {
  id: string;
  name: string;
  version: string;
  category: SkillCategory;
  description: string;
  command: string;
  permissions: string[];
  promptTemplate: string;
  enabled: boolean;
  author: string;
}

export const DEFAULT_SKILLS: SynapseSkill[] = [
  {
    id: 'financial-audit',
    name: 'Ledger Anomaly Audit',
    version: '1.2.0',
    category: 'Finance',
    description:
      'Scans recent ledger inflows and outflows for duplicate invoices, threshold breaches, and uncategorized vendor spend.',
    command: '/audit',
    permissions: ['transactions:read', 'alerts:write'],
    promptTemplate:
      'Run a ledger anomaly audit on our recent transactions. Highlight any items above $10,000, duplicate vendor charges, or missing categories, and recommend next actions.',
    enabled: true,
    author: 'Synapse Core',
  },
  {
    id: 'cashflow-forecast',
    name: '90-Day Cashflow & Runway',
    version: '1.1.0',
    category: 'Finance',
    description:
      'Models base, conservative, and growth cash runway scenarios using current burn rate and receivables.',
    command: '/forecast',
    permissions: ['transactions:read', 'invoices:read'],
    promptTemplate:
      'Generate a 90-day cashflow and runway forecast comparing conservative, base, and upside scenarios based on our current ledger and open receivables.',
    enabled: true,
    author: 'Synapse Core',
  },
  {
    id: 'tax-compliance',
    name: 'Multi-State Tax Nexus Check',
    version: '1.0.4',
    category: 'Finance',
    description:
      'Evaluates software and service expense classifications against state tax rules and flags filing deadlines.',
    command: '/tax-check',
    permissions: ['tax_filings:read'],
    promptTemplate:
      'Review our software and service expenses for multi-state sales tax nexus obligations and summarize upcoming filing deadlines.',
    enabled: true,
    author: 'Synapse Core',
  },
  {
    id: 'vendor-negotiation',
    name: 'SaaS Renewal Brief',
    version: '1.0.2',
    category: 'Operations',
    description:
      'Prepares a vendor negotiation brief with benchmark pricing, seat utilization, and renewal leverage points.',
    command: '/vendor-brief',
    permissions: ['vendor_contracts:read'],
    promptTemplate:
      'Prepare an executive negotiation brief for upcoming SaaS contract renewals, identifying consolidation opportunities and target discount percentages.',
    enabled: true,
    author: 'Synapse Core',
  },
  {
    id: 'rag-research',
    name: 'Hybrid Knowledge Synthesis',
    version: '1.3.0',
    category: 'Research',
    description:
      'Combines PostgreSQL pgvector semantic retrieval with live market context while masking PII before inference.',
    command: '/research',
    permissions: ['knowledge_base:read', 'pii:mask'],
    promptTemplate:
      'Search our internal knowledge base for Q3 strategic priorities and synthesize them with current market benchmarks.',
    enabled: true,
    author: 'Synapse Core',
  },
  {
    id: 'mail-triage',
    name: 'Executive Inbox Triage',
    version: '1.0.0',
    category: 'Operations',
    description:
      'Classifies incoming executive mail into High, Medium, and Low priority with one-line action summaries.',
    command: '/triage',
    permissions: ['mail:read'],
    promptTemplate:
      'Triage my unread executive emails, extract urgent approvals or deadlines, and draft concise replies for high-priority threads.',
    enabled: true,
    author: 'Synapse Core',
  },
];

export function formatSkillAsMarkdown(skill: SynapseSkill): string {
  return `---
name: ${skill.id}
version: ${skill.version}
category: ${skill.category}
command: ${skill.command}
description: ${skill.description}
---

# ${skill.name}

${skill.description}

## Permissions
${skill.permissions.map((p) => `- \`${p}\``).join('\n')}

## Prompt Template
\`\`\`text
${skill.promptTemplate}
\`\`\`
`;
}
