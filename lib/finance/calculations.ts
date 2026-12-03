export interface CashTransaction {
  amount: number; // positive = inflow, negative = outflow
  date: string;
  category?: string;
}

export interface QBurnsForecast {
  monthlyBurn: number;
  monthlyInflow: number;
  netMonthlyBurn: number;
  cashBalance: number;
  runwayMonths: number;
  projectedZeroCashDate: string | null;
  status: 'healthy' | 'caution' | 'critical';
  asOf: string;
}

export function calculateQBurns(
  transactions: CashTransaction[],
  cashBalance: number
): QBurnsForecast {
  const totalOutflow = transactions
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum + Math.abs(t.amount), 0);

  const totalInflow = transactions
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);

  // Group by YYYY-MM to compute average monthly burn
  const months = new Set(transactions.map((t) => t.date.slice(0, 7)));
  const monthCount = Math.max(1, months.size);

  const monthlyBurn = Number((totalOutflow / monthCount).toFixed(2));
  const monthlyInflow = Number((totalInflow / monthCount).toFixed(2));
  const netMonthlyBurn = Number((monthlyBurn - monthlyInflow).toFixed(2));

  const runwayMonths =
    netMonthlyBurn <= 0
      ? 999 // Cash-flow positive
      : Number((cashBalance / netMonthlyBurn).toFixed(1));

  let projectedZeroCashDate: string | null = null;
  if (netMonthlyBurn > 0 && runwayMonths < 120) {
    const zeroDate = new Date();
    zeroDate.setMonth(zeroDate.getMonth() + Math.floor(runwayMonths));
    projectedZeroCashDate = zeroDate.toISOString().slice(0, 10);
  }

  const status: QBurnsForecast['status'] =
    runwayMonths >= 12 ? 'healthy' : runwayMonths >= 6 ? 'caution' : 'critical';

  return {
    monthlyBurn,
    monthlyInflow,
    netMonthlyBurn,
    cashBalance: Number(cashBalance.toFixed(2)),
    runwayMonths,
    projectedZeroCashDate,
    status,
    asOf: new Date().toISOString(),
  };
}

export interface HoldingValuation {
  symbol: string;
  shares: number;
  livePrice: number;
  marketValue: number;
  changePercent: number;
}

export interface InvestIQResult {
  score: number; // 0 - 100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D';
  diversificationScore: number;
  momentumScore: number;
  liquidityScore: number;
  totalPortfolioValue: number;
  asOf: string;
}

export function calculateInvestIQ(
  holdings: HoldingValuation[],
  cashBalance: number
): InvestIQResult {
  const totalHoldingsValue = holdings.reduce((sum, h) => sum + h.marketValue, 0);
  const totalPortfolioValue = Number((totalHoldingsValue + cashBalance).toFixed(2));

  if (totalPortfolioValue <= 0) {
    return {
      score: 0,
      grade: 'D',
      diversificationScore: 0,
      momentumScore: 0,
      liquidityScore: 0,
      totalPortfolioValue: 0,
      asOf: new Date().toISOString(),
    };
  }

  // Diversification: Herfindahl-Hirschman Index (HHI) inverted
  const weights = holdings.map((h) => (totalHoldingsValue > 0 ? h.marketValue / totalHoldingsValue : 0));
  const hhi = weights.reduce((sum, w) => sum + w * w, 0);
  const diversificationScore = holdings.length <= 1 ? 25 : Math.round((1 - hhi) * 100);

  // Momentum: weighted average daily changePercent mapped to 0-100
  const weightedChange = holdings.reduce(
    (sum, h) => sum + (totalHoldingsValue > 0 ? (h.marketValue / totalHoldingsValue) * h.changePercent : 0),
    0
  );
  const momentumScore = Math.max(0, Math.min(100, Math.round(60 + weightedChange * 8)));

  // Liquidity: ideal cash buffer 10%-30%
  const cashRatio = cashBalance / totalPortfolioValue;
  const liquidityScore =
    cashRatio >= 0.1 && cashRatio <= 0.35
      ? 95
      : cashRatio > 0.35
        ? 75
        : Math.max(20, Math.round(cashRatio * 800));

  const score = Math.round(
    diversificationScore * 0.4 + momentumScore * 0.35 + liquidityScore * 0.25
  );

  const grade: InvestIQResult['grade'] =
    score >= 90 ? 'A+' : score >= 80 ? 'A' : score >= 65 ? 'B' : score >= 50 ? 'C' : 'D';

  return {
    score,
    grade,
    diversificationScore,
    momentumScore,
    liquidityScore,
    totalPortfolioValue,
    asOf: new Date().toISOString(),
  };
}
