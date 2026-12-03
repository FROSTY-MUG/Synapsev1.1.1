import { rbac, type RoleName, type Permission } from '@/lib/auth/rbac';
import { logAuditTrail } from '@/lib/audit';

export type AgenticModuleId =
  | 'qburns'
  | 'investiq'
  | 'networth'
  | 'stocks'
  | 'treasury'
  | 'dashboard';

export interface VoiceCommandResult {
  matched: boolean;
  module: AgenticModuleId;
  action: string;
  spokenResponse: string;
  visualPayload: Record<string, unknown>;
  requiresLiveness: boolean;
}

interface CommandRule {
  pattern: RegExp;
  module: AgenticModuleId;
  action: string;
  permission: Permission;
  requiresLiveness: boolean;
}

const COMMAND_RULES: CommandRule[] = [
  {
    pattern: /\b(cash\s*burn|qburns|burn\s*rate|runway)\b/i,
    module: 'qburns',
    action: 'get_qburns_summary',
    permission: 'qburns:read',
    requiresLiveness: true,
  },
  {
    pattern: /\b(analyze\s*(my\s*)?portfolio|invest\s*iq|investment\s*iq|portfolio\s*score)\b/i,
    module: 'investiq',
    action: 'analyze_portfolio',
    permission: 'portfolio:analyze',
    requiresLiveness: true,
  },
  {
    pattern: /\b(net\s*worth|total\s*wealth|assets\s*and\s*liabilities)\b/i,
    module: 'networth',
    action: 'get_net_worth',
    permission: 'finance:read',
    requiresLiveness: true,
  },
  {
    pattern: /\b(stock|market\s*watch|quote|ticker|aapl|msft|nvda|tsla|googl)\b/i,
    module: 'stocks',
    action: 'get_market_quote',
    permission: 'finance:read',
    requiresLiveness: false,
  },
  {
    pattern: /\b(treasury|liquidity|cash\s*flow)\b/i,
    module: 'treasury',
    action: 'get_treasury_status',
    permission: 'finance:read',
    requiresLiveness: true,
  },
];

export interface RouteVoiceCommandOptions {
  transcript: string;
  userId: string;
  orgId?: string;
  role: RoleName;
  livenessVerified: boolean;
  fetchModuleData?: (module: AgenticModuleId) => Promise<Record<string, unknown>>;
}

/**
 * Routes a transcribed voice command to the appropriate Synapse OS Agentic module,
 * enforcing RBAC and liveness verification for sensitive financial commands.
 */
export async function routeVoiceCommand(
  opts: RouteVoiceCommandOptions
): Promise<VoiceCommandResult> {
  const { transcript, userId, orgId = 'default-org', role, livenessVerified, fetchModuleData } = opts;

  const matchedRule = COMMAND_RULES.find((rule) => rule.pattern.test(transcript));
  if (!matchedRule) {
    return {
      matched: false,
      module: 'dashboard',
      action: 'general_query',
      spokenResponse: 'Logic mapped. Routing to general executive assistant.',
      visualPayload: { transcript },
      requiresLiveness: false,
    };
  }

  // Enforce RBAC
  rbac.requirePermission(role, matchedRule.permission);

  // Enforce liveness for sensitive commands
  if (matchedRule.requiresLiveness && !livenessVerified) {
    throw new Error('LIVENESS_REQUIRED: Live voice verification failed for sensitive financial command.');
  }

  const data = fetchModuleData ? await fetchModuleData(matchedRule.module) : {};

  let spokenResponse = 'Action executed.';
  if (matchedRule.module === 'qburns') {
    const runway = data.runwayMonths ?? 'N/A';
    const burn = data.monthlyBurn ?? 'N/A';
    spokenResponse = `QBurns engaged. Monthly burn is ${burn}, with ${runway} months of runway.`;
  } else if (matchedRule.module === 'investiq') {
    const score = data.score ?? 'N/A';
    spokenResponse = `Portfolio analyzed. Your live InvestIQ score is ${score}.`;
  } else if (matchedRule.module === 'networth') {
    const netWorth = data.netWorth ?? 'N/A';
    spokenResponse = `Secure vault engaged. Consolidated net worth is ${netWorth}.`;
  } else if (matchedRule.module === 'stocks') {
    spokenResponse = `Market telemetry retrieved.`;
  } else if (matchedRule.module === 'treasury') {
    spokenResponse = `Treasury liquidity telemetry synchronized.`;
  }

  await logAuditTrail(userId, orgId, transcript, [data], spokenResponse).catch(() => {});

  return {
    matched: true,
    module: matchedRule.module,
    action: matchedRule.action,
    spokenResponse,
    visualPayload: data,
    requiresLiveness: matchedRule.requiresLiveness,
  };
}
