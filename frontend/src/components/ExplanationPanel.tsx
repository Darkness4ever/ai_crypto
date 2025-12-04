import type { StrategyNarrative } from '../types';

interface Props {
  explanation: StrategyNarrative;
}

const sections: { key: keyof StrategyNarrative; title: string }[] = [
  { key: 'trend', title: 'Trend logic' },
  { key: 'pullback', title: 'Pullback logic' },
  { key: 'momentum', title: 'Momentum logic' },
  { key: 'riskReward', title: 'Risk · Reward logic' },
];

export const ExplanationPanel = ({ explanation }: Props) => (
  <section className="rounded-3xl bg-white/80 p-6 shadow-lg ring-1 ring-slate-100">
    <div className="mb-4">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Strategy breakdown</p>
      <h3 className="text-2xl font-semibold text-slate-900">Why this setup works</h3>
    </div>
    <div className="space-y-4">
      {sections.map((section) => (
        <div key={section.key} className="rounded-2xl border border-slate-100 bg-white p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-slate-400">{section.title}</p>
          <p className="mt-2 text-sm text-slate-600">{explanation[section.key]}</p>
        </div>
      ))}
    </div>
  </section>
);

