import type {
  AnalysisRequestPayload,
  AnalysisResponsePayload,
  CoinAnalysis,
  HistoricalStats,
  MarketContext,
  StrategyNarrative,
  TradePlan,
} from "../types/analysis";
import { fetchDailyHistory, fetchTopCoins } from "./marketDataService";
import { convertFromUsd, convertToUsd } from "./currencyService";
import {
  evaluateCoin,
  inferBtcTrend,
  buildIndicatorSnapshot,
} from "../utils/indicators";
import { logAnalysis } from "./storage";

const RISK_LOOKUP: Record<AnalysisRequestPayload["riskLevel"], number> = {
  conservative: 0.01,
  moderate: 0.02,
  aggressive: 0.03,
};

const STRATEGY_STATS: HistoricalStats = {
  winRate: 0.54,
  avgGain: 0.042,
  avgLoss: -0.018,
  maxDrawdown: -0.12,
};

const CRYPTOCOMPARE_REQUEST_INTERVAL_MS = Number(
  process.env.CRYPTOCOMPARE_REQUEST_INTERVAL_MS ?? 300
);

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

const describeVolatility = (atrPct: number): MarketContext["volatility"] => {
  if (atrPct < 0.02) return "low";
  if (atrPct < 0.05) return "moderate";
  return "high";
};

const describeRisk = (riskLevel: AnalysisRequestPayload["riskLevel"]) => {
  if (riskLevel === "conservative")
    return "1% capital at risk keeps drawdowns shallow.";
  if (riskLevel === "moderate")
    return "2% risk balances opportunity with steady equity curve.";
  return "3% risk aims for faster growth but needs tighter discipline.";
};

const buildNarrative = (
  analysis: CoinAnalysis,
  plan: TradePlan,
  riskLevel: AnalysisRequestPayload["riskLevel"]
): StrategyNarrative => ({
  trend: `${
    analysis.coin.symbol
  } maintains price above the 50-day average (${analysis.ma50.toFixed(
    2
  )}), confirming the dominant uptrend.`,
  pullback: `Price is hugging the 20-day mean (${analysis.ma20.toFixed(
    2
  )}), indicating a shallow pullback inside the trend.`,
  momentum: `RSI at ${analysis.rsi.toFixed(
    1
  )} shows momentum cooled without turning bearish, ideal for a restart.`,
  riskReward: `With a ${plan.rewardMultiple}R target and ${describeRisk(
    riskLevel
  )} Risk amount stays pre-defined at ${plan.riskAmount.toFixed(2)} ${
    plan.currency
  }.`,
});

const buildTradePlan = async (
  analysis: CoinAnalysis,
  capitalUsd: number,
  requestCurrency: AnalysisRequestPayload["currency"],
  riskLevel: AnalysisRequestPayload["riskLevel"]
): Promise<TradePlan | null> => {
  const riskPct = RISK_LOOKUP[riskLevel];
  const riskAmountUsd = capitalUsd * riskPct;
  const entry = analysis.ma20;
  const stop = entry - analysis.atr * 1.2;
  const riskPerUnit = entry - stop;

  if (riskPerUnit <= 0) {
    return null;
  }

  const units = Math.max(1, Math.floor(riskAmountUsd / riskPerUnit));
  const positionSizeUsd = units * entry;
  const target = entry + riskPerUnit * 2;

  const riskAmount = await convertFromUsd(riskAmountUsd, requestCurrency);
  const expectedGain = await convertFromUsd(riskAmountUsd * 2, requestCurrency);
  const positionSize = await convertFromUsd(positionSizeUsd, requestCurrency);

  return {
    coin: analysis.coin,
    entry,
    stop,
    target,
    rewardMultiple: 2,
    units,
    positionSize,
    capitalUsed: positionSize,
    riskAmount,
    expectedGain,
    expectedGainPct: (riskAmountUsd * 2) / capitalUsd,
    worstCaseLoss: riskAmount,
    currency: requestCurrency,
  };
};

