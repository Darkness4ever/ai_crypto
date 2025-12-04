import type { CurrencyCode } from '../types';

export const formatCurrency = (value: number, currency: CurrencyCode) => {
  const formatter = new Intl.NumberFormat(currency === 'USD' ? 'en-US' : 'en-IN', {
    style: 'currency',
    currency,
    maximumFractionDigits: currency === 'USD' ? 2 : 0,
  });
  return formatter.format(value);
};

export const formatPercent = (value: number) => `${(value * 100).toFixed(1)}%`;

export const formatTrendBadge = (trend: string) => {
  if (trend === 'uptrend') return { text: 'Uptrend', tone: 'text-emerald-600 bg-emerald-100' };
  if (trend === 'downtrend') return { text: 'Downtrend', tone: 'text-rose-600 bg-rose-100' };
  return { text: 'Neutral', tone: 'text-slate-600 bg-slate-100' };
};

export const formatVolatilityBadge = (volatility: string) => {
  if (volatility === 'low') return { text: 'Low Volatility', tone: 'text-sky-600 bg-sky-100' };
  if (volatility === 'moderate') return { text: 'Moderate Volatility', tone: 'text-amber-600 bg-amber-100' };
  return { text: 'High Volatility', tone: 'text-rose-600 bg-rose-100' };
};

