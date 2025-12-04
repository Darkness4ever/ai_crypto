import { useState } from 'react';
import { analyzeMarket } from './api/analyze';
import { AnalyzerForm } from './components/AnalyzerForm';
import { MarketOverview } from './components/MarketOverview';
import { TradePlanCard } from './components/TradePlanCard';
import { ExpectationsPanel } from './components/ExpectationsPanel';
import { ExplanationPanel } from './components/ExplanationPanel';
import { EmptyState } from './components/EmptyState';
import type { AnalysisResponse, CurrencyCode, RiskLevel } from './types';

function App() {
  const [capital, setCapital] = useState('5000');
  const [currency, setCurrency] = useState<CurrencyCode>('USD');
  const [riskLevel, setRiskLevel] = useState<RiskLevel>('conservative');
  const [result, setResult] = useState<AnalysisResponse | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    const capitalNumber = Number(capital);
    if (Number.isNaN(capitalNumber) || capitalNumber <= 0) {
      setError('Please enter a valid capital amount.');
      return;
    }
    setIsLoading(true);
    setError(null);

    try {
      const response = await analyzeMarket({
        capital: capitalNumber,
        currency,
        riskLevel,
      });
      setResult(response);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Something went wrong.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-12">
      <main className="mx-auto max-w-6xl space-y-6 px-4 py-10">
        <header className="rounded-3xl bg-gradient-to-br from-slate-900 via-slate-900 to-slate-800 p-8 text-white shadow-2xl">
          <p className="text-xs uppercase tracking-[0.5em] text-slate-400">Swing Trade Coach</p>
          <h1 className="mt-3 text-4xl font-semibold leading-tight md:text-5xl">
            One high-probability crypto swing trade, built from daily market structure.
          </h1>
          <p className="mt-3 max-w-2xl text-sm text-slate-300">
            Conservative trend-pullback logic using BTC trend filter, MA and ATR based entries, and clear position sizing grounded in your risk
            tolerance.
          </p>
        </header>

        <div className="grid gap-6 lg:grid-cols-[360px,1fr]">
          <AnalyzerForm
            capital={capital}
            currency={currency}
            riskLevel={riskLevel}
            onCapitalChange={setCapital}
            onCurrencyChange={setCurrency}
            onRiskChange={setRiskLevel}
            onSubmit={handleAnalyze}
            isLoading={isLoading}
          />

          <div className="space-y-6">
            {error && <div className="rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">{error}</div>}

            {result ? <MarketOverview market={result.market} /> : <EmptyState />}

            {result?.tradeOpportunity && result.market.readyToTrade ? (
              <>
                <TradePlanCard analysis={result.tradeOpportunity.analysis} trade={result.tradeOpportunity.trade} />
                <ExpectationsPanel trade={result.tradeOpportunity.trade} stats={result.tradeOpportunity.stats} />
                <ExplanationPanel explanation={result.tradeOpportunity.explanation} />
              </>
            ) : (
              result && !result.market.readyToTrade && (
                <div className="rounded-3xl border border-dashed border-slate-200 bg-slate-50 p-6 text-sm text-slate-600">
                  Market environment is not aligned with the Trend Pullback Swing playbook. Stay patient and re-run when BTC trend stabilizes.
                </div>
              )
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