export const runStrategy = async (
  payload: AnalysisRequestPayload
): Promise<AnalysisResponsePayload> => {
  if (payload.capital <= 0) {
    throw new Error("Capital must be positive");
  }

  const rawFlag = (process.env.ALLOW_UNFILTERED_TRADES ?? "").trim();
  const normalizedFlag = rawFlag.replace(/^['"]+|['"]+$/g, "").toLowerCase();
  //   const allowUnfilteredTrades = normalizedFlag === "true";
  const allowUnfilteredTrades = false; // toggle the flag to bypass the BTC filter
  const capitalUsd = await convertToUsd(payload.capital, payload.currency);
  const btcCandles = await fetchDailyHistory("BTC");
  const btcIndicators = buildIndicatorSnapshot(btcCandles);
  const btcLastCandle = btcCandles[btcCandles.length - 1];
  const btcLastClose = btcLastCandle ? btcLastCandle.close : 0;
  const btcAtrPct = btcIndicators.atr / (btcLastClose || 1);
  const btcTrend = inferBtcTrend(btcLastClose, btcIndicators.ma50);

  const market: MarketContext = {
    btcTrend,
    atrValue: btcIndicators.atr,
    volatility: describeVolatility(btcAtrPct),
    readyToTrade:
      allowUnfilteredTrades || (btcTrend !== "downtrend" && btcAtrPct <= 0.08),
    message: allowUnfilteredTrades
      ? "Test mode enabled — BTC filter bypassed for UI verification."
      : btcTrend === "downtrend"
      ? "BTC is below its intermediate trend, so risk is elevated."
      : btcAtrPct > 0.08
      ? "Volatility is stretched; consider half risk sizing."
      : "Trend and volatility backdrop are constructive.",
  };

  const safeLog = async (selection?: CoinAnalysis) => {
    try {
      await logAnalysis(payload, market.btcTrend, selection);
    } catch {
      // persistence layer should never block an analysis response
    }
  };

  if (!market.readyToTrade) {
    await safeLog();
    return { market };
  }

  const coins = await fetchTopCoins();
  const analyses: CoinAnalysis[] = [];
  const fetchErrors: string[] = [];

  for (const coin of coins) {
    if (CRYPTOCOMPARE_REQUEST_INTERVAL_MS > 0) {
      await sleep(CRYPTOCOMPARE_REQUEST_INTERVAL_MS);
    }

    try {
      const candles = await fetchDailyHistory(coin.symbol);
      if (candles.length < 60) continue;
      const analysis = evaluateCoin(coin, candles, btcTrend);
      analyses.push(analysis);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown provider error";
      fetchErrors.push(`${coin.symbol}: ${message}`);
      if (process.env.NODE_ENV !== "test") {
        console.warn(`[analyzer] skipped ${coin.symbol}: ${message}`);
      }
    }
  }

  const qualified = analyses
    .filter((coin) => (allowUnfilteredTrades ? true : coin.qualifies))
    .sort((a, b) => b.score - a.score);
  const topCandidate = qualified[0];

  if (!topCandidate) {
    market.readyToTrade = false;
    market.message =
      fetchErrors.length > 0
        ? "Market data provider limit reached. Please retry in a few seconds."
        : "No coins fit the pullback criteria today.";
    await safeLog();
    return { market };
  }

  const trade = await buildTradePlan(
    topCandidate,
    capitalUsd,
    payload.currency,
    payload.riskLevel
  );

  if (!trade) {
    market.readyToTrade = false;
    market.message = "Unable to size trade with provided capital.";
    await safeLog();
    return { market };
  }

  const explanation = buildNarrative(topCandidate, trade, payload.riskLevel);
  await safeLog(topCandidate);

  return {
    market,
    tradeOpportunity: {
      analysis: topCandidate,
      trade,
      stats: STRATEGY_STATS,
      explanation,
    },
  };
};
