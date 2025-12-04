import fs from "fs";
import path from "path";
import sqlite3 from "sqlite3";
import type { AnalysisRequestPayload, CoinAnalysis } from "../types/analysis";

const dataDir = path.join(__dirname, "..", "data");
const dbPath = path.join(dataDir, "analyzer.db");

if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(
    `CREATE TABLE IF NOT EXISTS analysis_logs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      created_at TEXT DEFAULT CURRENT_TIMESTAMP,
      currency TEXT,
      risk_level TEXT,
      capital REAL,
      btc_trend TEXT,
      coin_symbol TEXT,
      coin_name TEXT,
      recommendation INTEGER
    )`
  );
});

export const logAnalysis = (
  payload: AnalysisRequestPayload,
  btcTrend: string,
  selected?: CoinAnalysis
) =>
  new Promise<void>((resolve, reject) => {
    db.run(
      `INSERT INTO analysis_logs (currency, risk_level, capital, btc_trend, coin_symbol, coin_name, recommendation)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        payload.currency,
        payload.riskLevel,
        payload.capital,
        btcTrend,
        selected?.coin.symbol ?? null,
        selected?.coin.name ?? null,
        selected ? 1 : 0,
      ],
      (error) => {
        if (error) {
          reject(error);
          return;
        }
        resolve();
      }
    );
  });
