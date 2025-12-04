# Crypto Swing Trade Analyzer

Mobile-first React + Node.js MVP that scans the top 20 crypto coins daily and proposes a single high-probability swing trade using conservative technical analysis.

## Stack

- **Frontend:** Vite + React + TypeScript + Tailwind CSS
- **Backend:** Node.js + Express + TypeScript
- **Data:** CryptoCompare OHLC daily candles, USD ↔ INR FX (open.er-api.com)

## Getting Started

```bash
# Backend
cd backend
cp env.sample .env    # add your CRYPTOCOMPARE_API_KEY if available
npm install
npm run dev           # http://localhost:4000

# Frontend
cd ../frontend
npm install
npm run dev           # http://localhost:5173
```

Set `VITE_API_URL` in `frontend/.env` if the backend runs on a different host/port. Backend `.env` also supports `ALLOW_UNFILTERED_TRADES` (set to `true` only when you want to bypass the BTC filter) and `CRYPTOCOMPARE_REQUEST_INTERVAL_MS` to tune rate-limit throttling.

## API

`POST /api/analyze`

```json
{
  "capital": 5000,
  "currency": "USD",
  "riskLevel": "conservative"
}
```

Returns market context, chosen coin, trade sizing, historical stats, and explanatory text blocks that power the UI.
