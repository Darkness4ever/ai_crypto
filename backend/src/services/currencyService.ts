import axios from 'axios';
import type { SupportedCurrency } from '../types/analysis';

const FX_URL = 'https://open.er-api.com/v6/latest/USD';
const CACHE_TTL_MS = 60 * 60 * 1000; // 1 hour

interface CacheEntry {
  rates: Record<string, number>;
  fetchedAt: number;
}

let cache: CacheEntry | null = null;

const fetchRates = async () => {
  if (cache && Date.now() - cache.fetchedAt < CACHE_TTL_MS) {
    return cache.rates;
  }

  const { data } = await axios.get(FX_URL);
  if (data?.result !== 'success') {
    throw new Error('Unable to fetch FX rates');
  }

  cache = {
    rates: data.rates,
    fetchedAt: Date.now(),
  };

  return cache.rates;
};

export const convertFromUsd = async (value: number, target: SupportedCurrency): Promise<number> => {
  if (target === 'USD') return value;

  const rates = await fetchRates();
  const rate = rates[target];

  if (!rate) {
    throw new Error(`Unsupported currency ${target}`);
  }

  return value * rate;
};

export const convertToUsd = async (value: number, currency: SupportedCurrency): Promise<number> => {
  if (currency === 'USD') return value;

  const rates = await fetchRates();
  const rate = rates[currency];

  if (!rate) {
    throw new Error(`Unsupported currency ${currency}`);
  }

  return value / rate;
};

