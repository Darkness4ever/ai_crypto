export type RiskLevel = 'conservative' | 'moderate' | 'aggressive';
export type CurrencyCode = 'USD' | 'INR';

export interface AnalysisPayload {
  capital: number;
  currency: CurrencyCode;
  riskLevel: RiskLevel;
}

export interface MarketContext {
  btcTrend: 'uptrend' | 'downtrend' | 'neutral';
  volatility: 'low' | 'moderate' | 'high';
  atrValue: number;
  readyToTrade: boolean;
  message: string;
}

export interface CoinAnalysis {
  coin: {
    symbol: string;
    name: string;
  };
  lastClose: number;
  ma20: number;
  ma50: number;
  rsi: number;
  atr: number;
  atrLevel: 'calm' | 'balanced' | 'elevated';
  btcTrend: MarketContext['btcTrend'];
  score: number;
}

export interface TradePlan {
  coin: CoinAnalysis['coin'];
  entry: number;
  stop: number;
  target: number;
  rewardMultiple: number;
  units: number;
  positionSize: number;
  capitalUsed: number;
  riskAmount: number;
  expectedGain: number;
  expectedGainPct: number;
  worstCaseLoss: number;
  currency: CurrencyCode;
}

export interface HistoricalStats {
  winRate: number;
  avgGain: number;
  avgLoss: number;
  maxDrawdown: number;
}

export interface StrategyNarrative {
  trend: string;
  pullback: string;
  momentum: string;
  riskReward: string;
}

export interface AnalysisResponse {
  market: MarketContext;
  tradeOpportunity?: {
    analysis: CoinAnalysis;
    trade: TradePlan;
    stats: HistoricalStats;
    explanation: StrategyNarrative;
  };
}

