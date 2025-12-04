import type { HistoricalStats, TradePlan } from '../types';
import { formatCurrency, formatPercent } from '../utils/format';

interface Props {
  trade: TradePlan;
  stats: HistoricalStats;
}

const expectationCards = (trade: TradePlan) => [
  {
    label: 'Risk per trade',
    value: formatCurrency(trade.riskAmount, trade.currency),
    sub: 'capital at risk',
  },
  {
    label: 'Projected gain',
    value: `${formatCurrency(trade.expectedGain, trade.currency)} · ${formatPercent(trade.expectedGainPct)}`,
    sub: '2R target',
  },
  {
    label: 'Worst-case loss',
    value: formatCurrency(trade.worstCaseLoss, trade.currency),
    sub: 'if stop hits',
  },
];

export const ExpectationsPanel = ({ trade, stats }: Props) => (
  <section className="rounded-3xl bg-white/80 p-6 shadow-lg ring-1 ring-slate-100">
    <div className="mb-4">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Expectations</p>
      <h3 className="text-2xl font-semibold text-slate-900">Risk & Payoff</h3>
    </div>

    <div className="grid gap-4 sm:grid-cols-3">
      {expectationCards(trade).map((card) => (
        <div key={card.label} className="rounded-2xl border border-slate-100 bg-white p-4">
          <p className="text-xs font-semibold text-slate-400">{card.label}</p>
          <p className="mt-2 text-xl font-semibold text-slate-900">{card.value}</p>
          <p className="text-sm text-slate-500">{card.sub}</p>
        </div>
      ))}
    </div>

    <div className="mt-6 grid gap-4 sm:grid-cols-4">
      <div>
        <p className="text-xs font-semibold text-slate-400">Win rate</p>
        <p className="text-2xl font-semibold text-emerald-600">{formatPercent(stats.winRate)}</p>
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-400">Avg gain</p>
        <p className="text-2xl font-semibold text-slate-900">{formatPercent(stats.avgGain)}</p>
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-400">Avg loss</p>
        <p className="text-2xl font-semibold text-rose-600">{formatPercent(Math.abs(stats.avgLoss))}</p>
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-400">Max drawdown</p>
        <p className="text-2xl font-semibold text-rose-500">{formatPercent(Math.abs(stats.maxDrawdown))}</p>
      </div>
    </div>
  </section>
);

