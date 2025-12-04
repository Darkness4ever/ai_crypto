import type { CoinAnalysis, TradePlan } from '../types';
import { formatCurrency } from '../utils/format';

interface Props {
  analysis: CoinAnalysis;
  trade: TradePlan;
}

export const TradePlanCard = ({ analysis, trade }: Props) => (
  <section className="rounded-3xl bg-slate-900 p-6 text-white shadow-lg">
    <div className="flex flex-col gap-2">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Strategy pick</p>
      <h3 className="text-3xl font-semibold">
        {analysis.coin.name} <span className="text-brand-200">({analysis.coin.symbol})</span>
      </h3>
      <p className="text-sm text-slate-300">Trend Pullback Swing · Score {(analysis.score * 100).toFixed(0)}%</p>
    </div>

    <div className="mt-6 grid gap-4 sm:grid-cols-2">
      <div className="rounded-2xl bg-white/5 p-4">
        <p className="text-sm text-slate-300">Entry (near MA20)</p>
        <p className="text-2xl font-semibold">${trade.entry.toFixed(2)}</p>
      </div>
      <div className="rounded-2xl bg-white/5 p-4">
        <p className="text-sm text-slate-300">Stop (ATR based)</p>
        <p className="text-2xl font-semibold">${trade.stop.toFixed(2)}</p>
      </div>
      <div className="rounded-2xl bg-white/5 p-4">
        <p className="text-sm text-slate-300">Target (2R)</p>
        <p className="text-2xl font-semibold">${trade.target.toFixed(2)}</p>
      </div>
      <div className="rounded-2xl bg-white/5 p-4">
        <p className="text-sm text-slate-300">Position Size</p>
        <p className="text-2xl font-semibold">{trade.units} units</p>
        <p className="text-sm text-slate-400">≈ {formatCurrency(trade.positionSize, trade.currency)}</p>
      </div>
    </div>
  </section>
);

