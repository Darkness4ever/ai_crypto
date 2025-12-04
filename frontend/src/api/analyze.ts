import type { AnalysisPayload, AnalysisResponse } from '../types';

const API_BASE = import.meta.env.VITE_API_URL ?? 'http://localhost:4000/api';

export const analyzeMarket = async (payload: AnalysisPayload): Promise<AnalysisResponse> => {
  const response = await fetch(`${API_BASE}/analyze`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error('Unable to analyze market right now. Please try again soon.');
  }

  return response.json();
};

