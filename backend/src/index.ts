import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import type { AnalysisRequestPayload } from './types/analysis';
import { runStrategy } from './services/strategyEngine';

dotenv.config();

const app = express();
const port = process.env.PORT || 4000;

app.use(cors());
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.post('/api/analyze', async (req, res) => {
  try {
    const payload = req.body as AnalysisRequestPayload;
    const result = await runStrategy(payload);
    res.json(result);
  } catch (error: any) {
    res.status(400).json({ message: error.message || 'Unable to analyze market' });
  }
});

app.listen(port, () => {
  console.log(`Strategy service running on port ${port}`);
});

