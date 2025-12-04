export type RiskLevel = 'conservative' | 'moderate' | 'aggressive';

export type SupportedCurrency = 'USD' | 'INR';

export interface AnalysisRequestPayload {
  capital: number;
  currency: SupportedCurrency;
  riskLevel: RiskLevel;
}

export interface Candle {
  timestamp: number;
  open: number;
  high: number;
  low: number;
  close: number;
  volume: number;
}

export interface CoinMeta {
  symbol: string;
  name: string;
}

export interface IndicatorSnapshot {
  ma20: number;
  ma50: number;
  rsi: number;
  atr: number;
  atrLevel: 'calm' | 'balanced' | 'elevated';
}

export interface CoinAnalysis extends IndicatorSnapshot {
  coin: CoinMeta;
  lastClose: number;
  btcTrend: MarketTrend;
  qualifies: boolean;
  score: number;
}

export type MarketTrend = 'uptrend' | 'downtrend' | 'neutral';

export interface TradePlan {
  coin: CoinMeta;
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
  currency: SupportedCurrency;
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

export interface MarketContext {
  btcTrend: MarketTrend;
  volatility: 'low' | 'moderate' | 'high';
  atrValue: number;
  readyToTrade: boolean;
  message: string;
}

export interface AnalysisResponsePayload {
  market: MarketContext;
  tradeOpportunity?: {
    analysis: CoinAnalysis;
    trade: TradePlan;
    stats: HistoricalStats;
    explanation: StrategyNarrative;
  };
}

