import type {
  Candle,
  CoinAnalysis,
  CoinMeta,
  IndicatorSnapshot,
  MarketTrend,
} from "../types/analysis";

const RSI_PERIOD = 14;
const ATR_PERIOD = 14;

export const toSimpleMovingAverage = (
  candles: Candle[],
  period: number
): number => {
  if (candles.length < period) {
    return NaN;
  }

  const slice = candles.slice(-period);
  const sum = slice.reduce((acc, candle) => acc + candle.close, 0);
  return sum / period;
};

const computeRsi = (candles: Candle[]): number => {
  if (candles.length <= RSI_PERIOD) {
    return NaN;
  }

  const recent = candles.slice(-(RSI_PERIOD + 1));
  let gains = 0;
  let losses = 0;

  for (let i = 1; i < recent.length; i += 1) {
    const current = recent[i];
    const previous = recent[i - 1];
    if (!current || !previous) {
      continue;
    }
    const change = current.close - previous.close;
    if (change >= 0) {
      gains += change;
    } else {
      losses += Math.abs(change);
    }
  }

  if (losses === 0) {
    return 100;
  }

  const rs = gains / losses;
  return 100 - 100 / (1 + rs);
};

const computeAtr = (candles: Candle[]): number => {
  if (candles.length <= ATR_PERIOD) {
    return NaN;
  }

  const recent = candles.slice(-(ATR_PERIOD + 1));
  if (recent.length <= ATR_PERIOD) {
    return NaN;
  }

  const trs: number[] = [];
  for (let i = 1; i < recent.length; i += 1) {
    const current = recent[i];
    const previous = recent[i - 1];
    if (!current || !previous) {
      continue;
    }
    const highLow = current.high - current.low;
    const highPrevClose = Math.abs(current.high - previous.close);
    const lowPrevClose = Math.abs(current.low - previous.close);
    trs.push(Math.max(highLow, highPrevClose, lowPrevClose));
  }

  return trs.reduce((acc, value) => acc + value, 0) / trs.length;
};

export const categorizeAtr = (
  atrPct: number
): IndicatorSnapshot["atrLevel"] => {
  if (atrPct < 0.02) return "calm";
  if (atrPct > 0.06) return "elevated";
  return "balanced";
};

export const inferBtcTrend = (
  latestClose: number,
  ma50: number
): MarketTrend => {
  const buffer = ma50 * 0.01;
  if (latestClose > ma50 + buffer) return "uptrend";
  if (latestClose < ma50 - buffer) return "downtrend";
  return "neutral";
};

export const buildIndicatorSnapshot = (
  candles: Candle[]
): IndicatorSnapshot => {
  const ma20 = toSimpleMovingAverage(candles, 20);
  const ma50 = toSimpleMovingAverage(candles, 50);
  const rsi = computeRsi(candles);
  const atr = computeAtr(candles);
  const lastCandle = candles[candles.length - 1];
  const lastClose = lastCandle ? lastCandle.close : 0;
  const atrPct = lastClose ? atr / lastClose : 0;

  return {
    ma20,
    ma50,
    rsi,
    atr,
    atrLevel: categorizeAtr(atrPct),
  };
};

export const evaluateCoin = (
  coin: CoinMeta,
  candles: Candle[],
  btcTrend: MarketTrend
): CoinAnalysis => {
  const snapshot = buildIndicatorSnapshot(candles);
  const lastCandle = candles[candles.length - 1];
  const lastClose = lastCandle ? lastCandle.close : 0;
  const atrPct = lastClose ? snapshot.atr / lastClose : 0;

  const hasValidIndicators = [
    snapshot.ma20,
    snapshot.ma50,
    snapshot.rsi,
    snapshot.atr,
  ].every((value) => Number.isFinite(value));
  const qualifies =
    hasValidIndicators &&
    btcTrend !== "downtrend" &&
    lastClose > snapshot.ma50 &&
    snapshot.rsi >= 40 &&
    snapshot.rsi <= 55 &&
    atrPct >= 0.02 &&
    atrPct <= 0.06;

  const pullbackDistance =
    Math.abs(lastClose - snapshot.ma20) / (snapshot.ma20 || 1);
  const rsiMidpointScore = 1 - Math.abs(snapshot.rsi - 47.5) / 7.5; // peak when RSI ~47.5
  const atrBalanceScore = 1 - Math.abs(atrPct - 0.04) / 0.02;

  const rawScore =
    (1 - pullbackDistance) * 0.4 +
    rsiMidpointScore * 0.35 +
    atrBalanceScore * 0.25;

  return {
    coin,
    lastClose,
    btcTrend,
    qualifies,
    score: Number.isFinite(rawScore) ? rawScore : 0,
    ...snapshot,
  };
};
