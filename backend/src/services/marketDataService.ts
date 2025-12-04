import axios, { type AxiosRequestConfig, isAxiosError } from "axios";
import type { Candle, CoinMeta } from "../types/analysis";

const BASE_URL = "https://min-api.cryptocompare.com/data";
const API_KEY = process.env.CRYPTOCOMPARE_API_KEY;

const getHeaders = () => {
  if (!API_KEY) return null;
  return {
    Authorization: `Apikey ${API_KEY}`,
  };
};

export const fetchTopCoins = async (): Promise<CoinMeta[]> => {
  const url = `${BASE_URL}/top/mktcapfull`;
  const config: AxiosRequestConfig = { params: { limit: 20, tsym: "USD" } };
  const headers = getHeaders();
  if (headers) {
    config.headers = headers;
  }
  const { data } = await axios.get(url, config);

  if (!data?.Data) {
    throw new Error("Unable to fetch top coins");
  }

  return data.Data.map((item: any) => ({
    symbol: item.CoinInfo.Name,
    name: item.CoinInfo.FullName,
  }));
};

export const fetchDailyHistory = async (
  symbol: string,
  limit = 120
): Promise<Candle[]> => {
  try {
    const url = `${BASE_URL}/v2/histoday`;
    const config: AxiosRequestConfig = {
      params: { fsym: symbol.toUpperCase(), tsym: "USD", limit },
    };
    const headers = getHeaders();
    if (headers) {
      config.headers = headers;
    }
    const { data } = await axios.get(url, config);

    if (!data?.Data?.Data?.length) {
      const providerMessage = data?.Message || "No OHLC payload returned";
      throw new Error(providerMessage);
    }

    return data.Data.Data.map((point: any) => ({
      timestamp: point.time * 1000,
      open: point.open,
      high: point.high,
      low: point.low,
      close: point.close,
      volume: point.volumeto,
    }));
  } catch (error) {
    const providerMessage = isAxiosError(error)
      ? error.response?.data?.Message || error.message
      : error instanceof Error
      ? error.message
      : "Unknown provider error";

    throw new Error(
      `Unable to fetch OHLC data for ${symbol}: ${providerMessage}`
    );
  }
};
