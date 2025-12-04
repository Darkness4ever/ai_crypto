import type { MarketContext } from '../types';
import { formatTrendBadge, formatVolatilityBadge } from '../utils/format';

interface Props {
  market: MarketContext;
}

export const MarketOverview = ({ market }: Props) => {
  const trend = formatTrendBadge(market.btcTrend);
  const volatility = formatVolatilityBadge(market.volatility);

  return (
    <section className="rounded-3xl bg-white/80 p-6 shadow-lg ring-1 ring-slate-100">
      <div className="flex flex-wrap items-center gap-3">
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${trend.tone}`}>{trend.text}</span>
        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${volatility.tone}`}>{volatility.text}</span>
        <span className="text-xs font-medium text-slate-500">ATR {market.atrValue.toFixed(2)}</span>
      </div>

      <div className="mt-4 space-y-2">
        <h3 className="text-xl font-semibold text-slate-900">BTC Market Backdrop</h3>
        <p className="text-sm text-slate-600">{market.message}</p>
        {!market.readyToTrade && <p className="text-sm font-medium text-rose-600">No trades today—conditions are not aligned.</p>}
      </div>
    </section>
  );
};

