import type { CurrencyCode, RiskLevel } from '../types';

const riskOptions: { label: string; value: RiskLevel; helper: string }[] = [
  { label: 'Conservative · 1%', value: 'conservative', helper: 'Keep drawdowns shallow' },
  { label: 'Moderate · 2%', value: 'moderate', helper: 'Balanced growth path' },
  { label: 'Aggressive · 3%', value: 'aggressive', helper: 'Faster compounding, higher swings' },
];

const currencies: { label: string; value: CurrencyCode }[] = [
  { label: 'USD', value: 'USD' },
  { label: 'INR', value: 'INR' },
];

interface Props {
  capital: string;
  currency: CurrencyCode;
  riskLevel: RiskLevel;
  onCapitalChange: (value: string) => void;
  onCurrencyChange: (value: CurrencyCode) => void;
  onRiskChange: (value: RiskLevel) => void;
  onSubmit: () => void;
  isLoading: boolean;
}

export const AnalyzerForm = ({
  capital,
  currency,
  riskLevel,
  onCapitalChange,
  onCurrencyChange,
  onRiskChange,
  onSubmit,
  isLoading,
}: Props) => (
  <section className="rounded-3xl bg-white/80 p-6 shadow-lg ring-1 ring-slate-100">
    <div className="mb-6">
      <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Inputs</p>
      <h2 className="text-2xl font-semibold text-slate-900">Trade Budget</h2>
      <p className="text-sm text-slate-500">Define capital and risk profile to size the trade.</p>
    </div>

    <div className="space-y-4">
      <label className="block text-sm font-medium text-slate-700">
        Capital to deploy
        <input
          type="number"
          min="100"
          placeholder="Eg. 5000"
          className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-base text-slate-900 focus:border-brand-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-100"
          value={capital}
          onChange={(event) => onCapitalChange(event.target.value)}
        />
      </label>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Currency</p>
        <div className="grid grid-cols-2 gap-3">
          {currencies.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => onCurrencyChange(option.value)}
              className={`rounded-2xl border px-4 py-3 text-sm font-semibold transition ${
                currency === option.value
                  ? 'border-brand-500 bg-brand-50 text-brand-700'
                  : 'border-slate-200 bg-white text-slate-600 hover:border-brand-200'
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <p className="mb-2 text-sm font-medium text-slate-700">Risk per trade</p>
        <div className="space-y-3">
          {riskOptions.map((option) => (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center justify-between rounded-2xl border px-4 py-3 transition ${
                option.value === riskLevel ? 'border-slate-900 bg-slate-900 text-white' : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              <div>
                <p className="text-sm font-semibold">{option.label}</p>
                <p className={`text-xs ${option.value === riskLevel ? 'text-slate-200' : 'text-slate-400'}`}>{option.helper}</p>
              </div>
              <input
                type="radio"
                className="hidden"
                checked={option.value === riskLevel}
                onChange={() => onRiskChange(option.value)}
              />
              <span
                className={`h-3 w-3 rounded-full ${
                  option.value === riskLevel ? 'bg-emerald-400 shadow-inner shadow-emerald-200' : 'border border-slate-300'
                }`}
              />
            </label>
          ))}
        </div>
      </div>

      <button
        type="button"
        onClick={onSubmit}
        disabled={isLoading}
        className="w-full rounded-2xl bg-brand-600 px-4 py-3 text-center text-lg font-semibold text-white shadow-lg shadow-brand-600/30 transition hover:bg-brand-700 disabled:cursor-not-allowed disabled:bg-brand-300"
      >
        {isLoading ? 'Analyzing…' : 'Analyze Market'}
      </button>
    </div>
  </section>
);

